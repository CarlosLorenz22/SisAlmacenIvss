import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "area", label: "Área de Depósito" },
  { key: "nivel", label: "Nivel/Piso" },
  { key: "pasillo", label: "Pasillo" },
];

const data = [
  { area: "A1", nivel: "Piso 1", pasillo: "Pasillo 3" },
];

export default function DistribucionDetallesAlmacen() {
  return (
    <>
      <PageMeta title="Detalles Almacén - Distribución" description="CRUD de Detalles del Almacén" />
      <PageBreadcrumb pageTitle="Detalles Almacén" />
      <ComponentCard title="Detalles de Almacén">
        <CrudTable columns={columns} data={data} title="Detalles" />
      </ComponentCard>
    </>
  );
}
