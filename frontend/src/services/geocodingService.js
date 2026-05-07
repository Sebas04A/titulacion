import axios from 'axios';

/**
 * Servicio de Geocodificación Inversa (Reverse Geocoding)
 * Utiliza la API de Nominatim (OpenStreetMap).
 * 
 * RF-2.5: Geocodificación inversa
 * Cumple con la política de uso: User-Agent propio y encabezado de idioma.
 */

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';

const apiClient = axios.create({
  baseURL: NOMINATIM_URL,
  headers: {
    // Nota: El navegador no permite sobreescribir 'User-Agent'.
    // Se usa el predeterminado del navegador y se especifica el idioma.
    'accept-language': 'es'
  }
});

// Cache en memoria para evitar peticiones repetidas a las mismas coordenadas
// RF-2.5 / Paso F3
const cache = new Map();
const MAX_CACHE_SIZE = 100;

const geocodingService = {
  /**
   * Obtiene la dirección legible a partir de coordenadas.
   * @param {number} lat - Latitud
   * @param {number} lng - Longitud
   * @returns {Promise<Object>} - Datos de la dirección de Nominatim
   */
  reverseGeocode: async (lat, lng) => {
    // Generar llave de cache con precisión de 4 decimales (~11 metros)
    const cacheKey = `${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`;
    
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey);
    }

    try {
      const response = await apiClient.get('', {
        params: {
          lat: lat,
          lon: lng,
          format: 'json',
          addressdetails: 1
        }
      });
      
      const data = response.data;

      // Guardar en cache si la respuesta es válida
      if (data && !data.error) {
        // Implementación básica de LRU (evicción del más antiguo)
        if (cache.size >= MAX_CACHE_SIZE) {
          const firstKey = cache.keys().next().value;
          cache.delete(firstKey);
        }
        cache.set(cacheKey, data);
      }
      
      return data;
    } catch (error) {
      console.error('Error en geocodificación inversa:', error);
      return null;
    }
  }
};

export default geocodingService;
