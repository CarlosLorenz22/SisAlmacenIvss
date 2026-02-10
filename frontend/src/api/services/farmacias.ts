import axios from 'axios';
import { API_BASE_URL } from '../../config/api';

export interface Farmacia {
  id_farmacia: number;
  nombre_farmacia: string;
  codigo_farmacia?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  responsable?: string;
  status: string;
  fk_id_institucion: number;
  institucion?: {
    id_institucion: number;
    nombre_institucion: string;
  };
}

export interface UsuarioFarmacia {
  id_usuario_farmacia: number;
  cedula: string;
  nombre_usuario: string;
  email: string;
  status: string;
  fk_id_rol: number;
  fk_id_farmacia: number;
  rol?: {
    id_rol: number;
    nombre_rol: string;
  };
  farmacia?: Farmacia;
}

export interface CrearFarmaciaPayload {
  nombre_farmacia: string;
  codigo_farmacia?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  responsable?: string;
  fk_id_institucion: number;
}

export interface ActualizarFarmaciaPayload extends Partial<CrearFarmaciaPayload> {
  status?: string;
}

export interface CrearUsuarioFarmaciaPayload {
  cedula: string;
  nombre_usuario: string;
  email: string;
  password: string;
  fk_id_rol: number;
  fk_id_farmacia: number;
}

export interface ActualizarUsuarioFarmaciaPayload {
  nombre_usuario?: string;
  email?: string;
  password?: string;
  fk_id_rol?: number;
  fk_id_farmacia?: number;
  status?: string;
}

const getAuthHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
  'Accept': 'application/json',
});

// FARMACIAS
export const fetchFarmacias = async (page = 1): Promise<PaginationResponse<Farmacia>> => {
  const response = await axios.get(
    `${API_BASE_URL}/farmacias?page=${page}`,
    { headers: getAuthHeaders() }
  );
  return {
    data: response.data.data,
    pagination: response.data.pagination
  };
};

// Función auxiliar para obtener todas las farmacias sin paginación (para dropdowns)
export const fetchAllFarmacias = async (): Promise<Farmacia[]> => {
  const response = await axios.get(
    `${API_BASE_URL}/farmacias?per_page=1000`,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const fetchFarmaciaById = async (id: number): Promise<Farmacia> => {
  const response = await axios.get(
    `${API_BASE_URL}/farmacias/${id}`,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const createFarmacia = async (payload: CrearFarmaciaPayload): Promise<Farmacia> => {
  const response = await axios.post(
    `${API_BASE_URL}/farmacias`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const updateFarmacia = async (id: number, payload: ActualizarFarmaciaPayload): Promise<Farmacia> => {
  const response = await axios.put(
    `${API_BASE_URL}/farmacias/${id}`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const deleteFarmacia = async (id: number): Promise<void> => {
  await axios.delete(
    `${API_BASE_URL}/farmacias/${id}`,
    { headers: getAuthHeaders() }
  );
};

// Interfaz de paginación
export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

// USUARIOS FARMACIA
export const fetchUsuariosFarmacia = async (page = 1): Promise<PaginationResponse<UsuarioFarmacia>> => {
  const response = await axios.get(
    `${API_BASE_URL}/farmacias-usuarios?page=${page}`,
    { headers: getAuthHeaders() }
  );
  return {
    data: response.data.data,
    pagination: response.data.pagination
  };
};

export const fetchUsuarioFarmaciaById = async (id: number): Promise<UsuarioFarmacia> => {
  const response = await axios.get(
    `${API_BASE_URL}/farmacias-usuarios/${id}`,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const createUsuarioFarmacia = async (payload: CrearUsuarioFarmaciaPayload): Promise<UsuarioFarmacia> => {
  const response = await axios.post(
    `${API_BASE_URL}/farmacias-usuarios`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const updateUsuarioFarmacia = async (id: number, payload: ActualizarUsuarioFarmaciaPayload): Promise<UsuarioFarmacia> => {
  const response = await axios.put(
    `${API_BASE_URL}/farmacias-usuarios/${id}`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const deleteUsuarioFarmacia = async (id: number): Promise<void> => {
  await axios.delete(
    `${API_BASE_URL}/farmacias-usuarios/${id}`,
    { headers: getAuthHeaders() }
  );
};

// ALMACENES FARMACIA
export const fetchAlmacenesFarmacia = async (page = 1): Promise<any[]> => {
  const response = await axios.get(
    `${API_BASE_URL}/farmacias-almacenes?page=${page}`,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const createAlmacenFarmacia = async (payload: any): Promise<any> => {
  const response = await axios.post(
    `${API_BASE_URL}/farmacias-almacenes`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const updateAlmacenFarmacia = async (id: number, payload: any): Promise<any> => {
  const response = await axios.put(
    `${API_BASE_URL}/farmacias-almacenes/${id}`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const deleteAlmacenFarmacia = async (id: number): Promise<void> => {
  await axios.delete(
    `${API_BASE_URL}/farmacias-almacenes/${id}`,
    { headers: getAuthHeaders() }
  );
};

// SALIDAS FARMACIA
export const fetchSalidasFarmacia = async (page = 1): Promise<any[]> => {
  const response = await axios.get(
    `${API_BASE_URL}/farmacias-salidas?page=${page}`,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const createSalidaFarmacia = async (payload: any): Promise<any> => {
  const response = await axios.post(
    `${API_BASE_URL}/farmacias-salidas`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const updateSalidaFarmacia = async (id: number, payload: any): Promise<any> => {
  const response = await axios.put(
    `${API_BASE_URL}/farmacias-salidas/${id}`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data.data;
};

export const deleteSalidaFarmacia = async (id: number): Promise<void> => {
  await axios.delete(
    `${API_BASE_URL}/farmacias-salidas/${id}`,
    { headers: getAuthHeaders() }
  );
};
