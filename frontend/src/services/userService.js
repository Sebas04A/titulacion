import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const userService = {
  /**
   * Obtiene las estadísticas del perfil del usuario (antigüedad, reportes, reputación, insignias) (RF-7.1, RF-7.3).
   */
  async getProfileStats() {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No se encontró el token de autenticación');

    const response = await axios.get(`${API_URL}/users/profile-stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  }
};

export default userService;
