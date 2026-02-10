import { useState, useEffect } from "react";
import PageMeta from "../components/common/PageMeta";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";
import { API_BASE_URL } from "../config/api";

interface TransferenciaPendiente {
  id_salida_farmacia: number;
  cantidad: number;
  fecha_salida: string;
  observacion: string;
  estado: string;
  cedula_solicitante: string;
  fecha_creacion: string;
  id_insumo: number;
  nombre_insumo: string;
  tipo_insumo: string;
  institucion_origen: string;
  lote: string | null;
  fecha_vencimiento: string | null;
}

export default function RecepcionInsumos() {
  const { user, token, isLoading: authLoading } = useAuth();
  const [transferencias, setTransferencias] = useState<TransferenciaPendiente[]>([]);
  const [loading, setLoading] = useState(true);

  const farmaciaId = user?.fk_id_farmacia;
  const rolId = user?.rol?.id;

  useEffect(() => {
    if (!authLoading && farmaciaId && token && Number(rolId) === 5) {
      fetchTransferenciasPendientes();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [farmaciaId, token, authLoading, rolId]);

  const fetchTransferenciasPendientes = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/retiros-dinamicos/transferencias-farmacia/pendientes`,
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
          setTransferencias([]);
          return;
        }
        throw new Error("Error al cargar transferencias pendientes");
      }

      const data = await response.json();
      const normalizedData = (data.data || []).map((item: any) => ({
        id_salida_farmacia: item.id_salida_farmacia || item.ID_SALIDA_FARMACIA,
        cantidad: item.cantidad || item.CANTIDAD,
        fecha_salida: item.fecha_salida || item.FECHA_SALIDA,
        observacion: item.observacion || item.OBSERVACION,
        estado: item.estado || item.ESTADO,
        cedula_solicitante: item.cedula_solicitante || item.CEDULA_SOLICITANTE,
        fecha_creacion: item.fecha_creacion || item.FECHA_CREACION,
        id_insumo: item.id_insumo || item.ID_INSUMO,
        nombre_insumo: item.nombre_insumo || item.NOMBRE_INSUMO,
        tipo_insumo: item.tipo_insumo || item.TIPO_INSUMO || 'N/A',
        institucion_origen: item.institucion_origen || item.INSTITUCION_ORIGEN,
        lote: item.lote || item.LOTE || null,
        fecha_vencimiento: item.fecha_vencimiento || item.FECHA_VENCIMIENTO || null,
      }));

      setTransferencias(normalizedData);
    } catch (error: any) {
      console.error("Error al cargar transferencias:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Error al cargar las transferencias pendientes",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAprobar = async (item: TransferenciaPendiente) => {
    // Primero cargar los detalles de almacén disponibles
    let detallesAlmacen: { id: number; nombre: string; codigo: string }[] = [];
    
    try {
      const response = await fetch(
        `${API_BASE_URL}/retiros-dinamicos/transferencias-farmacia/detalles-almacen`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include',
        }
      );

      if (response.ok) {
        const data = await response.json();
        detallesAlmacen = (data.data || []).map((d: any) => ({
          id: d.id || d.ID,
          nombre: d.nombre || d.NOMBRE,
          codigo: d.codigo || d.CODIGO
        }));
      }
    } catch (error) {
      console.error("Error al cargar detalles de almacén:", error);
    }

    if (detallesAlmacen.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Sin ubicaciones",
        text: "No hay ubicaciones de almacén configuradas. Contacte al administrador."
      });
      return;
    }

    // Crear opciones para el select
    const opcionesDetalles = detallesAlmacen
      .map(d => `<option value="${d.id}">${d.nombre} ${d.codigo ? `(${d.codigo})` : ''}</option>`)
      .join('');

    // Formatear fecha de vencimiento si existe
    const fechaVencFormatted = item.fecha_vencimiento 
      ? new Date(item.fecha_vencimiento).toLocaleDateString('es-VE')
      : 'No especificada';

    const { value: formValues } = await Swal.fire({
      title: "Aprobar Recepción de Insumos",
      html: `
        <div class="space-y-4 text-left">
          <div class="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
            <p class="text-sm text-blue-800 dark:text-blue-300"><strong>Insumo:</strong> ${item.nombre_insumo}</p>
            <p class="text-sm text-blue-800 dark:text-blue-300"><strong>Cantidad:</strong> ${item.cantidad} unidades</p>
            <p class="text-sm text-blue-800 dark:text-blue-300"><strong>Origen:</strong> ${item.institucion_origen}</p>
          </div>

          <div class="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
            <p class="text-xs text-gray-500 dark:text-gray-400 mb-2 font-semibold">Información del lote (origen)</p>
            <p class="text-sm text-gray-800 dark:text-gray-300"><strong>Lote:</strong> ${item.lote || 'No especificado'}</p>
            <p class="text-sm text-gray-800 dark:text-gray-300"><strong>Fecha Vencimiento:</strong> ${fechaVencFormatted}</p>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ubicación en el Almacén <span class="text-red-500">*</span>
            </label>
            <select id="swal-detalle-almacen" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white">
              ${opcionesDetalles}
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nota de Recepción (opcional)</label>
            <textarea id="swal-nota" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white" rows="3" placeholder="Ej: Producto recibido en buen estado, embalaje intacto..."></textarea>
          </div>
        </div>
      `,
      width: "600px",
      customClass: {
        popup: "rounded-2xl",
        htmlContainer: "max-h-[70vh] overflow-y-auto",
      },
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Aprobar Recepción",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#6b7280",
      preConfirm: () => {
        const detalleId = (document.getElementById('swal-detalle-almacen') as HTMLSelectElement)?.value;
        const nota = (document.getElementById('swal-nota') as HTMLTextAreaElement)?.value;

        if (!detalleId) {
          Swal.showValidationMessage('Debe seleccionar una ubicación de almacén');
          return false;
        }

        return { detalleId, nota };
      }
    });

    if (formValues) {
      try {
        const response = await fetch(
          `${API_BASE_URL}/retiros-dinamicos/transferencias-farmacia/${item.id_salida_farmacia}/aprobar`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: 'include',
            body: JSON.stringify({
              detalle_almacen_id: parseInt(formValues.detalleId),
              nota_recepcion: formValues.nota || ''
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Error al aprobar la transferencia");
        }

        Swal.fire({
          icon: "success",
          title: "¡Aprobado!",
          text: data.message || "Transferencia aprobada exitosamente. Los insumos han sido agregados al inventario.",
          timer: 3000,
        });

        fetchTransferenciasPendientes();
      } catch (error: any) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.message || "Error al aprobar la transferencia",
        });
      }
    }
  };

  const handleRechazar = async (item: TransferenciaPendiente) => {
    const { value: motivo } = await Swal.fire({
      title: "Rechazar Transferencia",
      html: `
        <div class="text-left space-y-3 mb-4">
          <p><strong>Insumo:</strong> ${item.nombre_insumo}</p>
          <p><strong>Cantidad:</strong> ${item.cantidad} unidades</p>
        </div>
      `,
      input: "textarea",
      inputLabel: "Motivo del rechazo",
      inputPlaceholder: "Ingrese el motivo del rechazo...",
      inputAttributes: {
        "aria-label": "Motivo del rechazo",
      },
      showCancelButton: true,
      confirmButtonText: "Rechazar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      inputValidator: (value) => {
        if (!value) {
          return "Debe ingresar un motivo para el rechazo";
        }
        return null;
      },
    });

    if (motivo) {
      try {
        const response = await fetch(
          `${API_BASE_URL}/retiros-dinamicos/transferencias-farmacia/${item.id_salida_farmacia}/rechazar`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: 'include',
            body: JSON.stringify({ motivo }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Error al rechazar la transferencia");
        }

        Swal.fire({
          icon: "success",
          title: "Rechazado",
          text: data.message || "Transferencia rechazada. Los insumos han sido devueltos al inventario de origen.",
          timer: 3000,
        });

        fetchTransferenciasPendientes();
      } catch (error: any) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.message || "Error al rechazar la transferencia",
        });
      }
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('es-VE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <>
      <PageMeta
        title="Recepción de Insumos - Sistema de Almacén IVSS"
        description="Módulo para recibir insumos del almacén central a la farmacia"
      />

      <PageBreadcrumb pageTitle="Recepción de Insumos" />

      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Información de Almacén
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Almacén Asignado:</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {user?.nombre_almacen || "No asignado"}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Farmacia:</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {user?.nombre_farmacia || "No asignada"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Transferencias Pendientes de Aprobación
          </h3>
          <div className="flex items-center gap-4">
            <button
              onClick={fetchTransferenciasPendientes}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Actualizar
              </span>
            </button>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Pendientes: <span className="font-semibold text-orange-600 dark:text-orange-400">{transferencias.length}</span>
            </div>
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
        ) : transferencias.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-gray-600 dark:text-gray-400">
            <svg
              className="h-12 w-12 mb-3 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p>No hay transferencias pendientes de aprobación</p>
            <p className="text-sm mt-1">Las transferencias aparecerán aquí cuando la institución envíe insumos</p>
          </div>
        ) : (
          <div className="space-y-4">
            {transferencias.map((item) => (
              <div
                key={item.id_salida_farmacia}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-orange-200 dark:border-orange-900/50 rounded-lg bg-orange-50/50 dark:bg-orange-900/10 hover:bg-orange-100/50 dark:hover:bg-orange-900/20 transition-colors"
              >
                <div className="flex-1 mb-4 sm:mb-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-lg">
                      {item.nombre_insumo}
                    </h4>
                    <span className="text-xs px-2 py-1 rounded-full font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                      {item.estado}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-sm">
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Cantidad</p>
                      <p className="font-bold text-xl text-blue-600 dark:text-blue-400">{item.cantidad}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Tipo</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{item.tipo_insumo}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Origen</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{item.institucion_origen}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Lote</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{item.lote || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Vencimiento</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {item.fecha_vencimiento ? new Date(item.fecha_vencimiento).toLocaleDateString('es-VE') : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Fecha Envío</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{formatDate(item.fecha_creacion)}</p>
                    </div>
                  </div>
                  {item.observacion && (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 italic">
                      "{item.observacion}"
                    </p>
                  )}
                </div>
                <div className="flex gap-2 sm:ml-4">
                  <button
                    onClick={() => handleRechazar(item)}
                    className="flex-1 sm:flex-none px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Rechazar
                  </button>
                  <button
                    onClick={() => handleAprobar(item)}
                    className="flex-1 sm:flex-none px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Aprobar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
