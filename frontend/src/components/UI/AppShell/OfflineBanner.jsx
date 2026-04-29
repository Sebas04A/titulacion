import React, { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import Banner from '../Banner/Banner';

/**
 * OfflineBanner: Se muestra cuando el navegador detecta pérdida de conexión.
 * Reutiliza el componente primitivo Banner para consistencia visual.
 */
const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <Banner variant="warning" icon={<WifiOff size={20} />}>
      Sin conexión a Internet. Trabajando en modo offline.
    </Banner>
  );
};

export default OfflineBanner;
