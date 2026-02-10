import { useEffect, useState } from 'react';
import CrudTable, { CrudColumn, PaginationInfo } from '../components/crud/CrudTable';
import Swal from 'sweetalert2';
import {
  fetchUsuariosFarmacia,
  createUsuarioFarmacia,
  updateUsuarioFarmacia,
  fetchAllFarmacias,
  type UsuarioFarmacia,
} from '../api/services/farmacias';
import { fetchRoles, fetchCiudadanoByCedula } from '../api/services/usuarios';

interface Ciudadano {
  CEDULA: string;
  PRIMER_NOMBRE: string;
  SEGUNDO_NOMBRE?: string;
  PRIMER_APELLIDO: string;
  SEGUNDO_APELLIDO?: string;
}

export default function UsuariosFarmacia() {
  const [data, setData] = useState<UsuarioFarmacia[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationInfo | undefined>();
  const [currentPage, setCurrentPage] = useState<number>(1);

  const columns: CrudColumn[] = [
    { key: 'cedula', label: 'Cédula', type: 'text' },
    { key: 'nombre_usuario', label: 'Nombre', type: 'text' },
    { key: 'email', label: 'Email', type: 'text' },
    {
      key: 'rol',
      label: 'Rol',
      type: 'text',
      render: (row: any) => row.rol?.nombre_rol || 'Sin rol'
    },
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
    fetchData(currentPage);
  }, [currentPage]);

  const fetchData = async (page: number = 1) => {
    setLoading(true);
    try {
      const response = await fetchUsuariosFarmacia(page);
      setData(response.data);
      setPagination({
        current_page: response.pagination.current_page,
        last_page: response.pagination.last_page,
        total: response.pagination.total,
        per_page: response.pagination.per_page
      });
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los usuarios de farmacia'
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
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Verificar Ciudadano</h2>',
      html: `
        <div class="text-left px-2">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cédula</label>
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
        text: 'Verificando datos del ciudadano',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const ciudadano: Ciudadano = await fetchCiudadanoByCedula(cedulaData);
      Swal.close();
      await mostrarFormularioCompleto(ciudadano);

    } catch (error: any) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Ciudadano no encontrado',
        text: error?.message || 'La cédula no se encuentra registrada en el sistema SIRA',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#3b82f6',
        customClass: {
          popup: 'rounded-2xl',
          confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        }
      });
    }
  };

  const mostrarFormularioCompleto = async (ciudadano: Ciudadano) => {
    try {
      const [rolesData, farmaciasData] = await Promise.all([
        fetchRoles(),
        fetchAllFarmacias()
      ]);

      // Filtrar solo el rol de ENCARGADO DE FARMACIA (ID 5)
      const rolesFarmacia = rolesData.filter(r => r.id === 5 || r.nombre.toUpperCase().includes('FARMACIA'));

      const nombreSugerido = `${ciudadano.PRIMER_NOMBRE}.${ciudadano.PRIMER_APELLIDO}`.toLowerCase().replace(/\s+/g, '');
      const emailSugerido = `${nombreSugerido}@ivss.gob.ve`;

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Crear Usuario de Farmacia</h2>',
        html: `
          <div class="space-y-3 text-left px-3">
            <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2 mb-1">
              <h3 class="text-xs font-semibold text-blue-900 dark:text-blue-300 mb-1">✓ Ciudadano Verificado</h3>
              <div class="space-y-0.5 text-xs text-blue-800 dark:text-blue-400">
                <p><span class="font-medium">Cédula:</span> ${ciudadano.CEDULA}</p>
                <p><span class="font-medium">Nombre:</span> ${ciudadano.PRIMER_NOMBRE} ${ciudadano.SEGUNDO_NOMBRE || ''}</p>
                <p><span class="font-medium">Apellido:</span> ${ciudadano.PRIMER_APELLIDO} ${ciudadano.SEGUNDO_APELLIDO || ''}</p>
              </div>
            </div>

            <p class="text-xs text-gray-600 dark:text-gray-400 font-medium">Paso 2: Complete los datos del usuario</p>

            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre de Usuario</label>
              <input id="swal-input-username" type="text" value="${nombreSugerido}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input id="swal-input-email" type="email" value="${emailSugerido}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Contraseña <span class="text-red-500">*</span></label>
              <input id="swal-input-password" type="password" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Mínimo 6 caracteres">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Rol <span class="text-red-500">*</span></label>
              <select id="swal-input-rol" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                <option value="">Seleccione un rol</option>
                ${rolesFarmacia.map(r => `<option value="${r.id}">${r.nombre}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Farmacia <span class="text-red-500">*</span></label>
              <select id="swal-input-farmacia" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                <option value="">Seleccione una farmacia</option>
                ${farmaciasData.map((f: any) => `<option value="${f.id_farmacia}">${f.nombre_farmacia}</option>`).join('')}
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
        confirmButtonText: 'Crear Usuario',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        scrollbarPadding: false,
        preConfirm: () => {
          const username = (document.getElementById('swal-input-username') as HTMLInputElement).value;
          const email = (document.getElementById('swal-input-email') as HTMLInputElement).value;
          const password = (document.getElementById('swal-input-password') as HTMLInputElement).value;
          const rol = (document.getElementById('swal-input-rol') as HTMLSelectElement).value;
          const farmacia = (document.getElementById('swal-input-farmacia') as HTMLSelectElement).value;

          if (!username.trim()) {
            Swal.showValidationMessage('El nombre de usuario es obligatorio');
            return false;
          }
          if (!email.trim()) {
            Swal.showValidationMessage('El email es obligatorio');
            return false;
          }
          if (!password.trim() || password.length < 6) {
            Swal.showValidationMessage('La contraseña debe tener al menos 6 caracteres');
            return false;
          }
          if (!rol) {
            Swal.showValidationMessage('Debe seleccionar un rol');
            return false;
          }
          if (!farmacia) {
            Swal.showValidationMessage('Debe seleccionar una farmacia');
            return false;
          }

          return {
            cedula: ciudadano.CEDULA,
            nombre_usuario: username,
            email,
            password,
            fk_id_rol: Number(rol),
            fk_id_farmacia: Number(farmacia)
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

        await createUsuarioFarmacia(formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Usuario de farmacia creado correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData(currentPage);
      }
    } catch (error) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los datos necesarios'
      });
    }
  };

  const handleEdit = async (row: any) => {
    try {
      const [rolesData, farmaciasData] = await Promise.all([
        fetchRoles(),
        fetchAllFarmacias()
      ]);

      // Filtrar solo el rol de ENCARGADO DE FARMACIA (ID 5)
      const rolesFarmacia = rolesData.filter(r => r.id === 5 || r.nombre.toUpperCase().includes('FARMACIA'));

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Usuario de Farmacia</h2>',
        html: `
          <div class="space-y-3 text-left px-3">
            <div class="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg p-2 mb-2">
              <p class="text-xs text-gray-600 dark:text-gray-400"><span class="font-medium">Cédula:</span> ${row.cedula}</p>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre de Usuario</label>
              <input id="swal-input-username" type="text" value="${row.nombre_usuario}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input id="swal-input-email" type="email" value="${row.email}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nueva Contraseña</label>
              <input id="swal-input-password" type="password" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Dejar vacío para mantener">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Rol</label>
              <select id="swal-input-rol" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                ${rolesFarmacia.map(r => `<option value="${r.id}" ${r.id === row.fk_id_rol ? 'selected' : ''}>${r.nombre}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Farmacia</label>
              <select id="swal-input-farmacia" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                ${farmaciasData.map((f: any) => `<option value="${f.id_farmacia}" ${f.id_farmacia === row.fk_id_farmacia ? 'selected' : ''}>${f.nombre_farmacia}</option>`).join('')}
              </select>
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
          const username = (document.getElementById('swal-input-username') as HTMLInputElement).value;
          const email = (document.getElementById('swal-input-email') as HTMLInputElement).value;
          const password = (document.getElementById('swal-input-password') as HTMLInputElement).value;
          const rol = (document.getElementById('swal-input-rol') as HTMLSelectElement).value;
          const farmacia = (document.getElementById('swal-input-farmacia') as HTMLSelectElement).value;

          if (!username.trim()) {
            Swal.showValidationMessage('El nombre de usuario es obligatorio');
            return false;
          }
          if (!email.trim()) {
            Swal.showValidationMessage('El email es obligatorio');
            return false;
          }
          if (password && password.length < 6) {
            Swal.showValidationMessage('La contraseña debe tener al menos 6 caracteres');
            return false;
          }

          const payload: any = {
            nombre_usuario: username,
            email,
            fk_id_rol: Number(rol),
            fk_id_farmacia: Number(farmacia)
          };

          if (password && password.trim()) {
            payload.password = password;
          }

          return payload;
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

        await updateUsuarioFarmacia(row.id_usuario_farmacia, formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Usuario actualizado correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData(currentPage);
      }
    } catch (error: any) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.response?.data?.message || 'No se pudo actualizar el usuario'
      });
    }
  };

  const handleDelete = async (row: any) => {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      html: `¿Desea desactivar al usuario <strong>${row.nombre_usuario}</strong>?`,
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

        await updateUsuarioFarmacia(row.id_usuario_farmacia, { status: 'I' });

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Usuario desactivado correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData(currentPage);
      } catch (error) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo desactivar el usuario'
        });
      }
    }
  };

  return (
    <CrudTable
      title="Usuarios de Farmacia"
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
