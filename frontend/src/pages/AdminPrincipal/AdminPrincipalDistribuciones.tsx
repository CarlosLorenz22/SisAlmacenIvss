import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "nombre", label: "Nombre" },
  { key: "tipo", label: "Tipo" },
  { key: "status", label: "Status", type: "status" },
];

const data = [
  { nombre: "Distribución A", tipo: "Regional", status: "Activo" },
];

export default function AdminPrincipalDistribuciones() {
  return (
    <>
      <PageMeta title="Distribuciones - Admin Principal" description="CRUD de Distribuciones" />
      <PageBreadcrumb pageTitle="Distribuciones" />
      <ComponentCard title="Distribuciones">
        <CrudTable columns={columns} data={data} title="Distribuciones" />
      </ComponentCard>
    </>
  );
}
