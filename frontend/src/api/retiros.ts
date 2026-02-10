import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface Retiro {
  ID_MOVIMIENTO_RETIRO?: number;
  id_movimiento_retiro?: number;
  CANTIDAD?: number;
  cantidad?: number;
  CANTIDAD_TOTAL?: number;
  cantidad_total?: number;
  CANTIDAD_INSUMOS?: number;
  cantidad_insumos?: number;
  DETALLE_INSUMOS?: string;
  detalle_insumos?: string;
  FECHA_MOVIMIENTO?: string;
  fecha_movimiento?: string;
  OBSERVACION?: string;
  observacion?: string;
  NOTA_ENTREGA?: string;
  nota_entrega?: string;
  ESTADO?: string;
  estado?: string;
  ESTADO_TRANSFERENCIA?: string;
  estado_transferencia?: string;
  OBSERVACION_RECEPTOR?: string;
  observacion_receptor?: string;
  FECHA_CREACION?: string;
  fecha_creacion?: string;
  FK_ID_INSUMO?: number;
  fk_id_insumo?: number;
  FK_ID_PROVEEDOR?: number;
  fk_id_proveedor?: number;
  FK_INSTITUCION?: number;
  fk_institucion?: number;
  FK_ID_INSTITUCION?: number;
  fk_id_institucion?: number;
  FK_ID_VEHICULO?: number;
  fk_id_vehiculo?: number;
  FK_ID_CIUDADANO?: string;
  fk_id_ciudadano?: string;
  FK_ID_CHOFER?: number;
  fk_id_chofer?: number;
  VA_A_CENTRO?: number | string;
  va_a_centro?: number | string;
  NOMBRE_INSUMO?: string;
  nombre_insumo?: string;
  NOMBRE_PROVEEDOR?: string;
  nombre_proveedor?: string;
  MATRICULA?: string;
  matricula?: string;
  TIPO_VEHICULO?: string;
  tipo_vehiculo?: string;
  CAPACIDAD_CARGA?: number;
  capacidad_carga?: number;
  NOMBRE_CHOFER?: string;
  nombre_chofer?: string;
  CEDULA_CHOFER?: string;
  cedula_chofer?: string;
  NOMBRE_CIUDADANO?: string;
  nombre_ciudadano?: string;
  NOMBRE_INSTITUCION?: string;
  nombre_institucion?: string;
  VEHICULO_MARCA?: string;
  vehiculo_marca?: string;
  VEHICULO_MODELO?: string;
  vehiculo_modelo?: string;
  VEHICULO_ANIO?: number;
  vehiculo_anio?: number;
  VEHICULO_COLOR?: string;
  vehiculo_color?: string;
  NUMERO_MOTOR?: string;
  numero_motor?: string;
  NUMERO_SERIAL?: string;
  numero_serial?: string;
  NUMERO_CHASIS?: string;
  numero_chasis?: string;
  KILOMETRAJE?: number;
  kilometraje?: number;
  COMBUSTIBLE?: string;
  combustible?: string;
  NUMERO_PUERTAS?: number;
  numero_puertas?: number;
  NUMERO_ASIENTOS?: number;
  numero_asientos?: number;
}

export interface Insumo {
  ID_INSUMO?: number;
  id_insumo?: number;
  NOMBRE_INSUMO?: string;
  nombre_insumo?: string;
}

export interface Proveedor {
  ID_PROVEEDOR?: number;
  id_proveedor?: number;
  NOMBRE_PROVEEDOR?: string;
  nombre_proveedor?: string;
}

export interface Vehiculo {
  ID_VEHICULO?: number;
  id_vehiculo?: number;
  MATRICULA?: string;
  matricula?: string;
}

export interface Ciudadano {
  id_ciudadano: number;
  cedula: string;
  nombre: string;
  apellido: string;
}

export interface Chofer {
  id_chofer: number;
  nombre_chofer: string;
  cedula: string;
}

export interface Centro {
  id_institucion: number;
  nombre_institucion: string;
}

export interface InsumoInventario {
  id_insumo: number;
  nombre_insumo: string;
  cantidad_disponible: number;
}

export const retirosApi = {
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/retiros`, { headers: getAuthHeaders() });
    return response.data;
  },

  create: async (retiro: Retiro) => {
    const response = await axios.post(`${API_BASE_URL}/retiros`, retiro, { headers: getAuthHeaders() });
    return response.data;
  },

  createWizard: async (retiroData: any) => {
    const response = await axios.post(`${API_BASE_URL}/retiros/wizard`, retiroData, { headers: getAuthHeaders() });
    return response.data;
  },

  update: async (id: number, retiro: Retiro) => {
    const response = await axios.put(`${API_BASE_URL}/retiros/${id}`, retiro, { headers: getAuthHeaders() });
    return response.data;
  },

  delete: async (id: number) => {
    const response = await axios.delete(`${API_BASE_URL}/retiros/${id}`, { headers: getAuthHeaders() });
    return response.data;
  },

  getInsumos: async () => {
    const response = await axios.get(`${API_BASE_URL}/retiros/insumos`, { headers: getAuthHeaders() });
    return response.data;
  },

  getInventario: async () => {
    const response = await axios.get(`${API_BASE_URL}/retiros/inventario`, { headers: getAuthHeaders() });
    return response.data;
  },

  getProveedores: async () => {
    const response = await axios.get(`${API_BASE_URL}/retiros/proveedores`, { headers: getAuthHeaders() });
    return response.data;
  },

  getVehiculos: async () => {
    const response = await axios.get(`${API_BASE_URL}/retiros/vehiculos`, { headers: getAuthHeaders() });
    return response.data;
  },

  buscarCiudadano: async (cedula: string) => {
    const response = await axios.get(`${API_BASE_URL}/ciudadanos/buscar/${cedula}`, { headers: getAuthHeaders() });
    return response.data;
  },

  buscarChofer: async (cedula: string) => {
    const response = await axios.get(`${API_BASE_URL}/choferes/buscar/${cedula}`, { headers: getAuthHeaders() });
    return response.data;
  },

  buscarVehiculo: async (placa: string) => {
    const response = await axios.get(`${API_BASE_URL}/vehiculos/buscar/${placa}`, { headers: getAuthHeaders() });
    return response.data;
  },

  getCentros: async () => {
    const response = await axios.get(`${API_BASE_URL}/centros`, { headers: getAuthHeaders() });
    return response.data;
  },

  cancelar: async (id: number) => {
    const response = await axios.post(`${API_BASE_URL}/retiros/${id}/cancelar`, {}, { headers: getAuthHeaders() });
    return response.data;
  },

  generarPDF: async (id: number) => {
    const response = await axios.get(`${API_BASE_URL}/retiros/${id}/pdf`, {
      responseType: 'blob',
      headers: getAuthHeaders(),
    });
    return response.data;
  }
};
