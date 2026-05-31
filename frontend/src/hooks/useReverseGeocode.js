import { useState, useEffect } from 'react';
import geocodingService from '../services/geocodingService';

/**
 * Hook para obtener la dirección legible a partir de coordenadas con debounce.
 * 
 * RF-2.5: Geocodificación inversa
 * Paso F2: Debounce 800-1000 ms
 */
export const useReverseGeocode = (coords, debounceMs = 1000) => {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // No disparar si no hay coordenadas válidas
    if (!coords || !coords.lat || !coords.lng) {
      return;
    }

    if (!navigator.onLine) {
      setAddress('');
      setLoading(false);
      return;
    }

    // Debounce para cumplir con la política de uso de Nominatim
    const timer = setTimeout(async () => {
      setLoading(true);
      
      try {
        const data = await geocodingService.reverseGeocode(coords.lat, coords.lng);
        
        if (data && data.display_name) {
          setAddress(data.display_name);
        } else {
          // Si falla o no hay datos, dejamos que el usuario edite manualmente
          setAddress('');
        }
      } catch {
        // Sin conexión o Nominatim inalcanzable: no es un error de la app,
        // el usuario puede escribir la dirección manualmente.
        console.info('No se pudo resolver la dirección (sin conexión); entrada manual disponible.');
        setAddress('');
      } finally {
        setLoading(false);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [coords?.lat, coords?.lng, debounceMs]);

  return { address, setAddress, loading };
};
