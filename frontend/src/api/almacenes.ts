export interface Almacen {
  ID_ALMACEN: number;
  NOMBRE_ALMACEN: string;
  FK_ID_TIPO: number;
  STATUS: string;
  FECHA_CREACION?: string;
  INSTITUCION?: string;
  institucion?: string;
  FK_ID_INSTITUCION?: number;
  institucion_id?: number;
  TIPO_ALMACEN?: {
    ID_TIPO_ALMACEN: number;
    NOMBRE_TIPO: string;
    DESCRIPCION?: string;
  };
}

export interface TipoAlmacen {
  ID_TIPO_ALMACEN: number;
  NOMBRE_TIPO?: string;
  DESCRIPCION?: string;
  // Alias en minúsculas para compatibilidad con Oracle
  id_tipo_almacen?: number;
  nombre_tipo?: string;
  descripcion?: string;
}

export interface CreateAlmacenData {
  NOMBRE_ALMACEN: string;
  FK_ID_TIPO: number;
  STATUS?: string;
  INSTITUCION?: string;
  FK_ID_INSTITUCION?: number;
}

export interface UpdateAlmacenData {
  NOMBRE_ALMACEN?: string;
  FK_ID_TIPO?: number;
  STATUS?: string;
}

// Asegura que el host coincida con el backend; usa 127.0.0.1 (Laragon) para evitar problemas CORS/hosts.
import { API_BASE_URL } from '../config/api';

const getHeaders = (opts?: { json?: boolean }) => {
  // Ya NO necesitamos token de localStorage - se envía en cookie HttpOnly
  const headers: Record<string, string> = {
    'Accept': 'application/json',
  };
  if (opts?.json !== false) headers['Content-Type'] = 'application/json';
  // Ya NO se incluye Authorization - la cookie se envía automáticamente
  return headers;
};

