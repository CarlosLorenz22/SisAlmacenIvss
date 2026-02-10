import API_CONFIG from './api.config';

/**
 * Configuración centralizada del API
 * IMPORTA desde api.config.ts - NO modificar aquí
 */
export const API_BASE_URL = API_CONFIG.apiURL;

/**
 * Helper para obtener headers de autenticación
 * NOTA: Con cookies HttpOnly, este helper ya no se usa para el token
 */
export const getAuthHeaders = (): Record<string, string> => {
  const user = localStorage.getItem('auth_user');
  
  const headers: Record<string, string> = {};
  
  // Agregar almacén del usuario si está disponible
  if (user) {
    try {
      const userData = JSON.parse(user);
      const almacenId = userData.almacen?.id || userData.fk_id_almacen;
      if (almacenId) {
        headers['X-Almacen-Id'] = String(almacenId);
      }
    } catch (e) {
      console.error('Error parsing user data:', e);
    }
  }
  
  return headers;
};
