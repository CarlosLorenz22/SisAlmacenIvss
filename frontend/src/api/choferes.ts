import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface Chofer {
  ID_CHOFER?: number;
  id_chofer?: number;
  CEDULA?: string;
  cedula?: string;
  PRIMER_NOMBRE?: string;
  primer_nombre?: string;
  SEGUNDO_NOMBRE?: string;
  segundo_nombre?: string;
  PRIMER_APELLIDO?: string;
  primer_apellido?: string;
  SEGUNDO_APELLIDO?: string;
  segundo_apellido?: string;
  SEXO?: string;
  sexo?: string;
  TIPO_LICENCIA?: string;
  tipo_licencia?: string;
  STATUS?: string;
  status?: string;
}

export const choferesApi = {
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/choferes`, { headers: getAuthHeaders() });
    return response.data;
  },

  getAllPaginated: async (page: number = 1) => {
    const response = await axios.get(`${API_BASE_URL}/choferes?page=${page}`, { headers: getAuthHeaders() });
    return response.data;
  },

  create: async (chofer: Chofer) => {
    const response = await axios.post(`${API_BASE_URL}/choferes`, chofer, { headers: getAuthHeaders() });
    return response.data;
  },

  update: async (id: number, chofer: Chofer) => {
    const response = await axios.put(`${API_BASE_URL}/choferes/${id}`, chofer, { headers: getAuthHeaders() });
    return response.data;
  },

  delete: async (id: number) => {
    const response = await axios.delete(`${API_BASE_URL}/choferes/${id}`, { headers: getAuthHeaders() });
    return response.data;
  }
};
