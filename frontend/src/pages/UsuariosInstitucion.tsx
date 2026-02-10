import { useEffect, useState } from 'react';
import CrudTable, { CrudColumn, PaginationInfo } from '../components/crud/CrudTable';
import Swal from 'sweetalert2';
import { API_BASE_URL } from '../config/api';
import { 
  fetchUsuariosInstitucion,
  createUsuarioInstitucion,
  updateUsuarioInstitucion,
  deleteUsuarioInstitucion,
  fetchInstituciones,
  type UsuarioInstitucion,
  
} from '../api/services/usuariosInstitucion';
import { 
  fetchCiudadanoByCedula, 
  fetchRoles, 
  fetchAlmacenes,
  
} from '../api/services/usuarios';

interface Ciudadano {
  CEDULA: string;
  PRIMER_NOMBRE: string;
  SEGUNDO_NOMBRE?: string;
  PRIMER_APELLIDO: string;
  SEGUNDO_APELLIDO?: string;
}

export default function UsuariosInstitucion() {
  const [data, setData] = useState<UsuarioInstitucion[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationInfo | undefined>();
  const [currentPage, setCurrentPage] = useState(1);

  const columns: CrudColumn[] = [
    { key: 'cedula', label: 'Cédula', type: 'text' },
    { key: 'nombre_usuario', label: 'Nombre', type: 'text' },
    { key: 'email', label: 'Email', type: 'text' },
    { 
      key: 'ROL_NOMBRE', 
      label: 'Rol', 
      type: 'text',
      render: (row: any) => row.rol?.nombre_rol || 'Sin rol'
    },
    { 
      key: 'ALMACEN_NOMBRE', 
      label: 'Almacén', 
      type: 'text',
      render: (row: any) => row.almacen?.nombre_almacen || 'Sin almacén'
    },
    { 
      key: 'INSTITUCION_NOMBRE', 
      label: 'Institución', 
      type: 'text',
      render: (row: any) => row.institucion?.nombre_institucion || 'Sin institución'
    },
    { 
      key: 'status', 
      label: 'Estado', 
      type: 'status',
      render: (row: any) => row.status === 'A' ? 'Activo' : 'Inactivo'
    },
  ];

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

  const fetchData = async (page: number = 1) => {
    setLoading(true);
    try {
      const response = await fetchUsuariosInstitucion(page);
      setData(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los usuarios de institución'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    // Paso 1: Buscar ciudadano por cédula (igual que en Usuarios)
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

      const ciudadano: Ciudadano = await fetchCiudadanoByCedula(cedulaData);

      Swal.close();

      // Mostrar datos del ciudadano y formulario completo
      await mostrarFormularioCompleto(ciudadano);

    } catch (error: any) {
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'Ciudadano no encontrado en SIRA',
        html: `
          <div class="text-left space-y-2">
            <p class="text-gray-700 dark:text-gray-300">La cédula <strong>${cedulaData}</strong> no se encuentra registrada en el sistema SIRA.</p>
            <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">Verifique que la cédula esté correctamente ingresada y registrada en SIRA antes de continuar.</p>
          </div>
        `,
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
      // Obtener roles, almacenes e instituciones
      let [rolesData, almacenesData, institucionesData] = await Promise.all([
        fetchRoles(),
        fetchAlmacenes(),
        fetchInstituciones()
      ]);

      // Solo mostrar rol ID=4 (Encargado de Institución)
      rolesData = rolesData.filter(r => r.id === 4);
      
      // Solo mostrar almacenes que tienen institución asignada
      almacenesData = almacenesData.filter((a: any) => {
        const instId = a.FK_ID_INSTITUCION || a.fk_id_institucion;
        return instId && parseInt(instId) > 0;
      });

      // Generar sugerencias
      const nombreCompleto = `${ciudadano.PRIMER_NOMBRE} ${ciudadano.SEGUNDO_NOMBRE || ''}`.trim();
      const apellidoCompleto = `${ciudadano.PRIMER_APELLIDO} ${ciudadano.SEGUNDO_APELLIDO || ''}`.trim();
      const nombreSugerido = `${ciudadano.PRIMER_NOMBRE}.${ciudadano.PRIMER_APELLIDO}`.toLowerCase().replace(/\s+/g, '');
      const emailSugerido = `${nombreSugerido}@ivss.gob.ve`;

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Crear Usuario de Institución</h2>',
        html: `
          <div class="space-y-3 text-left px-3">
            <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2 mb-1">
              <h3 class="text-xs font-semibold text-blue-900 dark:text-blue-300 mb-1">✓ Ciudadano Verificado</h3>
              <div class="space-y-0.5 text-xs text-blue-800 dark:text-blue-400">
                <p><span class="font-medium">Cédula:</span> ${ciudadano.CEDULA}</p>
                <p><span class="font-medium">Nombre:</span> ${nombreCompleto}</p>
                <p><span class="font-medium">Apellido:</span> ${apellidoCompleto}</p>
              </div>
            </div>

            <p class="text-xs text-gray-600 dark:text-gray-400 font-medium">Paso 2: Complete los datos del usuario</p>

            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre de Usuario</label>
              <input id="swal-input-username" type="text" value="${nombreSugerido}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="usuario.apellido">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input id="swal-input-email" type="email" value="${emailSugerido}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="correo@ivss.gob.ve">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Contraseña</label>
              <input id="swal-input-password" type="password" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Mínimo 6 caracteres">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Rol <span class="text-red-500">*</span></label>
              <select id="swal-input-rol" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                <option value="">Seleccione un rol</option>
                ${rolesData.map(r => `<option value="${r.id}">${r.nombre}</option>`).join('')}
              </select>
            </div>
    <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Almacén <span class="text-red-500">*</span></label>
              <input id="swal-input-almacen-search" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs mb-2" placeholder="Buscar almacén...">
              <select id="swal-input-almacen" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                <option value="">Seleccione un almacén</option>
                ${almacenesData
                  .map((a: any) => `<option value="${a.ID_ALMACEN || a.id_almacen}" data-institucion="${a.FK_ID_INSTITUCION || a.fk_id_institucion}">${a.NOMBRE_ALMACEN || a.nombre_almacen}</option>`)
                  .join('')}
              </select>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">La institución se cargará automáticamente</p>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Institución <span class="text-red-500">*</span></label>
              <input id="swal-input-institucion-display" type="text" readonly class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 dark:text-gray-400 text-xs" placeholder="Se cargará al seleccionar almacén">
              <input id="swal-input-institucion" type="hidden">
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
        didOpen: () => {
          const almacenSearch = document.getElementById('swal-input-almacen-search') as HTMLInputElement;
          const almacenSelect = document.getElementById('swal-input-almacen') as HTMLSelectElement;
          const institucionDisplay = document.getElementById('swal-input-institucion-display') as HTMLInputElement;
          const institucionHidden = document.getElementById('swal-input-institucion') as HTMLInputElement;
          
          // Crear mapa de almacenes con institución asignada
          const almacenesConInstitucion = almacenesData
            .map((a: any) => {
              const instId = a.FK_ID_INSTITUCION || a.fk_id_institucion;
              const instEncontrada = institucionesData.find((i: any) => {
                return i.id_institucion === instId || String(i.id_institucion) === String(instId);
              });
              return {
                id: a.ID_ALMACEN || a.id_almacen,
                nombre: a.NOMBRE_ALMACEN || a.nombre_almacen,
                institucion_id: instId,
                institucion_nombre: instEncontrada?.nombre_institucion || `Institución ${instId}`
              };
            });
          
          // Función para cargar la institución cuando se selecciona un almacén
          const cargarInstitucion = () => {
            const selectedValue = almacenSelect!.value;
            
            if (!selectedValue) {
              institucionDisplay!.value = '';
              institucionHidden!.value = '';
              return;
            }
            
            const almacenSeleccionado = almacenesConInstitucion.find(a => a.id === parseInt(selectedValue));
            
            if (almacenSeleccionado) {
              institucionDisplay!.value = almacenSeleccionado.institucion_nombre;
              institucionHidden!.value = almacenSeleccionado.institucion_id.toString();
            }
          };
          
          // Función para actualizar el select de almacenes según búsqueda
          const filtrarAlmacenes = (busqueda: string) => {
            const filtrados = almacenesConInstitucion.filter(a => 
              a.nombre.toLowerCase().includes(busqueda.toLowerCase())
            );
            
            if (filtrados.length > 0) {
              const options = filtrados
                .map(a => `<option value="${a.id}" data-institucion="${a.institucion_id}">${a.nombre}</option>`)
                .join('');
              almacenSelect!.innerHTML = '<option value="">Seleccione un almacén</option>' + options;
            } else {
              almacenSelect!.innerHTML = '<option value="">No se encontraron almacenes</option>';
            }
            // Re-agregar el event listener después de cambiar el HTML
            almacenSelect!.addEventListener('change', cargarInstitucion);
          };
          
          // Evento de búsqueda
          almacenSearch?.addEventListener('input', (e) => {
            const busqueda = (e.target as HTMLInputElement).value;
            filtrarAlmacenes(busqueda);
          });
          
          // Agregar event listener al select
          almacenSelect?.addEventListener('change', cargarInstitucion);
          
          // Cargar todos los almacenes tipo 3 inicialmente
          filtrarAlmacenes('');
        },
        preConfirm: () => {
          const username = (document.getElementById('swal-input-username') as HTMLInputElement).value;
          const email = (document.getElementById('swal-input-email') as HTMLInputElement).value;
          const password = (document.getElementById('swal-input-password') as HTMLInputElement).value;
          const rol = (document.getElementById('swal-input-rol') as HTMLSelectElement).value;
          const almacen = (document.getElementById('swal-input-almacen') as HTMLSelectElement).value;
          const institucion = (document.getElementById('swal-input-institucion') as HTMLInputElement).value;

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
          if (!almacen) {
            Swal.showValidationMessage('Debe seleccionar un almacén');
            return false;
          }
          if (!institucion) {
            Swal.showValidationMessage('Debe seleccionar un almacén válido (institución no encontrada)');
            return false;
          }

          return {
            cedula: ciudadano.CEDULA,
            username,
            email,
            password,
            rolId: Number(rol),
            almacenId: Number(almacen),
            institucionId: Number(institucion)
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

          await createUsuarioInstitucion(formValues);

          Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: 'Usuario de institución creado correctamente',
            timer: 2000,
            showConfirmButton: false
          });

          await fetchData(currentPage);
        } catch (createError: any) {
          Swal.close();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: createError?.response?.data?.error || 'No se pudo crear el usuario de institución'
          });
        }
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
      // Obtener roles, almacenes e instituciones
      let [rolesData, almacenesData, institucionesData] = await Promise.all([
        fetchRoles(),
        fetchAlmacenes(),
        fetchInstituciones()
      ]);

      // Solo mostrar rol ID=4 (Encargado de Institución)
      rolesData = rolesData.filter(r => r.id === 4);
      
      // Solo mostrar almacenes que tienen institución asignada
      almacenesData = almacenesData.filter((a: any) => {
        const instId = a.FK_ID_INSTITUCION || a.fk_id_institucion;
        return instId && parseInt(instId) > 0;
      });

      const { value: formValues } = await Swal.fire({
        title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Usuario de Institución</h2>',
        html: `
          <div class="space-y-3 text-left px-3">
            <div class="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg p-2 mb-2">
              <p class="text-xs text-gray-600 dark:text-gray-400"><span class="font-medium">Cédula:</span> ${row.cedula}</p>
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre de Usuario</label>
              <input id="swal-edit-username" type="text" value="${row.nombre_usuario || ''}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input id="swal-edit-email" type="email" value="${row.email || ''}" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nueva Contraseña</label>
              <input id="swal-edit-password" type="password" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs" placeholder="Dejar vacío para mantener">
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Dejar en blanco para no cambiarla</p>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Rol</label>
              <select id="swal-edit-rol" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                ${rolesData.map(r => {
                  const isSelected = String(r.id) === String(row.rol?.id);
                  return `<option value="${r.id}" ${isSelected ? 'selected' : ''}>${r.nombre}</option>`;
                }).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Almacén <span class="text-red-500">*</span></label>
              <input id="swal-edit-almacen-search" type="text" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs mb-2" placeholder="Buscar almacén...">
              <select id="swal-edit-almacen" class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all text-xs">
                <option value="">Seleccione un almacén</option>
                ${almacenesData
                  .map((a: any) => {
                    const almacenId = a.ID_ALMACEN || a.id_almacen;
                    const isSelected = almacenId === row.almacen?.id_almacen;
                    return `<option value="${almacenId}" data-institucion="${a.FK_ID_INSTITUCION || a.fk_id_institucion}" ${isSelected ? 'selected' : ''}>${a.NOMBRE_ALMACEN || a.nombre_almacen}</option>`;
                  })
                  .join('')}
              </select>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">La institución se cargará automáticamente</p>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Institución</label>
              <input id="swal-edit-institucion-display" type="text" readonly class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 dark:text-gray-400 text-xs" placeholder="Se cargará al seleccionar almacén">
              <input id="swal-edit-institucion" type="hidden">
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
        confirmButtonText: 'Guardar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        scrollbarPadding: false,
        didOpen: () => {
          const almacenSearch = document.getElementById('swal-edit-almacen-search') as HTMLInputElement;
          const almacenSelect = document.getElementById('swal-edit-almacen') as HTMLSelectElement;
          const institucionDisplay = document.getElementById('swal-edit-institucion-display') as HTMLInputElement;
          const institucionHidden = document.getElementById('swal-edit-institucion') as HTMLInputElement;
          
          // Crear mapa de almacenes con institución asignada
          const almacenesConInstitucion = almacenesData
            .map((a: any) => {
              const instId = a.FK_ID_INSTITUCION || a.fk_id_institucion;
              const instEncontrada = institucionesData.find((i: any) => {
                return i.id_institucion === instId || String(i.id_institucion) === String(instId);
              });
              return {
                id: a.ID_ALMACEN || a.id_almacen,
                nombre: a.NOMBRE_ALMACEN || a.nombre_almacen,
                institucion_id: instId,
                institucion_nombre: instEncontrada?.nombre_institucion || `Institución ${instId}`
              };
            });
          
          // Función para cargar la institución cuando se selecciona un almacén
          const cargarInstitucion = () => {
            const selectedValue = almacenSelect!.value;
            
            if (!selectedValue) {
              institucionDisplay!.value = '';
              institucionHidden!.value = '';
              return;
            }
            
            const almacenSeleccionado = almacenesConInstitucion.find(a => a.id === parseInt(selectedValue));
            
            if (almacenSeleccionado) {
              institucionDisplay!.value = almacenSeleccionado.institucion_nombre;
              institucionHidden!.value = almacenSeleccionado.institucion_id.toString();
            }
          };
          
          // Función para actualizar el select de almacenes según búsqueda
          const filtrarAlmacenes = (busqueda: string) => {
            const filtrados = almacenesConInstitucion.filter(a => 
              a.nombre.toLowerCase().includes(busqueda.toLowerCase())
            );
            
            if (filtrados.length > 0) {
              const options = filtrados
                .map(a => {
                  const isSelected = a.id === row.almacen?.id_almacen;
                  return `<option value="${a.id}" data-institucion="${a.institucion_id}" ${isSelected ? 'selected' : ''}>${a.nombre}</option>`;
                })
                .join('');
              almacenSelect!.innerHTML = '<option value="">Seleccione un almacén</option>' + options;
            } else {
              almacenSelect!.innerHTML = '<option value="">No se encontraron almacenes</option>';
            }
            // Re-agregar el event listener después de cambiar el HTML
            almacenSelect!.addEventListener('change', cargarInstitucion);
          };
          
          // Evento de búsqueda
          almacenSearch?.addEventListener('input', (e) => {
            const busqueda = (e.target as HTMLInputElement).value;
            filtrarAlmacenes(busqueda);
          });
          
          // Agregar event listener al select
          almacenSelect?.addEventListener('change', cargarInstitucion);
          
          // Cargar todos los almacenes inicialmente y establecer el almacén actual si existe
          filtrarAlmacenes('');
          if (row.almacen?.id_almacen) {
            setTimeout(() => {
              almacenSelect!.value = row.almacen.id_almacen;
              cargarInstitucion();
            }, 100);
          }
        },
        preConfirm: () => {
          const username = (document.getElementById('swal-edit-username') as HTMLInputElement).value;
          const email = (document.getElementById('swal-edit-email') as HTMLInputElement).value;
          const password = (document.getElementById('swal-edit-password') as HTMLInputElement).value;
          const rol = (document.getElementById('swal-edit-rol') as HTMLSelectElement).value;
          const almacen = (document.getElementById('swal-edit-almacen') as HTMLSelectElement).value;
          const institucion = (document.getElementById('swal-edit-institucion') as HTMLInputElement).value;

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
          if (!rol) {
            Swal.showValidationMessage('Debe seleccionar un rol');
            return false;
          }
          if (!almacen) {
            Swal.showValidationMessage('Debe seleccionar un almacén');
            return false;
          }
          if (!institucion) {
            Swal.showValidationMessage('Debe seleccionar un almacén válido (institución no encontrada)');
            return false;
          }

          const payload: any = {
            username,
            email,
            rolId: Number(rol),
            almacenId: Number(almacen),
            institucionId: Number(institucion)
          };

          // Solo incluir password si se ingresó una nueva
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

        await updateUsuarioInstitucion(row.id_usuario, formValues);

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
        text: error?.response?.data?.error || 'No se pudo actualizar el usuario'
      });
    }
  };

  const handleDelete = async (row: any) => {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      html: `¿Desea eliminar el usuario <strong>${row.nombre_usuario}</strong>?<br/><small class="text-gray-500">Esta acción cambiará el estado a Inactivo</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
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
          title: 'Eliminando...',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await deleteUsuarioInstitucion(row.id_usuario);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Usuario eliminado correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData(currentPage);
      } catch (error) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo eliminar el usuario'
        });
      }
    }
  };

  return (
    <CrudTable
      title="Usuarios de Institución"
      columns={columns}
      data={data}
      loading={loading}
      onRefresh={() => fetchData(currentPage)}
      onCreate={handleCreate}
      onEdit={handleEdit}
      onDelete={handleDelete}
      pagination={pagination}
      onPageChange={setCurrentPage}
      statusKey="status"
    />
  );
}
