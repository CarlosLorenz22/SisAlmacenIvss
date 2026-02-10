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
  { usuario: "enc1", cedula: "V-11223344", telefono: "0412-1112233", correo: "enc1@mail.com", perfil: "Encargado", status: "Activo" },
];

export default function AdminPrincipalUsuarios() {
  return (
    <>
      <PageMeta title="Usuarios - Admin Principal" description="CRUD de Usuarios" />
      <PageBreadcrumb pageTitle="Usuarios" />
      <ComponentCard title="Usuarios">
        <CrudTable columns={columns} data={data} title="Usuarios" />
      </ComponentCard>
    </>
  );
}
