import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../context/AuthContext";
import React, { useEffect, useMemo, useState } from "react";
import {
  getUsuariosRegistrados,
  getAlmacenesRegistrados,
  getUsuariosActivos,
  getInsumosRegistrados,
  getMovimientosRegistrados,
  getSalidasRegistradas,
  getInsumosInstitucion,
  getFarmaciasInstitucion,
  getUsuariosFarmaciaInstitucion,
  getTransferenciasPendientesInstitucion,
} from "../../api/services/dashboard";

// Íconos SVG inline para cada tipo de card
const icons: Record<string, React.ReactNode> = {
  usuarios_registrados: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
    </svg>
  ),
  almacenes_registrados: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
  usuarios_activos: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  insumos_registrados: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
  movimientos_registrados: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
  ),
  salidas_registradas: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  insumos_institucion: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    </svg>
  ),
  farmacias_institucion: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M12 7v4m-2-2h4" />
    </svg>
  ),
  usuarios_farmacia_institucion: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  transferencias_pendientes: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

// Colores para cada tipo de card
const cardColors: Record<string, { bg: string; iconBg: string; iconColor: string }> = {
  usuarios_registrados: { bg: "bg-blue-50 dark:bg-blue-900/20", iconBg: "bg-blue-100 dark:bg-blue-800/40", iconColor: "text-blue-600 dark:text-blue-400" },
  almacenes_registrados: { bg: "bg-purple-50 dark:bg-purple-900/20", iconBg: "bg-purple-100 dark:bg-purple-800/40", iconColor: "text-purple-600 dark:text-purple-400" },
  usuarios_activos: { bg: "bg-green-50 dark:bg-green-900/20", iconBg: "bg-green-100 dark:bg-green-800/40", iconColor: "text-green-600 dark:text-green-400" },
  insumos_registrados: { bg: "bg-cyan-50 dark:bg-cyan-900/20", iconBg: "bg-cyan-100 dark:bg-cyan-800/40", iconColor: "text-cyan-600 dark:text-cyan-400" },
  movimientos_registrados: { bg: "bg-amber-50 dark:bg-amber-900/20", iconBg: "bg-amber-100 dark:bg-amber-800/40", iconColor: "text-amber-600 dark:text-amber-400" },
  salidas_registradas: { bg: "bg-red-50 dark:bg-red-900/20", iconBg: "bg-red-100 dark:bg-red-800/40", iconColor: "text-red-600 dark:text-red-400" },
  insumos_institucion: { bg: "bg-teal-50 dark:bg-teal-900/20", iconBg: "bg-teal-100 dark:bg-teal-800/40", iconColor: "text-teal-600 dark:text-teal-400" },
  farmacias_institucion: { bg: "bg-indigo-50 dark:bg-indigo-900/20", iconBg: "bg-indigo-100 dark:bg-indigo-800/40", iconColor: "text-indigo-600 dark:text-indigo-400" },
  usuarios_farmacia_institucion: { bg: "bg-pink-50 dark:bg-pink-900/20", iconBg: "bg-pink-100 dark:bg-pink-800/40", iconColor: "text-pink-600 dark:text-pink-400" },
  transferencias_pendientes: { bg: "bg-orange-50 dark:bg-orange-900/20", iconBg: "bg-orange-100 dark:bg-orange-800/40", iconColor: "text-orange-600 dark:text-orange-400" },
};

