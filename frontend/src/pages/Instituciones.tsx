
import { useState, useEffect, useRef, useCallback } from 'react';
import CrudTable, { PaginationInfo } from '../components/crud/CrudTable';
import Swal from 'sweetalert2';
import institucionesApi, { Institucion } from '../api/instituciones';
import { normalizeArrayToUpperCase } from '../utils/normalizeData';

// Tipo para el caché de páginas
interface PageCache {
  data: Institucion[];
  pagination: PaginationInfo;
  timestamp: number;
}

const Instituciones = () => {
  const [instituciones, setInstituciones] = useState<Institucion[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationInfo | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  
  // Caché de páginas
  const pageCache = useRef<Map<number, PageCache>>(new Map());
  const CACHE_DURATION = 60000; // 1 minuto de validez del caché

  // Función para verificar si el caché es válido
  const isCacheValid = useCallback((page: number): boolean => {
    const cached = pageCache.current.get(page);
    if (!cached) return false;
    return Date.now() - cached.timestamp < CACHE_DURATION;
  }, []);

  // Función para precargar páginas adyacentes
  const prefetchPages = useCallback(async (currentPage: number, lastPage: number) => {
    const pagesToPrefetch = [currentPage - 1, currentPage + 1, currentPage + 2]
      .filter(p => p >= 1 && p <= lastPage && !isCacheValid(p));
    
    // Precargar en paralelo sin bloquear
    pagesToPrefetch.forEach(async (page) => {
      try {
        const response = await institucionesApi.getAllPaginated(page);
        pageCache.current.set(page, {
          data: normalizeArrayToUpperCase(response.data),
          pagination: response.pagination,
          timestamp: Date.now()
        });
      } catch {
        // Ignorar errores de prefetch
      }
    });
  }, [isCacheValid]);

  // Cargar instituciones al montar el componente o cambiar página
  useEffect(() => {
    loadInstituciones(currentPage);
  }, [currentPage]);

  const loadInstituciones = async (page: number = 1) => {
    // Verificar si tenemos la página en caché
    if (isCacheValid(page)) {
      const cached = pageCache.current.get(page)!;
      setInstituciones(cached.data);
      setPagination(cached.pagination);
      setLoading(false);
      // Precargar páginas adyacentes
      if (cached.pagination) {
        prefetchPages(page, cached.pagination.last_page);
      }
      return;
    }

    try {
      setLoading(true);
      const response = await institucionesApi.getAllPaginated(page);
      const normalizedData = normalizeArrayToUpperCase(response.data);
      
      // Guardar en caché
      pageCache.current.set(page, {
        data: normalizedData,
        pagination: response.pagination,
        timestamp: Date.now()
      });
      
      setInstituciones(normalizedData);
      setPagination(response.pagination);
      
      // Precargar páginas adyacentes
      if (response.pagination) {
        prefetchPages(page, response.pagination.last_page);
      }
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.toString()
      });
    } finally {
      setLoading(false);
    }
  };

  // Limpiar caché al hacer refresh manual
  const handleRefresh = async () => {
    pageCache.current.clear();
    await loadInstituciones(currentPage);
  };

  // Definición de columnas para la tabla
  const columns = [
    { 
      key: 'NOMBRE_INSTITUCION', 
      label: 'Nombre',
      sortable: true,
      searchable: true
    },
    { 
      key: 'TIPO_INSTITUCION', 
      label: 'Tipo',
      sortable: true,
      searchable: true
    },
    { 
      key: 'DIRECCION', 
      label: 'Dirección',
      sortable: false
    },
    { 
      key: 'TELEFONO', 
      label: 'Teléfono',
      sortable: false
    },
    { 
      key: 'EMAIL', 
      label: 'Email',
      sortable: false
    },
    {
      key: 'STATUS',
      label: 'Estado',
      sortable: true,
      render: (row: Institucion) => (
        <span className={`badge ${row.STATUS === 'A' ? 'bg-success' : 'bg-danger'}`}>
          {row.STATUS === 'A' ? 'Activo' : 'Inactivo'}
        </span>
      )
    }
  ];

  // Manejador para crear institución
  const handleCreate = async () => {
    const { value: formValues } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Nueva Institución</h2>',
      html: `
        <div class="space-y-4 text-left px-2">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre *</label>
            <input type="text" id="nombre" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Nombre de la institución" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo</label>
            <select id="tipo" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
              <option value="">Seleccione...</option>
              <option value="Hospital">Hospital</option>
              <option value="Clínica">Clínica</option>
              <option value="Centro de Salud">Centro de Salud</option>
              <option value="Farmacia">Farmacia</option>
              <option value="Laboratorio">Laboratorio</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Dirección</label>
            <textarea id="direccion" rows="2" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Dirección completa"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Teléfono</label>
            <input type="text" id="telefono" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ej: 0414-555-1234">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input type="email" id="email" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="correo@institucion.com">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Estado</label>
            <select id="status" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
              <option value="A" selected>Activo</option>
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
      confirmButtonText: 'Crear',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      scrollbarPadding: false,
      preConfirm: () => {
        const nombre = (document.getElementById('nombre') as HTMLInputElement).value;
        const tipo = (document.getElementById('tipo') as HTMLSelectElement).value;
        const direccion = (document.getElementById('direccion') as HTMLTextAreaElement).value;
        const telefono = (document.getElementById('telefono') as HTMLInputElement).value;
        const email = (document.getElementById('email') as HTMLInputElement).value;
        const status = (document.getElementById('status') as HTMLSelectElement).value;

        if (!nombre) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return false;
        }

        return { nombre, tipo, direccion, telefono, email, status };
      }
    });

    if (formValues) {
      try {
        const newInstitucion: Institucion = {
          NOMBRE_INSTITUCION: formValues.nombre,
          TIPO_INSTITUCION: formValues.tipo || null,
          DIRECCION: formValues.direccion || null,
          TELEFONO: formValues.telefono || null,
          EMAIL: formValues.email || null,
          STATUS: formValues.status as 'A' | 'I'
        };

        await institucionesApi.create(newInstitucion);
        Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: 'Institución creada exitosamente',
          timer: 2000
        });
        pageCache.current.clear(); // Limpiar caché al crear
        loadInstituciones(currentPage);
      } catch (error: any) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.toString()
        });
      }
    }
  };

  // Manejador para editar institución
  const handleEdit = async (row: Institucion) => {
    const { value: formValues } = await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Editar Institución</h2>',
      html: `
        <div class="space-y-4 text-left px-2">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre *</label>
            <input type="text" id="nombre" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" value="${row.NOMBRE_INSTITUCION || ''}" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo</label>
            <select id="tipo" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
              <option value="">Seleccione...</option>
              <option value="Hospital" ${row.TIPO_INSTITUCION === 'Hospital' ? 'selected' : ''}>Hospital</option>
              <option value="Clínica" ${row.TIPO_INSTITUCION === 'Clínica' ? 'selected' : ''}>Clínica</option>
              <option value="Centro de Salud" ${row.TIPO_INSTITUCION === 'Centro de Salud' ? 'selected' : ''}>Centro de Salud</option>
              <option value="Farmacia" ${row.TIPO_INSTITUCION === 'Farmacia' ? 'selected' : ''}>Farmacia</option>
              <option value="Laboratorio" ${row.TIPO_INSTITUCION === 'Laboratorio' ? 'selected' : ''}>Laboratorio</option>
              <option value="Otro" ${row.TIPO_INSTITUCION === 'Otro' ? 'selected' : ''}>Otro</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Dirección</label>
            <textarea id="direccion" rows="2" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">${row.DIRECCION || ''}</textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Teléfono</label>
            <input type="text" id="telefono" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" value="${row.TELEFONO || ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input type="email" id="email" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" value="${row.EMAIL || ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Estado</label>
            <select id="status" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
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
      confirmButtonText: 'Guardar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      scrollbarPadding: false,
      preConfirm: () => {
        const nombre = (document.getElementById('nombre') as HTMLInputElement).value;
        const tipo = (document.getElementById('tipo') as HTMLSelectElement).value;
        const direccion = (document.getElementById('direccion') as HTMLTextAreaElement).value;
        const telefono = (document.getElementById('telefono') as HTMLInputElement).value;
        const email = (document.getElementById('email') as HTMLInputElement).value;
        const status = (document.getElementById('status') as HTMLSelectElement).value;

        if (!nombre) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return false;
        }

        return { nombre, tipo, direccion, telefono, email, status };
      }
    });

    if (formValues) {
      try {
        const updatedInstitucion: Institucion = {
          NOMBRE_INSTITUCION: formValues.nombre,
          TIPO_INSTITUCION: formValues.tipo || null,
          DIRECCION: formValues.direccion || null,
          TELEFONO: formValues.telefono || null,
          EMAIL: formValues.email || null,
          STATUS: formValues.status as 'A' | 'I'
        };

        await institucionesApi.update(row.ID_INSTITUCION!, updatedInstitucion);
        Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: 'Institución actualizada exitosamente',
          timer: 2000
        });
        pageCache.current.clear(); // Limpiar caché al editar
        loadInstituciones(currentPage);
      } catch (error: any) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.toString()
        });
      }
    }
  };

  // Manejador para eliminar institución
  const handleDelete = async (row: Institucion) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      html: `¿Deseas eliminar la institución <strong>${row.NOMBRE_INSTITUCION}</strong>?<br><small>Esta acción no se puede deshacer.</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d'
    });

    if (result.isConfirmed) {
      try {
        await institucionesApi.delete(row.ID_INSTITUCION!);
        Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: 'Institución eliminada exitosamente',
          timer: 2000
        });
        pageCache.current.clear(); // Limpiar caché al eliminar
        loadInstituciones(currentPage);
      } catch (error: any) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.toString()
        });
      }
    }
  };

  return (
    <div className="p-6">
      <CrudTable
        title="Listado de Instituciones"
        data={instituciones}
        columns={columns}
        statusKey="STATUS"
        onCreate={handleCreate}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRefresh={handleRefresh}
        loading={loading}
        pagination={pagination}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default Instituciones;
