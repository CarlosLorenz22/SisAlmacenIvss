import { API_BASE_URL } from '../../config/api';

export interface CrearUsuarioPayload {
  cedula: string;
  username: string;
  email: string;
  password: string;
  rolId: number;
  almacenId?: number | null;
  institucionId?: number | null;
}

export interface Rol {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface Almacen {
  id: number;
  nombre: string;
}

export async function fetchCiudadanoByCedula(cedula: string) {
  const url = `${API_BASE_URL}/ciudadano/${encodeURIComponent(cedula)}`;
  try {
    const res = await fetch(url, { 
      credentials: 'include', 
      headers: { 'Accept': 'application/json' } 
    });
    if (!res.ok) {
      const msg = await safeMessage(res);
      if (res.status === 404) {
        throw new Error('Ciudadano no encontrado en el sistema SIRA');
      }
      throw new Error(msg || `Error ${res.status}: No se pudo obtener datos del ciudadano`);
    }
    return await res.json();
  } catch (error: any) {
    // Si es un error de red (failed to fetch), dar mensaje más claro
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      throw new Error('Error de conexión: Verifique que el servidor esté corriendo');
    }
    throw error;
  }
}

export async function fetchRoles(): Promise<Rol[]> {
  const url = `${API_BASE_URL}/usuarios-almacen/roles?t=${Date.now()}`;
  const res = await fetch(url, { credentials: 'include', headers: { 
      'Accept': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache'
    } 
  });
  if (!res.ok) {
    throw new Error('Error obteniendo roles');
  }
  const response = await res.json();
  // El backend devuelve { success: true, data: [...] }
  // Mapear id_rol -> id y nombre_rol -> nombre
  return response.data.map((r: any) => ({
    id: parseInt(r.id_rol),
    nombre: r.nombre_rol,
    descripcion: r.descripcion || ''
  }));
}

export async function fetchAlmacenes(): Promise<any[]> {
  const url = `${API_BASE_URL}/almacenes-lista?t=${Date.now()}`;
  const res = await fetch(url, { credentials: 'include', headers: { 
      'Accept': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache'
    } 
  });
  if (!res.ok) {
    throw new Error('Error obteniendo almacenes');
  }
  const data = await res.json();
  // El backend devuelve array con: { id, ID_ALMACEN, nombre, NOMBRE_ALMACEN, FK_ID_TIPO, FK_ID_INSTITUCION }
  return data;
}

export async function createUsuarioAlmacen(payload: CrearUsuarioPayload) {
  const url = `${API_BASE_URL}/usuarios-almacen`;
  const body = {
    cedula: payload.cedula,
    nombre_usuario: payload.username,
    email: payload.email,
    clave: payload.password,
    fk_id_rol: payload.rolId,
    fk_id_almacen: payload.almacenId || null,
  };
  const res = await fetch(url, { credentials: 'include', method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const msg = await safeMessage(res);
    throw new Error(msg || 'Error creando usuario');
  }
  return await res.json();
}

async function safeMessage(res: Response) {
  try {
    const j = await res.json();
    return j?.message;
  } catch {
    return undefined;
  }
}
