import axios from 'axios';

import { API_BASE_URL } from '../config/api';

export interface Proveedor {
  id_proveedor?: number;
  ID_PROVEEDOR?: number;
  nombre_proveedor?: string;
  NOMBRE_PROVEEDOR?: string;
  telefono?: string;
  TELEFONO?: string;
  fecha_registro?: string;
  FECHA_REGISTRO?: string;
  fk_id_tipo_proveedor?: number;
  FK_ID_TIPO_PROVEEDOR?: number;
  nombre_tipo?: string;
  NOMBRE_TIPO?: string;
}

export interface TipoProveedor {
  id_tipo_proveedor?: number;
  ID_TIPO_PROVEEDOR?: number;
  nombre_tipo?: string;
  NOMBRE_TIPO?: string;
}

export const proveedoresApi = {
  // Obtener todos los proveedores
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/proveedores`);
    return response.data;
  },

  // Obtener proveedores con paginación
  getAllPaginated: async (page: number = 1) => {
    const response = await axios.get(`${API_BASE_URL}/proveedores?page=${page}`);
    return response.data;
  },

  // Crear proveedor
  create: async (data: Partial<Proveedor>) => {
    const response = await axios.post(`${API_BASE_URL}/proveedores`, data);
    return response.data;
  },

  // Actualizar proveedor
  update: async (id: number, data: Partial<Proveedor>) => {
    const response = await axios.put(`${API_BASE_URL}/proveedores/${id}`, data);
    return response.data;
  },

  // Eliminar proveedor (soft delete)
  delete: async (id: number) => {
    const response = await axios.delete(`${API_BASE_URL}/proveedores/${id}`);
    return response.data;
  },

  // Obtener tipos de proveedores
  getTipos: async () => {
    const response = await axios.get(`${API_BASE_URL}/proveedores/tipos`);
    return response.data;
  }
};
