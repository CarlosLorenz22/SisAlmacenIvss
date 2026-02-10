import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import PageBreadcrumb from '../components/common/PageBreadCrumb';
import { transferenciasApi, Transferencia } from '../api/transferencias';
import { detallesAlmacenApi, DetalleAlmacen } from '../api/detallesAlmacen';
import Swal from 'sweetalert2';

const TransferenciasPendientes = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [transferencias, setTransferencias] = useState<Transferencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [detallesAlmacen, setDetallesAlmacen] = useState<DetalleAlmacen[]>([]);

  const almacenId = user?.fk_id_almacen;

  useEffect(() => {
    fetchTransferencias();
    if (almacenId) {
      fetchDetallesAlmacen();
    }
  }, [almacenId]);

  const fetchTransferencias = async () => {
    try {
      setLoading(true);
      const response = await transferenciasApi.getAll();
      if (response.success) {
        setTransferencias(response.data);
      }
    } catch (error) {
      console.error('Error al cargar transferencias:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar las transferencias',
        customClass: {
          popup: 'dark:bg-boxdark',
          title: 'dark:text-white',
          htmlContainer: 'dark:text-gray-300',
          confirmButton: 'bg-primary hover:bg-opacity-90',
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDetallesAlmacen = async () => {
    try {
      const result = await detallesAlmacenApi.getByAlmacen(Number(almacenId));
      setDetallesAlmacen(result.data || []);
    } catch (error) {
      console.error('Error al cargar detalles de almacén:', error);
      setDetallesAlmacen([]);
    }
  };

  // Extraer código de lote de nota_entrega
  const getLoteCode = (nota: string): string => {
    const match = nota?.match(/\[LOTE-\d{8}-\d{4}\]/);
    return match ? match[0] : 'Sin código';
  };

  const handleAprobar = async (transferencia: Transferencia) => {
    const loteCode = getLoteCode(transferencia.nota_entrega);
    const cantidadInsumos = transferencia.cantidad_insumos || 1;
    const cantidadTotal = transferencia.cantidad_total || transferencia.cantidad;
    const detalleInsumos = transferencia.detalle_insumos || transferencia.nombre_insumo;
    
    // Paso 1: Confirmar recepción del lote
    const { value: aceptar } = await Swal.fire({
      title: '¿Aceptar Lote Completo?',
      html: `
        <div class="text-left space-y-3">
          <div class="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg mb-4">
            <p class="text-sm font-semibold text-blue-700 dark:text-blue-400">${loteCode}</p>
          </div>
          <p class="text-sm dark:text-gray-300"><strong>Insumos (${cantidadInsumos}):</strong></p>
          <div class="bg-gray-50 dark:bg-gray-700 p-2 rounded text-sm dark:text-gray-300">
            ${detalleInsumos.split(' | ').map(item => `<div class="py-1">• ${item}</div>`).join('')}
          </div>
          <p class="text-sm dark:text-gray-300"><strong>Cantidad Total:</strong> ${cantidadTotal} unidades</p>
          <p class="text-sm dark:text-gray-300"><strong>Origen:</strong> ${transferencia.almacen_origen}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">¿La mercancía llegó en buen estado?</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, aceptar lote',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#10b981',
      customClass: {
        popup: 'dark:bg-boxdark',
        title: 'dark:text-white',
        htmlContainer: 'dark:text-gray-300',
        confirmButton: 'bg-success hover:bg-opacity-90',
        cancelButton: 'bg-gray-500 hover:bg-opacity-90',
      }
    });

    if (!aceptar) return;

    // Paso 2: Seleccionar ubicación de almacenamiento (si hay detalles de almacén)
    let ubicacionSeleccionada: number | null = null;
    
    if (detallesAlmacen.length > 0) {
      const opcionesUbicacion = detallesAlmacen.map(d => 
        `<option value="${d.ID_DETALLES}">Área: ${d.AREA_DEPOSITO} | Pasillo: ${d.PASILLO} | Rack: ${d.RACK} | Nivel: ${d.NIVEL_PISO}</option>`
      ).join('');
      
      const { value: ubicacion } = await Swal.fire({
        title: 'Seleccionar Ubicación',
        html: `
          <div class="text-left space-y-3">
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">Seleccione dónde se almacenarán los insumos:</p>
            <select id="swal-ubicacion" class="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white bg-white border-gray-300 text-black">
              <option value="">-- Sin ubicación específica --</option>
              ${opcionesUbicacion}
            </select>
            <div class="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg mt-3">
              <p class="text-xs text-blue-700 dark:text-blue-400">
                <strong>Tip:</strong> Seleccionar una ubicación facilita encontrar los insumos posteriormente.
              </p>
            </div>
          </div>
        `,
        showCancelButton: true,
        confirmButtonText: 'Continuar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3085d6',
        customClass: {
          popup: 'dark:bg-boxdark',
          title: 'dark:text-white',
          htmlContainer: 'dark:text-gray-300',
          confirmButton: 'bg-primary hover:bg-opacity-90',
          cancelButton: 'bg-gray-500 hover:bg-opacity-90',
        },
        preConfirm: () => {
          const select = document.getElementById('swal-ubicacion') as HTMLSelectElement;
          return select.value ? Number(select.value) : null;
        }
      });

      if (ubicacion === undefined) return; // Canceló el modal
      ubicacionSeleccionada = ubicacion;
    }

    // Paso 3: Agregar nota de recepción
    const { value: observacion } = await Swal.fire({
      title: 'Nota de Recepción',
      html: `
        <div class="text-left">
          <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">Agregue una nota para informar al almacén de origen sobre el estado de la mercancía:</p>
          <textarea id="swal-nota" rows="4" class="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white bg-white border-gray-300 text-black" placeholder="Ej: Mercancía recibida en buen estado, sin daños"></textarea>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Confirmar y Aceptar Lote',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#10b981',
      customClass: {
        popup: 'dark:bg-boxdark',
        title: 'dark:text-white',
        htmlContainer: 'dark:text-gray-300',
        confirmButton: 'bg-success hover:bg-opacity-90',
        cancelButton: 'bg-gray-500 hover:bg-opacity-90',
      },
      preConfirm: () => {
        const textarea = document.getElementById('swal-nota') as HTMLTextAreaElement;
        return textarea.value || 'Lote recibido correctamente';
      }
    });

    if (!observacion && observacion !== '') return;

    // PASO 4: PROCESAR TODO EL LOTE
    try {
      Swal.fire({
        title: 'Procesando...',
        text: 'Aceptando lote completo y actualizando inventario',
        allowOutsideClick: false,
        customClass: {
          popup: 'dark:bg-boxdark',
          title: 'dark:text-white',
          htmlContainer: 'dark:text-gray-300',
        },
        didOpen: () => {
          Swal.showLoading();
        }
      });

      // Usar el nuevo endpoint para aprobar el lote completo con ubicación
      const response = await transferenciasApi.aprobarLote(
        transferencia.nota_entrega,
        observacion,
        ubicacionSeleccionada || undefined
      );

      await Swal.fire({
        icon: 'success',
        title: '¡Lote Aceptado!',
        html: `
          <p class="text-sm dark:text-gray-300">${response.insumos_procesados} insumo(s) ${response.tiene_almacen ? 'agregado(s) a su inventario' : 'aprobado(s) (configure almacén para agregar al inventario)'}.</p>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">El almacén de origen ha sido notificado.</p>
        `,
        confirmButtonText: 'Entendido',
        customClass: {
          popup: 'dark:bg-boxdark',
          title: 'dark:text-white',
          htmlContainer: 'dark:text-gray-300',
          confirmButton: 'bg-primary hover:bg-opacity-90',
        }
      });

      // Refrescar y navegar al historial
      fetchTransferencias();
      navigate('/historial-movimientos');
    } catch (error: any) {
      console.error('Error:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        html: `
          <p class="text-sm dark:text-gray-300">${error.response?.data?.message || 'Error al procesar el lote'}</p>
          <p class="text-xs text-gray-600 dark:text-gray-400 mt-3">${error.response?.data?.error || ''}</p>
        `,
        confirmButtonText: 'Cerrar',
        customClass: {
          popup: 'dark:bg-boxdark',
          title: 'dark:text-white',
          htmlContainer: 'dark:text-gray-300',
          confirmButton: 'bg-primary hover:bg-opacity-90',
        }
      });
      fetchTransferencias();
    }
  };

  const handleRechazar = async (transferencia: Transferencia) => {
    const loteCode = getLoteCode(transferencia.nota_entrega);
    const cantidadInsumos = transferencia.cantidad_insumos || 1;
    const detalleInsumos = transferencia.detalle_insumos || transferencia.nombre_insumo;
    
    const { value: motivo } = await Swal.fire({
      title: 'Rechazar Lote Completo',
      html: `
        <div class="text-left space-y-3">
          <div class="bg-red-50 dark:bg-red-900/30 p-3 rounded-lg mb-4">
            <p class="text-sm font-semibold text-red-700 dark:text-red-400">${loteCode}</p>
          </div>
          <p class="text-sm dark:text-gray-300"><strong>Insumos (${cantidadInsumos}):</strong></p>
          <div class="bg-gray-50 dark:bg-gray-700 p-2 rounded text-sm dark:text-gray-300 max-h-24 overflow-y-auto">
            ${detalleInsumos.split(' | ').map(item => `<div class="py-1">• ${item}</div>`).join('')}
          </div>
          <hr class="my-3 border-gray-300 dark:border-gray-600">
          <p class="text-sm text-red-600 dark:text-red-400 font-medium">Motivo del Rechazo:</p>
          <textarea id="swal-motivo" rows="4" class="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-red-500 dark:bg-gray-700 dark:border-red-600 dark:text-white bg-white border-red-300 text-black" placeholder="Explique por qué rechaza la mercancía&#10;Ej: Producto en mal estado, cantidad incorrecta, etc." required></textarea>
          <p class="text-xs text-yellow-600 dark:text-yellow-400">⚠️ Al rechazar, TODOS los insumos del lote serán devueltos al almacén de origen.</p>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Rechazar Lote',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#ef4444',
      customClass: {
        popup: 'dark:bg-boxdark',
        title: 'dark:text-white',
        htmlContainer: 'dark:text-gray-300',
        confirmButton: 'bg-danger hover:bg-opacity-90',
        cancelButton: 'bg-gray-500 hover:bg-opacity-90',
      },
      preConfirm: () => {
        const textarea = document.getElementById('swal-motivo') as HTMLTextAreaElement;
        const value = textarea.value.trim();
        if (!value) {
          Swal.showValidationMessage('Debe ingresar un motivo');
          return false;
        }
        return value;
      }
    });

    if (!motivo) return;

    try {
      Swal.fire({
        title: 'Procesando...',
        text: 'Rechazando lote y devolviendo mercancía al origen',
        allowOutsideClick: false,
        customClass: {
          popup: 'dark:bg-boxdark',
          title: 'dark:text-white',
          htmlContainer: 'dark:text-gray-300',
        },
        didOpen: () => {
          Swal.showLoading();
        }
      });

      // Usar el nuevo endpoint para rechazar el lote completo
      const response = await transferenciasApi.rechazarLote(transferencia.nota_entrega, motivo);

      await Swal.fire({
        icon: 'success',
        title: 'Lote Rechazado',
        html: `
          <p class="text-sm dark:text-gray-300">${response.insumos_devueltos} insumo(s) ha(n) sido devuelto(s) al almacén de origen.</p>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">El almacén de origen ha sido notificado del rechazo.</p>
        `,
        confirmButtonText: 'Entendido',
        customClass: {
          popup: 'dark:bg-boxdark',
          title: 'dark:text-white',
          htmlContainer: 'dark:text-gray-300',
          confirmButton: 'bg-primary hover:bg-opacity-90',
        }
      });

      // Refrescar y navegar al historial
      fetchTransferencias();
      navigate('/historial-movimientos');
    } catch (error: any) {
      console.error('Error:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Error al rechazar el lote',
        confirmButtonText: 'Cerrar',
        customClass: {
          popup: 'dark:bg-boxdark',
          title: 'dark:text-white',
          htmlContainer: 'dark:text-gray-300',
          confirmButton: 'bg-primary hover:bg-opacity-90',
        }
      });
    }
  };

  const getEstadoBadge = (estado: string) => {
    const badges = {
      'PENDIENTE': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'EN_TRANSITO': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'APROBADA': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'RECHAZADA': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    };
    return badges[estado as keyof typeof badges] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  return (
    <>
      <PageBreadcrumb pageTitle="Transferencias Pendientes" />

      <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="px-4 py-6 md:px-6 xl:px-7.5">
          <h4 className="text-xl font-semibold text-black dark:text-white">
            Mercancía en Tránsito
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Revise y apruebe/rechace las transferencias recibidas
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center p-10">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
          </div>
        ) : transferencias.length === 0 ? (
          <div className="p-10 text-center text-gray-500 dark:text-gray-400">
            No hay transferencias pendientes
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-gray-2 text-left dark:bg-meta-4">
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Código de Lote
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Insumos
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Cantidad Total
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Almacén Origen
                  </th>
                  <th className="px-4 py-4 font-medium text-black dark:text-white">
                    Fecha Envío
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
                {transferencias.map((transferencia) => {
                  const loteCode = getLoteCode(transferencia.nota_entrega);
                  const cantidadInsumos = transferencia.cantidad_insumos || 1;
                  const cantidadTotal = transferencia.cantidad_total || transferencia.cantidad;
                  const detalleInsumos = transferencia.detalle_insumos || transferencia.nombre_insumo;
                  
                  return (
                    <tr key={transferencia.nota_entrega || transferencia.id_transferencia} className="border-b border-stroke dark:border-strokedark">
                      <td className="px-4 py-5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                          {loteCode}
                        </span>
                      </td>
                      <td className="px-4 py-5">
                        <div className="max-w-xs">
                          <p className="text-black dark:text-white font-medium">
                            {transferencia.nombre_insumo}
                          </p>
                          {cantidadInsumos > 1 && (
                            <details className="mt-1">
                              <summary className="text-xs text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
                                Ver detalle ({cantidadInsumos} insumos)
                              </summary>
                              <div className="mt-1 text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                {detalleInsumos.split(' | ').map((item, idx) => (
                                  <div key={idx} className="py-0.5">• {item}</div>
                                ))}
                              </div>
                            </details>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-5">
                        <p className="text-black dark:text-white font-semibold">
                          {cantidadTotal} <span className="text-xs font-normal text-gray-500">unidades</span>
                        </p>
                        {cantidadInsumos > 1 && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {cantidadInsumos} tipos de insumos
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-5">
                        <p className="text-sm text-black dark:text-white">
                          {transferencia.almacen_origen}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{transferencia.institucion_origen}</p>
                      </td>
                      <td className="px-4 py-5">
                        <p className="text-sm text-black dark:text-white">
                          {new Date(transferencia.fecha_envio).toLocaleDateString('es-ES')}
                        </p>
                      </td>
                      <td className="px-4 py-5">
                        <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${getEstadoBadge(transferencia.estado)}`}>
                          {transferencia.estado}
                        </span>
                      </td>
                      <td className="px-4 py-5">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleAprobar(transferencia)}
                            className="inline-flex items-center justify-center rounded-md bg-green-600 px-4 py-2 text-center font-medium text-white hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700 transition-colors"
                          >
                            Aceptar
                          </button>
                          <button
                            onClick={() => handleRechazar(transferencia)}
                            className="inline-flex items-center justify-center rounded-md bg-red-600 px-4 py-2 text-center font-medium text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 transition-colors"
                          >
                            Rechazar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default TransferenciasPendientes;
