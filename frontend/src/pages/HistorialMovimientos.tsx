import React, { useState, useEffect } from 'react';
import PageBreadcrumb from '../components/common/PageBreadCrumb';
import { historialMovimientosApi, HistorialMovimiento } from '../api/historialMovimientos';
import Swal from 'sweetalert2';

// Skeleton Loading Component
const SkeletonRow = () => (
  <tr className="border-b border-stroke dark:border-strokedark animate-pulse">
    {[...Array(9)].map((_, i) => (
      <td key={i} className="px-4 py-5">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
      </td>
    ))}
  </tr>
);

const HistorialMovimientos: React.FC = () => {
  const [movimientos, setMovimientos] = useState<HistorialMovimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('TODOS');
  const [filtroTipo, setFiltroTipo] = useState<string>('TODOS');

  useEffect(() => {
    fetchMovimientos();
  }, []);

  const fetchMovimientos = async () => {
    try {
      setLoading(true);
      const result = await historialMovimientosApi.getAll();
      setMovimientos(result.data || []);
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Error al cargar el historial de movimientos',
        confirmButtonText: 'Cerrar',
        background: document.documentElement.classList.contains('dark') ? '#1f2937' : '#ffffff',
        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#000000',
      });
    } finally {
      setLoading(false);
    }
  };

  const descargarPDF = async (movimiento: HistorialMovimiento) => {
    const isDark = document.documentElement.classList.contains('dark');
    
    // Solo permitir descargar PDF si el estado es APROBADA
    if (movimiento.ESTADO !== 'APROBADA') {
      await Swal.fire({
        icon: 'warning',
        title: 'Acción no disponible',
        text: 'Solo se puede generar PDF de movimientos aprobados',
        confirmButtonText: 'Entendido',
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f3f4f6' : '#000000',
      });
      return;
    }
    
    // Verificar si tiene retiro asociado
    if (!movimiento.FK_ID_RETIRO) {
      await Swal.fire({
        icon: 'warning',
        title: 'PDF no disponible',
        text: 'Este movimiento no tiene un retiro asociado para generar la orden de salida',
        confirmButtonText: 'Entendido',
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f3f4f6' : '#000000',
      });
      return;
    }

    try {
      // Mostrar loading
      Swal.fire({
        title: 'Generando PDF...',
        html: 'Por favor espere mientras se genera la orden de salida',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f3f4f6' : '#000000',
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await historialMovimientosApi.descargarPDF(movimiento.ID_HISTORIAL);
      
      Swal.fire({
        icon: 'success',
        title: '¡PDF generado!',
        text: 'La orden de salida se ha descargado correctamente',
        timer: 2000,
        showConfirmButton: false,
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f3f4f6' : '#000000',
      });
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al generar el PDF',
        confirmButtonText: 'Cerrar',
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f3f4f6' : '#000000',
      });
    }
  };

  const verDetalle = async (movimiento: HistorialMovimiento) => {
    const isDark = document.documentElement.classList.contains('dark');
    const isCancelado = movimiento.ESTADO === 'CANCELADO' || movimiento.ESTADO === 'CANCELADA';
    const isAprobada = movimiento.ESTADO === 'APROBADA';
    
    const getEstadoClass = () => {
      if (isAprobada) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      if (isCancelado) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    };
    
    const getObservacionClass = () => {
      if (isAprobada) return 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800';
      if (isCancelado) return 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800';
      return 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800';
    };
    
    const getObservacionTitleClass = () => {
      if (isAprobada) return 'text-green-700 dark:text-green-400';
      if (isCancelado) return 'text-orange-700 dark:text-orange-400';
      return 'text-red-700 dark:text-red-400';
    };
    
    const getObservacionTitle = () => {
      if (isAprobada) return '✓ Observación al Aprobar:';
      if (isCancelado) return '⊘ Motivo de Cancelación:';
      return '✗ Motivo del Rechazo:';
    };
    
    await Swal.fire({
      title: `Detalle del Movimiento #${movimiento.ID_HISTORIAL}`,
      html: `
        <div class="text-left space-y-4 ${isDark ? 'text-gray-200' : 'text-gray-800'}">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Tipo de Movimiento</p>
              <p class="text-sm font-medium">${movimiento.TIPO_MOVIMIENTO}</p>
            </div>
            <div>
              <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Estado</p>
              <span class="inline-block px-2 py-1 text-xs font-semibold rounded ${getEstadoClass()}">${movimiento.ESTADO}</span>
            </div>
          </div>
          
          <hr class="${isDark ? 'border-gray-600' : 'border-gray-300'}">
          
          <div>
            <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Insumo</p>
            <p class="text-sm font-medium">${movimiento.NOMBRE_INSUMO}</p>
            <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">${movimiento.TIPO_INSUMO || 'Sin tipo'}</p>
          </div>
          
          <div>
            <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Cantidad</p>
            <p class="text-sm font-medium">${movimiento.CANTIDAD} unidades</p>
          </div>
          
          <hr class="${isDark ? 'border-gray-600' : 'border-gray-300'}">
          
          <div>
            <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Origen</p>
            <p class="text-sm font-medium">${movimiento.ALMACEN_ORIGEN}</p>
            ${movimiento.INSTITUCION_ORIGEN ? `<p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">${movimiento.INSTITUCION_ORIGEN}</p>` : ''}
          </div>
          
          <div>
            <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Destino</p>
            <p class="text-sm font-medium">${movimiento.ALMACEN_DESTINO}</p>
            ${movimiento.INSTITUCION_DESTINO ? `<p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">${movimiento.INSTITUCION_DESTINO}</p>` : ''}
          </div>
          
          <hr class="${isDark ? 'border-gray-600' : 'border-gray-300'}">
          
          <div class="grid grid-cols-2 gap-4">
            ${movimiento.FECHA_ENVIO ? `<div>
              <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Fecha de Envío</p>
              <p class="text-sm">${new Date(movimiento.FECHA_ENVIO).toLocaleDateString('es-ES')}</p>
            </div>` : ''}
            ${movimiento.FECHA_RECEPCION ? `
            <div>
              <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Fecha de ${isCancelado ? 'Cancelación' : 'Recepción'}</p>
              <p class="text-sm">${new Date(movimiento.FECHA_RECEPCION).toLocaleDateString('es-ES')}</p>
            </div>
            ` : ''}
          </div>
          
          ${movimiento.NOTA_ENTREGA ? `
          <div>
            <p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}">Nota de Entrega</p>
            <p class="text-sm">${movimiento.NOTA_ENTREGA}</p>
          </div>
          ` : ''}
          
          ${movimiento.OBSERVACION_RECEPTOR ? `
          <div class="mt-4 p-3 rounded-lg ${getObservacionClass()}">
            <p class="text-xs font-semibold ${getObservacionTitleClass()} mb-2">
              ${getObservacionTitle()}
            </p>
            <p class="text-sm ${isDark ? 'text-gray-200' : 'text-gray-700'}">${movimiento.OBSERVACION_RECEPTOR}</p>
          </div>
          ` : ''}
        </div>
      `,
      confirmButtonText: 'Cerrar',
      width: '600px',
      customClass: {
        popup: 'dark:bg-boxdark',
        title: 'dark:text-white',
        htmlContainer: 'dark:text-gray-300',
        confirmButton: 'bg-primary hover:bg-primary/90 text-white font-medium px-5 py-2.5 rounded-lg'
      }
    });
  };

  const getEstadoBadge = (estado: string) => {
    const badges = {
      'PENDIENTE': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'EN_TRANSITO': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'APROBADA': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'RECHAZADA': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      'CANCELADO': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      'CANCELADA': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
    };
    return badges[estado as keyof typeof badges] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  const getTipoMovimientoBadge = (tipo: string) => {
    if (tipo === 'ENVIADA') return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
    if (tipo === 'RECIBIDA') return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400';
    if (tipo === 'CANCELADA') return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  const movimientosFiltrados = movimientos.filter(m => {
    const cumpleEstado = filtroEstado === 'TODOS' || 
                         m.ESTADO === filtroEstado ||
                         (filtroEstado === 'CANCELADO' && (m.ESTADO === 'CANCELADO' || m.ESTADO === 'CANCELADA'));
    const cumpleTipo = filtroTipo === 'TODOS' || m.TIPO_MOVIMIENTO === filtroTipo;
    return cumpleEstado && cumpleTipo;
  });

  return (
    <>
      <PageBreadcrumb pageTitle="Historial de Movimientos" />

      <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="px-4 py-6 md:px-6 xl:px-7.5">
          <h4 className="text-xl font-semibold text-black dark:text-white">
            Historial Completo de Movimientos
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Todos los movimientos (enviados y recibidos) de su almacén
          </p>

          {/* Filtros */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-2">
                Filtrar por Estado
              </label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="w-full rounded-lg border border-stroke bg-transparent py-2.5 px-4 text-black outline-none focus:border-primary dark:border-strokedark dark:bg-form-input dark:text-white"
              >
                <option value="TODOS">Todos los estados</option>
                <option value="PENDIENTE">Pendiente</option>
                <option value="EN_TRANSITO">En Tránsito</option>
                <option value="APROBADA">Aprobada</option>
                <option value="RECHAZADA">Rechazada</option>
                <option value="CANCELADO">Cancelado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-2">
                Filtrar por Tipo
              </label>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="w-full rounded-lg border border-stroke bg-transparent py-2.5 px-4 text-black outline-none focus:border-primary dark:border-strokedark dark:bg-form-input dark:text-white"
              >
                <option value="TODOS">Todos los movimientos</option>
                <option value="ENVIADA">Solo enviadas</option>
                <option value="RECIBIDA">Solo recibidas</option>
                <option value="CANCELADA">Solo canceladas</option>
              </select>
            </div>
          </div>

          {/* Resumen de estadísticas con skeleton */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-6 gap-4">
            {loading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="text-center animate-pulse bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16 mx-auto mb-2"></div>
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-10 mx-auto"></div>
                </div>
              ))
            ) : (
              <>
                <div className="text-center bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total</p>
                  <p className="text-2xl font-bold text-black dark:text-white">{movimientos.length}</p>
                </div>
                <div className="text-center bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                  <p className="text-xs text-purple-600 dark:text-purple-400 mb-1">Enviadas</p>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {movimientos.filter(m => m.TIPO_MOVIMIENTO === 'ENVIADA').length}
                  </p>
                </div>
                <div className="text-center bg-cyan-50 dark:bg-cyan-900/20 rounded-lg p-4">
                  <p className="text-xs text-cyan-600 dark:text-cyan-400 mb-1">Recibidas</p>
                  <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                    {movimientos.filter(m => m.TIPO_MOVIMIENTO === 'RECIBIDA').length}
                  </p>
                </div>
                <div className="text-center bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <p className="text-xs text-green-600 dark:text-green-400 mb-1">Aprobadas</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {movimientos.filter(m => m.ESTADO === 'APROBADA').length}
                  </p>
                </div>
                <div className="text-center bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                  <p className="text-xs text-red-600 dark:text-red-400 mb-1">Rechazadas</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {movimientos.filter(m => m.ESTADO === 'RECHAZADA').length}
                  </p>
                </div>
                <div className="text-center bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                  <p className="text-xs text-orange-600 dark:text-orange-400 mb-1">Canceladas</p>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {movimientos.filter(m => m.ESTADO === 'CANCELADO' || m.ESTADO === 'CANCELADA').length}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
        {loading ? (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-gray-2 text-left dark:bg-meta-4">
                  <th className="px-4 py-4 font-medium text-black dark:text-white">ID</th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">Tipo</th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">Insumo</th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">Cantidad</th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">Origen / Destino</th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">Nota Receptor</th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">Fecha</th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">Estado</th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {[...Array(5)].map((_, i) => (
                  <SkeletonRow key={i} />
                ))}
              </tbody>
            </table>
          </div>
        ) : movimientosFiltrados.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
              <svg className="h-10 w-10 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No hay movimientos para mostrar
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {filtroEstado !== 'TODOS' || filtroTipo !== 'TODOS' 
                ? 'Intenta cambiar los filtros'
                : 'Los movimientos aprobados o rechazados aparecerán aquí'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-gray-2 text-left dark:bg-meta-4">
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    ID
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Tipo
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Insumo
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Cantidad
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Origen / Destino
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Nota Receptor
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Fecha
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Estado
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {movimientosFiltrados.map((movimiento) => (
                  <tr key={movimiento.ID_HISTORIAL} className="border-b border-stroke dark:border-strokedark">
                    <td className="px-4 py-5">
                      <p className="text-black dark:text-white font-medium">
                        #{movimiento.ID_HISTORIAL}
                      </p>
                    </td>
                    <td className="px-4 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getTipoMovimientoBadge(movimiento.TIPO_MOVIMIENTO)}`}>
                        {movimiento.TIPO_MOVIMIENTO}
                      </span>
                    </td>
                    <td className="px-4 py-5">
                      <p className="text-black dark:text-white font-medium">
                        {movimiento.NOMBRE_INSUMO}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{movimiento.TIPO_INSUMO}</p>
                    </td>
                    <td className="px-4 py-5">
                      <p className="text-black dark:text-white font-semibold">
                        {movimiento.CANTIDAD}
                      </p>
                    </td>
                    <td className="px-4 py-5">
                      <div className="space-y-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400">De: {movimiento.ALMACEN_ORIGEN}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Para: {movimiento.ALMACEN_DESTINO}</p>
                      </div>
                    </td>
                    <td className="px-4 py-5 max-w-[200px]">
                      {movimiento.OBSERVACION_RECEPTOR ? (
                        <p className="text-xs text-gray-600 dark:text-gray-300 truncate" title={movimiento.OBSERVACION_RECEPTOR}>
                          {movimiento.OBSERVACION_RECEPTOR.length > 50 
                            ? movimiento.OBSERVACION_RECEPTOR.substring(0, 50) + '...' 
                            : movimiento.OBSERVACION_RECEPTOR}
                        </p>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-gray-500 italic">Sin nota</span>
                      )}
                    </td>
                    <td className="px-4 py-5">
                      <p className="text-sm text-black dark:text-white">
                        {movimiento.FECHA_MODIFICACION 
                          ? new Date(movimiento.FECHA_MODIFICACION).toLocaleDateString('es-ES')
                          : new Date(movimiento.FECHA_CREACION).toLocaleDateString('es-ES')}
                      </p>
                    </td>
                    <td className="px-4 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${getEstadoBadge(movimiento.ESTADO)}`}>
                        {movimiento.ESTADO}
                      </span>
                    </td>
                    <td className="px-4 py-5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => verDetalle(movimiento)}
                          className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-2 text-center text-sm font-medium text-white hover:bg-opacity-90 transition-colors"
                          title="Ver detalle"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          Detalle
                        </button>
                        {movimiento.ESTADO === 'APROBADA' && movimiento.FK_ID_RETIRO && (
                          <button
                            onClick={() => descargarPDF(movimiento)}
                            className="inline-flex items-center justify-center rounded-md bg-red-500 px-3 py-2 text-center text-sm font-medium text-white hover:bg-red-600 transition-colors"
                            title="Descargar orden de salida"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            PDF
                          </button>
                        )}
                      </div>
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
};

export default HistorialMovimientos;
