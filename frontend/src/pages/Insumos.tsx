import { useEffect, useState, useCallback, useMemo } from "react";
import PageMeta from "../components/common/PageMeta";
import { useAuth } from "../context/AuthContext";
import CrudTable from "../components/crud/CrudTable";
import CrudModal from "../components/crud/CrudModal";
import { CrudColumn } from "../components/crud/types";
import Swal from "sweetalert2";
import { insumosApi, Insumo, InsumoCreateData, InsumoUpdateData } from "../api/insumos";
import InsumoCardSeleccionable from "../components/retiros/InsumoCardSeleccionable";
import PanelRetiroDinamico from "../components/retiros/PanelRetiroDinamico";
import ModalDestinoRetiro from "../components/retiros/ModalDestinoRetiro";
import { normalizeArrayToUpperCase } from "../utils/normalizeData";

/**
 * Representa un insumo seleccionado para retiro
 */

/**
 * Representa un insumo seleccionado para retiro
 */
interface InsumoSeleccionado {
  id_insumo: number;
  nombre_insumo: string;
  cantidad_disponible: number;
  cantidad_seleccionada: number;
  unidad_medida?: string;
}

/**
 * Props para el card de catálogo de insumos
 */
interface InsumoCatalogCardProps {
  insumo?: Insumo;
  loading?: boolean;
}

/**
 * Card para mostrar insumo en vista de catálogo
 * Incluye skeleton loader para estados de carga
 * 
 * @param {InsumoCatalogCardProps} props - Props del componente
 */

function InsumoCatalogCard({ insumo, loading }: InsumoCatalogCardProps) {
  if (loading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03] animate-pulse">
        <div className="h-4 w-3/4 bg-gray-200 dark:bg-white/10 rounded mb-3"></div>
        <div className="h-8 w-20 bg-gray-200 dark:bg-white/10 rounded"></div>
      </div>
    );
  }

  if (!insumo) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 hover:shadow-md transition-shadow dark:border-white/[0.05] dark:bg-white/[0.03]">
      <h3 className="font-medium text-sm text-gray-800 dark:text-white mb-2 line-clamp-2">
        {insumo.NOMBRE_INSUMO}
      </h3>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-primary">{insumo.CANTIDAD_TOTAL || 0}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">unidades</span>
      </div>
      {insumo.NOMBRE_TIPO && (
        <span className="inline-block mt-2 px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
          {insumo.NOMBRE_TIPO}
        </span>
      )}
    </div>
  );
}

/**
 * Página principal de gestión de insumos
 * Permite: visualización en tabla/catálogo, CRUD de insumos, retiros dinámicos
 * 
 * Roles soportados:
 * - Rol 1: Admin Master (vista completa)
 * - Rol 2: Encargado Almacén Principal (vista completa)
 * - Rol 3: Usuario de Distribución (retiros a almacenes de instituciones)
 * - Rol 4: Usuario de Institución (retiros a farmacias)
 * - Rol 5: Otros usuarios con permisos
 * 
 * @component
 */
