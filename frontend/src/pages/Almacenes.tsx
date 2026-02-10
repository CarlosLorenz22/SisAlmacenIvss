import { useEffect, useState } from 'react';
import PageMeta from '../components/common/PageMeta';
import CrudTable, { CrudColumn, PaginationInfo } from '../components/crud/CrudTable';
import { almacenesApi, Almacen, TipoAlmacen } from '../api/almacenes';
import Swal from 'sweetalert2';
import { normalizeArrayToUpperCase } from '../utils/normalizeData';

export default function Almacenes() {
  const [data, setData] = useState<Almacen[]>([]);
  const [allData, setAllData] = useState<Almacen[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [filterTipo, setFilterTipo] = useState<string>('');
  const [filterInstitucion, setFilterInstitucion] = useState<string>('');
  const [tipos, setTipos] = useState<TipoAlmacen[]>([]);
  const [instituciones, setInstituciones] = useState<any[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | undefined>();
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Filtrar tipos según rol del usuario
  // IMPORTANTE: Excluir siempre el tipo Admin (ID 1) - solo se usa para crear el primer usuario desde register
  const tiposDisponibles = tipos.filter(t => (t.ID_TIPO_ALMACEN || t.id_tipo_almacen) !== 1);

  const columns: CrudColumn[] = [
    { key: 'NOMBRE_ALMACEN', label: 'Nombre', type: 'text' },
    { 
      key: 'TIPO_ALMACEN_NOMBRE', 
      label: 'Tipo', 
      type: 'text',
      render: (row: any) => {
        // Primero intentar obtener del objeto TIPO_ALMACEN
        if (row.TIPO_ALMACEN?.NOMBRE_TIPO) return row.TIPO_ALMACEN.NOMBRE_TIPO;
        if (row.TIPO_ALMACEN?.nombre_tipo) return row.TIPO_ALMACEN.nombre_tipo;
        // Fallback: mostrar el ID
        const tipoId = row.FK_ID_TIPO || row.TIPO_ALMACEN?.ID_TIPO_ALMACEN;
        return tipoId ? `Tipo ${tipoId}` : 'Sin tipo';
      }
    },
    {
      key: 'INSTITUCION',
      label: 'Institución',
      type: 'text',
      render: (row: any) => {
        const inst = row.INSTITUCION || row.institucion || row.NOMBRE_INSTITUCION || row.nombre_institucion;
        return inst && inst.trim() ? inst : 'Sin institución';
      }
    },
    { 
      key: 'STATUS', 
      label: 'Estado', 
      type: 'status',
      render: (row: any) => row.STATUS === 'A' ? 'Activo' : 'Inactivo'
    },
  ];

  const fetchData = async (page: number = 1) => {
    setLoading(true);
    try {
      const response = await almacenesApi.getAllPaginated(page);
      const tiposActuales = await almacenesApi.getTipos();
      const institucionesActuales = await almacenesApi.getInstituciones();
      const institucionesNormalizadas = normalizeArrayToUpperCase(institucionesActuales);
      setTipos(normalizeArrayToUpperCase(tiposActuales));
      setInstituciones(institucionesNormalizadas);
      // Normalizar los datos recibidos
      let normalizedList = normalizeArrayToUpperCase(response.data ?? []);
      // FILTRAR: Excluir almacenes tipo Admin (ID 1) de la lista
      normalizedList = normalizedList.filter((a: any) => {
        const tipoId = Number(a.FK_ID_TIPO || a.TIPO_ALMACEN?.ID_TIPO_ALMACEN || a.fk_id_tipo || 0);
        return tipoId !== 1;
      });
      setAllData(normalizedList);
      // Aplicar filtros actuales
      applyFilters(normalizedList, filterTipo, filterInstitucion, tiposActuales);
      // Actualizar paginación
      setPagination({
        current_page: response.pagination.current_page,
        last_page: response.pagination.last_page,
        total: response.pagination.total,
        per_page: response.pagination.per_page
      });
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar',
        text: e?.message || 'No se pudieron cargar los almacenes',
        confirmButtonText: 'Aceptar'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const applyFilters = (list: Almacen[], tipo: string, institucion: string, _tiposData?: TipoAlmacen[]) => {
    let filtered = list;

    // Filtro por tipo de almacén
    if (tipo) {
      filtered = filtered.filter((almacen: any) => {
        const tipoId = almacen.TIPO_ALMACEN?.ID_TIPO_ALMACEN || almacen.FK_ID_TIPO;
        return tipoId === parseInt(tipo);
      });
    }

    // Filtro por institución
    if (institucion === 'con_institucion') {
      filtered = filtered.filter((almacen: any) => {
        const inst = (almacen.INSTITUCION || almacen.institucion || '').trim();
        return inst.length > 0 && inst.toLowerCase() !== 'sin institución';
      });
    } else if (institucion === 'sin_institucion') {
      filtered = filtered.filter((almacen: any) => {
        const inst = (almacen.INSTITUCION || almacen.institucion || '').trim();
        return inst.length === 0 || inst.toLowerCase() === 'sin institución';
      });
    }

    setData(filtered);
  };

  const handleFilterTipo = (tipoId: string) => {
    setFilterTipo(tipoId);
    applyFilters(allData, tipoId, filterInstitucion, tipos);
  };

  const handleFilterInstitucion = (value: string) => {
    setFilterInstitucion(value);
    applyFilters(allData, filterTipo, value, tipos);
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

  const handleCreate = async () => {
    try {
      // Primero preguntamos qué tipo de almacén crear
      const { value: tipoAlmacen } = await Swal.fire({
        title: 'Tipo de Almacén',
        text: '¿Qué tipo de almacén deseas crear?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sin Institución',
        denyButtonText: 'Con Institución',
        showDenyButton: true,
        cancelButtonText: 'Cancelar',
      });

      if (tipoAlmacen === true) {
        // Crear almacén sin institución
        await handleCreateSinInstitucion();
      } else if (tipoAlmacen === false) {
        // Crear almacén con institución
        await handleCreateConInstitucion();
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

  const handleCreateSinInstitucion = async () => {
    try {
      // Obtener tipos y filtrar según el rol del usuario
      let tiposActuales = await almacenesApi.getTipos();
      // SIEMPRE excluir tipo Admin (ID 1) - solo se usa para registro inicial
      tiposActuales = tiposActuales.filter(t => (t.ID_TIPO_ALMACEN || t.id_tipo_almacen) !== 1);

      const { value: formValues } = await Swal.fire({
        title: 'Crear Almacén (Sin Institución)',
        html: `
          <div class="space-y-4 text-left">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre del Almacén</label>
              <input id="swal-input-nombre" class="swal2-input w-full" placeholder="Ingrese el nombre">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Almacén</label>
              <select id="swal-input-tipo" class="swal2-input w-full">
                <option value="">Seleccione un tipo</option>
                ${tiposActuales.map(t => {
                  const id = t.ID_TIPO_ALMACEN || t.id_tipo_almacen;
                  const nombre = t.NOMBRE_TIPO || t.nombre_tipo || 'Sin nombre';
                  return `<option value="${id}">${nombre}</option>`;
                }).join('')}
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select id="swal-input-status" class="swal2-input w-full">
                <option value="A">Activo</option>
                <option value="I">Inactivo</option>
              </select>
            </div>
          </div>
        `,
        heightAuto: false,
        customClass: {
          popup: 'swal-wide',
          htmlContainer: 'max-h-[65vh] overflow-y-auto',
        },
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Crear',
        cancelButtonText: 'Cancelar',
        scrollbarPadding: false,
        preConfirm: () => {
          const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
          const tipo = (document.getElementById('swal-input-tipo') as HTMLSelectElement).value;
          const status = (document.getElementById('swal-input-status') as HTMLSelectElement).value;

          if (!nombre.trim()) {
            Swal.showValidationMessage('El nombre del almacén es obligatorio');
            return false;
          }
          if (!tipo) {
            Swal.showValidationMessage('Debe seleccionar un tipo de almacén');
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

          await fetchData(currentPage);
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

  const handleCreateConInstitucion = async () => {
    try {
      // Para almacén con institución, SOLO mostrar tipo Secundario (ID 3)
      let tiposActuales = await almacenesApi.getTipos();
      // Filtrar para mostrar SOLO tipo Secundario (ID 3) - los almacenes con institución son siempre secundarios
      tiposActuales = tiposActuales.filter(t => (t.ID_TIPO_ALMACEN || t.id_tipo_almacen) === 3);

      const { value: formValues } = await Swal.fire({
        title: 'Crear Almacén (Con Institución)',
        html: `
          <div class="space-y-4 text-left">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre del Almacén</label>
              <input id="swal-input-nombre" class="swal2-input w-full" placeholder="Ingrese el nombre">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Almacén</label>
              <select id="swal-input-tipo" class="swal2-input w-full">
                <option value="">Seleccione un tipo</option>
                ${tiposActuales.map(t => {
                  const id = t.ID_TIPO_ALMACEN || t.id_tipo_almacen;
                  const nombre = t.NOMBRE_TIPO || t.nombre_tipo || 'Sin nombre';
                  return `<option value="${id}">${nombre}</option>`;
                }).join('')}
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Buscar Institución</label>
              <input id="swal-input-institucion-search" class="swal2-input w-full" placeholder="Escriba para buscar institución..." autocomplete="off">
              <div id="institucion-list" class="mt-2 border border-gray-300 rounded-lg max-h-40 overflow-y-auto" style="display:none;">
                ${instituciones.map(inst => {
                  const id = inst.ID_INSTITUCION || inst.id_institucion;
                  const nombre = inst.NOMBRE_INSTITUCION || inst.nombre_institucion || 'Sin nombre';
                  return `<div class="p-2 hover:bg-blue-100 cursor-pointer border-b border-gray-200" data-inst-id="${id}" data-inst-name="${nombre}">${nombre}</div>`;
                }).join('')}
              </div>
              <input id="swal-input-institucion-id" type="hidden" value="">
              <div id="institucion-selected" class="mt-2 p-2 bg-blue-50 rounded text-sm" style="display:none;"></div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select id="swal-input-status" class="swal2-input w-full">
                <option value="A">Activo</option>
                <option value="I">Inactivo</option>
              </select>
            </div>
          </div>
        `,
        heightAuto: false,
        customClass: {
          popup: 'swal-wide',
          htmlContainer: 'max-h-[65vh] overflow-y-auto swal-html-container-large',
        },
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Crear',
        cancelButtonText: 'Cancelar',
        scrollbarPadding: false,
        didOpen: () => {
          const searchInput = document.getElementById('swal-input-institucion-search') as HTMLInputElement;
          const listDiv = document.getElementById('institucion-list') as HTMLDivElement;
          const selectedDiv = document.getElementById('institucion-selected') as HTMLDivElement;
          const idInput = document.getElementById('swal-input-institucion-id') as HTMLInputElement;
          const items = document.querySelectorAll('#institucion-list [data-inst-id]');

          searchInput.addEventListener('input', (e) => {
            const query = (e.target as HTMLInputElement).value.toLowerCase();
            let hasVisibleItems = false;
            items.forEach(item => {
              const name = item.getAttribute('data-inst-name') || '';
              if (name.toLowerCase().includes(query)) {
                (item as HTMLElement).style.display = 'block';
                hasVisibleItems = true;
              } else {
                (item as HTMLElement).style.display = 'none';
              }
            });
            // Mostrar el dropdown si hay texto y hay items visibles
            listDiv.style.display = (query.length > 0 && hasVisibleItems) ? 'block' : 'none';
          });

          items.forEach(item => {
            item.addEventListener('click', () => {
              const id = item.getAttribute('data-inst-id');
              const name = item.getAttribute('data-inst-name');
              idInput.value = id || '';
              searchInput.value = name || '';
              listDiv.style.display = 'none';
              selectedDiv.style.display = 'block';
              selectedDiv.textContent = '✓ Institución seleccionada: ' + name;
            });
          });
        },
        preConfirm: () => {
          const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
          const tipo = (document.getElementById('swal-input-tipo') as HTMLSelectElement).value;
          const institucionId = (document.getElementById('swal-input-institucion-id') as HTMLInputElement).value;
          const status = (document.getElementById('swal-input-status') as HTMLSelectElement).value;

          if (!nombre.trim()) {
            Swal.showValidationMessage('El nombre del almacén es obligatorio');
            return false;
          }
          if (!tipo) {
            Swal.showValidationMessage('Debe seleccionar un tipo de almacén');
            return false;
          }
          if (!institucionId) {
            Swal.showValidationMessage('Debe seleccionar una institución');
            return false;
          }

          return {
            NOMBRE_ALMACEN: nombre,
            FK_ID_TIPO: Number(tipo),
            STATUS: status,
            FK_ID_INSTITUCION: Number(institucionId)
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

          await fetchData(currentPage);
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
      // Obtener tipos directamente desde la API y excluir tipo Admin (ID 1)
      let tiposActuales = await almacenesApi.getTipos();
      // SIEMPRE excluir tipo Admin (ID 1) - solo se usa para registro inicial
      tiposActuales = tiposActuales.filter(t => (t.ID_TIPO_ALMACEN || t.id_tipo_almacen) !== 1);

      const { value: formValues } = await Swal.fire({
        title: 'Editar Almacén',
        html: `
          <div class="space-y-4 text-left">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre del Almacén</label>
              <input id="swal-input-nombre" class="swal2-input w-full" value="${row.NOMBRE_ALMACEN}" placeholder="Ingrese el nombre">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Almacén</label>
              <select id="swal-input-tipo" class="swal2-input w-full">
                <option value="">Seleccione un tipo</option>
                ${tiposActuales.map(t => {
                  const id = t.ID_TIPO_ALMACEN || t.id_tipo_almacen;
                  const nombre = t.NOMBRE_TIPO || t.nombre_tipo || 'Sin nombre';
                  const isSelected = id === row.FK_ID_TIPO;
                  return `<option value="${id}" ${isSelected ? 'selected' : ''}>${nombre}</option>`;
                }).join('')}
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select id="swal-input-status" class="swal2-input w-full">
                <option value="A" ${row.STATUS === 'A' ? 'selected' : ''}>Activo</option>
                <option value="I" ${row.STATUS === 'I' ? 'selected' : ''}>Inactivo</option>
              </select>
            </div>
          </div>
        `,
        heightAuto: false,
        customClass: {
          popup: 'swal-wide',
          htmlContainer: 'max-h-[65vh] overflow-y-auto',
        },
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Actualizar',
        cancelButtonText: 'Cancelar',
        scrollbarPadding: false,
        preConfirm: () => {
          const nombre = (document.getElementById('swal-input-nombre') as HTMLInputElement).value;
          const tipo = (document.getElementById('swal-input-tipo') as HTMLSelectElement).value;
          const status = (document.getElementById('swal-input-status') as HTMLSelectElement).value;

          if (!nombre.trim()) {
            Swal.showValidationMessage('El nombre del almacén es obligatorio');
            return false;
          }
          if (!tipo) {
            Swal.showValidationMessage('Debe seleccionar un tipo de almacén');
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

          await fetchData(currentPage);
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
        title: 'Error al actualizar',
        text: e?.message || 'No se pudo actualizar el almacén',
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

          await fetchData(currentPage);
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
        title: 'Error al eliminar',
        text: e?.message || 'No se pudo eliminar el almacén',
        confirmButtonText: 'Aceptar'
      });
    }
  };

  const handleView = async (row: Almacen) => {
    await Swal.fire({
      title: '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Información del Almacén</h2>',
      html: `
        <div class="text-left space-y-3 px-2">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">ID</p>
              <p class="text-base text-gray-900 dark:text-white">${row.ID_ALMACEN}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Nombre</p>
              <p class="text-base text-gray-900 dark:text-white">${row.NOMBRE_ALMACEN}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Tipo</p>
              <p class="text-base text-gray-900 dark:text-white">${row.TIPO_ALMACEN?.NOMBRE_TIPO || 'Sin tipo'}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Institución</p>
              <p class="text-base text-gray-900 dark:text-white">${row.INSTITUCION || 'Sin institución'}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Estado</p>
              <p class="text-base text-gray-900 dark:text-white">${row.STATUS === 'A' ? 'Activo' : 'Inactivo'}</p>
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

  return (
    <>
      <PageMeta 
        title="Almacenes - Sistema de Almacén IVSS"
        description="Módulo de almacenes con filtros"
      />
      <div className="p-6">
        {/* Controles de Filtrado */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4 mb-6 border border-gray-200 dark:border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Filtro por Tipo de Almacén */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Filtrar por Tipo de Almacén
              </label>
              <select
                value={filterTipo}
                onChange={(e) => handleFilterTipo(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todos los tipos</option>
                {/* Excluir tipo Admin (ID 1) del filtro */}
                {tipos.filter(t => (t.ID_TIPO_ALMACEN || 0) !== 1).map((tipo) => (
                  <option key={tipo.ID_TIPO_ALMACEN} value={tipo.ID_TIPO_ALMACEN}>
                    {tipo.NOMBRE_TIPO}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtro por Institución */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Filtrar por Institución
              </label>
              <select
                value={filterInstitucion}
                onChange={(e) => handleFilterInstitucion(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todos</option>
                <option value="con_institucion">Con Institución</option>
                <option value="sin_institucion">Sin Institución</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tabla de Almacenes */}
        <CrudTable
          title="Listado de Almacenes"
          columns={columns}
          data={data}
          statusKey="STATUS"
          loading={loading}
          onCreate={handleCreate}
          onEdit={(row) => handleEdit(row as Almacen)}
          onDelete={(row) => handleDelete(row as Almacen)}
          onView={(row) => handleView(row as Almacen)}
          onRefresh={() => fetchData(currentPage)}
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </div>
    </>
  );
}
