import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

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
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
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
   */
  async getReportById(id) {
    try {
      const response = await axios.get(`${API_URL}/reports/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching report ${id}:`, error);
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
  }
};

export default reportService;
