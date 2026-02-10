import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface HistorialMovimiento {
  ID_HISTORIAL: number;
  ID_TRANSFERENCIA: number;
  FK_ID_RETIRO: number;
  FK_ALMACEN_ORIGEN: number;
  FK_ALMACEN_DESTINO: number | null;
  FK_ID_INSUMO: number;
  CANTIDAD: number;
  ESTADO: 'APROBADA' | 'RECHAZADA' | 'CANCELADO' | 'CANCELADA';
  FECHA_ENVIO: string | null;
  FECHA_RECEPCION: string | null;
  FECHA_MODIFICACION: string;
  OBSERVACION_RECEPTOR: string | null;
  NOTA_ENTREGA: string | null;
  FECHA_CREACION: string;
  ALMACEN_ORIGEN: string;
  ALMACEN_DESTINO: string;
  NOMBRE_INSUMO: string;
  TIPO_INSUMO: string;
  INSTITUCION_ORIGEN: string | null;
  INSTITUCION_DESTINO: string | null;
  TIPO_MOVIMIENTO: 'ENVIADA' | 'RECIBIDA';
}

export const historialMovimientosApi = {
  getAll: async (): Promise<{ success: boolean; data: HistorialMovimiento[] }> => {
    const response = await fetch(`${API_BASE_URL}/historial-movimientos`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    return {
      success: data.success,
      data: data.data || [],
    };
  },

  getById: async (id: number): Promise<{ success: boolean; data: HistorialMovimiento }> => {
    const response = await fetch(`${API_BASE_URL}/historial-movimientos/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    return data;
  },

  /**
   * Descargar PDF del movimiento (Orden de Salida)
   */
  descargarPDF: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/historial-movimientos/${id}/pdf`, {
      headers: getAuthHeaders(),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Error al descargar el PDF');
    }
    
    // Convertir la respuesta a blob y descargar
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orden_salida_${String(id).padStart(6, '0')}_${new Date().toISOString().slice(0, 10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};
