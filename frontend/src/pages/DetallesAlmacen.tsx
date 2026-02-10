import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import CrudTable, { CrudColumn } from "../components/crud/CrudTable";
import { useAuth } from "../context/AuthContext";
import { detallesAlmacenApi, DetalleAlmacen } from "../api/detallesAlmacen";
import { normalizeArrayToUpperCase } from "../utils/normalizeData";

export default function DetallesAlmacen() {
  const { user, isLoading: authLoading } = useAuth();
  const [detalles, setDetalles] = useState<DetalleAlmacen[]>([]);
  const [loading, setLoading] = useState(true);

  const rolId = user?.rol?.id;
  const esFarmacia = Number(rolId) === 5;
  const almacenId = user?.almacen?.id;
  const almacenNombre = user?.almacen?.nombre;

  const columns: CrudColumn[] = useMemo(() => ([
    { key: "AREA_DEPOSITO", label: "Área de Depósito" },
    { key: "NIVEL_PISO", label: "Nivel/Piso" },
    { key: "RACK", label: "Rack" },
    { key: "PASILLO", label: "Pasillo" },
  ]), []);

  const fetchData = async () => {
    if (!almacenId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No tienes un almacén asignado',
      });
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const result = await detallesAlmacenApi.getByAlmacen(Number(almacenId), esFarmacia);
      setDetalles(normalizeArrayToUpperCase(result.data));
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'No se pudieron cargar los detalles del almacén',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Solo cargar si el auth ha terminado de cargar y hay almacenId
    if (!authLoading && almacenId) {
      fetchData();
    } else if (!authLoading && !almacenId) {
      setLoading(false);
    }
  }, [almacenId, authLoading]);

  const handleCreate = async () => {
    if (!almacenId) return;

    const { value: formValues } = await Swal.fire({
      title: 'Crear Detalle de Almacén',
      html: `
        <div class="space-y-4 text-left">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Almacén</label>
            <input type="text" value="${almacenNombre}" disabled class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 dark:text-white">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Área de Depósito</label>
            <input id="swal-input-area" type="text" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ej: Área A, Zona Norte">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nivel/Piso</label>
            <div class="flex gap-2">
              <select id="swal-input-tipo-nivel" class="w-1/3 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="Nivel">Nivel</option>
                <option value="Piso">Piso</option>
              </select>
              <input id="swal-input-numero-nivel" type="number" min="1" class="w-2/3 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ej: 1, 2, 3">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rack</label>
            <input id="swal-input-rack" type="text" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ej: R1, R2, Rack-A">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Pasillo</label>
            <input id="swal-input-pasillo" type="text" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all" placeholder="Ej: P1, Pasillo Central">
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
        const area = (document.getElementById('swal-input-area') as HTMLInputElement).value;
        const tipoNivel = (document.getElementById('swal-input-tipo-nivel') as HTMLSelectElement).value;
        const numeroNivel = (document.getElementById('swal-input-numero-nivel') as HTMLInputElement).value;
        const rack = (document.getElementById('swal-input-rack') as HTMLInputElement).value;
        const pasillo = (document.getElementById('swal-input-pasillo') as HTMLInputElement).value;

        if (!area.trim()) {
          Swal.showValidationMessage('El área de depósito es obligatoria');
          return false;
        }
        if (!numeroNivel || Number(numeroNivel) < 1) {
          Swal.showValidationMessage('Debe ingresar un número de nivel/piso válido');
          return false;
        }
        if (!rack.trim()) {
          Swal.showValidationMessage('El rack es obligatorio');
          return false;
        }
        if (!pasillo.trim()) {
          Swal.showValidationMessage('El pasillo es obligatorio');
          return false;
        }

        const baseData = {
          AREA_DEPOSITO: area,
          NIVEL_PISO: `${tipoNivel} ${numeroNivel}`,
          RACK: rack,
          PASILLO: pasillo,
        };

        // Si es farmacia, enviar FK_ID_ALMACEN_FARMACIA en lugar de FK_ID_ALMACEN
        if (esFarmacia) {
          return { ...baseData, FK_ID_ALMACEN_FARMACIA: Number(almacenId), ES_FARMACIA: true };
        } else {
          return { ...baseData, FK_ID_ALMACEN: Number(almacenId) };
        }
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

        await detallesAlmacenApi.create(formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Detalle de almacén creado correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData();
      } catch (createError: any) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error al crear',
          text: createError?.message || 'No se pudo crear el detalle de almacén',
          confirmButtonText: 'Aceptar'
        });
      }
    }
  };

  const handleEdit = async (row: DetalleAlmacen) => {
    // Extraer tipo (Nivel/Piso) y número del valor actual
    const nivelPisoStr = String(row.NIVEL_PISO);
    let tipoNivel = 'Nivel';
    let numeroNivel = nivelPisoStr;
    
    if (nivelPisoStr.toLowerCase().includes('piso')) {
      tipoNivel = 'Piso';
      numeroNivel = nivelPisoStr.replace(/piso/gi, '').trim();
    } else if (nivelPisoStr.toLowerCase().includes('nivel')) {
      tipoNivel = 'Nivel';
      numeroNivel = nivelPisoStr.replace(/nivel/gi, '').trim();
    }

    const { value: formValues } = await Swal.fire({
      title: 'Editar Detalle de Almacén',
      html: `
        <div class="space-y-4 text-left">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Almacén</label>
            <input type="text" value="${almacenNombre}" disabled class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 dark:text-white">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Área de Depósito</label>
            <input id="swal-input-area" type="text" value="${row.AREA_DEPOSITO}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nivel/Piso</label>
            <div class="flex gap-2">
              <select id="swal-input-tipo-nivel" class="w-1/3 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
                <option value="Nivel" ${tipoNivel === 'Nivel' ? 'selected' : ''}>Nivel</option>
                <option value="Piso" ${tipoNivel === 'Piso' ? 'selected' : ''}>Piso</option>
              </select>
              <input id="swal-input-numero-nivel" type="number" min="1" value="${numeroNivel}" class="w-2/3 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rack</label>
            <input id="swal-input-rack" type="text" value="${row.RACK}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Pasillo</label>
            <input id="swal-input-pasillo" type="text" value="${row.PASILLO}" class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all">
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
      confirmButtonText: 'Actualizar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      scrollbarPadding: false,
      preConfirm: () => {
        const area = (document.getElementById('swal-input-area') as HTMLInputElement).value;
        const tipoNivel = (document.getElementById('swal-input-tipo-nivel') as HTMLSelectElement).value;
        const numeroNivel = (document.getElementById('swal-input-numero-nivel') as HTMLInputElement).value;
        const rack = (document.getElementById('swal-input-rack') as HTMLInputElement).value;
        const pasillo = (document.getElementById('swal-input-pasillo') as HTMLInputElement).value;

        if (!area.trim()) {
          Swal.showValidationMessage('El área de depósito es obligatoria');
          return false;
        }
        if (!numeroNivel || Number(numeroNivel) < 1) {
          Swal.showValidationMessage('Debe ingresar un número de nivel/piso válido');
          return false;
        }
        if (!rack.trim()) {
          Swal.showValidationMessage('El rack es obligatorio');
          return false;
        }
        if (!pasillo.trim()) {
          Swal.showValidationMessage('El pasillo es obligatorio');
          return false;
        }

        return {
          AREA_DEPOSITO: area,
          NIVEL_PISO: `${tipoNivel} ${numeroNivel}`,
          RACK: rack,
          PASILLO: pasillo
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

        await detallesAlmacenApi.update(row.ID_DETALLES, formValues);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Detalle actualizado correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData();
      } catch (updateError: any) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error al actualizar',
          text: updateError?.message || 'No se pudo actualizar el detalle',
          confirmButtonText: 'Aceptar'
        });
      }
    }
  };

  const handleDelete = async (row: DetalleAlmacen) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará el detalle del área "${row.AREA_DEPOSITO}"`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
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

        await detallesAlmacenApi.delete(row.ID_DETALLES);

        Swal.fire({
          icon: 'success',
          title: '¡Eliminado!',
          text: 'El detalle ha sido eliminado correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        await fetchData();
      } catch (deleteError: any) {
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Error al eliminar',
          text: deleteError?.message || 'No se pudo eliminar el detalle',
          confirmButtonText: 'Aceptar'
        });
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Info del almacén */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          <span className="font-semibold">Almacén asignado:</span> {almacenNombre || 'Sin asignar'}
          {/* Debug: hasDetails = {String(hasDetails)}, detalles.length = {detalles.length} */}
        </p>
      </div>

      <CrudTable
        title="Detalles del Almacén"
        columns={columns}
        data={detalles}
        loading={loading}
        onCreate={handleCreate}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}
