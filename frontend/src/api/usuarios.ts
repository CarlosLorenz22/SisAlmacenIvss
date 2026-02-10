export interface Usuario {
  id_usuario: number;
  cedula: string;
  nombre_usuario: string;
  email: string;
  status: string;
  fk_id_rol: number;
  fk_id_almacen: number;
  fecha_creacion?: string;
  rol?: {
    id_rol: number;
    nombre_rol: string;
  };
  almacen?: {
    id_almacen: number;
    nombre_almacen: string;
  };
}

export interface Rol {
  id_rol: number;
  nombre_rol: string;
}

export interface AlmacenSelect {
  id_almacen: number;
  nombre_almacen: string;
}

export interface CreateUsuarioData {
  cedula: string;
  nombre_usuario: string;
  email: string;
  clave: string;
  fk_id_rol: number;
  fk_id_almacen: number;
  status?: string;
}

export interface UpdateUsuarioData {
  cedula?: string;
  nombre_usuario?: string;
  email?: string;
  clave?: string;
  fk_id_rol?: number;
  fk_id_almacen?: number;
  status?: string;
}

import { API_BASE_URL } from '../config/api';

const getHeaders = (opts?: { json?: boolean }) => {
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || localStorage.getItem('access_token');
  const headers: Record<string, string> = {
    'Accept': 'application/json',
  };
  if (opts?.json !== false) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

export const usuariosApi = {
  getAll: async (): Promise<Usuario[]> => {
    const response = await fetch(`${API_BASE_URL}/usuarios-almacen`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Error al obtener usuarios');
    const data = await response.json();
    return data.data || data;
  },

  getAllPaginated: async (page: number = 1): Promise<{ data: Usuario[], pagination: any }> => {
    const response = await fetch(`${API_BASE_URL}/usuarios-almacen?page=${page}`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Error al obtener usuarios');
    const data = await response.json();
    return {
      data: data.data || [],
      pagination: data.pagination || { current_page: 1, per_page: 10, total: 0, last_page: 1 }
    };
  },

  getById: async (id: number): Promise<Usuario> => {
    const response = await fetch(`${API_BASE_URL}/usuarios-almacen/${id}`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Error al obtener usuario');
    const data = await response.json();
    return data.data || data;
  },

  getRoles: async (): Promise<Rol[]> => {
    const response = await fetch(`${API_BASE_URL}/usuarios-almacen/roles`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Error al obtener roles');
    const data = await response.json();
    return data.data || data;
  },

  getAlmacenes: async (): Promise<AlmacenSelect[]> => {
    const response = await fetch(`${API_BASE_URL}/usuarios-almacen/almacenes`, {
      headers: getHeaders(),
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Error al obtener almacenes');
    const data = await response.json();
    return data.data || data;
  },

  create: async (data: CreateUsuarioData) => {
    const response = await fetch(`${API_BASE_URL}/usuarios-almacen`, {
      method: 'POST',
      headers: getHeaders(),
      credentials: 'include',
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      const errorMessage = responseData?.message || 'Error al crear usuario';
      const errors = responseData?.errors;

      // Caso específico: cédula duplicada
      if (errorMessage.toLowerCase().includes('cedula') || errorMessage.toLowerCase().includes('duplicate') || errorMessage.toLowerCase().includes('unique')) {
        throw new Error('Ya existe un usuario registrado con esta cédula de identidad');
      }

      if (errors) {
        const errorList = Object.values(errors).flat().join(', ');
        throw new Error(`${errorMessage}: ${errorList}`);
      }

      throw new Error(errorMessage);
    }

    return responseData.data || responseData;
  },

  update: async (id: number, data: UpdateUsuarioData) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(`${API_BASE_URL}/usuarios-almacen/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const responseData = await response.json();

      if (!response.ok) {
        const errorMessage = responseData?.message || 'Error al actualizar usuario';
        const errors = responseData?.errors;

        if (errors) {
          const errorList = Object.values(errors).flat().join(', ');
          throw new Error(`${errorMessage}: ${errorList}`);
        }

        throw new Error(errorMessage);
      }

      return responseData.data || responseData;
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
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(`${API_BASE_URL}/usuarios-almacen/${id}`, {
        method: 'DELETE',
        headers: getHeaders({ json: false }),
        credentials: 'include',
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = 'Error al eliminar usuario';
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
  }
};