export const almacenesApi = {
  _normalize: (raw: any): Almacen => {
    // Oracle devuelve las relaciones en snake_case
    const tipoRaw = raw?.tipo_almacen || raw?.tipoAlmacen || raw?.TIPO_ALMACEN;
    
    return {
      ID_ALMACEN: raw?.ID_ALMACEN ?? raw?.id ?? raw?.id_almacen ?? raw?.ID ?? null,
      NOMBRE_ALMACEN: raw?.NOMBRE_ALMACEN ?? raw?.nombre ?? raw?.nombre_almacen ?? raw?.NOMBRE ?? '',
      FK_ID_TIPO: raw?.FK_ID_TIPO ?? raw?.fk_id_tipo ?? raw?.tipo ?? raw?.ID_TIPO_ALMACEN ?? null,
      STATUS: raw?.STATUS ?? raw?.status ?? raw?.ESTADO ?? '',
      FECHA_CREACION: raw?.FECHA_CREACION ?? raw?.fecha_creacion ?? raw?.created_at,
      INSTITUCION: raw?.INSTITUCION ?? raw?.institucion ?? raw?.NOMBRE_INSTITUCION ?? raw?.nombre_institucion ?? 'Sin institución',
      FK_ID_INSTITUCION: raw?.FK_ID_INSTITUCION ?? raw?.fk_id_institucion ?? raw?.id_institucion ?? null,
      institucion_id: raw?.FK_ID_INSTITUCION ?? raw?.fk_id_institucion ?? raw?.id_institucion ?? null,
      TIPO_ALMACEN: tipoRaw ? {
        ID_TIPO_ALMACEN: tipoRaw.ID_TIPO_ALMACEN || tipoRaw.id_tipo_almacen || tipoRaw.ID || tipoRaw.id,
        NOMBRE_TIPO: tipoRaw.NOMBRE_TIPO || tipoRaw.nombre_tipo || tipoRaw.NOMBRE || tipoRaw.nombre || 'Sin nombre',
        DESCRIPCION: tipoRaw.DESCRIPCION || tipoRaw.descripcion || tipoRaw.DESCRIPTION || tipoRaw.description
      } : undefined
    };
  },
  getAll: async (): Promise<Almacen[]> => {
    const protectedResp = await fetch(`${API_BASE_URL}/almacenes`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    if (protectedResp.ok) {
      const data = await protectedResp.json();
      const list = ((data as any).data ?? data) as any[];
      return Array.isArray(list) ? list.map(almacenesApi._normalize) : [];
    }

    // Si 401/403, Intento 2: endpoint público `/almacenes` (UsuarioController)
    if (protectedResp.status === 401 || protectedResp.status === 403) {
      const publicResp = await fetch(`${API_BASE_URL}/almacenes`, {
        headers: { 'Accept': 'application/json' },
        credentials: 'include',
      });
      if (!publicResp.ok) throw new Error('Error al obtener almacenes');
      const data = await publicResp.json();
      const list = ((data as any).data ?? data) as any[];
      return Array.isArray(list) ? list.map(almacenesApi._normalize) : [];
    }

    throw new Error('Error al obtener almacenes');
  },

  getAllPaginated: async (page: number = 1): Promise<{ data: Almacen[], pagination: any }> => {
    const protectedResp = await fetch(`${API_BASE_URL}/almacenes?page=${page}`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    if (protectedResp.ok) {
      const data = await protectedResp.json();
      return {
        data: ((data as any).data ?? []) as Almacen[],
        pagination: (data as any).pagination || { current_page: 1, per_page: 10, total: 0, last_page: 1 }
      };
    }

    throw new Error('Error al obtener almacenes');
  },

  getById: async (id: number): Promise<Almacen> => {
    const response = await fetch(`${API_BASE_URL}/almacenes/${id}`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Error al obtener almacén');
    const data = await response.json();
    const item = (data as any).data ?? data;
    return almacenesApi._normalize(item);
  },

  getTipos: async (): Promise<TipoAlmacen[]> => {
    const response = await fetch(`${API_BASE_URL}/almacenes-tipos`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Error al obtener tipos de almacén');
    }
    
    const data = await response.json();
    const tiposArray = data.data || data;
    
    // Normalizar las keys de Oracle (minúsculas) a mayúsculas
    const tiposNormalizados = Array.isArray(tiposArray) 
      ? tiposArray.map((tipo: any) => ({
          ID_TIPO_ALMACEN: tipo.ID_TIPO_ALMACEN || tipo.id_tipo_almacen || tipo.ID || tipo.id,
          NOMBRE_TIPO: tipo.NOMBRE_TIPO || tipo.nombre_tipo || tipo.NOMBRE || tipo.nombre,
          DESCRIPCION: tipo.DESCRIPCION || tipo.descripcion
        }))
      : [];
    
    return tiposNormalizados;
  },

  getInstituciones: async (): Promise<any[]> => {
    const response = await fetch(`${API_BASE_URL}/almacenes-instituciones`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Error al obtener instituciones');
    }
    
    const data = await response.json();
    const institucionesArray = data.data || data;
    
    return Array.isArray(institucionesArray) ? institucionesArray : [];
  },

  create: async (data: CreateAlmacenData) => {
    const response = await fetch(`${API_BASE_URL}/almacenes`, {
      method: 'POST',
      headers: getHeaders(),
      credentials: 'include',
      body: JSON.stringify(data),
    });
    
    const responseData = await response.json();
    
    if (response.status === 401) {
      throw new Error('No autorizado (login requerido)');
    }
    
    if (!response.ok) {
      // Extraer mensaje de error del backend
      const errorMessage = responseData?.message || responseData?.error || 'Error al crear almacén';
      const errors = responseData?.errors;
      
      if (errors) {
        // Si hay errores de validación, mostrarlos
        const errorList = Object.values(errors).flat().join(', ');
        throw new Error(`${errorMessage}: ${errorList}`);
      }
      
      throw new Error(errorMessage);
    }
    
    const item = responseData.data ?? responseData;
    return almacenesApi._normalize(item);
  },

  update: async (id: number, data: UpdateAlmacenData) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 segundos timeout
    
    try {
      const response = await fetch(`${API_BASE_URL}/almacenes/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      const responseData = await response.json();
      
      if (response.status === 401) {
        throw new Error('No autorizado (login requerido)');
      }
      
      if (!response.ok) {
        const errorMessage = responseData?.message || responseData?.error || 'Error al actualizar almacén';
        const errors = responseData?.errors;
        
        if (errors) {
          const errorList = Object.values(errors).flat().join(', ');
          throw new Error(`${errorMessage}: ${errorList}`);
        }
        
        throw new Error(errorMessage);
      }
      
      const item = responseData.data ?? responseData;
      return almacenesApi._normalize(item);
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('La operación tardó demasiado tiempo');
      }
      throw error;
    }
  },

  delete: async (id: number) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 segundos timeout
    
    try {
      const response = await fetch(`${API_BASE_URL}/almacenes/${id}`, {
        method: 'DELETE',
        headers: getHeaders({ json: false }),
        credentials: 'include',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.status === 401) {
        throw new Error('No autorizado (login requerido)');
      }
      
      if (!response.ok) {
        let errorMessage = 'Error al eliminar almacén';
        try {
          const responseData = await response.json();
          errorMessage = responseData?.message || responseData?.error || errorMessage;
        } catch {
          // Si no hay JSON, usar mensaje por defecto
        }
        throw new Error(errorMessage);
      }
      
      try {
        const result = await response.json();
        return result;
      } catch {
        return { ok: true };
      }
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('La operación tardó demasiado tiempo');
      }
      throw error;
    }
  },
};
