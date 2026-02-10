import { API_BASE_URL } from '../../config/api';

export type CountResponse = { count: number };

async function fetchCount(url: string, token?: string): Promise<number> {
  const res = await fetch(`${API_BASE_URL}${url}`, {
    credentials: 'include', // IMPORTANTE: Enviar cookies
    headers: {
      'Accept': 'application/json',
      // Ya no necesitamos Authorization porque usamos cookies
    },
  });
  if (!res.ok) throw new Error(`Error al obtener ${url}`);
  const data = await res.json();
  if (typeof data?.count === 'number') return data.count;
  // fallback por si backend devuelve {total: n} o {data: {count}}
  if (typeof data?.total === 'number') return data.total;
  if (typeof data?.data?.count === 'number') return data.data.count;
  throw new Error(`Formato inesperado de respuesta en ${url}`);
}

// Admin master
export const getUsuariosRegistrados = (token?: string) => fetchCount('/usuarios/count', token);
export const getAlmacenesRegistrados = (token?: string) => fetchCount('/almacenes/count', token);
export const getUsuariosActivos = (token?: string) => fetchCount('/usuarios/activos/count', token);

// Encargado almacén principal
export const getInstitucionesRegistradas = (token?: string) => fetchCount('/instituciones/count', token);
export const getDistribucionesRegistradas = (token?: string) => fetchCount('/distribuciones/count', token);

// Distribución del almacén
export const getInsumosRegistrados = (token?: string) => fetchCount('/insumos/count', token);
export const getMovimientosRegistrados = (token?: string) => fetchCount('/movimientos/count', token);
export const getSalidasRegistradas = (token?: string) => fetchCount('/salidas/count', token);

// Encargado de Institución (rol 4)
export const getInsumosInstitucion = (token?: string) => fetchCount('/institucion/insumos/count', token);
export const getFarmaciasInstitucion = (token?: string) => fetchCount('/institucion/farmacias/count', token);
export const getUsuariosFarmaciaInstitucion = (token?: string) => fetchCount('/institucion/usuarios-farmacia/count', token);
export const getTransferenciasPendientesInstitucion = (token?: string) => fetchCount('/institucion/transferencias-pendientes/count', token);
