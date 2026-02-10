import { useState, useEffect } from "react";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import { choferesApi, Chofer } from "../../api/choferes";
import Swal from "sweetalert2";
import { fetchCiudadanoByCedula } from "../../api/services/usuarios";

interface Ciudadano {
  CEDULA: string;
  PRIMER_NOMBRE: string;
  SEGUNDO_NOMBRE?: string;
  PRIMER_APELLIDO: string;
  SEGUNDO_APELLIDO?: string;
  SEXO?: string;
}

const Choferes = () => {
  const [choferes, setChoferes] = useState<Chofer[]>([]);
  const [loading, setLoading] = useState(true);

  const columns: CrudColumn[] = [
    { key: "cedula", label: "Cédula" },
    { key: "primer_nombre", label: "Primer Nombre" },
    { key: "primer_apellido", label: "Primer Apellido" },
    { key: "sexo", label: "Sexo", render: (row: any) => row.sexo === 'M' ? 'Masculino' : row.sexo === 'F' ? 'Femenino' : row.sexo },
    { key: "tipo_licencia", label: "Tipo de Licencia" },
    { key: "status", label: "Estado", type: "status" },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await choferesApi.getAll();

      if (response.success) {
        const normalizedData = response.data.map((item: Chofer) => ({
          id_chofer: item.ID_CHOFER || item.id_chofer,
          cedula: item.CEDULA || item.cedula,
          primer_nombre: item.PRIMER_NOMBRE || item.primer_nombre,
          segundo_nombre: item.SEGUNDO_NOMBRE || item.segundo_nombre,
          primer_apellido: item.PRIMER_APELLIDO || item.primer_apellido,
          segundo_apellido: item.SEGUNDO_APELLIDO || item.segundo_apellido,
          sexo: item.SEXO || item.sexo,
          tipo_licencia: item.TIPO_LICENCIA || item.tipo_licencia,
          status: item.STATUS || item.status,
        }));

        setChoferes(normalizedData);
      }
    } catch (error) {
      console.error("Error al cargar choferes:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudieron cargar los choferes",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    // Paso 1: Buscar ciudadano por cédula con loading integrado
    let cedulaCompleta = '';
    
    const { value: ciudadanoEncontrado } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Verificar Ciudadano</h2>',
      html: `
        <div class="text-left px-2">
          <div id="form-busqueda">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cédula del Chofer</label>
            <div class="flex gap-2">
              <select id="swal-input-nacionalidad" class="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="V">V</option>
                <option value="E">E</option>
              </select>
              <input id="swal-input-cedula" type="text" inputmode="numeric" pattern="[0-9]*" class="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="12345678">
            </div>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">Ingrese solo los números de la cédula</p>
          </div>
          <div id="loading-busqueda" class="hidden text-center py-8">
            <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p class="text-gray-600 dark:text-gray-300">Buscando datos del ciudadano...</p>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Por favor espere</p>
          </div>
          <div id="error-busqueda" class="hidden bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 mt-4">
            <p class="text-red-700 dark:text-red-300 text-sm" id="error-mensaje"></p>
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
        // Ocultar error si se empieza a escribir
        cedulaInput?.addEventListener('focus', () => {
          const errorDiv = document.getElementById('error-busqueda');
          if (errorDiv) errorDiv.classList.add('hidden');
        });
      },
      preConfirm: async () => {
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
        
        cedulaCompleta = `${nacionalidad}${cedula.trim()}`;
        
        // Mostrar loading, ocultar formulario
        const formDiv = document.getElementById('form-busqueda');
        const loadingDiv = document.getElementById('loading-busqueda');
        const errorDiv = document.getElementById('error-busqueda');
        const confirmBtn = Swal.getConfirmButton();
        const cancelBtn = Swal.getCancelButton();
        
        if (formDiv) formDiv.classList.add('hidden');
        if (loadingDiv) loadingDiv.classList.remove('hidden');
        if (errorDiv) errorDiv.classList.add('hidden');
        if (confirmBtn) confirmBtn.style.display = 'none';
        if (cancelBtn) cancelBtn.textContent = 'Cancelar búsqueda';
        
        try {
          const ciudadano = await fetchCiudadanoByCedula(cedulaCompleta);
          return ciudadano;
        } catch (error: any) {
          // Mostrar error, volver a mostrar formulario
          if (formDiv) formDiv.classList.remove('hidden');
          if (loadingDiv) loadingDiv.classList.add('hidden');
          if (errorDiv) {
            errorDiv.classList.remove('hidden');
            const errorMensaje = document.getElementById('error-mensaje');
            if (errorMensaje) {
              errorMensaje.textContent = error?.message || 'No se encontraron datos para esta cédula en el sistema SIRA';
            }
          }
          if (confirmBtn) confirmBtn.style.display = '';
          if (cancelBtn) cancelBtn.textContent = 'Cancelar';
          
          return false;
        }
      }
    });

    if (!ciudadanoEncontrado) return;

    // Mostrar formulario con datos del ciudadano
    await mostrarFormularioChofer(ciudadanoEncontrado as Ciudadano);
  };

  const mostrarFormularioChofer = async (ciudadano: Ciudadano) => {
    const nombreCompleto = `${ciudadano.PRIMER_NOMBRE} ${ciudadano.SEGUNDO_NOMBRE || ''} ${ciudadano.PRIMER_APELLIDO} ${ciudadano.SEGUNDO_APELLIDO || ''}`.replace(/\s+/g, ' ').trim();
    
    const { value: choferData } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Crear Chofer</h2>',
      html: `
        <div class="text-left space-y-4 px-2">
          <div class="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg mb-4">
            <p class="text-sm text-blue-800 dark:text-blue-200">
              <strong>Ciudadano encontrado:</strong><br>
              ${nombreCompleto}<br>
              <span class="text-xs">Cédula: ${ciudadano.CEDULA}</span>
            </p>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cédula</label>
              <input id="swal-cedula" type="text" value="${ciudadano.CEDULA}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sexo</label>
              <select id="swal-sexo" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
                <option value="M" ${ciudadano.SEXO === 'M' ? 'selected' : ''}>Masculino</option>
                <option value="F" ${ciudadano.SEXO === 'F' ? 'selected' : ''}>Femenino</option>
              </select>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primer Nombre</label>
              <input id="swal-primer-nombre" type="text" value="${ciudadano.PRIMER_NOMBRE}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Segundo Nombre</label>
              <input id="swal-segundo-nombre" type="text" value="${ciudadano.SEGUNDO_NOMBRE || ''}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primer Apellido</label>
              <input id="swal-primer-apellido" type="text" value="${ciudadano.PRIMER_APELLIDO}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Segundo Apellido</label>
              <input id="swal-segundo-apellido" type="text" value="${ciudadano.SEGUNDO_APELLIDO || ''}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Licencia <span class="text-red-500">*</span></label>
            <select id="swal-tipo-licencia" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
              <option value="">Seleccione el tipo de licencia</option>
              <option value="1er Grado">1er Grado</option>
              <option value="2do Grado">2do Grado</option>
              <option value="3er Grado">3er Grado</option>
              <option value="4to Grado">4to Grado</option>
              <option value="5to Grado">5to Grado</option>
            </select>
          </div>
        </div>
      `,
      width: '600px',
      heightAuto: false,
      customClass: {
        popup: 'rounded-2xl',
        htmlContainer: 'max-h-[75vh] overflow-y-auto',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
      },
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Guardar Chofer',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      scrollbarPadding: false,
      preConfirm: () => {
        const tipoLicencia = (document.getElementById('swal-tipo-licencia') as HTMLSelectElement).value;
        const sexo = (document.getElementById('swal-sexo') as HTMLSelectElement).value;

        if (!tipoLicencia) {
          Swal.showValidationMessage('Debe seleccionar el tipo de licencia');
          return false;
        }

        if (!sexo) {
          Swal.showValidationMessage('Debe seleccionar el sexo');
          return false;
        }

        const data = {
          cedula: ciudadano.CEDULA,
          primer_nombre: ciudadano.PRIMER_NOMBRE,
          segundo_nombre: ciudadano.SEGUNDO_NOMBRE || null,
          primer_apellido: ciudadano.PRIMER_APELLIDO,
          segundo_apellido: ciudadano.SEGUNDO_APELLIDO || null,
          sexo: sexo,
          tipo_licencia: tipoLicencia,
          status: 'A'
        };
        
        console.log('Datos a enviar al crear chofer:', data);
        return data;
      }
    });

    if (choferData) {
      try {
        Swal.fire({
          title: 'Guardando...',
          text: 'Creando registro del chofer',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        const response = await choferesApi.create(choferData);
        Swal.close();

        if (response?.success) {
          Swal.fire({
            icon: 'success',
            title: 'Chofer Creado',
            text: response.message || 'El chofer se ha registrado correctamente',
            timer: 2000,
            showConfirmButton: false,
          });
          fetchData();
        }
      } catch (error: any) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.message || 'No se pudo crear el chofer',
        });
      }
    }
  };

  const handleView = async (item: Chofer) => {
    const nombreCompleto = `${item.primer_nombre} ${item.segundo_nombre || ''} ${item.primer_apellido} ${item.segundo_apellido || ''}`.replace(/\s+/g, ' ').trim();
    
    await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Información del Chofer</h2>',
      html: `
        <div class="text-left space-y-3 px-2">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">ID</p>
              <p class="text-base text-gray-900 dark:text-white">${item.id_chofer}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Cédula</p>
              <p class="text-base text-gray-900 dark:text-white">${item.cedula}</p>
            </div>
            <div class="col-span-2">
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Nombre Completo</p>
              <p class="text-base text-gray-900 dark:text-white">${nombreCompleto}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Sexo</p>
              <p class="text-base text-gray-900 dark:text-white">${item.sexo === 'M' ? 'Masculino' : item.sexo === 'F' ? 'Femenino' : item.sexo}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Tipo de Licencia</p>
              <p class="text-base text-gray-900 dark:text-white">${item.tipo_licencia}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Estado</p>
              <p class="text-base text-gray-900 dark:text-white">
                <span class="px-2 py-1 rounded-full text-xs ${item.status === 'A' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                  ${item.status === 'A' ? 'Activo' : 'Inactivo'}
                </span>
              </p>
            </div>
          </div>
        </div>
      `,
      width: '550px',
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3b82f6',
      customClass: {
        popup: 'rounded-2xl',
        htmlContainer: 'max-h-[65vh] overflow-y-auto'
      }
    });
  };

  const handleEdit = async (item: Chofer) => {
    const { value: choferData } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Chofer</h2>',
      html: `
        <div class="text-left space-y-4 px-2">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cédula</label>
              <input type="text" value="${item.cedula}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sexo</label>
              <select id="swal-edit-sexo" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
                <option value="M" ${item.sexo === 'M' ? 'selected' : ''}>Masculino</option>
                <option value="F" ${item.sexo === 'F' ? 'selected' : ''}>Femenino</option>
              </select>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primer Nombre</label>
              <input type="text" value="${item.primer_nombre}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Segundo Nombre</label>
              <input type="text" value="${item.segundo_nombre || ''}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primer Apellido</label>
              <input type="text" value="${item.primer_apellido}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Segundo Apellido</label>
              <input type="text" value="${item.segundo_apellido || ''}" readonly 
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white cursor-not-allowed">
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Licencia <span class="text-red-500">*</span></label>
              <select id="swal-edit-tipo-licencia" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
                <option value="1er Grado" ${item.tipo_licencia === '1er Grado' ? 'selected' : ''}>1er Grado</option>
                <option value="2do Grado" ${item.tipo_licencia === '2do Grado' ? 'selected' : ''}>2do Grado</option>
                <option value="3er Grado" ${item.tipo_licencia === '3er Grado' ? 'selected' : ''}>3er Grado</option>
                <option value="4to Grado" ${item.tipo_licencia === '4to Grado' ? 'selected' : ''}>4to Grado</option>
                <option value="5to Grado" ${item.tipo_licencia === '5to Grado' ? 'selected' : ''}>5to Grado</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estado</label>
              <select id="swal-edit-status" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
                <option value="A" ${item.status === 'A' ? 'selected' : ''}>Activo</option>
                <option value="I" ${item.status === 'I' ? 'selected' : ''}>Inactivo</option>
              </select>
            </div>
          </div>
        </div>
      `,
      width: '600px',
      heightAuto: false,
      customClass: {
        popup: 'rounded-2xl',
        htmlContainer: 'max-h-[75vh] overflow-y-auto',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
      },
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      scrollbarPadding: false,
      preConfirm: () => {
        const tipoLicencia = (document.getElementById('swal-edit-tipo-licencia') as HTMLSelectElement).value;
        const sexo = (document.getElementById('swal-edit-sexo') as HTMLSelectElement).value;
        const status = (document.getElementById('swal-edit-status') as HTMLSelectElement).value;

        return {
          cedula: item.cedula,
          primer_nombre: item.primer_nombre,
          segundo_nombre: item.segundo_nombre || null,
          primer_apellido: item.primer_apellido,
          segundo_apellido: item.segundo_apellido || null,
          sexo: sexo,
          tipo_licencia: tipoLicencia,
          status: status
        };
      }
    });

    if (choferData) {
      try {
        Swal.fire({
          title: 'Actualizando...',
          text: 'Guardando cambios',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        const response = await choferesApi.update(item.id_chofer!, choferData);
        Swal.close();

        if (response?.success) {
          Swal.fire({
            icon: 'success',
            title: 'Actualizado',
            text: response.message || 'El chofer se ha actualizado correctamente',
            timer: 2000,
            showConfirmButton: false,
          });
          fetchData();
        }
      } catch (error: any) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.message || 'No se pudo actualizar el chofer',
        });
      }
    }
  };

  const handleDelete = async (item: Chofer) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      html: `¿Desea eliminar al chofer <strong>${item.primer_nombre} ${item.primer_apellido}</strong>?<br><br>Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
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

        const response = await choferesApi.delete(item.id_chofer!);
        Swal.close();

        if (response.success) {
          Swal.fire({
            icon: 'success',
            title: 'Eliminado',
            text: response.message || 'El chofer ha sido eliminado',
            timer: 2000,
            showConfirmButton: false,
          });
          fetchData();
        }
      } catch (error: any) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.message || 'No se pudo eliminar el chofer',
        });
      }
    }
  };

  return (
    <div className="p-6">
      <CrudTable
        title="Gestión de Choferes"
        columns={columns}
        data={choferes}
        loading={loading}
        onCreate={handleCreate}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRefresh={fetchData}
      />
    </div>
  );
};

export default Choferes;
