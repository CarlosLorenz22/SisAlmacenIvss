import { useState, useEffect } from "react";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import CrudModal, { FormField } from "../../components/crud/CrudModal";
import DetallesVehiculoModal from "../../components/DetallesVehiculoModal";
import { vehiculosApi, Vehiculo } from "../../api/vehiculos";
import Swal from "sweetalert2";

const Vehiculos = () => {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedItem, setSelectedItem] = useState<Vehiculo | null>(null);
  const [isDetallesModalOpen, setIsDetallesModalOpen] = useState(false);
  const [selectedMatricula, setSelectedMatricula] = useState<string>("");

  const columns: CrudColumn[] = [
    { key: "matricula", label: "Matrícula" },
    { key: "tipo_vehiculo", label: "Tipo de Vehículo" },
    { key: "capacidad_carga", label: "Capacidad de Carga (kg)", type: "number" },
    { key: "status", label: "Estado", type: "status" },
  ];

  const formFields: FormField[] = [
    { name: "matricula", label: "Matrícula", type: "text", required: true },
    { name: "tipo_vehiculo", label: "Tipo de Vehículo", type: "text", required: true },
    { name: "capacidad_carga", label: "Capacidad de Carga (kg)", type: "number", required: true },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await vehiculosApi.getAll();

      if (response.success) {
        // Normalizar datos de UPPERCASE a lowercase
        const normalizedData = response.data.map((item: Vehiculo) => ({
          id_vehiculo: item.ID_VEHICULO || item.id_vehiculo,
          matricula: item.MATRICULA || item.matricula,
          tipo_vehiculo: item.TIPO_VEHICULO || item.tipo_vehiculo,
          capacidad_carga: item.CAPACIDAD_CARGA || item.capacidad_carga,
          status: item.STATUS || item.status,
        }));

        setVehiculos(normalizedData);
      }
    } catch (error) {
      console.error("Error al cargar vehículos:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudieron cargar los vehículos",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedItem(null);
    setModalMode("create");
    setIsModalOpen(true);
  };

  const handleView = (item: Vehiculo) => {
    setSelectedItem(item);
    setModalMode("view");
    setIsModalOpen(true);
  };

  const handleEdit = (item: Vehiculo) => {
    setSelectedItem(item);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleDelete = async (item: Vehiculo) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción eliminará el vehículo",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        const response = await vehiculosApi.delete(item.id_vehiculo!);
        if (response.success) {
          Swal.fire({
            icon: "success",
            title: "Eliminado",
            text: response.message,
            timer: 2000,
            showConfirmButton: false,
          });
          fetchData();
        }
      } catch (error) {
        console.error("Error al eliminar:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudo eliminar el vehículo",
        });
      }
    }
  };

  const handleSave = async (data: Vehiculo) => {
    try {
      let response;
      if (modalMode === "create") {
        response = await vehiculosApi.create(data);
      } else if (modalMode === "edit") {
        response = await vehiculosApi.update(selectedItem!.id_vehiculo!, data);
      }

      if (response?.success) {
        Swal.fire({
          icon: "success",
          title: "Éxito",
          text: response.message,
          timer: 2000,
          showConfirmButton: false,
        });
        setIsModalOpen(false);
        fetchData();
      }
    } catch (error) {
      console.error("Error al guardar:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo guardar el vehículo",
      });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  const handleDetalles = (item: Vehiculo) => {
    setSelectedMatricula(item.matricula || "");
    setIsDetallesModalOpen(true);
  };

  const handleCloseDetallesModal = () => {
    setIsDetallesModalOpen(false);
    setSelectedMatricula("");
  };

  return (
    <div className="p-6">
      <CrudTable
        title="Gestión de Vehículos"
        columns={columns}
        data={vehiculos}
        loading={loading}
        onCreate={handleCreate}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        customActions={(row) => [
          {
            label: "Detalles",
            icon: (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            ),
            onClick: () => handleDetalles(row as Vehiculo),
            className: "bg-purple-500 hover:bg-purple-600 text-white",
          },
        ]}
      />

      <CrudModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSave}
        mode={modalMode}
        title={
          modalMode === "create"
            ? "Crear Vehículo"
            : modalMode === "edit"
            ? "Editar Vehículo"
            : "Ver Vehículo"
        }
        fields={formFields}
        initialData={selectedItem || {}}
      />

      <DetallesVehiculoModal
        isOpen={isDetallesModalOpen}
        onClose={handleCloseDetallesModal}
        matricula={selectedMatricula}
      />
    </div>
  );
};

export default Vehiculos;
