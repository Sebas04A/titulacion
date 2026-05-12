import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || 
  `${window.location.protocol}//${window.location.hostname}:8000/api`) + '/auth';

// Crear una instancia preconfigurada de axios
const apiClient = axios.create({
  baseURL: API_URL
});

// Traduce los mensajes de validación que Pydantic devuelve en inglés.
const PYDANTIC_TRANSLATIONS = {
  'string should have at least 8 characters': 'La contraseña debe tener al menos 8 caracteres.',
  'string should have at most 50 characters': 'La contraseña no puede superar los 50 caracteres.',
  'value is not a valid email address': 'El correo electrónico no es válido.',
  'field required': 'Este campo es obligatorio.',
  'none is not an allowed value': 'Este campo es obligatorio.',
  'ensure this value has at least 8 characters': 'La contraseña debe tener al menos 8 caracteres.',
  'ensure this value has at most 50 characters': 'La contraseña no puede superar los 50 caracteres.',
};

// Convierte el campo `detail` de FastAPI/Pydantic a string legible en español.
const parseDetail = (detail) => {
  if (!detail) return null;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((e) => {
        const raw = (e.msg || '').toLowerCase();
        return PYDANTIC_TRANSLATIONS[raw] || e.msg || 'Dato inválido.';
      })
      .join(' ');
  }
  return 'Ocurrió un error inesperado.';
};

// Interceptor de Respuestas
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 1. Manejo de Errores de Red (Backend Caído)
    if (!error.response) {
      error.isNetworkError = true;
      error.friendlyMessage = "No podemos conectar con los servidores en este momento. Revisa tu conexión o intenta más tarde.";

      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { variant: 'danger', title: 'Error de Red', message: error.friendlyMessage }
      }));
    }
    // 2. Normalizar el mensaje de error para todos los errores HTTP
    else {
      const detail = error.response?.data?.detail;
      if (detail) {
        error.friendlyMessage = parseDetail(detail);
      }

      // Manejo de Sesiones Expiradas (Ghost Session / 401)
      // Excluir endpoints de auth: un 401 allí significa credenciales inválidas, no token vencido
      if (error.response.status === 401) {
        const requestUrl = error.config?.url || '';
        const isAuthEndpoint = ['/login', '/register', '/google'].some(path => requestUrl.endsWith(path));

        if (!isAuthEndpoint) {
          localStorage.removeItem('token');
          window.dispatchEvent(new Event('auth:unauthorized'));
        }
      }
    }

    return Promise.reject(error);
  }
);

const authService = {
  register: async (userData) => {
    const response = await apiClient.post(`/register`, userData);
    if (response.data.access_token) {
       localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
  },

  login: async (credentials) => {
    const response = await apiClient.post(`/login`, credentials);
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
  },

  loginGoogle: async (idToken) => {
    const response = await apiClient.post(`/google`, { id_token: idToken });
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
  },

  getMe: async () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    const response = await apiClient.get(`/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
  },

  deleteAccount: async () => {
    const response = await apiClient.delete('/me');
    localStorage.removeItem('token');
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await apiClient.post('/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, new_password) => {
    const response = await apiClient.post('/reset-password', { token, new_password });
    return response.data;
  }
};

export default authService;
