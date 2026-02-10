import { useEffect, useState } from 'react';
import PageMeta from '../components/common/PageMeta';
import CrudTable, { CrudColumn, PaginationInfo } from '../components/crud/CrudTable';
import { usuariosApi, Usuario } from '../api/usuarios';
import Swal from 'sweetalert2';
import { 
  fetchCiudadanoByCedula, 
  fetchRoles, 
  fetchAlmacenes, 
  createUsuarioAlmacen
} from '../api/services/usuarios';

interface Ciudadano {
  CEDULA: string;
  PRIMER_NOMBRE: string;
  SEGUNDO_NOMBRE?: string;
  PRIMER_APELLIDO: string;
  SEGUNDO_APELLIDO?: string;
}

export default function Usuarios() {
  const [data, setData] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationInfo | undefined>();
  const [currentPage, setCurrentPage] = useState(1);

  const columns: CrudColumn[] = [
    { key: 'cedula', label: 'Cédula', type: 'text' },
    { key: 'nombre_usuario', label: 'Nombre', type: 'text' },
    { key: 'email', label: 'Email', type: 'text' },
    { 
      key: 'rol', 
      label: 'Rol', 
      type: 'text',
      render: (row: any) => {
        const rolObj = row.rol || row.ROL;
        return rolObj?.nombre_rol || rolObj?.NOMBRE_ROL || 'Sin rol';
      }
    },
    { 
      key: 'almacen', 
      label: 'Almacén', 
      type: 'text',
      render: (row: any) => {
        const almacenObj = row.almacen || row.ALMACEN;
        return almacenObj?.nombre_almacen || almacenObj?.NOMBRE_ALMACEN || 'Sin almacén';
      }
    },
    { 
      key: 'status', 
      label: 'Estado', 
      type: 'status',
      render: (row: any) => (row.status || row.STATUS) === 'A' ? 'Activo' : 'Inactivo'
    },
  ];

  const fetchData = async (page: number = 1) => {
    setLoading(true);
    try {
      const response = await usuariosApi.getAllPaginated(page);
      let usuarios = response.data ?? [];
      
      setData(usuarios);
      setPagination(response.pagination);
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar',
        text: e?.message || 'No se pudieron cargar los usuarios',
        confirmButtonText: 'Aceptar'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

  const handleCreate = async () => {
    // Paso 1: Buscar ciudadano por cédula
    const { value: formData } = await Swal.fire({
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

    const cedula = formData;

    if (!cedula) return;

    // Buscar ciudadano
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

      const ciudadano: Ciudadano = await fetchCiudadanoByCedula(cedula);

      Swal.close();

      // Mostrar datos del ciudadano y formulario completo
      await mostrarFormularioCompleto(ciudadano);

    } catch (error: any) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Ciudadano no encontrado',
        text: error?.message || 'No se encontraron datos para esta cédula',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  const mostrarFormularioCompleto = async (ciudadano: Ciudadano) => {
    try {
      // Obtener roles y almacenes
      let [rolesData, almacenesData] = await Promise.all([
        fetchRoles(),
        fetchAlmacenes()
      ]);

      // Generar sugerencias
      const nombreCompleto = `${ciudadano.PRIMER_NOMBRE} ${ciudadano.SEGUNDO_NOMBRE || ''}`.trim();
      const apellidoCompleto = `${ciudadano.PRIMER_APELLIDO} ${ciudadano.SEGUNDO_APELLIDO || ''}`.trim();
      const nombreSugerido = `${ciudadano.PRIMER_NOMBRE}.${ciudadano.PRIMER_APELLIDO}`.toLowerCase().replace(/\s+/g, '');
      const emailSugerido = `${nombreSugerido}@ivss.gob.ve`;

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Crear Usuario</h2>',
        html: `
          <div class="space-y-4 text-left px-2">
            <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
              <h3 class="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">✓ Ciudadano Verificado</h3>
              <div class="space-y-1 text-xs text-blue-800 dark:text-blue-400">
                <p><span class="font-medium">Cédula:</span> ${ciudadano.CEDULA}</p>
                <p><span class="font-medium">Nombre:</span> ${nombreCompleto}</p>
                <p><span class="font-medium">Apellido:</span> ${apellidoCompleto}</p>
              </div>
            </div>

            <p class="text-sm text-gray-600 dark:text-gray-400">Paso 2: Complete los datos del usuario</p>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre de Usuario</label>
              <input id="swal-input-username" type="text" value="${nombreSugerido}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="usuario.apellido">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
              <input id="swal-input-email" type="email" value="${emailSugerido}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="correo@ivss.gob.ve">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contraseña</label>
              <input id="swal-input-password" type="password" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Mínimo 6 caracteres">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rol</label>
              <select id="swal-input-rol" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="">Seleccione un rol</option>
                ${rolesData.map(r => `<option value="${r.id}">${r.nombre}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Almacén</label>
              <select id="swal-input-almacen" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="">Sin almacén asignado</option>
                ${almacenesData.map((a: any) => `<option value="${a.id || a.ID_ALMACEN}">${a.nombre || a.NOMBRE_ALMACEN}</option>`).join('')}
              </select>
            </div>
            <script>
              function toggleInstitucionField() {
                const rolSelect = document.getElementById('swal-input-rol');
                const institucionField = document.getElementById('institucion-field');
                // Rol 4 es "Centro Receptor"
                if (rolSelect.value === '4') {
                  institucionField.style.display = 'block';
                } else {
                  institucionField.style.display = 'none';
                }
              }
            </script>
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
          const almacen = (document.getElementById('swal-input-almacen') as HTMLSelectElement).value;

          if (!username.trim()) {
            Swal.showValidationMessage('El nombre de usuario es obligatorio');
            return false;
          }
          if (!email.trim()) {
            Swal.showValidationMessage('El email es obligatorio');
            return false;
          }
          if (!password.trim()) {
            Swal.showValidationMessage('La contraseña es obligatoria');
            return false;
          }
          if (password.length < 6) {
            Swal.showValidationMessage('La contraseña debe tener al menos 6 caracteres');
            return false;
          }
          if (!rol) {
            Swal.showValidationMessage('Debe seleccionar un rol');
            return false;
          }

          return {
            cedula: ciudadano.CEDULA,
            username,
            email,
            password,
            rolId: Number(rol),
            almacenId: almacen ? Number(almacen) : null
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

          // Usar la misma función del login para crear el usuario
          await createUsuarioAlmacen(formValues);

          Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: 'Usuario creado correctamente',
            timer: 2000,
            showConfirmButton: false
          });

          await fetchData();
        } catch (createError: any) {
          Swal.close();
          Swal.fire({
            icon: 'error',
            title: 'Error al crear',
            text: createError?.message || 'No se pudo crear el usuario',
            confirmButtonText: 'Aceptar'
          });
        }
      }
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e?.message || 'Ocurrió un error al cargar los catálogos',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  const handleEdit = async (row: Usuario) => {
    try {
      // Obtener roles y almacenes
      const [roles, almacenes] = await Promise.all([
        usuariosApi.getRoles(),
        usuariosApi.getAlmacenes()
      ]);

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Usuario</h2>',
        html: `
          <div class="space-y-4 text-left px-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cédula</label>
              <input id="swal-input-cedula" type="text" value="${row.cedula}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ej: V-12345678">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre de Usuario</label>
              <input id="swal-input-nombre" type="text" value="${row.nombre_usuario}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ingrese el nombre completo">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
              <input id="swal-input-email" type="email" value="${row.email}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="correo@ejemplo.com">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nueva Contraseña</label>
              <input id="swal-input-clave" type="password" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Dejar vacío para mantener la actual">
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Solo ingrese una nueva contraseña si desea cambiarla</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rol</label>
              <select id="swal-input-rol" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="">Seleccione un rol</option>
                ${roles.map(r => {
                  const isSelected = r.id_rol === row.fk_id_rol;
                  return `<option value="${r.id_rol}" ${isSelected ? 'selected' : ''}>${r.nombre_rol}</option>`;
                }).join('')}
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Almacén</label>
              <select id="swal-input-almacen" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="">Seleccione un almacén</option>
                ${almacenes.map(a => {
                  const isSelected = a.id_almacen === row.fk_id_almacen;
                  return `<option value="${a.id_almacen}" ${isSelected ? 'selected' : ''}>${a.nombre_almacen}</option>`;
                }).join('')}
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Estado</label>
              <select id="swal-input-status" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="A" ${row.status === 'A' ? 'selected' : ''}>Activo</option>
                <option value="I" ${row.status === 'I' ? 'selected' : ''}>Inactivo</option>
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
        confirmButtonText: 'Actualizar Usuario',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        scrollbarPadding: false,
        preConfirm: () => {
          const cedula = (document.getElementById('swal-input-cedula') as HTMLInputElement).value;
          const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
          const email = (document.getElementById('swal-input-email') as HTMLInputElement).value;
          const clave = (document.getElementById('swal-input-clave') as HTMLInputElement).value;
          const rol = (document.getElementById('swal-input-rol') as HTMLSelectElement).value;
          const almacen = (document.getElementById('swal-input-almacen') as HTMLSelectElement).value;
          const status = (document.getElementById('swal-input-status') as HTMLSelectElement).value;

          if (!cedula.trim()) {
            Swal.showValidationMessage('La cédula es obligatoria');
            return false;
          }
          if (!nombre.trim()) {
            Swal.showValidationMessage('El nombre es obligatorio');
            return false;
          }
          if (!email.trim()) {
            Swal.showValidationMessage('El email es obligatorio');
            return false;
          }
          if (clave && clave.length < 6) {
            Swal.showValidationMessage('La contraseña debe tener al menos 6 caracteres');
            return false;
          }
          if (!rol) {
            Swal.showValidationMessage('Debe seleccionar un rol');
            return false;
          }
          if (!almacen) {
            Swal.showValidationMessage('Debe seleccionar un almacén');
            return false;
          }

          const updateData: any = {
            cedula,
            nombre_usuario: nombre,
            email,
            fk_id_rol: Number(rol),
            fk_id_almacen: Number(almacen),
            status
          };

          // Solo incluir la contraseña si se proporcionó una nueva
          if (clave.trim()) {
            updateData.clave = clave;
          }

          return updateData;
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

          await usuariosApi.update(row.id_usuario, formValues);

          Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: 'Usuario actualizado correctamente',
            timer: 2000,
            showConfirmButton: false
          });

          await fetchData();
        } catch (updateError: any) {
          Swal.close();
          Swal.fire({
            icon: 'error',
            title: 'Error al actualizar',
            text: updateError?.message || 'No se pudo actualizar el usuario',
            confirmButtonText: 'Aceptar'
          });
        }
      }
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error al actualizar',
        text: e?.message || 'No se pudo actualizar el usuario',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  const handleView = async (row: Usuario) => {
    await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Información del Usuario</h2>',
      html: `
        <div class="text-left space-y-3 px-2">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">ID</p>
              <p class="text-base text-gray-900 dark:text-white">${row.id_usuario}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Cédula</p>
              <p class="text-base text-gray-900 dark:text-white">${row.cedula}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Nombre</p>
              <p class="text-base text-gray-900 dark:text-white">${row.nombre_usuario}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Email</p>
              <p class="text-base text-gray-900 dark:text-white">${row.email}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Rol</p>
              <p class="text-base text-gray-900 dark:text-white">${row.rol?.nombre_rol || 'Sin rol'}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Almacén</p>
              <p class="text-base text-gray-900 dark:text-white">${row.almacen?.nombre_almacen || 'Sin almacén'}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Estado</p>
              <p class="text-base text-gray-900 dark:text-white">${row.status === 'A' ? 'Activo' : 'Inactivo'}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Fecha Creación</p>
              <p class="text-base text-gray-900 dark:text-white">${row.fecha_creacion ? new Date(row.fecha_creacion).toLocaleDateString('es-VE') : 'N/A'}</p>
            </div>
          </div>
        </div>
      `,
      width: '600px',
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3b82f6',
      customClass: {
        popup: 'rounded-2xl',
        htmlContainer: 'max-h-[65vh] overflow-y-auto'
      }
    });
  };

  const handleDelete = async (row: Usuario) => {
    try {
      const result = await Swal.fire({
        title: '¿Está seguro?',
        html: `¿Desea eliminar el usuario <strong>${row.nombre_usuario}</strong>?<br><br>Esta acción no se puede deshacer.`,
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

          await usuariosApi.delete(row.id_usuario);

          Swal.fire({
            icon: 'success',
            title: '¡Eliminado!',
            text: 'El usuario ha sido eliminado correctamente',
            timer: 2000,
            showConfirmButton: false
          });

          await fetchData();
        } catch (deleteError: any) {
          Swal.close();
          Swal.fire({
            icon: 'error',
            title: 'Error al eliminar',
            text: deleteError?.message || 'No se pudo eliminar el usuario',
            confirmButtonText: 'Aceptar'
          });
        }
      }
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error al eliminar',
        text: e?.message || 'No se pudo eliminar el usuario',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  return (
    <>
      <PageMeta 
        title="Usuarios - Sistema de Almacén IVSS"
        description="Módulo de gestión de usuarios"
      />
    <div className="p-6">
      <CrudTable
        title="Usuarios"
        columns={columns}
        data={data}
        statusKey="status"
        loading={loading}
        pagination={pagination}
        onPageChange={setCurrentPage}
        onCreate={handleCreate}
        onEdit={(row) => handleEdit(row as Usuario)}
        onDelete={(row) => handleDelete(row as Usuario)}
        onView={(row) => handleView(row as Usuario)}
      />
    </div>
    </>
  );
}
