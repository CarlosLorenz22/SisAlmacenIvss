import { useEffect, useState } from 'react';
import CrudTable, { CrudColumn } from '../components/crud/CrudTable';
import Swal from 'sweetalert2';
import {
  fetchSalidasFarmacia,
  createSalidaFarmacia,
  updateSalidaFarmacia,
} from '../api/services/farmacias';
import { fetchAlmacenes } from '../api/services/usuarios';

interface SalidaFarmacia {
  id_salida_farmacia: number;
  cedula: string;
  nombre_solicitante: string;
  cantidad_solicitada: number;
  cantidad_entregada: number;
  insumo: string;
  farmacia?: any;
  institucion?: any;
  estado: string;
  observacion?: string;
  fecha_salida?: string;
  fecha_creacion?: string;
  lote?: string;
  fecha_vencimiento?: string;
}

export default function SalidasFarmacia() {
  const [data, setData] = useState<SalidaFarmacia[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const columns: CrudColumn[] = [
    { key: 'cedula', label: 'Cédula Solicitante', type: 'text' },
    { key: 'nombre_solicitante', label: 'Nombre', type: 'text' },
    { key: 'insumo', label: 'Insumo', type: 'text' },
    { key: 'cantidad_solicitada', label: 'Cantidad Solicitada', type: 'number' },
    { key: 'cantidad_entregada', label: 'Cantidad Entregada', type: 'number' },
    { key: 'farmacia_nombre', label: 'Farmacia', type: 'text' },
    { key: 'institucion_nombre', label: 'Institución Origen', type: 'text' },
    { key: 'estado', label: 'Estado', type: 'text' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const salidas = await fetchSalidasFarmacia();
      setData(salidas);
    } catch (error) {
      console.error('Error al cargar salidas:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar las salidas'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    // Paso 1: Buscar ciudadano por cédula
    const { value: cedulaData } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Registrar Salida de Insumo</h2>',
      html: `
        <div class="text-left px-2">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cédula del encargado de farmacia</label>
            <div class="flex gap-2">
              <select id="swal-input-nacionalidad" class="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="V">V</option>
                <option value="E">E</option>
              </select>
              <input id="swal-input-cedula" type="text" inputmode="numeric" pattern="[0-9]*" class="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="12345678">
            </div>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">Ingrese solo los números de la cédula</p>
          </div>
        </div>
      `,
      width: '500px',
      heightAuto: false,
      customClass: {
        popup: 'rounded-2xl',
        htmlContainer: 'max-h-[65vh] overflow-y-auto',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
      },
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Siguiente',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      scrollbarPadding: false,
      didOpen: () => {
        // Validar que solo se ingresen números en el campo de cédula
        const cedulaInput = document.getElementById('swal-input-cedula') as HTMLInputElement;
        cedulaInput?.addEventListener('input', (e) => {
          const target = e.target as HTMLInputElement;
          target.value = target.value.replace(/[^0-9]/g, '');
        });
        cedulaInput?.addEventListener('keypress', (e) => {
          if (!/[0-9]/.test(e.key)) {
            e.preventDefault();
          }
        });
      },
      preConfirm: () => {
        const nacionalidad = (document.getElementById('swal-input-nacionalidad') as HTMLSelectElement).value;
        const cedula = (document.getElementById('swal-input-cedula') as HTMLInputElement).value;
        if (!cedula.trim()) {
          Swal.showValidationMessage('La cédula es obligatoria');
          return false;
        }
        if (!/^[0-9]+$/.test(cedula.trim())) {
          Swal.showValidationMessage('La cédula solo debe contener números');
          return false;
        }
        return `${nacionalidad}${cedula.trim()}`;
      }
    });

    if (!cedulaData) return;

    try {
      Swal.fire({
        title: 'Validando...',
        text: 'Por favor espere',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      // Verificar que la cédula pertenece a un usuario activo de farmacia
      const response = await fetch('/api/usuarios-farmacia/validar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ cedula: cedulaData })
      });

      if (!response.ok) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Usuario no válido',
          text: 'La cédula no corresponde a un encargado de farmacia activo'
        });
        return;
      }

      const usuarioFarmacia = await response.json();
      Swal.close();

      // Paso 2: Mostrar formulario completo
      await mostrarFormularioCompleto(cedulaData, usuarioFarmacia);

    } catch (error: any) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo validar al usuario'
      });
    }
  };

  const mostrarFormularioCompleto = async (cedula: string, usuarioFarmacia: any) => {
    try {
      // Obtener almacenes de la institución de la farmacia
      const almacenesResponse = await fetchAlmacenes();
      const almacenesFarmacia = almacenesResponse.filter((a: any) => 
        a.FK_ID_INSTITUCION === usuarioFarmacia.farmacia.fk_id_institucion
      );

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Registrar Salida de Insumo</h2>',
        html: `
          <div class="space-y-3 text-left px-3">
            <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2 mb-2">
              <h3 class="text-xs font-semibold text-blue-900 dark:text-blue-300 mb-1">✓ Usuario Validado</h3>
              <div class="space-y-0.5 text-xs text-blue-800 dark:text-blue-400">
                <p><span class="font-medium">Cédula:</span> ${cedula}</p>
                <p><span class="font-medium">Nombre:</span> ${usuarioFarmacia.nombre_usuario}</p>
                <p><span class="font-medium">Farmacia:</span> ${usuarioFarmacia.farmacia.nombre_farmacia}</p>
              </div>
            </div>

            <p class="text-xs text-gray-600 dark:text-gray-400 font-medium">Paso 2: Complete los datos de la salida</p>

            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Insumo <span class="text-red-500">*</span></label>
              <input id="swal-input-insumo" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Nombre del insumo solicitado">
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Cantidad Solicitada <span class="text-red-500">*</span></label>
                <input id="swal-input-cantidad-solicitada" type="number" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="0" min="1">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Cantidad Entregada <span class="text-red-500">*</span></label>
                <input id="swal-input-cantidad-entregada" type="number" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="0" min="0">
              </div>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Almacén Origen <span class="text-red-500">*</span></label>
              <select id="swal-input-almacen" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                <option value="">-- Seleccione un almacén --</option>
                ${almacenesFarmacia.map((a: any) => `<option value="${a.id_almacen}">${a.nombre_almacen}</option>`).join('')}
              </select>
            </div>
          </div>
        `,
        width: '700px',
        heightAuto: false,
        customClass: {
          popup: 'rounded-2xl',
          htmlContainer: 'max-h-[60vh] overflow-y-auto',
          confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
          cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
        },
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Registrar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        scrollbarPadding: false,
        preConfirm: () => {
          const insumo = (document.getElementById('swal-input-insumo') as HTMLInputElement).value;
          const cantidadSolicitada = (document.getElementById('swal-input-cantidad-solicitada') as HTMLInputElement).value;
          const cantidadEntregada = (document.getElementById('swal-input-cantidad-entregada') as HTMLInputElement).value;
          const almacen = (document.getElementById('swal-input-almacen') as HTMLSelectElement).value;

          if (!insumo.trim()) {
            Swal.showValidationMessage('El insumo es obligatorio');
            return false;
          }
          if (!cantidadSolicitada || Number(cantidadSolicitada) < 1) {
            Swal.showValidationMessage('Cantidad solicitada debe ser mayor a 0');
            return false;
          }
          if (!cantidadEntregada || Number(cantidadEntregada) < 0) {
            Swal.showValidationMessage('Cantidad entregada no puede ser negativa');
            return false;
          }
          if (!almacen) {
            Swal.showValidationMessage('Debe seleccionar un almacén');
            return false;
          }

          return {
            cedula,
            nombre_solicitante: usuarioFarmacia.nombre_usuario,
            insumo,
            cantidad_solicitada: Number(cantidadSolicitada),
            cantidad_entregada: Number(cantidadEntregada),
            fk_id_farmacia: usuarioFarmacia.fk_id_farmacia,
            fk_id_institucion: usuarioFarmacia.farmacia.fk_id_institucion,
            fk_id_almacen: Number(almacen),
            status: 'A'
          };
        }
      });

      if (formValues) {
        Swal.fire({
          title: 'Registrando...',
          text: 'Por favor espere',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await createSalidaFarmacia(formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Salida registrada correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData();
      }
    } catch (error: any) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.response?.data?.message || 'No se pudo registrar la salida'
      });
    }
  };

  const handleEdit = async (row: any) => {
    try {
      const almacenesData = await fetchAlmacenes();
      const almacenesFarmacia = almacenesData.filter((a: any) => a.FK_ID_INSTITUCION === row.FK_ID_INSTITUCION);

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Salida</h2>',
        html: `
          <div class="space-y-3 text-left px-3">
            <div class="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg p-2 mb-2">
              <p class="text-xs text-gray-600 dark:text-gray-400"><span class="font-medium">Cédula:</span> ${row.cedula}</p>
              <p class="text-xs text-gray-600 dark:text-gray-400"><span class="font-medium">Solicitante:</span> ${row.nombre_solicitante}</p>
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Insumo</label>
              <input id="swal-input-insumo" type="text" value="${row.insumo}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Cantidad Solicitada</label>
                <input id="swal-input-cantidad-solicitada" type="number" value="${row.cantidad_solicitada}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" min="1">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Cantidad Entregada</label>
                <input id="swal-input-cantidad-entregada" type="number" value="${row.cantidad_entregada}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" min="0">
              </div>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Almacén Origen</label>
              <select id="swal-input-almacen" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                ${almacenesFarmacia.map((a: any) => `<option value="${a.id_almacen}" ${a.id_almacen === row.FK_ID_ALMACEN ? 'selected' : ''}>${a.nombre_almacen}</option>`).join('')}
              </select>
            </div>
          </div>
        `,
        width: '700px',
        heightAuto: false,
        customClass: {
          popup: 'rounded-2xl',
          htmlContainer: 'max-h-[60vh] overflow-y-auto',
          confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
          cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
        },
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Guardar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        scrollbarPadding: false,
        preConfirm: () => {
          const insumo = (document.getElementById('swal-input-insumo') as HTMLInputElement).value;
          const cantidadSolicitada = (document.getElementById('swal-input-cantidad-solicitada') as HTMLInputElement).value;
          const cantidadEntregada = (document.getElementById('swal-input-cantidad-entregada') as HTMLInputElement).value;
          const almacen = (document.getElementById('swal-input-almacen') as HTMLSelectElement).value;

          if (!insumo.trim()) {
            Swal.showValidationMessage('El insumo es obligatorio');
            return false;
          }

          return {
            insumo,
            cantidad_solicitada: Number(cantidadSolicitada),
            cantidad_entregada: Number(cantidadEntregada),
            fk_id_almacen: Number(almacen)
          };
        }
      });

      if (formValues) {
        Swal.fire({
          title: 'Actualizando...',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await updateSalidaFarmacia(row.id_salida_farmacia, formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Salida actualizada correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData();
      }
    } catch (error: any) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.response?.data?.message || 'No se pudo actualizar la salida'
      });
    }
  };

  const handleDelete = async (row: any) => {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      html: `¿Desea cancelar esta salida de <strong>${row.insumo}</strong>?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      customClass: {
        popup: 'rounded-2xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
      }
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: 'Cancelando...',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await updateSalidaFarmacia(row.id_salida_farmacia, { status: 'C' });

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Salida cancelada correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData();
      } catch (error) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo cancelar la salida'
        });
      }
    }
  };

  // Función para ver detalles
  const handleView = async (row: any) => {
    await Swal.fire({
      title: '<h2 class="text-xl font-bold text-gray-800 dark:text-white">Detalles de la Salida</h2>',
      html: `
        <div class="text-left space-y-3 px-2">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-500">Cédula Solicitante</p>
              <p class="font-medium">${row.cedula || 'N/A'}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Nombre</p>
              <p class="font-medium">${row.nombre_solicitante || 'N/A'}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Insumo</p>
              <p class="font-medium">${row.insumo || 'N/A'}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Cantidad</p>
              <p class="font-medium">${row.cantidad_solicitada || 0}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Farmacia Destino</p>
              <p class="font-medium">${row.farmacia_nombre || 'N/A'}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Estado</p>
              <p class="font-medium">${row.estado || 'N/A'}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Lote</p>
              <p class="font-medium">${row.lote || 'N/A'}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Observación</p>
              <p class="font-medium">${row.observacion || 'Sin observación'}</p>
            </div>
          </div>
        </div>
      `,
      width: '550px',
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3b82f6',
      customClass: {
        popup: 'rounded-2xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
      }
    });
  };

  return (
    <CrudTable
      title="Registro de Salidas de Insumos"
      columns={columns}
      data={data}
      loading={loading}
      onRefresh={fetchData}
      onCreate={handleCreate}
      onView={handleView}
      onDelete={handleDelete}
    />
  );
}
