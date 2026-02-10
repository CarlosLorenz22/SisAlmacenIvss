import { useEffect, useState } from 'react';
import CrudTable, { CrudColumn } from '../components/crud/CrudTable';
import { almacenesApi, TipoAlmacen } from '../api/almacenes';
import Swal from 'sweetalert2';

interface Almacen {
  ID_ALMACEN: number;
  NOMBRE_ALMACEN: string;
  FK_ID_TIPO: number;
  STATUS: string;
  TIPO_ALMACEN?: {
    ID_TIPO_ALMACEN: number;
    NOMBRE_TIPO: string;
  };
}

export default function Distribuciones() {
  const [data, setData] = useState<Almacen[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [tiposMap, setTiposMap] = useState<Map<number, string>>(new Map());

  const columns: CrudColumn[] = [
    { key: 'NOMBRE_ALMACEN', label: 'Nombre', type: 'text' },
    { 
      key: 'TIPO', 
      label: 'Tipo', 
      type: 'text',
      render: (row: any) => {
        // Buscar en TIPO_ALMACEN primero, luego en el mapa de tipos
        const tipoObj = row.TIPO_ALMACEN;
        if (tipoObj?.NOMBRE_TIPO) return tipoObj.NOMBRE_TIPO;
        if (tipoObj?.nombre_tipo) return tipoObj.nombre_tipo;
        // Buscar por FK_ID_TIPO en el mapa cargado
        const tipoId = row.FK_ID_TIPO || row.fk_id_tipo;
        if (tipoId && tiposMap.has(tipoId)) {
          return tiposMap.get(tipoId);
        }
        return 'Sin tipo';
      }
    },
    { 
      key: 'STATUS', 
      label: 'Estado', 
      type: 'status',
      render: (row: any) => row.STATUS === 'A' ? 'Activo' : 'Inactivo'
    },
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      // Cargar tipos primero para el mapa
      const tipos = await almacenesApi.getTipos();
      const map = new Map<number, string>();
      tipos.forEach((t: TipoAlmacen) => {
        const id = t.ID_TIPO_ALMACEN || t.id_tipo_almacen;
        const nombre = t.NOMBRE_TIPO || t.nombre_tipo || 'Sin nombre';
        if (id) map.set(id, nombre);
      });
      setTiposMap(map);

      const list = await almacenesApi.getAll();
      // Filtrar solo los almacenes con tipo = 3 (Secundario) SIN institución asignada
      const distribuciones = list.filter((almacen: any) => {
        const tipoId = almacen.FK_ID_TIPO || almacen.fk_id_tipo;
        const instId = almacen.FK_ID_INSTITUCION || almacen.fk_id_institucion;
        return parseInt(tipoId) === 3 && !instId;
      });
      setData(distribuciones ?? []);
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar',
        text: e?.message || 'No se pudieron cargar las distribuciones',
        confirmButtonText: 'Aceptar'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async () => {
    try {
      const allTipos = await almacenesApi.getTipos();
      // Solo mostrar tipo 3 (Secundario/Distribución)
      const tipos = allTipos.filter(t => (t.ID_TIPO_ALMACEN || t.id_tipo_almacen) === 3);

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Crear Distribución</h2>',
        html: `
          <div class="space-y-4 text-left px-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre del Almacén</label>
              <input id="swal-input-nombre" type="text" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ingrese el nombre">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo de Almacén</label>
              <select id="swal-input-tipo" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="">Seleccione un tipo</option>
                ${tipos.map(t => `<option value="${t.ID_TIPO_ALMACEN || t.id_tipo_almacen}">${t.NOMBRE_TIPO || t.nombre_tipo}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Estado</label>
              <select id="swal-input-status" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="A">Activo</option>
                <option value="I">Inactivo</option>
              </select>
            </div>
          </div>
        `,
        width: '600px',
        heightAuto: false,
        customClass: {
          popup: 'rounded-2xl',
          htmlContainer: 'max-h-[65vh] overflow-y-auto',
          confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
          cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
        },
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Crear Almacén',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        scrollbarPadding: false,
        preConfirm: () => {
          const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
          const tipo = (document.getElementById('swal-input-tipo') as HTMLSelectElement).value;
          const status = (document.getElementById('swal-input-status') as HTMLSelectElement).value;

          if (!nombre.trim()) {
            Swal.showValidationMessage('El nombre es obligatorio');
            return false;
          }
          if (!tipo) {
            Swal.showValidationMessage('Debe seleccionar un tipo');
            return false;
          }

          return {
            NOMBRE_ALMACEN: nombre,
            FK_ID_TIPO: Number(tipo),
            STATUS: status
          };
        }
      });

      if (formValues) {
        try {
          Swal.fire({
            title: 'Creando...',
            text: 'Por favor espere',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading();
            }
          });

          await almacenesApi.create(formValues);

          Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: 'Almacén creado correctamente',
            timer: 2000,
            showConfirmButton: false
          });

          await fetchData();
        } catch (createError: any) {
          Swal.close();
          Swal.fire({
            icon: 'error',
            title: 'Error al crear',
            text: createError?.message || 'No se pudo crear el almacén',
            confirmButtonText: 'Aceptar'
          });
        }
      }
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e?.message || 'Ocurrió un error inesperado',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  const handleEdit = async (row: Almacen) => {
    try {
      const allTipos = await almacenesApi.getTipos();
      // Solo mostrar tipo 3 (Secundario/Distribución)
      const tipos = allTipos.filter(t => (t.ID_TIPO_ALMACEN || t.id_tipo_almacen) === 3);

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Distribución</h2>',
        html: `
          <div class="space-y-4 text-left px-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre del Almacén</label>
              <input id="swal-input-nombre" type="text" value="${row.NOMBRE_ALMACEN}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ingrese el nombre">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo de Almacén</label>
              <select id="swal-input-tipo" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="">Seleccione un tipo</option>
                ${tipos.map(t => {
                  const tipoId = t.ID_TIPO_ALMACEN || t.id_tipo_almacen;
                  const isSelected = tipoId === row.FK_ID_TIPO;
                  return `<option value="${tipoId}" ${isSelected ? 'selected' : ''}>${t.NOMBRE_TIPO || t.nombre_tipo}</option>`;
                }).join('')}
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Estado</label>
              <select id="swal-input-status" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="A" ${row.STATUS === 'A' ? 'selected' : ''}>Activo</option>
                <option value="I" ${row.STATUS === 'I' ? 'selected' : ''}>Inactivo</option>
              </select>
            </div>
          </div>
        `,
        width: '600px',
        heightAuto: false,
        customClass: {
          popup: 'rounded-2xl',
          htmlContainer: 'max-h-[65vh] overflow-y-auto',
          confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
          cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
        },
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Actualizar Almacén',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        scrollbarPadding: false,
        preConfirm: () => {
          const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
          const tipo = (document.getElementById('swal-input-tipo') as HTMLSelectElement).value;
          const status = (document.getElementById('swal-input-status') as HTMLSelectElement).value;

          if (!nombre.trim()) {
            Swal.showValidationMessage('El nombre es obligatorio');
            return false;
          }
          if (!tipo) {
            Swal.showValidationMessage('Debe seleccionar un tipo');
            return false;
          }

          return {
            NOMBRE_ALMACEN: nombre,
            FK_ID_TIPO: Number(tipo),
            STATUS: status
          };
        }
      });

      if (formValues) {
        try {
          Swal.fire({
            title: 'Actualizando...',
            text: 'Por favor espere',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading();
            }
          });

          await almacenesApi.update(row.ID_ALMACEN, formValues);

          Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: 'Almacén actualizado correctamente',
            timer: 2000,
            showConfirmButton: false
          });

          await fetchData();
        } catch (updateError: any) {
          Swal.close();
          Swal.fire({
            icon: 'error',
            title: 'Error al actualizar',
            text: updateError?.message || 'No se pudo actualizar el almacén',
            confirmButtonText: 'Aceptar'
          });
        }
      }
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e?.message || 'Ocurrió un error inesperado',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  const handleDelete = async (row: Almacen) => {
    try {
      const result = await Swal.fire({
        title: '¿Está seguro?',
        html: `¿Desea eliminar el almacén <strong>${row.NOMBRE_ALMACEN}</strong>?<br><br>Esta acción no se puede deshacer.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
      });

      if (result.isConfirmed) {
        try {
          Swal.fire({
            title: 'Eliminando...',
            text: 'Por favor espere',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading();
            }
          });

          await almacenesApi.delete(row.ID_ALMACEN);

          Swal.fire({
            icon: 'success',
            title: '¡Eliminado!',
            text: 'El almacén ha sido eliminado correctamente',
            timer: 2000,
            showConfirmButton: false
          });

          await fetchData();
        } catch (deleteError: any) {
          Swal.close();
          Swal.fire({
            icon: 'error',
            title: 'Error al eliminar',
            text: deleteError?.message || 'No se pudo eliminar el almacén',
            confirmButtonText: 'Aceptar'
          });
        }
      }
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e?.message || 'Ocurrió un error inesperado',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  return (
    <div className="p-6">
      <CrudTable
        title="Distribuciones"
        columns={columns}
        data={data}
        statusKey="STATUS"
        loading={loading}
        onCreate={handleCreate}
        onEdit={(row) => handleEdit(row as Almacen)}
        onDelete={(row) => handleDelete(row as Almacen)}
        onView={() => {}}
      />
    </div>
  );
}
