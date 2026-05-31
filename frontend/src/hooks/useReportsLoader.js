import { useState, useEffect, useCallback, useRef } from 'react';
import { useMap } from 'react-map-gl/maplibre';
import reportService from '../services/reportService';
import offlineService from '../services/offlineService';

/**
 * Hook para cargar reportes basados en el viewport del mapa y filtros.
 * Escucha el evento 'moveend' del mapa con debounce.
 */
export const useReportsLoader = (filters = {}) => {
  const { current: map } = useMap();
  const [reportsData, setReportsData] = useState({ type: 'FeatureCollection', features: [] });
  const [isLoading, setIsLoading] = useState(false);
  const debounceTimer = useRef(null);

  const loadFromCache = useCallback(async (bbox) => {
    try {
      const cached = await offlineService.getCachedReports();
      
      const filteredFeatures = cached.filter(feat => {
        const [lng, lat] = feat.geometry.coordinates;
        
        // 1. Filtrar por Bounding Box
        const insideBbox = lng >= bbox.w && lng <= bbox.e && lat >= bbox.s && lat <= bbox.n;
        if (!insideBbox) return false;
        
        // 2. Filtrar por categorías
        if (filters.categories && filters.categories.length > 0) {
          if (!filters.categories.includes(feat.properties.category_id)) {
            return false;
          }
        }
        
        // 3. Filtrar por tiempo (24h, 7d)
        if (filters.timeRange && filters.timeRange !== 'all') {
          const reportTime = new Date(feat.properties.fecha_reporte).getTime();
          const now = Date.now();
          const oneDay = 24 * 60 * 60 * 1000;
          
          if (filters.timeRange === '24h' && now - reportTime > oneDay) {
            return false;
          }
          if (filters.timeRange === '7d' && now - reportTime > 7 * oneDay) {
            return false;
          }
        }
        
        return true;
      });

      setReportsData({
        type: 'FeatureCollection',
        features: filteredFeatures
      });
    } catch (err) {
      console.error('Error al cargar reportes desde IndexedDB:', err);
    }
  }, [filters]);

  const fetchReports = useCallback(async () => {
    if (!map) return;

    const bounds = map.getBounds();
    const bbox = {
      n: bounds.getNorth(),
      s: bounds.getSouth(),
      e: bounds.getEast(),
      w: bounds.getWest()
    };

    setIsLoading(true);
    
    if (navigator.onLine) {
      try {
        const data = await reportService.getReportsGeoJSON({ bounds: bbox, filters });
        setReportsData(data);
        
        // Guardar los reportes consultados en IndexedDB
        if (data && data.features) {
          await offlineService.saveCachedReports(data.features);
        }
      } catch {
        // Fallo de red (p.ej. se perdió la conexión en pleno fetch): es esperado,
        // no es un error de la app. Mostramos los reportes guardados localmente.
        console.info('Red no disponible; mostrando reportes en caché local.');
        await loadFromCache(bbox);
      } finally {
        setIsLoading(false);
      }
    } else {
      await loadFromCache(bbox);
      setIsLoading(false);
    }
  }, [map, filters, loadFromCache]);

  // Manejador con debounce
  const handleMoveEnd = useCallback(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      fetchReports();
    }, 300);
  }, [fetchReports]);

  useEffect(() => {
    if (!map) return;

    // Carga inicial
    fetchReports();

    // Suscribirse a eventos del mapa
    map.on('moveend', handleMoveEnd);
    
    // Suscribirse a eventos globales de nuevos reportes
    const handleReportCreated = () => fetchReports();
    window.addEventListener('report:created', handleReportCreated);

    return () => {
      map.off('moveend', handleMoveEnd);
      window.removeEventListener('report:created', handleReportCreated);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [map, handleMoveEnd, fetchReports]);

  // Efecto para cambios en filtros
  useEffect(() => {
    fetchReports();
  }, [filters, fetchReports]);

  return {
    reportsData,
    isLoading,
    refresh: fetchReports
  };
};

export default useReportsLoader;
