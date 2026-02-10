import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface Transferencia {
  id_transferencia: number;
  fk_id_retiro: number;
  fk_almacen_origen: number;
  fk_almacen_destino: number | null;
  fk_id_insumo?: number;
  cantidad: number;
  estado: 'PENDIENTE' | 'EN_TRANSITO' | 'APROBADA' | 'RECHAZADA';
  fecha_envio: string;
  fecha_recepcion?: string;
  fecha_creacion: string;
  almacen_origen: string;
  nombre_insumo: string;
  tipo_insumo?: string;
  fecha_movimiento: string;
  nota_entrega: string;
  observacion?: string;
  institucion_origen?: string;
  institucion_destino?: string;
  observacion_receptor?: string;
  // Campos para lotes agrupados
  cantidad_total?: number;
  cantidad_insumos?: number;
  detalle_insumos?: string;
}

export const transferenciasApi = {
  // Obtener todas las transferencias (filtradas por almacén del usuario en backend)
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/transferencias-pendientes`, { headers: getAuthHeaders() });
    return response.data;
  },

  // Obtener transferencias por institución
  getByInstitucion: async (institucionId: number) => {
    const response = await axios.get(`${API_BASE_URL}/transferencias-pendientes/institucion/${institucionId}`, { headers: getAuthHeaders() });
    return response.data;
  },

  // Obtener transferencias por almacén destino
  getByAlmacenDestino: async (almacenId: number) => {
    const response = await axios.get(`${API_BASE_URL}/transferencias-pendientes/almacen/${almacenId}`, { headers: getAuthHeaders() });
    return response.data;
  },

  // Aprobar transferencia (individual - DEPRECATED)
  aprobar: async (id: number, observacion?: string) => {
    const response = await axios.post(`${API_BASE_URL}/transferencias-pendientes/${id}/aprobar`, {
      observacion: observacion || 'Aprobado'
    }, { headers: getAuthHeaders() });
    return response.data;
  },

  // Aprobar transferencia CON inventario en una sola transacción (RECOMENDADO)
  aprobarConInventario: async (id: number, observacion?: string, fk_id_detalle_almacen?: number | null) => {
    const response = await axios.post(`${API_BASE_URL}/transferencias-pendientes/${id}/aprobar-con-inventario`, {
      observacion: observacion || 'Mercancía recibida correctamente',
      fk_id_detalle_almacen: fk_id_detalle_almacen || null
    }, { headers: getAuthHeaders() });
    return response.data;
  },

  // Aprobar un lote completo de transferencias
  aprobarLote: async (nota_entrega: string, observacion?: string, fk_id_detalle_almacen?: number) => {
    const response = await axios.post(`${API_BASE_URL}/transferencias-pendientes/aprobar-lote`, {
      nota_entrega,
      observacion: observacion || 'Lote recibido correctamente',
      fk_id_detalle_almacen: fk_id_detalle_almacen || null
    }, { headers: getAuthHeaders() });
    return response.data;
  },

  // Rechazar transferencia (individual - DEPRECATED)
  rechazar: async (id: number, observacion: string) => {
    const response = await axios.post(`${API_BASE_URL}/transferencias-pendientes/${id}/rechazar`, {
      observacion
    }, { headers: getAuthHeaders() });
    return response.data;
  },

  // Rechazar un lote completo de transferencias
  rechazarLote: async (nota_entrega: string, observacion: string) => {
    const response = await axios.post(`${API_BASE_URL}/transferencias-pendientes/rechazar-lote`, {
      nota_entrega,
      observacion
    }, { headers: getAuthHeaders() });
    return response.data;
  },

  // Agregar inventario desde transferencia aprobada
  agregarInventario: async (id_transferencia: number, fk_id_detalle_almacen?: number) => {
    const response = await axios.post(`${API_BASE_URL}/transferencias-pendientes/agregar-inventario`, {
      id_transferencia,
      fk_id_detalle_almacen
    }, { headers: getAuthHeaders() });
    return response.data;
  }
};
