import { useState, useEffect } from "react";
import PageMeta from "../components/common/PageMeta";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";
import { API_BASE_URL } from "../config/api";

interface InventarioItem {
  id: number;
  cantidad: number;
  lote: string | null;
  fecha_vencimiento: string | null;
  fecha_creacion: string;
  id_insumo: number;
  nombre_insumo: string;
  tipo_insumo: string | null;
  ubicacion: string | null;
}

interface InventarioMeta {
  almacen: string;
  total_items: number;
  total_unidades: number;
}

export default function InventarioFarmacia() {
  const { user, token, isLoading: authLoading } = useAuth();
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [meta, setMeta] = useState<InventarioMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const farmaciaId = user?.fk_id_farmacia;
  const rolId = user?.rol?.id;

  useEffect(() => {
    if (!authLoading && farmaciaId && token && Number(rolId) === 5) {
      fetchInventario();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [farmaciaId, token, authLoading, rolId]);

  const fetchInventario = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/retiros-dinamicos/transferencias-farmacia/inventario`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include',
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          setInventario([]);
          return;
        }
        throw new Error("Error al cargar inventario");
      }

      const data = await response.json();
      
      const normalizedData = (data.data || []).map((item: any) => ({
        id: item.id || item.ID,
        cantidad: item.cantidad || item.CANTIDAD,
        lote: item.lote || item.LOTE || null,
        fecha_vencimiento: item.fecha_vencimiento || item.FECHA_VENCIMIENTO || null,
        fecha_creacion: item.fecha_creacion || item.FECHA_CREACION,
        id_insumo: item.id_insumo || item.ID_INSUMO,
        nombre_insumo: item.nombre_insumo || item.NOMBRE_INSUMO,
        tipo_insumo: item.tipo_insumo || item.TIPO_INSUMO || null,
        ubicacion: item.ubicacion || item.UBICACION || null,
      }));

      setInventario(normalizedData);
      setMeta(data.meta || null);
    } catch (error: any) {
      console.error("Error al cargar inventario:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Error al cargar el inventario",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('es-VE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  // Calcular si un producto está próximo a vencer (menos de 90 días)
  const isNearExpiry = (fechaVencimiento: string | null): boolean => {
    if (!fechaVencimiento) return false;
    const fecha = new Date(fechaVencimiento);
    const hoy = new Date();
    const diff = fecha.getTime() - hoy.getTime();
    const dias = diff / (1000 * 60 * 60 * 24);
    return dias <= 90 && dias >= 0;
  };

  const isExpired = (fechaVencimiento: string | null): boolean => {
    if (!fechaVencimiento) return false;
    const fecha = new Date(fechaVencimiento);
    const hoy = new Date();
    return fecha < hoy;
  };

  // Filtrar inventario por búsqueda
  const filteredInventario = inventario.filter(item => 
    item.nombre_insumo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.lote && item.lote.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <>
      <PageMeta
        title="Inventario de Farmacia - Sistema de Almacén IVSS"
        description="Inventario de insumos disponibles en la farmacia"
      />

      <PageBreadcrumb pageTitle="Inventario de Farmacia" />

      {/* Resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900/30">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Almacén</p>
              <p className="font-semibold text-gray-900 dark:text-white">{meta?.almacen || 'N/A'}</p>
            </div>
          </div>
        </div>
        
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Productos</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{meta?.total_items || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900/30">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Unidades</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{meta?.total_unidades?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de inventario */}
      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Inventario Disponible
          </h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar insumo, lote..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64 px-4 py-2 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button
              onClick={fetchInventario}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Actualizar
              </span>
            </button>
          </div>
        </div>

        {Number(rolId) !== 5 ? (
          <div className="flex flex-col items-center justify-center py-8 text-gray-600 dark:text-gray-400">
            <svg className="h-12 w-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <p>Esta función es exclusiva para usuarios de farmacia</p>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
          </div>
        ) : filteredInventario.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-gray-600 dark:text-gray-400">
            <svg className="h-12 w-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p>{searchTerm ? 'No se encontraron resultados' : 'No hay inventario disponible'}</p>
            <p className="text-sm mt-1">
              {searchTerm ? 'Intenta con otro término de búsqueda' : 'Aprueba transferencias para agregar insumos'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="py-3 px-4 text-left font-semibold text-gray-900 dark:text-white">Insumo</th>
                  <th className="py-3 px-4 text-center font-semibold text-gray-900 dark:text-white">Cantidad</th>
                  <th className="py-3 px-4 text-center font-semibold text-gray-900 dark:text-white">Lote</th>
                  <th className="py-3 px-4 text-center font-semibold text-gray-900 dark:text-white">Vencimiento</th>
                  <th className="py-3 px-4 text-center font-semibold text-gray-900 dark:text-white">Ubicación</th>
                  <th className="py-3 px-4 text-center font-semibold text-gray-900 dark:text-white">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventario.map((item) => (
                  <tr 
                    key={item.id} 
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{item.nombre_insumo}</p>
                        {item.tipo_insumo && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">{item.tipo_insumo}</p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{item.cantidad}</span>
                    </td>
                    <td className="py-3 px-4 text-center text-gray-700 dark:text-gray-300">
                      {item.lote || '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`${
                        isExpired(item.fecha_vencimiento) 
                          ? 'text-red-600 dark:text-red-400' 
                          : isNearExpiry(item.fecha_vencimiento) 
                            ? 'text-orange-600 dark:text-orange-400' 
                            : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {formatDate(item.fecha_vencimiento)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center text-gray-700 dark:text-gray-300">
                      {item.ubicacion || '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isExpired(item.fecha_vencimiento) ? (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                          Vencido
                        </span>
                      ) : isNearExpiry(item.fecha_vencimiento) ? (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                          Próximo a vencer
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Disponible
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
