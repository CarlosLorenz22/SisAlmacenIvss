import { useEffect, useState } from 'react';
import CrudTable, { CrudColumn } from '../components/crud/CrudTable';
import Swal from 'sweetalert2';
import {
  fetchAlmacenesFarmacia,
  createAlmacenFarmacia,
  updateAlmacenFarmacia,
  fetchAllFarmacias,
} from '../api/services/farmacias';

interface AlmacenFarmacia {
  id_almacen_farmacia: number;
  nombre_almacen: string;
  codigo_almacen?: string;
  descripcion?: string;
  capacidad?: number;
  fk_id_farmacia: number;
  status: string;
  farmacia?: any;
}

export default function AlmacenesFarmacia() {
  const [data, setData] = useState<AlmacenFarmacia[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const columns: CrudColumn[] = [
    { key: 'nombre_almacen', label: 'Nombre Almacén', type: 'text' },
    { key: 'codigo_almacen', label: 'Código', type: 'text' },
    {
      key: 'farmacia',
      label: 'Farmacia',
      type: 'text',
      render: (row: any) => row.farmacia?.nombre_farmacia || 'Sin farmacia'
    },
    {
      key: 'status',
      label: 'Estado',
      type: 'status',
      render: (row: any) => row.status === 'A' ? 'Activo' : 'Inactivo'
    }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const almacenes = await fetchAlmacenesFarmacia();
      setData(almacenes);
    } catch (error) {
      console.error('Error al cargar almacenes:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los almacenes asignados'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const farmaciasData = await fetchAllFarmacias();

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Crear Almacén de Farmacia</h2>',
        html: `
          <div class="space-y-3 text-left px-3">
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre Almacén <span class="text-red-500">*</span></label>
              <input id="swal-input-nombre" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Ej: Almacén Central">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Código</label>
              <input id="swal-input-codigo" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Ej: ALM-001">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Farmacia <span class="text-red-500">*</span></label>
              <select id="swal-input-farmacia" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                <option value="">-- Seleccione una farmacia --</option>
                ${farmaciasData.map((f: any) => `<option value="${f.id_farmacia}">${f.nombre_farmacia}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción</label>
              <textarea id="swal-input-descripcion" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Descripción del almacén" rows="2"></textarea>
            </div>
          </div>
        `,
        width: '600px',
        heightAuto: false,
        customClass: {
          popup: 'rounded-2xl',
          htmlContainer: 'max-h-[60vh] overflow-y-auto',
          confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
          cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
        },
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Crear',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        scrollbarPadding: false,
        preConfirm: () => {
          const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
          const codigo = (document.getElementById('swal-input-codigo') as HTMLInputElement).value;
          const farmacia = (document.getElementById('swal-input-farmacia') as HTMLSelectElement).value;
          const descripcion = (document.getElementById('swal-input-descripcion') as HTMLTextAreaElement).value;

          if (!nombre.trim()) {
            Swal.showValidationMessage('El nombre del almacén es obligatorio');
            return false;
          }
          if (!farmacia) {
            Swal.showValidationMessage('Debe seleccionar una farmacia');
            return false;
          }

          return {
            nombre_almacen: nombre,
            codigo_almacen: codigo || null,
            fk_id_farmacia: Number(farmacia),
            descripcion: descripcion || null
          };
        }
      });

      if (formValues) {
        Swal.fire({
          title: 'Creando...',
          text: 'Por favor espere',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await createAlmacenFarmacia(formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Almacén creado correctamente',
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
        text: error?.response?.data?.message || 'No se pudo crear el almacén'
      });
    }
  };

  const handleEdit = async (row: any) => {
    try {
      const farmaciasData = await fetchAllFarmacias();

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Almacén</h2>',
        html: `
          <div class="space-y-3 text-left px-3">
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre Almacén <span class="text-red-500">*</span></label>
              <input id="swal-input-nombre" type="text" value="${row.nombre_almacen}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Código</label>
              <input id="swal-input-codigo" type="text" value="${row.codigo_almacen || ''}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Farmacia <span class="text-red-500">*</span></label>
              <select id="swal-input-farmacia" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                ${farmaciasData.map((f: any) => `<option value="${f.id_farmacia}" ${f.id_farmacia === row.fk_id_farmacia ? 'selected' : ''}>${f.nombre_farmacia}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción</label>
              <textarea id="swal-input-descripcion" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" rows="2">${row.descripcion || ''}</textarea>
            </div>
          </div>
        `,
        width: '600px',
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
          const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
          const codigo = (document.getElementById('swal-input-codigo') as HTMLInputElement).value;
          const farmacia = (document.getElementById('swal-input-farmacia') as HTMLSelectElement).value;
          const descripcion = (document.getElementById('swal-input-descripcion') as HTMLTextAreaElement).value;

          if (!nombre.trim()) {
            Swal.showValidationMessage('El nombre del almacén es obligatorio');
            return false;
          }
          if (!farmacia) {
            Swal.showValidationMessage('Debe seleccionar una farmacia');
            return false;
          }

          return {
            nombre_almacen: nombre,
            codigo_almacen: codigo || null,
            fk_id_farmacia: Number(farmacia),
            descripcion: descripcion || null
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

        await updateAlmacenFarmacia(row.id_almacen_farmacia, formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Almacén actualizado correctamente',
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
        text: error?.response?.data?.message || 'No se pudo actualizar el almacén'
      });
    }
  };

  const handleDelete = async (row: any) => {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      html: `¿Desea desactivar el almacén <strong>${row.nombre_almacen}</strong>?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, desactivar',
      cancelButtonText: 'Cancelar',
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
          title: 'Desactivando...',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await updateAlmacenFarmacia(row.id_almacen_farmacia, { status: 'I' });

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Almacén desactivado correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData();
      } catch (error) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo desactivar el almacén'
        });
      }
    }
  };

  return (
    <CrudTable
      title="Almacenes por Farmacia"
      columns={columns}
      data={data}
      loading={loading}
      onRefresh={fetchData}
      onCreate={handleCreate}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );
}
