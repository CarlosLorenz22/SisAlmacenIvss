/**
 * Helper para fetch con cookies automáticas
 * Todas las peticiones al backend DEBEN usar credentials: 'include'
 */

interface FetchOptions extends RequestInit {
  headers?: HeadersInit;
}

/**
 * Wrapper de fetch que automáticamente incluye credentials
 */
export async function fetchWithCredentials(url: string, options: FetchOptions = {}): Promise<Response> {
  return fetch(url, {
    ...options,
    credentials: 'include', // ✅ SIEMPRE enviar cookies
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
  });
}

/**
 * GET request con cookies
 */
export async function get(url: string, options: FetchOptions = {}): Promise<Response> {
  return fetchWithCredentials(url, {
    ...options,
    method: 'GET',
  });
}

/**
 * POST request con cookies
 */
export async function post(url: string, data?: any, options: FetchOptions = {}): Promise<Response> {
  return fetchWithCredentials(url, {
    ...options,
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * PUT request con cookies
 */
export async function put(url: string, data?: any, options: FetchOptions = {}): Promise<Response> {
  return fetchWithCredentials(url, {
    ...options,
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * PATCH request con cookies
 */
export async function patch(url: string, data?: any, options: FetchOptions = {}): Promise<Response> {
  return fetchWithCredentials(url, {
    ...options,
    method: 'PATCH',
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * DELETE request con cookies
 */
export async function del(url: string, options: FetchOptions = {}): Promise<Response> {
  return fetchWithCredentials(url, {
    ...options,
    method: 'DELETE',
  });
}
