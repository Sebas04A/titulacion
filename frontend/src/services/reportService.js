import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Servicio para la gestión de reportes y categorías.
 */
const reportService = {
  /**
   * Obtiene la lista de categorías dinámicas desde el backend.
   */
  async getCategories() {
    try {
      const response = await axios.get(`${API_URL}/reports/categories`);
      if (response.data) {
        localStorage.setItem('cached_categories', JSON.stringify(response.data));
      }
      return response.data;
    } catch (error) {
      console.warn('Network error or server offline. Using fallback categories.', error);
      
      const cached = localStorage.getItem('cached_categories');
      if (cached) {
        try {
          return JSON.parse(cached);
        } catch (e) {
          console.error('Error parsing cached categories:', e);
        }
      }
      
      // Hardcoded fallback list in case no cache exists
      return [
        {"id": 1, "nombre": "Seguridad (Robos/Asaltos)", "tipo": "negativa", "icono": "shield-alert", "color_hex": "#E53E3E", "descripcion": "Reportes relacionados con robos, asaltos o actividades sospechosas."},
        {"id": 2, "nombre": "Movilidad (Baches/Semáforos)", "tipo": "negativa", "icono": "traffic-cone", "color_hex": "#ED8936", "descripcion": "Problemas con vias, baches, semáforos dañados, etc."},
        {"id": 3, "nombre": "Infraestructura Dañada", "tipo": "negativa", "icono": "building-crack", "color_hex": "#A0AEC0", "descripcion": "Daños en parques, veredas, postes, o infraestructura pública."},
        {"id": 4, "nombre": "Eventos Comunitarios", "tipo": "positiva", "icono": "calendar-heart", "color_hex": "#48BB78", "descripcion": "Eventos organizados por la comunidad."},
        {"id": 5, "nombre": "Ferias Barriales", "tipo": "positiva", "icono": "store", "color_hex": "#4299E1", "descripcion": "Ferias, mercaditos y emprendimientos locales."},
        {"id": 6, "nombre": "Limpieza Comunitaria", "tipo": "positiva", "icono": "sparkles", "color_hex": "#38B2AC", "descripcion": "Iniciativas de limpieza y reciclaje en el barrio."}
      ];
    }
  },

  /**
   * Obtiene los reportes activos en formato GeoJSON.
   * @param {Object} options - Opciones de filtrado.
   * @param {Object} options.bounds - { n, s, e, w } para bounding box.
   * @param {Object} options.filters - { categories, timeRange, impactType }.
   */
  async getReportsGeoJSON(options = {}) {
    const { bounds, filters } = options;
    const params = new URLSearchParams();

    // Agregar bounds
    if (bounds) {
      if (bounds.n !== undefined) params.append('n', bounds.n);
      if (bounds.s !== undefined) params.append('s', bounds.s);
      if (bounds.e !== undefined) params.append('e', bounds.e);
      if (bounds.w !== undefined) params.append('w', bounds.w);
    }

    // Agregar filtros
    if (filters) {
      if (filters.categories && filters.categories.length > 0) {
        params.append('categories', filters.categories.join(','));
      }
      if (filters.timeRange) params.append('time_range', filters.timeRange);
      if (filters.impactType) params.append('impact_type', filters.impactType);
    }

    try {
      const response = await axios.get(`${API_URL}/reports/geojson`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching reports GeoJSON:', error);
      throw error;
    }
  },

  /**
   * Envía un nuevo reporte al servidor.
   * @param {FormData} formData - Debe incluir titulo, descripcion, category_id, lat, lng y foto.
   */
  async createReport(formData) {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(`${API_URL}/reports/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error creating report:', error);
      throw error;
    }
  },
  
  /**
   * Obtiene los detalles de un reporte específico.
   * Pasa el token de autenticación opcionalmente para soportar validación ciega (Mod6).
   */
  async getReportById(id) {
    const token = localStorage.getItem('token');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    try {
      const response = await axios.get(`${API_URL}/reports/${id}`, { headers });
      return response.data;
    } catch (error) {
      console.error(`Error fetching report ${id}:`, error);
      throw error;
    }
  },

  /**
   * Confirma un reporte vecinal (voto positivo).
   */
  async confirmReport(id) {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(`${API_URL}/reports/${id}/confirm`, null, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error(`Error confirming report ${id}:`, error);
      throw error;
    }
  },

  /**
   * Disputa un reporte vecinal (voto negativo).
   */
  async disputeReport(id) {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(`${API_URL}/reports/${id}/dispute`, null, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error(`Error disputing report ${id}:`, error);
      throw error;
    }
  },

  /**
   * Obtiene los reportes creados por el usuario autenticado.
   */
  async getMyReports() {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get(`${API_URL}/reports/mine`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching my reports:', error);
      throw error;
    }
  },

  /**
   * Elimina un reporte por su ID.
   */
  async deleteReport(id) {
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_URL}/reports/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      console.error(`Error deleting report ${id}:`, error);
      throw error;
    }
  },

  /**
   * Obtiene la lista paginada de comentarios de un reporte.
   */
  async getComments(reportId, skip = 0, limit = 20) {
    try {
      const response = await axios.get(`${API_URL}/reports/${reportId}/comments`, {
        params: { skip, limit }
      });
      return response.data;
    } catch (error) {
      console.error(`Error getting comments for report ${reportId}:`, error);
      throw error;
    }
  },

  /**
   * Envía un nuevo comentario (requiere autenticación).
   */
  async createComment(reportId, contenido) {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(`${API_URL}/reports/${reportId}/comments`, { contenido }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error(`Error creating comment for report ${reportId}:`, error);
      throw error;
    }
  }
};

export default reportService;
