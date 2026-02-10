import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface Inventario {
  ID_INVENTARIO: number;
  CANTIDAD: number;
  LOTE: string;
  FECHA_VENCIMIENTO: string;
  STATUS: string;
  FK_ID_ALMACEN: number;
  FK_ID_DETALLE_ALMACEN?: number;
  FK_ID_INSUMO: number;
  FK_ID_PROVEEDOR: number;
  NOMBRE_ALMACEN?: string;
  NOMBRE_INSUMO?: string;
  NOMBRE_PROVEEDOR?: string;
  AREA_DEPOSITO?: string;
  NIVEL_PISO?: string;
  RACK?: string;
  PASILLO?: string;
}

export interface InventarioCreateData {
  cantidad: number;
  lote: string;
  fecha_vencimiento: string;
  fk_id_almacen: number;
  fk_id_detalle_almacen?: number;
  fk_id_insumo: number;
  fk_id_proveedor: number;
}

export interface InventarioUpdateData {
  cantidad: number;
  lote: string;
  fecha_vencimiento: string;
  fk_id_detalle_almacen?: number;
  fk_id_insumo: number;
  fk_id_proveedor: number;
}

const normalizeData = (data: any): Inventario => {
  return {
    ID_INVENTARIO: data.id_inventario || data.ID_INVENTARIO,
    CANTIDAD: data.cantidad || data.CANTIDAD,
    LOTE: data.lote || data.LOTE,
    FECHA_VENCIMIENTO: data.fecha_vencimiento || data.FECHA_VENCIMIENTO,
    STATUS: data.status || data.STATUS,
    FK_ID_ALMACEN: data.fk_id_almacen || data.FK_ID_ALMACEN,
    FK_ID_INSUMO: data.fk_id_insumo || data.FK_ID_INSUMO,
    FK_ID_PROVEEDOR: data.fk_id_proveedor || data.FK_ID_PROVEEDOR,
    NOMBRE_ALMACEN: data.nombre_almacen || data.NOMBRE_ALMACEN,
    NOMBRE_INSUMO: data.nombre_insumo || data.NOMBRE_INSUMO,
    NOMBRE_PROVEEDOR: data.nombre_proveedor || data.NOMBRE_PROVEEDOR,
    AREA_DEPOSITO: data.area_deposito || data.AREA_DEPOSITO,
    NIVEL_PISO: data.nivel_piso || data.NIVEL_PISO,
    RACK: data.rack || data.RACK,
    PASILLO: data.pasillo || data.PASILLO,
  };
};

export const inventarioApi = {
  getByAlmacen: async (almacenId: number): Promise<{ success: boolean; data: Inventario[] }> => {
    const response = await axios.get(`${API_BASE_URL}/inventario?almacen_id=${almacenId}`, { headers: getAuthHeaders() });
    return {
      success: response.data.success,
      data: response.data.data.map(normalizeData),
    };
  },

  create: async (data: InventarioCreateData): Promise<{ success: boolean; message: string; id: number }> => {
    const response = await axios.post(`${API_BASE_URL}/inventario`, data, { headers: getAuthHeaders() });
    return response.data;
  },

  update: async (id: number, data: InventarioUpdateData): Promise<{ success: boolean; message: string }> => {
    const response = await axios.put(`${API_BASE_URL}/inventario/${id}`, data, { headers: getAuthHeaders() });
    return response.data;
  },

  delete: async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await axios.delete(`${API_BASE_URL}/inventario/${id}`, { headers: getAuthHeaders() });
    return response.data;
  },

  getInsumos: async (): Promise<any[]> => {
    // Usar el endpoint que retorna todos los insumos disponibles (sin filtrar por almacén)
    const response = await axios.get(`${API_BASE_URL}/insumos/available`, { headers: getAuthHeaders() });
    return response.data.data || response.data;
  },

  getProveedores: async (): Promise<any[]> => {
    const response = await axios.get(`${API_BASE_URL}/proveedores`);
    return response.data.data || response.data;
  },
};
