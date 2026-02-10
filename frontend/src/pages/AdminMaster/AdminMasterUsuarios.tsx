import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "usuario", label: "Usuario" },
  { key: "cedula", label: "Cédula" },
  { key: "telefono", label: "Teléfono" },
  { key: "correo", label: "Correo" },
  { key: "perfil", label: "Perfil" },
  { key: "status", label: "Status", type: "status" },
];

const data = [
  { usuario: "jdoe", cedula: "V-12345678", telefono: "0414-5551122", correo: "jdoe@mail.com", perfil: "Admin", status: "Activo" },
  { usuario: "mvera", cedula: "V-87654321", telefono: "0424-3334455", correo: "mvera@mail.com", perfil: "Supervisor", status: "Pendiente" },
];

export default function AdminMasterUsuarios() {
  return (
    <>
      <PageMeta title="Usuarios - Admin Master" description="CRUD de Usuarios" />
      <PageBreadcrumb pageTitle="Usuarios" />
      <ComponentCard title="Listado de Usuarios">
        <CrudTable columns={columns} data={data} title="Usuarios" />
      </ComponentCard>
    </>
  );
}
