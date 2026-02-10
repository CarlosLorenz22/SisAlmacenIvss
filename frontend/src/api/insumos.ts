import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface Insumo {
  ID_INSUMO: number;
  NOMBRE_INSUMO: string;
  STATUS: string;
  FECHA_VENCIMIENTO?: string;
  FK_ID_TIPO_INSUMO: number;
  NOMBRE_TIPO?: string;
  CANTIDAD_TOTAL?: number;
}

export interface InsumoCreateData {
  nombre_insumo: string;
  fk_id_tipo_insumo: number;
  fecha_vencimiento?: string;
}

export interface InsumoUpdateData {
  nombre_insumo: string;
  fk_id_tipo_insumo: number;
  fecha_vencimiento?: string;
}

const normalizeData = (data: any): Insumo => {
  return {
    ID_INSUMO: data.id_insumo || data.ID_INSUMO,
    NOMBRE_INSUMO: data.nombre_insumo || data.NOMBRE_INSUMO,
    STATUS: data.status || data.STATUS,
    FECHA_VENCIMIENTO: data.fecha_vencimiento || data.FECHA_VENCIMIENTO,
    FK_ID_TIPO_INSUMO: data.fk_id_tipo_insumo || data.FK_ID_TIPO_INSUMO,
    NOMBRE_TIPO: data.nombre_tipo || data.NOMBRE_TIPO,
    CANTIDAD_TOTAL: data.cantidad_total || data.CANTIDAD_TOTAL || 0,
  };
};

export const insumosApi = {
  getAll: async (): Promise<{ success: boolean; data: Insumo[] }> => {
    const response = await axios.get(`${API_BASE_URL}/insumos`, { headers: getAuthHeaders() });
    return {
      success: response.data.success,
      data: response.data.data.map(normalizeData),
    };
  },

  getByAlmacen: async (almacenId: number): Promise<{ success: boolean; data: Insumo[] }> => {
    const response = await axios.get(`${API_BASE_URL}/insumos?almacen_id=${almacenId}`, { headers: getAuthHeaders() });
    return {
      success: response.data.success,
      data: response.data.data.map(normalizeData),
    };
  },

  create: async (data: InsumoCreateData): Promise<{ success: boolean; message: string; id: number }> => {
    const response = await axios.post(`${API_BASE_URL}/insumos`, data, { headers: getAuthHeaders() });
    return response.data;
  },

  update: async (id: number, data: InsumoUpdateData): Promise<{ success: boolean; message: string }> => {
    const response = await axios.put(`${API_BASE_URL}/insumos/${id}`, data, { headers: getAuthHeaders() });
    return response.data;
  },

  delete: async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await axios.delete(`${API_BASE_URL}/insumos/${id}`, { headers: getAuthHeaders() });
    return response.data;
  },

  getTipos: async (): Promise<any[]> => {
    const response = await axios.get(`${API_BASE_URL}/insumos/tipos`, { headers: getAuthHeaders() });
    return response.data.data || response.data;
  },
};
