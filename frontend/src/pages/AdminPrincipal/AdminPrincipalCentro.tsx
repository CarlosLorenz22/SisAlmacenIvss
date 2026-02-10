import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "nombre", label: "Nombre" },
  { key: "centro", label: "Centro" },
  { key: "tipo", label: "Tipo" },
  { key: "estado", label: "Estado", type: "status" },
];

const data = [
  { nombre: "Centro Norte", centro: "CN-01", tipo: "Principal", estado: "Activo" },
];

export default function AdminPrincipalCentro() {
  return (
    <>
      <PageMeta title="Centro - Admin Principal" description="CRUD de Centro" />
      <PageBreadcrumb pageTitle="Centro" />
      <ComponentCard title="Centros">
        <CrudTable columns={columns} data={data} title="Centros" />
      </ComponentCard>
    </>
  );
}
