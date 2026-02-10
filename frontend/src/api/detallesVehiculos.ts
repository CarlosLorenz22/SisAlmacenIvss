import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

// API para gestión de detalles de vehículos
export interface DetalleVehiculo {
  id_detalle_vehiculo?: string;
  fk_matricula_vehiculo: string;
  marca: string;
  modelo: string;
  anio: number;
  color: string;
  numero_motor?: string;
  numero_serial?: string;
  numero_chasis?: string;
  kilometraje?: number;
  combustible?: string;
  numero_puertas?: number;
  numero_asientos?: number;
  observaciones?: string;
  status?: string;
  ID_DETALLE_VEHICULO?: string;
  FK_MATRICULA_VEHICULO?: string;
  MARCA?: string;
  MODELO?: string;
  ANIO?: number;
  COLOR?: string;
  NUMERO_MOTOR?: string;
  NUMERO_SERIAL?: string;
  NUMERO_CHASIS?: string;
  KILOMETRAJE?: number;
  COMBUSTIBLE?: string;
  NUMERO_PUERTAS?: number;
  NUMERO_ASIENTOS?: number;
  OBSERVACIONES?: string;
  STATUS?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export const detallesVehiculosApi = {
  getAll: async (): Promise<ApiResponse<DetalleVehiculo[]>> => {
    const response = await axios.get(`${API_BASE_URL}/detalles-vehiculos`, { headers: getAuthHeaders() });
    return response.data;
  },

  getAllPaginated: async (page: number = 1): Promise<any> => {
    const response = await axios.get(`${API_BASE_URL}/detalles-vehiculos?page=${page}`, { headers: getAuthHeaders() });
    return response.data;
  },

  getByMatricula: async (matricula: string): Promise<ApiResponse<DetalleVehiculo>> => {
    const response = await axios.get(`${API_BASE_URL}/detalles-vehiculos/matricula/${matricula}`, { headers: getAuthHeaders() });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<DetalleVehiculo>> => {
    const response = await axios.get(`${API_BASE_URL}/detalles-vehiculos/${id}`, { headers: getAuthHeaders() });
    return response.data;
  },

  create: async (data: DetalleVehiculo): Promise<ApiResponse<DetalleVehiculo>> => {
    const response = await axios.post(`${API_BASE_URL}/detalles-vehiculos`, data, { headers: getAuthHeaders() });
    return response.data;
  },

  update: async (id: string, data: DetalleVehiculo): Promise<ApiResponse<DetalleVehiculo>> => {
    const response = await axios.put(`${API_BASE_URL}/detalles-vehiculos/${id}`, data, { headers: getAuthHeaders() });
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await axios.delete(`${API_BASE_URL}/detalles-vehiculos/${id}`, { headers: getAuthHeaders() });
    return response.data;
  },
};
