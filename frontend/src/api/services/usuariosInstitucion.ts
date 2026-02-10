import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../../config/api';

export interface UsuarioInstitucion {
  id_usuario: number;
  cedula: string;
  nombre_usuario: string;
  email: string;
  status: string;
  fecha_creacion?: string;
  fecha_modificacion?: string;
  rol?: {
    id: number;
    nombre_rol: string;
  };
  almacen?: {
    id: number;
    nombre_almacen: string;
  } | null;
  institucion?: {
    id: number;
    nombre_institucion: string;
  };
}

export interface Institucion {
  id_institucion: number;
  nombre_institucion: string;
  tipo_institucion?: string;
  direccion?: string;
  telefono?: string;
}

export interface CrearUsuarioInstitucionPayload {
  cedula: string;
  username: string;
  email: string;
  password: string;
  rolId: number;
  almacenId?: number | null;
  institucionId: number;
}

export interface ActualizarUsuarioInstitucionPayload {
  username: string;
  email: string;
  password?: string;
  rolId: number;
  almacenId?: number | null;
  institucionId: number;
}

// Obtener todos los usuarios de institución con paginación
export const fetchUsuariosInstitucion = async (page: number = 1): Promise<{ data: UsuarioInstitucion[], pagination: any }> => {
  const response = await axios.get(`${API_BASE_URL}/usuarios-institucion?page=${page}`, { headers: getAuthHeaders() });
  return {
    data: response.data.data || [],
    pagination: response.data.pagination || { current_page: 1, per_page: 10, total: 0, last_page: 1 }
  };
};

// Crear usuario de institución
export const createUsuarioInstitucion = async (payload: CrearUsuarioInstitucionPayload): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/usuarios-institucion`, payload, { headers: getAuthHeaders() });
  return response.data;
};

// Actualizar usuario de institución
export const updateUsuarioInstitucion = async (id: number, payload: ActualizarUsuarioInstitucionPayload): Promise<any> => {
  const response = await axios.put(`${API_BASE_URL}/usuarios-institucion/${id}`, payload, { headers: getAuthHeaders() });
  return response.data;
};

// Cambiar estado
export const changeStatusUsuarioInstitucion = async (id: number, status: string): Promise<any> => {
  const response = await axios.put(`${API_BASE_URL}/usuarios-institucion/${id}/status`, { status }, { headers: getAuthHeaders() });
  return response.data;
};

// Eliminar usuario
export const deleteUsuarioInstitucion = async (id: number): Promise<any> => {
  const response = await axios.delete(`${API_BASE_URL}/usuarios-institucion/${id}`, { headers: getAuthHeaders() });
  return response.data;
};

// Obtener instituciones
export const fetchInstituciones = async (): Promise<Institucion[]> => {
  // Traer todas las instituciones sin paginación
  const response = await axios.get(`${API_BASE_URL}/instituciones-todas`, { headers: getAuthHeaders() });
  return response.data.data;
};
