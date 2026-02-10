import axios from 'axios';
import API_CONFIG from './api.config';

/**
 * Configuración global de axios usando API_CONFIG centralizado
 */

axios.defaults.baseURL = API_CONFIG.baseURL;
axios.defaults.withCredentials = API_CONFIG.withCredentials;
axios.defaults.headers.common['Accept'] = API_CONFIG.headers.Accept;
axios.defaults.headers.common['Content-Type'] = API_CONFIG.headers['Content-Type'];

/**
 * Interceptor global para manejar errores 401 silenciosamente
 */
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    // Silenciar 401s - son normales cuando no hay sesión o expiró
    if (error.response?.status === 401) {
      return Promise.reject(error);
    }
    return Promise.reject(error);
  }
);

export default axios;
