import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface Vehiculo {
  ID_VEHICULO?: number;
  id_vehiculo?: number;
  MATRICULA?: string;
  matricula?: string;
  TIPO_VEHICULO?: string;
  tipo_vehiculo?: string;
  CAPACIDAD_CARGA?: number;
  capacidad_carga?: number;
  STATUS?: string;
  status?: string;
}

export const vehiculosApi = {
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/vehiculos`, { headers: getAuthHeaders() });
    return response.data;
  },

  getAllPaginated: async (page: number = 1) => {
    const response = await axios.get(`${API_BASE_URL}/vehiculos?page=${page}`, { headers: getAuthHeaders() });
    return response.data;
  },

  create: async (vehiculo: Vehiculo) => {
    const response = await axios.post(`${API_BASE_URL}/vehiculos`, vehiculo, { headers: getAuthHeaders() });
    return response.data;
  },

  update: async (id: number, vehiculo: Vehiculo) => {
    const response = await axios.put(`${API_BASE_URL}/vehiculos/${id}`, vehiculo, { headers: getAuthHeaders() });
    return response.data;
  },

  delete: async (id: number) => {
    const response = await axios.delete(`${API_BASE_URL}/vehiculos/${id}`, { headers: getAuthHeaders() });
    return response.data;
  }
};
