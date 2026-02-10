import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface Institucion {
  ID_INSTITUCION?: number;
  NOMBRE_INSTITUCION: string;
  TIPO_INSTITUCION?: string;
  DIRECCION?: string;
  TELEFONO?: string;
  EMAIL?: string;
  STATUS?: 'A' | 'I';
  FECHA_CREACION?: string;
  FECHA_MODIFICACION?: string;
}

// Normalizar respuesta de Oracle
const _normalize = (obj: any): any => {
  if (!obj) return obj;
  
  const normalized: any = {};
  Object.keys(obj).forEach(key => {
    const upperKey = key.toUpperCase();
    normalized[upperKey] = obj[key];
  });
  return normalized;
};

const institucionesApi = {
  // Obtener todas las instituciones
  getAll: async (): Promise<Institucion[]> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/instituciones`, { withCredentials: true });
      
      if (response.data.success) {
        return response.data.data.map(_normalize);
      }
      
      throw new Error(response.data.message || 'Error al obtener instituciones');
    } catch (error: any) {
      throw error.response?.data?.message || error.message || 'Error de conexión';
    }
  },

  // Obtener instituciones con paginación
  getAllPaginated: async (page: number = 1, perPage: number = 10): Promise<{ data: Institucion[], pagination: any }> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/instituciones?page=${page}&per_page=${perPage}`, { withCredentials: true });
      
      if (response.data.success) {
        return {
          data: response.data.data.map(_normalize),
          pagination: response.data.pagination || {
            current_page: 1,
            per_page: 10,
            total: response.data.data?.length || 0,
            last_page: 1
          }
        };
      }
      
      throw new Error(response.data.message || 'Error al obtener instituciones');
    } catch (error: any) {
      throw error.response?.data?.message || error.message || 'Error de conexión';
    }
  },

  // Obtener una institución por ID
  getById: async (id: number): Promise<Institucion> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/instituciones/${id}`, { withCredentials: true });
      
      if (response.data.success) {
        return _normalize(response.data.data);
      }
      
      throw new Error(response.data.message || 'Error al obtener la institución');
    } catch (error: any) {
      throw error.response?.data?.message || error.message || 'Error de conexión';
    }
  },

  // Crear nueva institución
  create: async (data: Institucion): Promise<Institucion> => {
    try {
      const response = await axios.post(`${API_BASE_URL}/instituciones`, data, { withCredentials: true });
      
      if (response.data.success) {
        return _normalize(response.data.data);
      }
      
      throw new Error(response.data.message || 'Error al crear la institución');
    } catch (error: any) {
      if (error.response?.data?.errors) {
        const errors = Object.values(error.response.data.errors).flat();
        throw errors.join(', ');
      }
      throw error.response?.data?.message || error.message || 'Error de conexión';
    }
  },

  // Actualizar institución existente
  update: async (id: number, data: Institucion): Promise<Institucion> => {
    try {
      const response = await axios.put(`${API_BASE_URL}/instituciones/${id}`, data, { withCredentials: true });
      
      if (response.data.success) {
        return _normalize(response.data.data);
      }
      
      throw new Error(response.data.message || 'Error al actualizar la institución');
    } catch (error: any) {
      if (error.response?.data?.errors) {
        const errors = Object.values(error.response.data.errors).flat();
        throw errors.join(', ');
      }
      throw error.response?.data?.message || error.message || 'Error de conexión';
    }
  },

  // Eliminar institución
  delete: async (id: number): Promise<void> => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/instituciones/${id}`, { withCredentials: true });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Error al eliminar la institución');
      }
    } catch (error: any) {
      throw error.response?.data?.message || error.message || 'Error de conexión';
    }
  }
};

export default institucionesApi;
