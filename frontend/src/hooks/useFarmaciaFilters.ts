import { useAuth } from '../context/AuthContext';

/**
 * Hook para obtener los filtros del usuario de farmacia
 * Se usa para filtrar datos según el almacén/farmacia del usuario
 */
export const useFarmaciaFilters = () => {
  const { user } = useAuth();

  // Obtener el almacén ID del usuario
  const getAlmacenId = (): number | null => {
    if (!user) return null;

    // Intentar primero fk_id_almacen que es el más directo
    if (user.fk_id_almacen) {
      return user.fk_id_almacen;
    }

    // Fallback a almacen.id si está disponible
    if (user.almacen?.id) {
      return typeof user.almacen.id === 'string' 
        ? parseInt(user.almacen.id) 
        : user.almacen.id;
    }

    return null;
  };

  // Obtener la farmacia ID del usuario (si es farmacia)
  const getFarmaciaId = (): number | null => {
    if (!user || user.user_type !== 'farmacia') return null;
    return user.fk_id_farmacia || null;
  };

  // Obtener parámetros de filtro para las APIs
  const getFilterParams = () => {
    const params: Record<string, any> = {};

    const almacenId = getAlmacenId();
    if (almacenId) {
      params.almacen_id = almacenId;
    }

    if (user?.user_type === 'farmacia') {
      const farmaciaId = getFarmaciaId();
      if (farmaciaId) {
        params.farmacia_id = farmaciaId;
      }
    }

    return params;
  };

  // Verificar si el usuario es de farmacia
  const isFarmaciaUser = (): boolean => {
    return user?.user_type === 'farmacia' || false;
  };

  // Verificar si el usuario es de institución
  const isInstitucionUser = (): boolean => {
    return user?.user_type === 'institucion' || false;
  };

  // Verificar si el usuario es de almacén
  const isAlmacenUser = (): boolean => {
    return user?.user_type === 'almacen' || false;
  };

  return {
    getAlmacenId,
    getFarmaciaId,
    getFilterParams,
    isFarmaciaUser,
    isInstitucionUser,
    isAlmacenUser,
    user
  };
};