export default function Insumos() {
  const { user, token, isLoading: authLoading } = useAuth();
  
  // Estados principales
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "catalog">("table");
  
  // Estados para modal CRUD
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedItem, setSelectedItem] = useState<Insumo | null>(null);
  const [tipos, setTipos] = useState<any[]>([]);
  
  // Estados para modo retiro dinámico
  const [modoRetiro, setModoRetiro] = useState(false);
  const [insumosSeleccionados, setInsumosSeleccionados] = useState<Map<number, InsumoSeleccionado>>(new Map());
  const [showPanelRetiro, setShowPanelRetiro] = useState(false);
  const [showModalDestino, setShowModalDestino] = useState(false);

  const almacenId = user?.almacen?.id || user?.fk_id_almacen;
  const almacenNombre = user?.almacen?.nombre || user?.nombre_almacen || "Sin asignar";
  const rolId = user?.rol?.id;
  const institucionId = user?.institucion?.id || user?.fk_id_institucion;
  const farmaciaId = user?.farmacia?.id || user?.fk_id_farmacia;
  const esFarmacia = Number(rolId) === 5;

  useEffect(() => {
    // Solo cargar datos si el auth ha terminado de cargar Y hay usuario autenticado
    if (!authLoading && user && token) {
      fetchData();
      fetchTipos();
    } else if (!authLoading && !user) {
      // Si no hay usuario después de cargar, detener el loading
      setLoading(false);
    }
  }, [almacenId, viewMode, authLoading, user, token]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Si es usuario de farmacia (rol 5), usar API de inventario de farmacia
      if (esFarmacia && farmaciaId) {
        const response = await fetch("/api/retiros-dinamicos/transferencias-farmacia/inventario", {
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include', // ✅ Enviar cookie de autenticación
        });
        
        if (!response.ok) {
          if (response.status === 404) {
            setInsumos([]);
            return;
          }
          throw new Error("Error al cargar inventario de farmacia");
        }
        
        const data = await response.json();
        // Normalizar datos de farmacia al formato esperado
        const normalizedData = (data.data || []).map((item: any) => ({
          ID_INSUMO: item.id_insumo || item.ID_INSUMO,
          NOMBRE_INSUMO: item.nombre_insumo || item.NOMBRE_INSUMO,
          STATUS: 'A',
          FK_ID_TIPO_INSUMO: null,
          NOMBRE_TIPO: item.tipo_insumo || item.TIPO_INSUMO || 'N/A',
          CANTIDAD_TOTAL: item.cantidad || item.CANTIDAD || 0,
          FECHA_VENCIMIENTO: item.fecha_vencimiento || item.FECHA_VENCIMIENTO,
        }));
        setInsumos(normalizedData);
      } else {
        // Para otros usuarios, usar API normal
        const result = viewMode === "catalog" && almacenId
          ? await insumosApi.getByAlmacen(Number(almacenId))
          : await insumosApi.getAll();
        setInsumos(normalizeArrayToUpperCase(result.data));
      }
    } catch (error: any) {
      // Silenciar errores 401 (no autenticado) - el ProtectedRoute ya redirige al login
      if (error.response?.status !== 401) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.response?.data?.message || "Error al cargar los insumos",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchTipos = async () => {
    try {
      const data = await insumosApi.getTipos();
      setTipos(normalizeArrayToUpperCase(data));
    } catch (error: any) {
      // Silenciar errores 401 (no autenticado)
      if (error.response?.status !== 401) {
        console.error("Error al cargar tipos de insumos:", error);
      }
    }
  };

  const handleCreate = () => {
    setModalMode("create");
    setSelectedItem(null);
    setModalOpen(true);
  };

  const handleEdit = (item: Insumo) => {
    console.log('handleEdit called with item:', item);
    setModalMode("edit");
    setSelectedItem(item);
    setModalOpen(true);
  };

  const handleView = (item: Insumo) => {
    console.log('handleView called with item:', item);
    setModalMode("view");
    setSelectedItem(item);
    setModalOpen(true);
  };

  const handleDelete = async (item: Insumo) => {
    console.log('handleDelete called with item:', item);
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "El insumo será marcado como inactivo",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, inactivar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await insumosApi.delete(item.ID_INSUMO);
        Swal.fire({
          icon: "success",
          title: "Inactivado",
          text: "Insumo inactivado exitosamente",
          timer: 2000,
          showConfirmButton: false,
        });
        fetchData();
      } catch (error: any) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.response?.data?.message || "Error al inactivar el insumo",
        });
      }
    }
  };

  const handleSubmit = async (formData: Record<string, any>) => {
    try {
      if (modalMode === "create") {
        const data: InsumoCreateData = {
          nombre_insumo: formData.nombre_insumo,
          fk_id_tipo_insumo: Number(formData.fk_id_tipo_insumo),
          fecha_vencimiento: formData.fecha_vencimiento || undefined,
        };
        await insumosApi.create(data);
        Swal.fire({
          icon: "success",
          title: "Creado",
          text: "Insumo creado exitosamente",
          timer: 2000,
          showConfirmButton: false,
        });
      } else if (modalMode === "edit" && selectedItem) {
        const data: InsumoUpdateData = {
          nombre_insumo: formData.nombre_insumo,
          fk_id_tipo_insumo: Number(formData.fk_id_tipo_insumo),
          fecha_vencimiento: formData.fecha_vencimiento || undefined,
        };
        await insumosApi.update(selectedItem.ID_INSUMO, data);
        Swal.fire({
          icon: "success",
          title: "Actualizado",
          text: "Insumo actualizado exitosamente",
          timer: 2000,
          showConfirmButton: false,
        });
      }
      setModalOpen(false);
      fetchData();
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Error al guardar el insumo",
      });
    }
  };

  const formatDateForInput = (dateString: string | undefined): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "";
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch {
      return "";
    }
  };

  // Funciones para modo retiro dinámico
  /**
   * Toggle de selección de insumo
   * @param idInsumo - ID del insumo a seleccionar/deseleccionar
   */
  const handleToggleSelect = (idInsumo: number) => {
    const insumo = insumos.find(i => i.ID_INSUMO === idInsumo);
    
    if (!insumo) {
      console.error('Insumo no encontrado con ID:', idInsumo);
      return;
    }
    
    const newSelected = new Map(insumosSeleccionados);
    
    if (newSelected.has(idInsumo)) {
      newSelected.delete(idInsumo);
    } else {
      newSelected.set(idInsumo, {
        id_insumo: idInsumo,
        nombre_insumo: insumo.NOMBRE_INSUMO,
        cantidad_disponible: insumo.CANTIDAD_TOTAL || 0,
        cantidad_seleccionada: 1,
        unidad_medida: "unidades"
      });
    }
    
    setInsumosSeleccionados(newSelected);
    setShowPanelRetiro(newSelected.size > 0);
  };

  const handleUpdateCantidad = (idInsumo: number, cantidad: number) => {
    const newSelected = new Map(insumosSeleccionados);
    const insumo = newSelected.get(idInsumo);
    if (insumo) {
      insumo.cantidad_seleccionada = cantidad;
      newSelected.set(idInsumo, insumo);
      setInsumosSeleccionados(newSelected);
    }
  };

  const handleRemoveInsumo = (idInsumo: number) => {
    const newSelected = new Map(insumosSeleccionados);
    newSelected.delete(idInsumo);
    setInsumosSeleccionados(newSelected);
    setShowPanelRetiro(newSelected.size > 0);
  };

  const handleConfirmarPanel = () => {
    // Verificar que todos tengan cantidad > 0
    const todosConCantidad = Array.from(insumosSeleccionados.values()).every(
      (i) => i.cantidad_seleccionada > 0
    );
    if (!todosConCantidad) {
      Swal.fire({
        icon: "warning",
        title: "Atención",
        text: "Todos los insumos deben tener cantidad mayor a 0",
      });
      return;
    }
    setShowModalDestino(true);
  };

  /**
   * Confirmar y enviar retiro dinámico al backend
   * @param destinoId - ID del almacén o farmacia de destino
   * @param tipoDestino - Tipo de destino: "almacen" o "farmacia"
   */
  const handleConfirmarRetiro = async (destinoId: number, tipoDestino: "almacen" | "farmacia") => {
    // PRIMERO: Cerrar el modal de selección de destino
    setShowModalDestino(false);
    
    // SEGUNDO: Mostrar loading
    Swal.fire({
      title: 'Procesando retiro...',
      text: 'Por favor espere mientras se procesa la solicitud',
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const insumos = Array.from(insumosSeleccionados.values()).map((i) => ({
      id_insumo: i.id_insumo,
      cantidad: i.cantidad_seleccionada,
    }));

    // URL relativa - El navegador añade el origen automáticamente
    const endpoint =
      tipoDestino === "almacen"
        ? "/api/retiros-dinamicos/almacen"
        : "/api/retiros-dinamicos/farmacia";

    const body =
      tipoDestino === "almacen"
        ? {
            almacen_origen_id: almacenId,
            almacen_destino_id: destinoId,
            observacion: "Retiro dinámico desde catálogo",
            insumos,
          }
        : {
            almacen_origen_id: almacenId,
            farmacia_destino_id: destinoId,
            observacion: "Transferencia a farmacia desde catálogo",
            insumos,
          };

    try {
      if (!token) {
        throw new Error("No se encontró token de autenticación");
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include', // ✅ Enviar cookie de autenticación
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Error HTTP ${response.status}`);
      }

      if (data.success) {
        // Limpiar estado primero
        setInsumosSeleccionados(new Map());
        setShowPanelRetiro(false);
        setModoRetiro(false);
        
        // Mostrar éxito
        await Swal.fire({
          icon: "success",
          title: "¡Éxito!",
          text: data.message || "Retiro creado exitosamente",
          timer: 2500,
          showConfirmButton: false,
        });
        
        // Recargar insumos para reflejar cambios
        await fetchData();
      } else {
        throw new Error(data.message || "Error al crear retiro");
      }
    } catch (error: any) {
      console.error("Error en handleConfirmarRetiro:", error);
      
      Swal.fire({
        icon: "error",
        title: "Error al procesar retiro",
        text: error.message || "Ocurrió un error inesperado",
        confirmButtonColor: "#3b82f6",
      });
    }
  };

  const columns: CrudColumn[] = [
    { key: "NOMBRE_INSUMO", label: "Nombre Insumo" },
    { key: "NOMBRE_TIPO", label: "Tipo" },
    {
      key: "FECHA_VENCIMIENTO",
      label: "Fecha Vencimiento",
      render: (row) => {
        if (!row.FECHA_VENCIMIENTO) return "N/A";
        const date = new Date(row.FECHA_VENCIMIENTO);
        return date.toLocaleDateString("es-ES");
      },
    },
    { key: "STATUS", label: "Estado" },
  ];

  // Campos del formulario - dinámicos según el modo
  const formFields = modalMode === "view" 
    ? [
        {
          name: "nombre_insumo",
          label: "Nombre del Insumo",
          type: "text" as const,
          required: true,
          maxLength: 100,
        },
        {
          name: "tipo_insumo_nombre",
          label: "Tipo de Insumo",
          type: "text" as const,
          required: false,
        },
        {
          name: "fecha_vencimiento",
          label: "Fecha de Vencimiento",
          type: "date" as const,
          required: false,
        },
      ]
    : [
        {
          name: "nombre_insumo",
          label: "Nombre del Insumo",
          type: "text" as const,
          required: true,
          maxLength: 100,
        },
        {
          name: "fk_id_tipo_insumo",
          label: "Tipo de Insumo",
          type: "select" as const,
          required: true,
          options: tipos.map((tipo) => ({
            value: tipo.id_tipo_insumo || tipo.ID_TIPO_INSUMO,
            label: tipo.descripcion_tipo || tipo.DESCRIPCION_TIPO,
          })),
        },
        {
          name: "fecha_vencimiento",
          label: "Fecha de Vencimiento",
          type: "date" as const,
          required: false,
        },
      ];

  const initialData = selectedItem
    ? {
        nombre_insumo: selectedItem.NOMBRE_INSUMO,
        fk_id_tipo_insumo: selectedItem.FK_ID_TIPO_INSUMO,
        tipo_insumo_nombre: selectedItem.NOMBRE_TIPO || "No especificado",
        fecha_vencimiento: formatDateForInput(selectedItem.FECHA_VENCIMIENTO),
      }
    : {};

  return (
    <>
      <PageMeta 
        title="Insumos - Sistema de Almacén IVSS"
        description="Módulo de gestión de insumos"
      />
    <div className="space-y-4">
      {/* Toggle Switch para cambiar vista */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-800 dark:text-white">
          Gestión de Insumos
        </h1>
        
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {viewMode === "table" ? "Tabla" : "Catálogo"}
          </span>
          <button
            onClick={() => setViewMode(viewMode === "table" ? "catalog" : "table")}
            className={`relative inline-flex h-7 w-14 items-center rounded-full border-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
              viewMode === "catalog"
                ? "bg-primary border-primary"
                : "bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600"
            }`}
            role="switch"
            aria-checked={viewMode === "catalog"}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                viewMode === "catalog" ? "translate-x-8" : "translate-x-1"
              }`}
            >
              {viewMode === "table" ? (
                <svg
                  className="h-5 w-5 text-gray-600"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5 text-primary"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h12a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6z" />
                </svg>
              )}
            </span>
          </button>
        </div>
      </div>

      {viewMode === "catalog" && almacenId && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 dark:border-blue-900/30 dark:bg-blue-900/10">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            <strong>Almacén asignado:</strong> {almacenNombre}
          </p>
        </div>
      )}

      {viewMode === "table" ? (
        <CrudTable
          title="Gestión de Insumos"
          columns={columns}
          data={insumos}
          statusKey="STATUS"
          loading={loading}
          onCreate={esFarmacia ? undefined : handleCreate}
          onEdit={esFarmacia ? undefined : handleEdit}
          onView={handleView}
          onDelete={esFarmacia ? undefined : handleDelete}
        />
      ) : (
        <div className={`overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] transition-all duration-300 ${modoRetiro ? 'mr-[400px]' : ''}`}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
            <h2 className="font-semibold text-gray-700 text-theme-sm dark:text-white/90">
              {modoRetiro ? "Seleccionar Insumos para Retiro" : "Catálogo de Insumos"}
            </h2>
            {/* Botón Modo Retiro - Solo visible para rol 4 (Usuario de Institución) */}
            {viewMode === "catalog" && almacenId && rolId == 4 && (
              <div className="flex items-center gap-3">
                {!modoRetiro && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 hidden md:block">
                    Activa el modo retiro para arrastrar insumos
                  </p>
                )}
                <button
                  onClick={() => {
                    const nuevoModo = !modoRetiro;
                    setModoRetiro(nuevoModo);
                    if (modoRetiro) {
                      setInsumosSeleccionados(new Map());
                      setShowPanelRetiro(false);
                    }
                  }}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    modoRetiro
                      ? "bg-red-500 text-white hover:bg-red-600 shadow-md hover:shadow-lg"
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg"
                  }`}
                  title={modoRetiro ? "Volver al catálogo normal" : "Activar modo para arrastrar y crear retiros"}
                >
                  {modoRetiro ? "Cancelar Retiro" : "Modo Retiro"}
                </button>
              </div>
            )}
          </div>

          <div className="p-5">
            
            <div className={`grid gap-4 ${modoRetiro ? 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'}`}>
              {(() => {
                if (loading) {
                  return Array.from({ length: 10 }).map((_, idx) => (
                    <InsumoCatalogCard key={`skeleton-${idx}`} loading={true} />
                  ));
                }
                
                if (modoRetiro) {
                  const insumosDisponibles = insumos.filter((i) => (i.CANTIDAD_TOTAL || 0) > 0);
                  
                  if (insumosDisponibles.length === 0) {
                    return (
                      <div className="col-span-full text-center py-12 text-red-600">
                        ⚠️ No hay insumos con stock disponible
                      </div>
                    );
                  }
                  
                  return insumosDisponibles.map((insumo) => (
                      <InsumoCardSeleccionable
                        key={insumo.ID_INSUMO}
                        id_insumo={insumo.ID_INSUMO}
                        nombre_insumo={insumo.NOMBRE_INSUMO}
                        cantidad_disponible={insumo.CANTIDAD_TOTAL || 0}
                        nombre_tipo={insumo.NOMBRE_TIPO}
                        isSelected={insumosSeleccionados.has(insumo.ID_INSUMO)}
                        onToggleSelect={handleToggleSelect}
                      />
                    )
                  );
                }
                
                return insumos.map((insumo) => (
                  <InsumoCatalogCard key={insumo.ID_INSUMO} insumo={insumo} />
                ));
              })()}
            </div>

            {!loading && insumos.length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                No hay insumos disponibles
              </div>
            )}
            {!loading && modoRetiro && insumos.filter((i) => (i.CANTIDAD_TOTAL || 0) > 0).length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                No hay insumos con stock disponible
              </div>
            )}
          </div>
        </div>
      )}

      {/* Panel lateral de retiro dinámico */}
      {modoRetiro && (
        <PanelRetiroDinamico
          insumosSeleccionados={Array.from(insumosSeleccionados.values())}
          onUpdateCantidad={handleUpdateCantidad}
          onRemoveInsumo={handleRemoveInsumo}
          onConfirmar={handleConfirmarPanel}
          onToggleSelect={handleToggleSelect}
          onCerrar={() => {
            setModoRetiro(false);
            setInsumosSeleccionados(new Map());
          }}
        />
      )}

      {/* Modal de selección de destino */}
      <ModalDestinoRetiro
        isOpen={showModalDestino}
        onClose={() => setShowModalDestino(false)}
        onConfirm={handleConfirmarRetiro}
        rolId={Number(rolId) || 0}
        almacenOrigenId={Number(almacenId) || 0}
        institucionId={Number(institucionId) || 0}
      />

      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        mode={modalMode}
        title={
          modalMode === "create"
            ? "Agregar Insumo"
            : modalMode === "edit"
            ? "Editar Insumo"
            : "Ver Insumo"
        }
        fields={formFields}
        initialData={initialData}
      />
    </div>
    </>
  );
}
