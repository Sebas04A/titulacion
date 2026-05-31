import { WifiOff, RefreshCw, AlertTriangle } from 'lucide-react';
import { useConnection } from '../../../context/ConnectionContext';
import Banner from '../Banner/Banner';
import Button from '../Button/Button';

/**
 * OfflineBanner: Muestra el estado de conectividad de la aplicación.
 * Informa si está fuera de línea y ofrece sincronización para reportes pendientes.
 */
const OfflineBanner = () => {
  const { isOnline, isSyncing, pendingCount, syncPendingReports } = useConnection();

  // Caso 1: Usuario fuera de línea (offline)
  if (!isOnline) {
    return (
      <Banner variant="warning" icon={<WifiOff size={20} />}>
        Modo fuera de línea — Mostrando datos guardados. Los nuevos reportes se guardarán localmente.
      </Banner>
    );
  }

  // Caso 2: Usuario en línea pero tiene reportes guardados localmente pendientes de subir
  if (pendingCount > 0) {
    return (
      <Banner 
        variant="info" 
        icon={<AlertTriangle size={20} style={{ color: 'var(--color-warning)' }} />}
        action={
          <Button
            size="xs"
            variant="secondary"
            onClick={syncPendingReports}
            isLoading={isSyncing}
            leftIcon={<RefreshCw size={14} />}
          >
            Sincronizar
          </Button>
        }
      >
        Guardado localmente. Pendiente de conexión ({pendingCount} reporte{pendingCount > 1 ? 's' : ''} en cola).
      </Banner>
    );
  }

  // Caso 3: En línea y sin reportes pendientes
  return null;
};

export default OfflineBanner;
