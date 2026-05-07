import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import { point } from '@turf/helpers';

/**
 * Verifica si un punto (lat, lng) está dentro del polígono del DMQ.
 * @param {number} lat - Latitud
 * @param {number} lng - Longitud
 * @param {Object} geojson - FeatureCollection o Feature del DMQ
 * @returns {boolean}
 */
export const isInsideDMQ = (lat, lng, geojson) => {
  if (!geojson || isNaN(lat) || isNaN(lng)) return false;
  
  try {
    // Turf.js utiliza el orden [longitude, latitude]
    const p = point([Number(lng), Number(lat)]);
    
    let geometry = null;

    // Manejar diferentes estructuras de GeoJSON
    if (geojson.type === 'FeatureCollection' && geojson.features.length > 0) {
      geometry = geojson.features[0].geometry;
    } else if (geojson.type === 'Feature') {
      geometry = geojson.geometry;
    } else if (geojson.type === 'GeometryCollection' && geojson.geometries.length > 0) {
      // Caso detectado: el archivo dmq.geojson es una GeometryCollection
      geometry = geojson.geometries.find(g => g.type === 'Polygon' || g.type === 'MultiPolygon');
    } else {
      geometry = geojson;
    }

    if (!geometry || !['Polygon', 'MultiPolygon'].includes(geometry.type)) {
      console.warn('Geometría de geofence inválida o no soportada:', geometry?.type);
      return true; // Fallback permisivo
    }

    return booleanPointInPolygon(p, geometry);
  } catch (error) {
    console.error('Error en geofencing client-side:', error);
    return true; // Fallback permisivo ante error inesperado
  }
};
