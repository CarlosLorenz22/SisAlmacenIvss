import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "ubicacion", label: "Ubicación" },
  { key: "insumo", label: "Insumo" },
  { key: "total", label: "Total" },
];

const data = [
  { ubicacion: "A1-P1", insumo: "Tornillos", total: 1200 },
];

export default function DistribucionInventario() {
  return (
    <>
      <PageMeta title="Inventario - Distribución" description="CRUD de Inventario" />
      <PageBreadcrumb pageTitle="Inventario" />
      <ComponentCard title="Inventario">
        <CrudTable columns={columns} data={data} title="Inventario" />
      </ComponentCard>
    </>
  );
}
