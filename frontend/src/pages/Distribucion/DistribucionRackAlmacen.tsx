import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "almacen", label: "Nombre Almacén" },
  { key: "rack", label: "Rack" },
];

const data = [
  { almacen: "Almacén Central", rack: "R-01" },
];

export default function DistribucionRackAlmacen() {
  return (
    <>
      <PageMeta title="Rack Almacén - Distribución" description="CRUD de Racks de Almacén" />
      <PageBreadcrumb pageTitle="Rack Almacén" />
      <ComponentCard title="Racks">
        <CrudTable columns={columns} data={data} title="Racks" />
      </ComponentCard>
    </>
  );
}
