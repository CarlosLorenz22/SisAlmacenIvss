/**
 * Utilidad para normalizar datos de Oracle
 * 
 * Oracle puede devolver columnas en minúsculas o mayúsculas dependiendo del driver.
 * Este helper convierte todas las keys a MAYÚSCULAS para consistencia en el frontend.
 */

/**
 * Normaliza un objeto convirtiendo todas sus keys a MAYÚSCULAS (recursivo)
 * @param obj Objeto a normalizar
 * @returns Objeto con keys en MAYÚSCULAS
 */
export function normalizeToUpperCase<T>(obj: T): T {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(item => normalizeToUpperCase(item)) as T;
  
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    // Recursivamente normalizar objetos anidados
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      normalized[key.toUpperCase()] = normalizeToUpperCase(value);
    } else if (Array.isArray(value)) {
      normalized[key.toUpperCase()] = value.map(item => 
        item && typeof item === 'object' ? normalizeToUpperCase(item) : item
      );
    } else {
      normalized[key.toUpperCase()] = value;
    }
  }
  return normalized as T;
}

/**
 * Normaliza un array de objetos convirtiendo todas las keys a MAYÚSCULAS
 * @param arr Array de objetos a normalizar
 * @returns Array con objetos normalizados
 */
export function normalizeArrayToUpperCase<T>(arr: T[]): T[] {
  if (!Array.isArray(arr)) return arr;
  return arr.map(item => normalizeToUpperCase(item));
}

/**
 * Normaliza datos de respuesta API (puede ser objeto o array)
 * @param data Datos de la API
 * @returns Datos normalizados con keys en MAYÚSCULAS
 */
export function normalizeApiResponse<T>(data: T | T[]): T | T[] {
  if (Array.isArray(data)) {
    return normalizeArrayToUpperCase(data);
  }
  return normalizeToUpperCase(data);
}
