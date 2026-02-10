import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface Insumo {
  id_insumo: number;
  nombre_insumo: string;
  cantidad_disponible?: number;
}

export interface Ciudadano {
  id_ciudadano: string;
  cedula: string;
  nombre: string;
  apellido: string;
}

export interface Chofer {
  id_chofer: number;
  nombre: string;
  apellido: string;
  cedula: string;
  tipo_licencia?: string;
}

export interface DetallesVehiculo {
  marca: string;
  modelo: string;
  anio: number;
  color: string;
  numero_motor?: string;
  numero_serial?: string;
  numero_chasis?: string;
  kilometraje: number;
  combustible: string;
  numero_puertas?: number;
  numero_asientos?: number;
  observaciones?: string;
}

export interface Vehiculo {
  id_vehiculo: number;
  matricula: string;
  tipo_vehiculo: string;
  capacidad_carga: number;
  detalles?: DetallesVehiculo;
}

export interface Centro {
  id_institucion: number;
  nombre_institucion: string;
  tipo_institucion?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  status?: string;
}

/**
 * Obtener lista de insumos disponibles en inventario
 */
export const getInsumosDisponibles = async (): Promise<Insumo[]> => {
  const response = await fetch(`${API_BASE_URL}/retiros/inventario`, { credentials: 'include', headers: getAuthHeaders() });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Error al cargar insumos');
  }
  const data = await response.json();
  
  if (data.success) {
    return data.data;
  }
  throw new Error(data.message || 'Error al cargar insumos');
};

/**
 * Obtener lista de centros/instituciones (paginado)
 */
export const getCentros = async (): Promise<Centro[]> => {
  const response = await fetch(`${API_BASE_URL}/centros`, { credentials: 'include', headers: getAuthHeaders() });
  const data = await response.json();
  
  if (data.success) {
    return data.data;
  }
  return [];
};

/**
 * Obtener TODAS las instituciones/centros (sin paginación)
 */
export const getAllCentros = async (): Promise<Centro[]> => {
  const response = await fetch(`${API_BASE_URL}/instituciones-todas`, { credentials: 'include', headers: getAuthHeaders() });
  const data = await response.json();
  
  if (data.success) {
    // Normalizar las claves a minúsculas para consistencia
    return data.data.map((item: any) => ({
      id_institucion: item.ID_INSTITUCION || item.id_institucion,
      nombre_institucion: item.NOMBRE_INSTITUCION || item.nombre_institucion,
      tipo_institucion: item.TIPO_INSTITUCION || item.tipo_institucion,
      direccion: item.DIRECCION || item.direccion,
      telefono: item.TELEFONO || item.telefono,
      email: item.EMAIL || item.email,
      status: item.STATUS || item.status
    }));
  }
  return [];
};

/**
 * Obtener almacén asignado a una institución (centro)
 */
export const getAlmacenPorInstitucion = async (institucionId: number) => {
  const response = await fetch(`${API_BASE_URL}/almacenes-by-institucion/${institucionId}`, { credentials: 'include', headers: getAuthHeaders() });
  if (!response.ok) {
    const text = await response.text();
    try {
      const json = JSON.parse(text);
      throw new Error(json.message || text || 'No se encontró almacén');
    } catch {
      throw new Error(text || 'No se encontró almacén');
    }
  }
  const data = await response.json();
  if (data.success && data.data) return data.data;
  throw new Error(data.message || 'No se encontró almacén');
};

/**
 * Buscar ciudadano por cédula
 * @param tipo V o E (nacionalidad)
 * @param cedula Número de cédula sin prefijo
 */
export const buscarCiudadano = async (tipo: string, cedula: string): Promise<Ciudadano> => {
  if (!cedula || cedula.length < 7) {
    throw new Error('La cédula debe tener al menos 7 dígitos');
  }
  
  // Formatear: tipo + cedula (ej: V30429913 o V25678901)
  // El backend intentará con y sin cero automáticamente
  const cedulaFormateada = `${tipo}${cedula}`;
  
  const url = `${API_BASE_URL}/ciudadanos/buscar/${cedulaFormateada}`;
  
  const response = await fetch(url, { credentials: 'include', headers: getAuthHeaders() });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Error al buscar ciudadano');
  }
  const data = await response.json();
  if (data.success && data.data) {
    return data.data;
  }
  throw new Error(data.message || 'No se encontró un ciudadano con esa cédula');
};

/**
 * Buscar chofer por cédula
 * @param tipo V o E (nacionalidad)
 * @param cedula Número de cédula sin prefijo
 */
export const buscarChofer = async (tipo: string, cedula: string): Promise<Chofer> => {
  if (!cedula || cedula.length < 7) {
    throw new Error('La cédula debe tener al menos 7 dígitos');
  }
  
  // Formatear: tipo + cedula (ej: V30429913 o V25678901)
  // El backend intentará con y sin cero automáticamente
  const cedulaFormateada = `${tipo}${cedula}`;
  
  const response = await fetch(`${API_BASE_URL}/choferes/buscar/${cedulaFormateada}`, { credentials: 'include', headers: getAuthHeaders() });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Error al buscar chofer');
  }
  const data = await response.json();
  
  if (data.success && data.data) {
    return data.data;
  }
  throw new Error('No se encontró un chofer con esa cédula');
};

/**
 * Buscar vehículo por placa
 */
export const buscarVehiculo = async (placa: string): Promise<Vehiculo> => {
  if (!placa) {
    throw new Error('Debe ingresar una placa');
  }
  
  const response = await fetch(`${API_BASE_URL}/vehiculos/buscar/${placa}`, { credentials: 'include', headers: getAuthHeaders() });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Error al buscar vehículo');
  }
  const data = await response.json();
  
  if (data.success && data.data) {
    return data.data;
  }
  throw new Error('No se encontró un vehículo con esa placa');
};

/**
 * Crear un nuevo retiro
 */
export const crearRetiro = async (retiroData: any) => {
  const response = await fetch(`${API_BASE_URL}/retiros/wizard`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(retiroData)
  });
  
  if (!response.ok) {
    const text = await response.text();
    // intentar parsear JSON en caso de respuesta estructurada
    try {
      const json = JSON.parse(text);
      throw new Error(json.message || text || 'Error al crear el retiro');
    } catch {
      throw new Error(text || 'Error al crear el retiro');
    }
  }

  const data = await response.json();
  if (data.success) {
    return data;
  }
  throw new Error(data.message || 'Error al crear el retiro');
};

/**
 * Validar si una cédula está asociada a una institución específica
 */
export interface ValidacionCedulaInstitucion {
  success: boolean;
  valido: boolean;
  codigo?: string;
  mensaje: string;
  institucion_usuario?: {
    id: number;
    nombre: string;
  };
}

export const validarCedulaInstitucion = async (cedula: string, institucionId: number): Promise<ValidacionCedulaInstitucion> => {
  const response = await fetch(`${API_BASE_URL}/usuarios-institucion/validar-cedula-institucion`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      cedula,
      institucion_id: institucionId
    })
  });

  const data = await response.json();
  return data;
};
