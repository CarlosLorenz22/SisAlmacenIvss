import { useEffect, useState } from 'react';
import CrudTable, { CrudColumn, PaginationInfo } from '../components/crud/CrudTable';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import {
  fetchFarmacias,
  createFarmacia,
  updateFarmacia,
  type Farmacia,
} from '../api/services/farmacias';
import { fetchCiudadanoByCedula } from '../api/services/usuarios';

export default function Farmacias() {
  const { user } = useAuth();
  const [data, setData] = useState<Farmacia[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationInfo | undefined>();
  const [currentPage, setCurrentPage] = useState<number>(1);

  const columns: CrudColumn[] = [
    { key: 'nombre_farmacia', label: 'Nombre', type: 'text' },
    { key: 'codigo_farmacia', label: 'RIF', type: 'text' },
    { key: 'direccion', label: 'Dirección', type: 'text' },
    { key: 'telefono', label: 'Teléfono', type: 'text' },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'responsable', label: 'Responsable', type: 'text' },
    {
      key: 'institucion',
      label: 'Institución',
      type: 'text',
      render: (row: any) => row.institucion?.nombre_institucion || 'Sin institución'
    },
    {
      key: 'status',
      label: 'Estado',
      type: 'status',
      render: (row: any) => row.status === 'A' ? 'Activo' : 'Inactivo'
    }
  ];

  useEffect(() => {
    fetchData(currentPage);
  }, [user, currentPage]);

  const fetchData = async (page: number = 1) => {
    setLoading(true);
    try {
      const response = await fetchFarmacias(page);
      setData(response.data);
      setPagination({
        current_page: response.pagination.current_page,
        last_page: response.pagination.last_page,
        total: response.pagination.total,
        per_page: response.pagination.per_page
      });
    } catch (error) {
      console.error('Error al cargar farmacias:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar las farmacias'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleCreate = async () => {
    // Paso 1: Buscar ciudadano por cédula
    const { value: cedulaData } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Verificar Responsable</h2>',
      html: `
        <div class="text-left px-2">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cédula del responsable</label>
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
      confirmButtonText: 'Buscar Ciudadano',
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
        title: 'Buscando...',
        text: 'Verificando datos del responsable',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const responsable = await fetchCiudadanoByCedula(cedulaData);
      Swal.close();
      await mostrarFormularioCompleto(cedulaData, responsable);

    } catch (error: any) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Responsable no encontrado',
        text: 'La cédula no se encuentra registrada en el sistema SIRA'
      });
    }
  };

  const mostrarFormularioCompleto = async (cedula: string, responsableData: any) => {
    const nombreResponsable = `${responsableData.PRIMER_NOMBRE} ${responsableData.PRIMER_APELLIDO}`;

    const { value: formValues } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Crear Farmacia</h2>',
      html: `
        <div class="space-y-3 text-left px-3">
          <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-2 mb-2">
            <h3 class="text-xs font-semibold text-green-900 dark:text-green-300 mb-1">📍 Institución Asignada</h3>
            <p class="text-xs text-green-800 dark:text-green-400 font-medium">${user?.institucion?.nombre || 'No especificada'}</p>
          </div>

          <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2 mb-2">
            <h3 class="text-xs font-semibold text-blue-900 dark:text-blue-300 mb-1">✓ Responsable Verificado</h3>
            <div class="space-y-0.5 text-xs text-blue-800 dark:text-blue-400">
              <p><span class="font-medium">Cédula:</span> ${cedula}</p>
              <p><span class="font-medium">Nombre:</span> ${nombreResponsable}</p>
            </div>
          </div>

          <p class="text-xs text-gray-600 dark:text-gray-400 font-medium">Paso 2: Complete los datos de la farmacia</p>

          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre <span class="text-red-500">*</span></label>
            <input id="swal-input-nombre" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Nombre de la farmacia">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">RIF <span class="text-red-500">*</span></label>
            <input id="swal-input-rif" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="J-12345678-9">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Dirección</label>
            <input id="swal-input-direccion" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Dirección">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Teléfono</label>
            <input id="swal-input-telefono" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Teléfono">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input id="swal-input-email" type="email" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Email">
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
      confirmButtonText: 'Crear',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      scrollbarPadding: false,
      preConfirm: () => {
        const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
        const rif = (document.getElementById('swal-input-rif') as HTMLInputElement).value;
        const direccion = (document.getElementById('swal-input-direccion') as HTMLInputElement).value;
        const telefono = (document.getElementById('swal-input-telefono') as HTMLInputElement).value;
        const email = (document.getElementById('swal-input-email') as HTMLInputElement).value;

        if (!nombre.trim()) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return false;
        }
        if (!rif.trim()) {
          Swal.showValidationMessage('El RIF es obligatorio');
          return false;
        }

        if (!user?.institucion?.id) {
          Swal.showValidationMessage('No se encontró institución asignada');
          return false;
        }

        return {
          nombre_farmacia: nombre,
          codigo_farmacia: rif,
          direccion,
          telefono,
          email,
          responsable: nombreResponsable,
          fk_id_institucion: user.institucion.id
        };
      }
    });

    if (formValues) {
      try {
        Swal.fire({
          title: 'Creando...',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await createFarmacia(formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Farmacia creada correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData(currentPage);
      } catch (error: any) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.response?.data?.message || 'No se pudo crear la farmacia'
        });
      }
    }
  };

  const handleEdit = async (row: any) => {
    const { value: formValues } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Farmacia</h2>',
      html: `
        <div class="space-y-3 text-left px-3">
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre</label>
            <input id="swal-input-nombre" type="text" value="${row.nombre_farmacia}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">RIF</label>
            <input id="swal-input-rif" type="text" value="${row.codigo_farmacia || ''}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Dirección</label>
            <input id="swal-input-direccion" type="text" value="${row.direccion || ''}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Teléfono</label>
            <input id="swal-input-telefono" type="text" value="${row.telefono || ''}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input id="swal-input-email" type="email" value="${row.email || ''}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Responsable</label>
            <input id="swal-input-responsable" type="text" value="${row.responsable || ''}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" disabled>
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
        const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
        const rif = (document.getElementById('swal-input-rif') as HTMLInputElement).value;
        const direccion = (document.getElementById('swal-input-direccion') as HTMLInputElement).value;
        const telefono = (document.getElementById('swal-input-telefono') as HTMLInputElement).value;
        const email = (document.getElementById('swal-input-email') as HTMLInputElement).value;

        if (!nombre.trim()) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return false;
        }

        return {
          nombre_farmacia: nombre,
          codigo_farmacia: rif,
          direccion,
          telefono,
          email
        };
      }
    });

    if (formValues) {
      try {
        Swal.fire({
          title: 'Actualizando...',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await updateFarmacia(row.id_farmacia, formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Farmacia actualizada correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData(currentPage);
      } catch (error: any) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.response?.data?.message || 'No se pudo actualizar la farmacia'
        });
      }
    }
  };

  const handleDelete = async (row: any) => {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      html: `¿Desea desactivar la farmacia <strong>${row.nombre_farmacia}</strong>?`,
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

        await updateFarmacia(row.id_farmacia, { status: 'I' });

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Farmacia desactivada correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData(currentPage);
      } catch (error) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo desactivar la farmacia'
        });
      }
    }
  };

  return (
    <CrudTable
      title="Gestión de Farmacias"
      columns={columns}
      data={data}
      loading={loading}
      onRefresh={() => fetchData(currentPage)}
      onCreate={handleCreate}
      onEdit={handleEdit}
      onDelete={handleDelete}
      pagination={pagination}
      onPageChange={handlePageChange}
    />
  );
}
