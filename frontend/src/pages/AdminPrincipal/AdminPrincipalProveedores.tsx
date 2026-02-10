import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "proveedor", label: "Proveedor" },
];

const data = [
  { proveedor: "Proveedor X" },
];

export default function AdminPrincipalProveedores() {
  return (
    <>
      <PageMeta title="Proveedores - Admin Principal" description="CRUD de Proveedores" />
      <PageBreadcrumb pageTitle="Proveedores" />
      <ComponentCard title="Proveedores">
        <CrudTable columns={columns} data={data} title="Proveedores" />
      </ComponentCard>
    </>
  );
}
