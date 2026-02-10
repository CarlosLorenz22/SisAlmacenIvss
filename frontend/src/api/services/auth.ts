import { API_BASE_URL } from '../../config/api';

const BASE_URL = API_BASE_URL.replace('/api', '');

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expires_in: number;
  user: {
    id: number;
    cedula: string;
    username: string;
    email: string;
    rol: {
      id: number;
      nombre: string;
    };
    almacen: {
      id: number;
      nombre: string;
    } | null;
    institucion?: {
      id: number;
      nombre: string;
    } | null;
    farmacia?: {
      id: number;
      nombre: string;
    } | null;
    fk_id_almacen?: number;
    nombre_almacen?: string;
    fk_id_institucion?: number;
    nombre_institucion?: string;
    fk_id_farmacia?: number;
    nombre_farmacia?: string;
    user_type?: 'almacen' | 'institucion' | 'farmacia';
  };
}

export interface RenewTokenResponse {
  token: string;
  expires_in: number;
}

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const res = await fetch(`${BASE_URL}/api/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    credentials: 'include', // ✅ CRÍTICO: Recibir cookie HttpOnly
    body: JSON.stringify(credentials),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'Error al iniciar sesión');
  }

  const data = await res.json();
  // Ya NO guardar token en localStorage - está en cookie HttpOnly
  return data;
}

export async function renewToken(token: string): Promise<RenewTokenResponse> {
  const res = await fetch(`${BASE_URL}/api/renew-token`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
    },
    credentials: 'include', // ✅ Enviar cookie automáticamente
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'No se puede renovar el token');
  }

  return await res.json();
}

export async function logout(token: string): Promise<void> {
  await fetch(`${BASE_URL}/api/logout`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
    },
    credentials: 'include', //  Enviar cookie para eliminarla
  });
  // Ya no hay token en localStorage
}

export async function getMe(token: string) {
  const res = await fetch(`${BASE_URL}/api/me`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
    credentials: 'include', //  CRÍTICO: Enviar cookie HttpOnly
  });

  if (!res.ok) {
    throw new Error('Token inválido');
  }

  return await res.json();
}
