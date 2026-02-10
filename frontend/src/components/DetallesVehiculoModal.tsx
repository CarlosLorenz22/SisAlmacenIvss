import { useState, useEffect } from "react";
import { detallesVehiculosApi, DetalleVehiculo } from "../api/detallesVehiculos";
import Swal from "sweetalert2";

// Modal para gestión de detalles extendidos de vehículos
interface DetallesVehiculoModalProps {
  isOpen: boolean;
  onClose: () => void;
  matricula: string;
}

const DetallesVehiculoModal = ({ isOpen, onClose, matricula }: DetallesVehiculoModalProps) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [detalle, setDetalle] = useState<DetalleVehiculo | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<DetalleVehiculo>({
    fk_matricula_vehiculo: matricula,
    marca: "",
    modelo: "",
    anio: new Date().getFullYear(),
    color: "",
    numero_motor: "",
    numero_serial: "",
    numero_chasis: "",
    kilometraje: 0,
    combustible: "",
    numero_puertas: 4,
    numero_asientos: 5,
    observaciones: "",
  });

  // Actualizar fk_matricula_vehiculo cuando cambie matricula prop
  useEffect(() => {
    if (matricula) {
      setFormData(prev => ({
        ...prev,
        fk_matricula_vehiculo: matricula
      }));
    }
  }, [matricula]);

  useEffect(() => {
    if (isOpen && matricula) {
      fetchDetalle();
    }
  }, [isOpen, matricula]);

  const fetchDetalle = async () => {
    try {
      setLoading(true);
      const response = await detallesVehiculosApi.getByMatricula(matricula);
      
      if (response.success && response.data) {
        // Normalizar datos de UPPERCASE a lowercase
        const normalizedData: DetalleVehiculo = {
          id_detalle_vehiculo: response.data.ID_DETALLE_VEHICULO || response.data.id_detalle_vehiculo,
          fk_matricula_vehiculo: response.data.FK_MATRICULA_VEHICULO || response.data.fk_matricula_vehiculo || matricula,
          marca: response.data.MARCA || response.data.marca || "",
          modelo: response.data.MODELO || response.data.modelo || "",
          anio: Number(response.data.ANIO || response.data.anio || new Date().getFullYear()),
          color: response.data.COLOR || response.data.color || "",
          numero_motor: response.data.NUMERO_MOTOR || response.data.numero_motor || "",
          numero_serial: response.data.NUMERO_SERIAL || response.data.numero_serial || "",
          numero_chasis: response.data.NUMERO_CHASIS || response.data.numero_chasis || "",
          kilometraje: Number(response.data.KILOMETRAJE || response.data.kilometraje || 0),
          combustible: response.data.COMBUSTIBLE || response.data.combustible || "",
          numero_puertas: Number(response.data.NUMERO_PUERTAS || response.data.numero_puertas || 4),
          numero_asientos: Number(response.data.NUMERO_ASIENTOS || response.data.numero_asientos || 5),
          observaciones: response.data.OBSERVACIONES || response.data.observaciones || "",
          status: response.data.STATUS || response.data.status,
        };
        setDetalle(normalizedData);
        setFormData(normalizedData);
        setIsEditing(false);
      } else {
        // No existe detalle, modo creación
        setDetalle(null);
        setIsEditing(true);
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        // No existe detalle, modo creación
        setDetalle(null);
        setIsEditing(true);
      } else {
        console.error("Error al cargar detalle:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudo cargar el detalle del vehículo",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: DetalleVehiculo) => ({
      ...prev,
      [name]: ["anio", "kilometraje", "numero_puertas", "numero_asientos"].includes(name)
        ? value === "" ? 0 : Number(value)
        : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validación frontend
    if (!formData.marca?.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campo requerido",
        text: "La marca es obligatoria",
      });
      return;
    }
    if (!formData.modelo?.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campo requerido",
        text: "El modelo es obligatorio",
      });
      return;
    }
    if (!formData.color?.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campo requerido",
        text: "El color es obligatorio",
      });
      return;
    }
    
    // Mostrar loading con SweetAlert
    const isUpdating = !!detalle?.id_detalle_vehiculo;
    Swal.fire({
      title: isUpdating ? 'Actualizando...' : 'Guardando...',
      text: isUpdating ? 'Actualizando detalles del vehículo' : 'Guardando detalles del vehículo',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
    
    try {
      setSaving(true);
      
      // Asegurar que la matrícula está presente
      const dataToSend = {
        ...formData,
        fk_matricula_vehiculo: matricula // Usar siempre la prop matricula
      };
      
      console.log("Datos a enviar:", dataToSend);
      
      let response;
      
      if (detalle?.id_detalle_vehiculo) {
        // Actualizar
        response = await detallesVehiculosApi.update(detalle.id_detalle_vehiculo, dataToSend);
      } else {
        // Crear
        response = await detallesVehiculosApi.create(dataToSend);
      }

      // Cerrar loading y mostrar éxito
      Swal.close();
      
      if (response.success) {
        await Swal.fire({
          icon: "success",
          title: isUpdating ? "¡Actualizado!" : "¡Guardado!",
          text: isUpdating 
            ? "Los detalles del vehículo se han actualizado correctamente" 
            : "Los detalles del vehículo se han guardado correctamente",
          timer: 2500,
          showConfirmButton: true,
          confirmButtonText: "Aceptar",
          confirmButtonColor: "#3b82f6",
        });
        setIsEditing(false);
        await fetchDetalle();
      }
    } catch (error: any) {
      Swal.close();
      console.error("Error al guardar:", error);
      const errorMsg = error?.response?.data?.message || error?.response?.data?.errors || "No se pudo guardar el detalle";
      Swal.fire({
        icon: "error",
        title: "Error",
        text: typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (detalle) {
      setFormData(detalle);
      setIsEditing(false);
    } else {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center z-10">
          <h2 className="text-xl font-semibold text-gray-800">
            Detalles del Vehículo - {matricula}
          </h2>
          <div className="flex items-center gap-2">
            {detalle && !isEditing && (
              <button
                type="button"
                onClick={handleEdit}
                className="text-blue-500 hover:text-blue-700 p-2 rounded-full hover:bg-blue-50 transition-colors"
                title="Editar"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Marca */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Marca <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="marca"
                  value={formData.marca}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Modelo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Modelo <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="modelo"
                  value={formData.modelo}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Año */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Año <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="anio"
                  value={formData.anio}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  min="1900"
                  max="2100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Número de Motor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Motor
                </label>
                <input
                  type="text"
                  name="numero_motor"
                  value={formData.numero_motor}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Número Serial */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número Serial
                </label>
                <input
                  type="text"
                  name="numero_serial"
                  value={formData.numero_serial}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Número de Chasis */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Chasis
                </label>
                <input
                  type="text"
                  name="numero_chasis"
                  value={formData.numero_chasis}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Kilometraje */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kilometraje (km)
                </label>
                <input
                  type="number"
                  name="kilometraje"
                  value={formData.kilometraje}
                  onChange={handleChange}
                  disabled={!isEditing}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Combustible */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Combustible
                </label>
                <select
                  name="combustible"
                  value={formData.combustible}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                >
                  <option value="">Seleccionar...</option>
                  <option value="GASOLINA">Gasolina</option>
                  <option value="DIESEL">Diesel</option>
                  <option value="GAS">Gas</option>
                  <option value="ELECTRICO">Eléctrico</option>
                  <option value="HIBRIDO">Híbrido</option>
                </select>
              </div>

              {/* Número de Puertas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Puertas
                </label>
                <input
                  type="number"
                  name="numero_puertas"
                  value={formData.numero_puertas}
                  onChange={handleChange}
                  disabled={!isEditing}
                  min="1"
                  max="10"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Número de Asientos */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Asientos
                </label>
                <input
                  type="number"
                  name="numero_asientos"
                  value={formData.numero_asientos}
                  onChange={handleChange}
                  disabled={!isEditing}
                  min="1"
                  max="50"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Observaciones */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observaciones
                </label>
                <textarea
                  name="observaciones"
                  value={formData.observaciones}
                  onChange={handleChange}
                  disabled={!isEditing}
                  rows={3}
                  maxLength={500}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
              </div>
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 mt-6">
              {isEditing ? (
                <>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50"
                  >
                    {saving ? "Guardando..." : "Guardar"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cerrar
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default DetallesVehiculoModal;
