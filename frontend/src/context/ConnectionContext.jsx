import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import offlineService from '../services/offlineService';
import reportService from '../services/reportService';
import geocodingService from '../services/geocodingService';

const ConnectionContext = createContext();

export const ConnectionProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Cargar el conteo de reportes pendientes de IndexedDB
  const updatePendingCount = useCallback(async () => {
    try {
      const pending = await offlineService.getPendingReports();
      setPendingCount(pending.length);
    } catch (err) {
      console.error('Error al leer reportes pendientes:', err);
    }
  }, []);

  // Función principal para sincronizar/enviar los reportes en cola (Eje 2 — Multiplataforma / iOS)
  const syncPendingReports = useCallback(async () => {
    // Si ya se está sincronizando o está offline o no hay token de autenticación, no continuar
    const token = localStorage.getItem('token');
    if (isSyncing || !navigator.onLine || !token) return;

    try {
      const pending = await offlineService.getPendingReports();
      if (pending.length === 0) return;

      setIsSyncing(true);
      
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          variant: 'info',
          title: 'Sincronizando',
          message: `Enviando ${pending.length} reporte(s) guardado(s) sin conexión...`
        }
      }));

      for (const item of pending) {
        try {
          const { data, foto, id } = item;
          
          // DT-008: Reverse-geocoding al momento de sincronizar (en línea)
          let direccion = '';
          try {
            const geocodeResult = await geocodingService.reverseGeocode(data.lat, data.lng);
            if (geocodeResult && geocodeResult.display_name) {
              direccion = geocodeResult.display_name;
            }
          } catch (geoErr) {
            console.warn('Error resolviendo dirección durante sincronización:', geoErr);
          }

          // Crear FormData para enviar a la API
          const submission = new FormData();
          submission.append('titulo', data.titulo);
          submission.append('descripcion', data.descripcion || '');
          submission.append('category_id', data.category_id);
          submission.append('lat', data.lat);
          submission.append('lng', data.lng);
          submission.append('es_anonimo', data.es_anonimo || false);
          
          if (direccion) {
            submission.append('direccion_texto', direccion);
          }

          if (foto) {
            // Reconstruir el archivo a partir del Blob
            const file = new File([foto], 'report_photo.jpg', { type: foto.type || 'image/jpeg' });
            submission.append('foto', file);
          }

          // Intentar subir al backend
          await reportService.createReport(submission);

          // Eliminar de la cola tras éxito
          await offlineService.deletePendingReport(id);

          // Disparar evento para actualizar el mapa en vivo
          window.dispatchEvent(new Event('report:created'));

          window.dispatchEvent(new CustomEvent('toast:show', {
            detail: {
              variant: 'success',
              title: 'Reporte Sincronizado',
              message: `"${data.titulo}" se ha subido exitosamente.`
            }
          }));
        } catch (itemErr) {
          console.error('Error al sincronizar reporte individual:', itemErr);
          
          // Si el error es 401 Unauthorized, parar la cola (requiere iniciar sesión)
          if (itemErr.response?.status === 401) {
            window.dispatchEvent(new CustomEvent('toast:show', {
              detail: {
                variant: 'warning',
                title: 'Autenticación Requerida',
                message: 'Inicia sesión para sincronizar tus reportes guardados offline.'
              }
            }));
            break;
          }
          
          // Si es un error de geofencing (400) u otro permanente, podríamos descartarlo o dejarlo
          if (itemErr.response?.status === 400) {
            window.dispatchEvent(new CustomEvent('toast:show', {
              detail: {
                variant: 'danger',
                title: 'Error de Validación',
                message: `El reporte "${item.data.titulo}" fue rechazado por ubicación inválida.`
              }
            }));
            // Eliminar para no atascar la cola
            await offlineService.deletePendingReport(item.id);
          }
        }
      }
    } catch (err) {
      console.error('Error durante sincronización masiva:', err);
    } finally {
      setIsSyncing(false);
      updatePendingCount();
    }
  }, [isSyncing, updatePendingCount]);

  // Manejar el cambio de estado de red
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          variant: 'success',
          title: 'Conexión Restablecida',
          message: 'Estás en línea. Sincronizando datos...'
        }
      }));
      syncPendingReports();
    };

    const handleOffline = () => {
      setIsOnline(false);
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: {
          variant: 'warning',
          title: 'Modo Offline',
          message: 'Sin conexión a internet. Los reportes se guardarán localmente.'
        }
      }));
    };

    const handleVisibilityChange = () => {
      // Clave en iOS: al reabrir la app, visibilitychange se dispara y podemos sincronizar
      if (document.visibilityState === 'visible' && navigator.onLine) {
        syncPendingReports();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Escuchar cuando se crea un reporte offline para actualizar el conteo localmente
    window.addEventListener('report:queued', updatePendingCount);

    // Carga inicial
    setTimeout(() => {
      updatePendingCount();
    }, 0);
    
    // Intentar sincronizar al arrancar la app si está online
    if (navigator.onLine) {
      setTimeout(() => {
        syncPendingReports();
      }, 0);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('report:queued', updatePendingCount);
    };
  }, [syncPendingReports, updatePendingCount]);

  return (
    <ConnectionContext.Provider value={{ isOnline, isSyncing, pendingCount, syncPendingReports, updatePendingCount }}>
      {children}
    </ConnectionContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useConnection = () => {
  const context = useContext(ConnectionContext);
  if (!context) {
    throw new Error('useConnection debe usarse dentro de un ConnectionProvider');
  }
  return context;
};
