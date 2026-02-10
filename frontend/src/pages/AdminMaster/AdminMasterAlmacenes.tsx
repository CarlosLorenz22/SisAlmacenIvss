
import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";
import { API_BASE_URL } from "../../config/api";
import Swal from "sweetalert2";
import { normalizeArrayToUpperCase } from "../../utils/normalizeData";

const columns: CrudColumn[] = [
  { key: "NOMBRE_ALMACEN", label: "Nombre" },
  { key: "TIPO_ALMACEN_NOMBRE", label: "Tipo de Almacén" },
  { key: "INSTITUCION_NOMBRE", label: "Institución" },
  { key: "STATUS", label: "Status", type: "status" },
];

export default function AdminMasterAlmacenes() {
  const [data, setData] = useState<any[]>([]);
  const [instituciones, setInstituciones] = useState<any[]>([]);
  const [tipos, setTipos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [tipoFiltro, setTipoFiltro] = useState<string>("");
  const [soloConInstitucion, setSoloConInstitucion] = useState<boolean>(false);
  const fetchTipos = async () => {
    const res = await fetch(`${API_BASE_URL}/almacenes-tipos`, { credentials: 'include' });
    const json = await res.json();
    setTipos(normalizeArrayToUpperCase(json.data || []));
  };

  const fetchAlmacenes = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/almacenes`, { credentials: 'include' });
      const json = await res.json();
      const normalized = normalizeArrayToUpperCase(json.data || []);
      setData(
        normalized.map((a: any) => ({
          ...a,
          TIPO_ALMACEN_NOMBRE: a.TIPO_ALMACEN?.NOMBRE_TIPO || a.tipo_almacen?.NOMBRE_TIPO || a.tipoAlmacenNombre || "",
          INSTITUCION_NOMBRE: a.FK_ID_INSTITUCION ? (a.INSTITUCION_NOMBRE || a.institucion_nombre || "") : "Sin institución",
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchInstituciones = async () => {
    const res = await fetch(`${API_BASE_URL}/instituciones`, { credentials: 'include' });
    const json = await res.json();
    setInstituciones(normalizeArrayToUpperCase(json.data || []));
  };

  useEffect(() => {
    fetchAlmacenes();
    fetchInstituciones();
    fetchTipos();
  }, []);
  // Filtro de datos
  const dataFiltrada = data.filter((a) => {
    let pasa = true;
    if (tipoFiltro) {
      pasa = (a.TIPO_ALMACEN && (a.TIPO_ALMACEN.NOMBRE_TIPO === tipoFiltro || a.TIPO_ALMACEN_NOMBRE === tipoFiltro));
    }
    if (soloConInstitucion) {
      pasa = pasa && a.FK_ID_INSTITUCION;
    }
    return pasa;
  });

  const handleCreate = async () => {
    await fetchInstituciones();
    const { value: formValues } = await Swal.fire({
      title: "Crear Almacén",
      html: `
        <div class="space-y-4 text-left">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nombre del Almacén</label>
            <input id="swal-input-nombre" class="swal2-input w-full" placeholder="Ingrese el nombre">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Almacén</label>
            <input id="swal-input-tipo" class="swal2-input w-full" placeholder="Tipo (ID)">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Institución</label>
            <select id="swal-input-institucion" class="swal2-input w-full">
              <option value="">Seleccione una institución</option>
              ${instituciones.map((i) => `<option value="${i.id_institucion}">${i.nombre_institucion}</option>`).join("")}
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
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Crear",
      cancelButtonText: "Cancelar",
      preConfirm: () => {
        const nombre = (document.getElementById("swal-input-nombre") as HTMLInputElement).value;
        const tipo = (document.getElementById("swal-input-tipo") as HTMLInputElement).value;
        const institucion = (document.getElementById("swal-input-institucion") as HTMLSelectElement).value;
        const status = (document.getElementById("swal-input-status") as HTMLSelectElement).value;
        if (!nombre.trim()) {
          Swal.showValidationMessage("El nombre del almacén es obligatorio");
          return false;
        }
        if (!tipo) {
          Swal.showValidationMessage("Debe ingresar el tipo de almacén (ID)");
          return false;
        }
        return {
          NOMBRE_ALMACEN: nombre,
          FK_ID_TIPO: Number(tipo),
          FK_ID_INSTITUCION: institucion ? Number(institucion) : null,
          STATUS: status,
        };
      },
    });
    if (formValues) {
      try {
        await fetch(`${API_BASE_URL}/almacenes`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: 'include',
          body: JSON.stringify(formValues),
        });
        await fetchAlmacenes();
        Swal.fire({ icon: "success", title: "¡Éxito!", text: "Almacén creado correctamente", timer: 2000, showConfirmButton: false });
      } catch (e) {
        Swal.fire({ icon: "error", title: "Error", text: "No se pudo crear el almacén" });
      }
    }
  };

  const handleEdit = async (row: any) => {
    await fetchInstituciones();
    const { value: formValues } = await Swal.fire({
      title: "Editar Almacén",
      html: `
        <div class="space-y-4 text-left">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nombre del Almacén</label>
            <input id="swal-input-nombre" class="swal2-input w-full" value="${row.NOMBRE_ALMACEN}" placeholder="Ingrese el nombre">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Almacén</label>
            <input id="swal-input-tipo" class="swal2-input w-full" value="${row.FK_ID_TIPO}" placeholder="Tipo (ID)">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Institución</label>
            <select id="swal-input-institucion" class="swal2-input w-full">
              <option value="">Seleccione una institución</option>
              ${instituciones.map((i) => `<option value="${i.id_institucion}" ${row.FK_ID_INSTITUCION == i.id_institucion ? "selected" : ""}>${i.nombre_institucion}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select id="swal-input-status" class="swal2-input w-full">
              <option value="A" ${row.STATUS === "A" ? "selected" : ""}>Activo</option>
              <option value="I" ${row.STATUS === "I" ? "selected" : ""}>Inactivo</option>
            </select>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Actualizar",
      cancelButtonText: "Cancelar",
      preConfirm: () => {
        const nombre = (document.getElementById("swal-input-nombre") as HTMLInputElement).value;
        const tipo = (document.getElementById("swal-input-tipo") as HTMLInputElement).value;
        const institucion = (document.getElementById("swal-input-institucion") as HTMLSelectElement).value;
        const status = (document.getElementById("swal-input-status") as HTMLSelectElement).value;
        if (!nombre.trim()) {
          Swal.showValidationMessage("El nombre del almacén es obligatorio");
          return false;
        }
        if (!tipo) {
          Swal.showValidationMessage("Debe ingresar el tipo de almacén (ID)");
          return false;
        }
        return {
          NOMBRE_ALMACEN: nombre,
          FK_ID_TIPO: Number(tipo),
          FK_ID_INSTITUCION: institucion ? Number(institucion) : null,
          STATUS: status,
        };
      },
    });
    if (formValues) {
      try {
        await fetch(`${API_BASE_URL}/almacenes/${row.ID_ALMACEN}`, { method: "PUT", headers: { "Content-Type": "application/json" }, credentials: 'include',
          body: JSON.stringify(formValues),
        });
        await fetchAlmacenes();
        Swal.fire({ icon: "success", title: "¡Éxito!", text: "Almacén actualizado correctamente", timer: 2000, showConfirmButton: false });
      } catch (e) {
        Swal.fire({ icon: "error", title: "Error", text: "No se pudo actualizar el almacén" });
      }
    }
  };

  const handleDelete = async (row: any) => {
    const result = await Swal.fire({
      title: "¿Está seguro?",
      html: `¿Desea eliminar el almacén <strong>${row.NOMBRE_ALMACEN}</strong>?<br><br>Esta acción no se puede deshacer.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
    });
    if (result.isConfirmed) {
      try {
        await fetch(`${API_BASE_URL}/almacenes/${row.ID_ALMACEN}`, { method: "DELETE", credentials: 'include' });
        await fetchAlmacenes();
        Swal.fire({ icon: "success", title: "¡Eliminado!", text: "El almacén ha sido eliminado correctamente", timer: 2000, showConfirmButton: false });
      } catch (e) {
        Swal.fire({ icon: "error", title: "Error", text: "No se pudo eliminar el almacén" });
      }
    }
  };

  return (
    <>
      <PageMeta title="Almacenes - Admin Master" description="CRUD de Almacenes" />
      <PageBreadcrumb pageTitle="Almacenes" />
      <ComponentCard title="Listado de Almacenes">
        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          <select
            value={tipoFiltro}
            onChange={e => setTipoFiltro(e.target.value)}
            style={{ padding: 8 }}
          >
            <option value="">Todos los tipos</option>
            {tipos.map((t: any) => (
              <option key={t.ID_TIPO_ALMACEN} value={t.NOMBRE_TIPO}>{t.NOMBRE_TIPO}</option>
            ))}
          </select>
          <button
            style={{ padding: 8, background: soloConInstitucion ? '#2563eb' : '#e5e7eb', color: soloConInstitucion ? 'white' : '#111', border: 'none', borderRadius: 4, cursor: 'pointer' }}
            onClick={() => setSoloConInstitucion(v => !v)}
          >
            {soloConInstitucion ? 'Ver todos' : 'Solo con institución'}
          </button>
        </div>
        <CrudTable
          columns={columns}
          data={dataFiltrada}
          title="Almacenes"
          loading={loading}
          onCreate={handleCreate}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </ComponentCard>
    </>
  );
}