// Skeleton loader para las cards
function SkeletonCard() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-700" />
        <div className="flex-1">
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-3" />
          <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cards = useMemo(() => {
    const rawRoleId = user?.rol?.id;
    const roleId = typeof rawRoleId === 'string' ? parseInt(rawRoleId) : rawRoleId;
    if (roleId === 1) {
      return [
        { title: "Usuarios Registrados", key: "usuarios_registrados" },
        { title: "Almacenes Registrados", key: "almacenes_registrados" },
        { title: "Usuarios Activos", key: "usuarios_activos" },
      ];
    }
    if (roleId === 3) {
      return [
        { title: "Insumos Registrados", key: "insumos_registrados" },
        { title: "Movimientos Registrados", key: "movimientos_registrados" },
        { title: "Salidas Registradas", key: "salidas_registradas" },
      ];
    }
    if (roleId === 4) {
      return [
        { title: "Insumos Registrados", key: "insumos_institucion" },
        { title: "Farmacias Registradas", key: "farmacias_institucion" },
        { title: "Usuarios de Farmacia", key: "usuarios_farmacia_institucion" },
        { title: "Transferencias Pendientes", key: "transferencias_pendientes" },
      ];
    }
    return [];
  }, [user]);

  useEffect(() => {
    const token = localStorage.getItem('auth_token') || undefined;
    const rawRoleId = user?.rol?.id;
    const roleId = typeof rawRoleId === 'string' ? parseInt(rawRoleId) : rawRoleId;
    if (!roleId) return;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const newCounts: Record<string, number | null> = {};
        
        if (roleId === 1) {
          newCounts.usuarios_registrados = await getUsuariosRegistrados(token);
          newCounts.almacenes_registrados = await getAlmacenesRegistrados(token);
          newCounts.usuarios_activos = await getUsuariosActivos(token);
        } else if (roleId === 3) {
          newCounts.insumos_registrados = await getInsumosRegistrados(token);
          newCounts.movimientos_registrados = await getMovimientosRegistrados(token);
          newCounts.salidas_registradas = await getSalidasRegistradas(token);
        } else if (roleId === 4) {
          // Cargar cada conteo de forma independiente para manejar errores individualmente
          try {
            newCounts.insumos_institucion = await getInsumosInstitucion(token);
          } catch (e) {
            console.error('Error cargando insumos institucion:', e);
            newCounts.insumos_institucion = null;
          }
          try {
            newCounts.farmacias_institucion = await getFarmaciasInstitucion(token);
          } catch (e) {
            console.error('Error cargando farmacias institucion:', e);
            newCounts.farmacias_institucion = null;
          }
          try {
            newCounts.usuarios_farmacia_institucion = await getUsuariosFarmaciaInstitucion(token);
          } catch (e) {
            console.error('Error cargando usuarios farmacia:', e);
            newCounts.usuarios_farmacia_institucion = null;
          }
          try {
            newCounts.transferencias_pendientes = await getTransferenciasPendientesInstitucion(token);
          } catch (e) {
            console.error('Error cargando transferencias pendientes:', e);
            newCounts.transferencias_pendientes = null;
          }
        }
        setCounts(newCounts);
      } catch (e: any) {
        setError(e.message || 'Error al cargar conteos');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  return (
    <>
      <PageMeta title="Sistema de Almacén IVSS" description="Panel principal del Sistema de Almacén IVSS" />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {cards.length === 0 ? (
          <div className="col-span-1 sm:col-span-2 xl:col-span-4 rounded-xl border border-gray-200 bg-white p-6 text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-white/70">
            No hay tarjetas para tu rol o la sesión no está cargada.
          </div>
        ) : loading ? (
          // Skeleton loading
          cards.map((c) => <SkeletonCard key={c.key} />)
        ) : cards.map((c) => {
          const colors = cardColors[c.key] || { bg: "bg-gray-50 dark:bg-gray-800", iconBg: "bg-gray-100 dark:bg-gray-700", iconColor: "text-gray-600 dark:text-gray-400" };
          const countValue = counts[c.key];
          const hasError = countValue === null && !loading;
          
          return (
            <div key={c.key} className={`rounded-xl border border-gray-200 ${colors.bg} p-6 shadow-theme-xs dark:border-gray-800`}>
              <div className="flex items-start gap-4">
                <div className={`flex items-center justify-center w-12 h-12 rounded-lg ${colors.iconBg} ${colors.iconColor}`}>
                  {icons[c.key] || (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">{c.title}</h3>
                  {hasError ? (
                    <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">No disponible</p>
                  ) : (
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{countValue ?? 0}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
