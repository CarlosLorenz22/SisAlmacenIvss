import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import CrudTable from "../components/crud/CrudTable";
import CrudModal from "../components/crud/CrudModal";
import { CrudColumn } from "../components/crud/types";
import Swal from "sweetalert2";
import { inventarioApi, Inventario, InventarioCreateData, InventarioUpdateData } from "../api/inventario";
import { detallesAlmacenApi, DetalleAlmacen } from "../api/detallesAlmacen";
import { normalizeArrayToUpperCase } from "../utils/normalizeData";

export default function InventarioAlmacen() {
  const { user, isLoading: authLoading } = useAuth();
  const [inventario, setInventario] = useState<Inventario[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedItem, setSelectedItem] = useState<Inventario | null>(null);
  const [insumos, setInsumos] = useState<any[]>([]);
  const [proveedores, setProveedores] = useState<any[]>([]);
  const [detallesAlmacen, setDetallesAlmacen] = useState<DetalleAlmacen[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});

  const almacenId = user?.fk_id_almacen;
  const almacenNombre = user?.nombre_almacen || "Sin asignar";

  // Helper para convertir fecha a formato YYYY-MM-DD
  const formatDateForInput = (dateString: string | undefined): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "";
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return "";
    }
  };

  // Detectar cambio de insumo y actualizar fecha de vencimiento
  useEffect(() => {
    if (modalMode === "create" && formData.fk_id_insumo && insumos.length > 0) {
      const insumoSeleccionado = insumos.find(
        ins => (ins.id_insumo || ins.ID_INSUMO) == formData.fk_id_insumo
      );
      if (insumoSeleccionado && (insumoSeleccionado.fecha_vencimiento || insumoSeleccionado.FECHA_VENCIMIENTO)) {
        const fechaVenc = formatDateForInput(
          insumoSeleccionado.fecha_vencimiento || insumoSeleccionado.FECHA_VENCIMIENTO
        );
        if (fechaVenc) {
          setFormData(prev => ({ ...prev, fecha_vencimiento: fechaVenc }));
        }
      }
    }
  }, [formData.fk_id_insumo, insumos, modalMode]);

  useEffect(() => {
    if (!authLoading && almacenId) {
      fetchData();
      fetchInsumos();
      fetchProveedores();
      fetchDetallesAlmacen();
    } else if (!authLoading && !almacenId) {
      setLoading(false);
    }
  }, [almacenId, authLoading]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await inventarioApi.getByAlmacen(Number(almacenId));
      setInventario(normalizeArrayToUpperCase(result.data));
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Error al cargar el inventario",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchInsumos = async () => {
    try {
      const data = await inventarioApi.getInsumos();
      setInsumos(normalizeArrayToUpperCase(data));
    } catch (error: any) {
      // Silenciar errores 401 (no autenticado)
      if (error?.response?.status !== 401) {
        console.error("Error al cargar insumos:", error);
      }
    }
  };

  const fetchProveedores = async () => {
    try {
      const data = await inventarioApi.getProveedores();
      setProveedores(normalizeArrayToUpperCase(data));
    } catch (error: any) {
      // Silenciar errores 401 (no autenticado)
      if (error?.response?.status !== 401) {
        console.error("Error al cargar proveedores:", error);
      }
    }
  };

  const fetchDetallesAlmacen = async () => {
    try {
      const result = await detallesAlmacenApi.getByAlmacen(Number(almacenId));
      setDetallesAlmacen(normalizeArrayToUpperCase(result.data));
    } catch (error: any) {
      // Silenciar errores 401 (no autenticado)
      if (error?.response?.status !== 401) {
        console.error('Error al cargar detalles de almacén:', error);
      }
    }
  };

  const handleCreate = () => {
    setModalMode("create");
    setSelectedItem(null);
    setFormData({});
    setModalOpen(true);
  };

  const handleEdit = (item: Inventario) => {
    setModalMode("edit");
    setSelectedItem(item);
    setFormData({
      fk_id_insumo: item.FK_ID_INSUMO,
      fk_id_detalle_almacen: item.FK_ID_DETALLE_ALMACEN,
      cantidad: item.CANTIDAD,
      lote: item.LOTE,
      fecha_vencimiento: formatDateForInput(item.FECHA_VENCIMIENTO),
      fk_id_proveedor: item.FK_ID_PROVEEDOR,
    });
    setModalOpen(true);
  };

  const handleView = (item: Inventario) => {
    setModalMode("view");
    setSelectedItem(item);
    setFormData({
      fk_id_insumo: item.FK_ID_INSUMO,
      fk_id_detalle_almacen: item.FK_ID_DETALLE_ALMACEN,
      cantidad: item.CANTIDAD,
      lote: item.LOTE,
      fecha_vencimiento: formatDateForInput(item.FECHA_VENCIMIENTO),
      fk_id_proveedor: item.FK_ID_PROVEEDOR,
    });
    setModalOpen(true);
  };

  const handleDelete = async (item: Inventario) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await inventarioApi.delete(item.ID_INVENTARIO);
        Swal.fire({
          icon: "success",
          title: "Eliminado",
          text: "Inventario eliminado exitosamente",
          timer: 2000,
          showConfirmButton: false,
        });
        fetchData();
      } catch (error: any) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.response?.data?.message || "Error al eliminar el inventario",
        });
      }
    }
  };

  const handleSubmit = async (formData: Record<string, any>) => {
    try {
      if (modalMode === "create") {
        const data: InventarioCreateData = {
          cantidad: Number(formData.cantidad),
          lote: formData.lote,
          fecha_vencimiento: formData.fecha_vencimiento,
          fk_id_almacen: Number(almacenId),
          fk_id_detalle_almacen: formData.fk_id_detalle_almacen ? Number(formData.fk_id_detalle_almacen) : undefined,
          fk_id_insumo: Number(formData.fk_id_insumo),
          fk_id_proveedor: Number(formData.fk_id_proveedor),
        };
        await inventarioApi.create(data);
        Swal.fire({
          icon: "success",
          title: "Creado",
          text: "Inventario creado exitosamente",
          timer: 2000,
          showConfirmButton: false,
        });
      } else if (modalMode === "edit" && selectedItem) {
        const data: InventarioUpdateData = {
          cantidad: Number(formData.cantidad),
          lote: formData.lote,
          fecha_vencimiento: formData.fecha_vencimiento,
          fk_id_detalle_almacen: formData.fk_id_detalle_almacen ? Number(formData.fk_id_detalle_almacen) : undefined,
          fk_id_insumo: Number(formData.fk_id_insumo),
          fk_id_proveedor: Number(formData.fk_id_proveedor),
        };
        await inventarioApi.update(selectedItem.ID_INVENTARIO, data);
        Swal.fire({
          icon: "success",
          title: "Actualizado",
          text: "Inventario actualizado exitosamente",
          timer: 2000,
          showConfirmButton: false,
        });
      }
      setModalOpen(false);
      setFormData({});
      fetchData();
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Error al guardar el inventario",
      });
    }
  };

  const columns: CrudColumn[] = [
    { key: "AREA_DEPOSITO", label: "Ubicación", render: (row) => {
      const parts = [
        row.AREA_DEPOSITO,
        row.NIVEL_PISO,
        row.RACK ? `R${row.RACK}` : null,
        row.PASILLO ? `P${row.PASILLO}` : null
      ].filter(Boolean);
      return parts.length > 0 ? parts.join(' - ') : 'Sin ubicación';
    }},
    { key: "NOMBRE_INSUMO", label: "Insumo" },
    { key: "CANTIDAD", label: "Cantidad" },
    { key: "LOTE", label: "Lote" },
    { key: "FECHA_VENCIMIENTO", label: "Fecha Vencimiento", render: (row) => {
      const date = new Date(row.FECHA_VENCIMIENTO);
      return date.toLocaleDateString('es-ES');
    }},
    { key: "NOMBRE_PROVEEDOR", label: "Proveedor" },
    { key: "STATUS", label: "Estado" },
  ];

  const formFields = [
    {
      name: "fk_id_insumo",
      label: "Insumo",
      type: "select" as const,
      required: true,
      options: insumos.map(ins => ({
        value: ins.id_insumo || ins.ID_INSUMO,
        label: ins.nombre_insumo || ins.NOMBRE_INSUMO
      })),
    },
    {
      name: "fk_id_detalle_almacen",
      label: "Ubicación en Almacén",
      type: "select" as const,
      required: false,
      options: detallesAlmacen.map(detalle => ({
        value: detalle.ID_DETALLES,
        label: `${detalle.AREA_DEPOSITO} - ${detalle.NIVEL_PISO} - R${detalle.RACK} - P${detalle.PASILLO}`
      })),
    },
    {
      name: "cantidad",
      label: "Cantidad",
      type: "number" as const,
      required: true,
      min: 1,
    },
    {
      name: "lote",
      label: "Lote",
      type: "text" as const,
      required: true,
      maxLength: 50,
    },
    {
      name: "fecha_vencimiento",
      label: "Fecha de Vencimiento",
      type: "date" as const,
      required: true,
    },
    {
      name: "fk_id_proveedor",
      label: "Proveedor",
      type: "select" as const,
      required: true,
      options: proveedores.map(prov => ({
        value: prov.id_proveedor || prov.ID_PROVEEDOR,
        label: prov.nombre_proveedor || prov.NOMBRE_PROVEEDOR
      })),
    },
  ];

  const initialData = formData;

  const handleFieldChange = (name: string, value: any, allData: Record<string, any>) => {
    // Cuando se selecciona un insumo en modo crear, cargar su fecha de vencimiento
    if (name === "fk_id_insumo" && modalMode === "create") {
      const insumoSeleccionado = insumos.find(
        ins => (ins.id_insumo || ins.ID_INSUMO) == value
      );
      if (insumoSeleccionado && (insumoSeleccionado.fecha_vencimiento || insumoSeleccionado.FECHA_VENCIMIENTO)) {
        const fechaVenc = formatDateForInput(
          insumoSeleccionado.fecha_vencimiento || insumoSeleccionado.FECHA_VENCIMIENTO
        );
        if (fechaVenc && !allData.fecha_vencimiento) {
          setFormData(prev => ({ ...prev, fecha_vencimiento: fechaVenc }));
        }
      }
    }
  };

  if (!almacenId) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-white/[0.05] dark:bg-white/[0.03]">
        <p className="text-gray-600 dark:text-gray-400">
          No tienes un almacén asignado. Contacta al administrador.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 dark:border-blue-900/30 dark:bg-blue-900/10">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          <strong>Almacén asignado:</strong> {almacenNombre}
        </p>
      </div>

      <CrudTable
        title="Gestión de Inventario"
        columns={columns}
        data={inventario}
        statusKey="STATUS"
        loading={loading}
        onCreate={handleCreate}
        onEdit={handleEdit}
        onView={handleView}
        onDelete={handleDelete}
      />

      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        mode={modalMode}
        title={
          modalMode === "create"
            ? "Agregar Inventario"
            : modalMode === "edit"
            ? "Editar Inventario"
            : "Ver Inventario"
        }
        fields={formFields}
        initialData={initialData}
        onFieldChange={handleFieldChange}
      />
    </div>
  );
}
