/**
 * Wrapper de fetch que automáticamente incluye credentials: 'include'
 * Esto asegura que las cookies HttpOnly se envíen en todas las peticiones
 * 
 * USO: import { fetchWithAuth } from './fetchWithAuth';
 *      const response = await fetchWithAuth(url, options);
 */

// Guardar referencia al fetch original
const originalFetch = window.fetch;

/**
 * Fetch mejorado que siempre envía cookies
 */
export async function fetchWithAuth(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  // Merge de opciones asegurando que credentials siempre sea 'include'
  const enhancedInit: RequestInit = {
    ...init,
    credentials: 'include', // SIEMPRE enviar cookies
    headers: {
      'Accept': 'application/json',
      ...init?.headers,
    },
  };

  try {
    const response = await originalFetch(input, enhancedInit);
    
    // Silenciar errores 401 en consola - son normales cuando no hay sesión
    if (response.status === 401) {
      // No hacer console.error, simplemente retornar la respuesta
      // El código que llama a fetchWithAuth manejará el error
      return response;
    }
    
    return response;
  } catch (error) {
    // Errores de red u otros problemas
    throw error;
  }
}

/**
 * Sobrescribir fetch global para que siempre use credentials: 'include'
 * ADVERTENCIA: Esto afecta TODOS los fetch() en toda la aplicación
 */
export function patchGlobalFetch(): void {
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    return fetchWithAuth(input, init);
  };
}

export default fetchWithAuth;
