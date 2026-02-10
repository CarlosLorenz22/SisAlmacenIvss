/**
 * Configuración centralizada de la API
 * 
 * IMPORTANTE: Este es el ÚNICO archivo que necesitas modificar para cambiar
 * la URL del backend cuando subas a producción.
 */

// URL base del backend - CAMBIAR AQUÍ para producción
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

// Tiempos de expiración (deben coincidir con backend .env)
const JWT_EXPIRATION_MINUTES = 10; // Tiempo inicial del token
const JWT_RENEWAL_MINUTES = 10; // Tiempo adicional al renovar
const JWT_MAX_SESSION_MINUTES = 20; // Máximo total de sesión

export const API_CONFIG = {
  baseURL: API_BASE_URL,
  apiURL: `${API_BASE_URL}/api`,
  
  // Tiempos en milisegundos
  tokenExpiration: JWT_EXPIRATION_MINUTES * 60 * 1000,
  renewalExpiration: JWT_RENEWAL_MINUTES * 60 * 1000,
  maxSessionTime: JWT_MAX_SESSION_MINUTES * 60 * 1000,
  
  // Configuración de cookies
  withCredentials: true, // Siempre enviar cookies
  
  // Headers por defecto
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
};

export default API_CONFIG;
