export interface DetalleAlmacen {
  ID_DETALLES: number;
  AREA_DEPOSITO: string;
  NIVEL_PISO: string;
  RACK: string;
  PASILLO: string;
  FK_ID_ALMACEN: number;
  FECHA_CREACION?: string;
  FECHA_MODIFICACION?: string;
  ALMACEN?: {
    ID_ALMACEN: number;
    NOMBRE_ALMACEN: string;
  };
}

export interface CreateDetalleAlmacenData {
  AREA_DEPOSITO: string;
  NIVEL_PISO: string;
  RACK: string;
  PASILLO: string;
  FK_ID_ALMACEN: number;
}

export interface UpdateDetalleAlmacenData {
  AREA_DEPOSITO: string;
  NIVEL_PISO: string;
  RACK: string;
  PASILLO: string;
}

import { API_BASE_URL } from '../config/api';

function getHeaders() {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
}

export const detallesAlmacenApi = {
  /**
   * Obtener detalles del almacén por ID de almacén
   */
  getByAlmacen: async (almacenId: number, esFarmacia: boolean = false): Promise<{ data: DetalleAlmacen[], has_details: boolean }> => {
    const url = esFarmacia 
      ? `${API_BASE_URL}/detalles-almacen?almacen_id=${almacenId}&es_farmacia=true`
      : `${API_BASE_URL}/detalles-almacen?almacen_id=${almacenId}`;
    
    const response = await fetch(url, {
      headers: getHeaders(),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Error al obtener detalles del almacén');
    }

    const result = await response.json();
    
    // Normalizar datos de Oracle
    const detallesNormalizados = (result.data || []).map((detalle: any) => ({
      ID_DETALLES: detalle.id_detalles || detalle.ID_DETALLES,
      AREA_DEPOSITO: detalle.area_deposito || detalle.AREA_DEPOSITO,
      NIVEL_PISO: detalle.nivel_piso || detalle.NIVEL_PISO,
      RACK: detalle.rack || detalle.RACK,
      PASILLO: detalle.pasillo || detalle.PASILLO,
      FK_ID_ALMACEN: detalle.fk_id_almacen || detalle.FK_ID_ALMACEN,
      FECHA_CREACION: detalle.fecha_creacion || detalle.FECHA_CREACION,
      FECHA_MODIFICACION: detalle.fecha_modificacion || detalle.FECHA_MODIFICACION,
      ALMACEN: detalle.almacen ? {
        ID_ALMACEN: detalle.almacen.id_almacen || detalle.almacen.ID_ALMACEN,
        NOMBRE_ALMACEN: detalle.almacen.nombre_almacen || detalle.almacen.NOMBRE_ALMACEN
      } : undefined
    }));

    return {
      data: detallesNormalizados,
      has_details: result.has_details || false
    };
  },

  /**
   * Crear nuevo detalle de almacén
   */
  create: async (data: CreateDetalleAlmacenData): Promise<DetalleAlmacen> => {
    const response = await fetch(`${API_BASE_URL}/detalles-almacen`, {
      method: 'POST',
      headers: getHeaders(),
      credentials: 'include',
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      const errorMessage = responseData?.message || responseData?.error || 'Error al crear detalle de almacén';
      throw new Error(errorMessage);
    }

    const detalle = responseData.data;
    return {
      ID_DETALLES: detalle.id_detalles || detalle.ID_DETALLES,
      AREA_DEPOSITO: detalle.area_deposito || detalle.AREA_DEPOSITO,
      NIVEL_PISO: detalle.nivel_piso || detalle.NIVEL_PISO,
      RACK: detalle.rack || detalle.RACK,
      PASILLO: detalle.pasillo || detalle.PASILLO,
      FK_ID_ALMACEN: detalle.fk_id_almacen || detalle.FK_ID_ALMACEN,
      FECHA_CREACION: detalle.fecha_creacion || detalle.FECHA_CREACION,
      FECHA_MODIFICACION: detalle.fecha_modificacion || detalle.FECHA_MODIFICACION,
      ALMACEN: detalle.almacen ? {
        ID_ALMACEN: detalle.almacen.id_almacen || detalle.almacen.ID_ALMACEN,
        NOMBRE_ALMACEN: detalle.almacen.nombre_almacen || detalle.almacen.NOMBRE_ALMACEN
      } : undefined
    };
  },

  /**
   * Actualizar detalle de almacén
   */
  update: async (id: number, data: UpdateDetalleAlmacenData): Promise<DetalleAlmacen> => {
    const response = await fetch(`${API_BASE_URL}/detalles-almacen/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      credentials: 'include',
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      const errorMessage = responseData?.message || responseData?.error || 'Error al actualizar detalle de almacén';
      throw new Error(errorMessage);
    }

    const detalle = responseData.data;
    return {
      ID_DETALLES: detalle.id_detalles || detalle.ID_DETALLES,
      AREA_DEPOSITO: detalle.area_deposito || detalle.AREA_DEPOSITO,
      NIVEL_PISO: detalle.nivel_piso || detalle.NIVEL_PISO,
      RACK: detalle.rack || detalle.RACK,
      PASILLO: detalle.pasillo || detalle.PASILLO,
      FK_ID_ALMACEN: detalle.fk_id_almacen || detalle.FK_ID_ALMACEN,
      FECHA_CREACION: detalle.fecha_creacion || detalle.FECHA_CREACION,
      FECHA_MODIFICACION: detalle.fecha_modificacion || detalle.FECHA_MODIFICACION,
      ALMACEN: detalle.almacen ? {
        ID_ALMACEN: detalle.almacen.id_almacen || detalle.almacen.ID_ALMACEN,
        NOMBRE_ALMACEN: detalle.almacen.nombre_almacen || detalle.almacen.NOMBRE_ALMACEN
      } : undefined
    };
  },

  /**
   * Eliminar detalle de almacén
   */
  delete: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/detalles-almacen/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
      credentials: 'include',
    });

    if (!response.ok) {
      const responseData = await response.json();
      const errorMessage = responseData?.message || responseData?.error || 'Error al eliminar detalle de almacén';
      throw new Error(errorMessage);
    }
  }
};
