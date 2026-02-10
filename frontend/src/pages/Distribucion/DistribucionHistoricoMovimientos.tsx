import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "ubicacion", label: "Ubicación" },
  { key: "proveedor", label: "Proveedor" },
  { key: "insumo", label: "Insumo" },
  { key: "movimiento", label: "Movimiento" },
];

const data = [
  { ubicacion: "A1-P1", proveedor: "Proveedor X", insumo: "Tornillos", movimiento: "Entrada" },
];

export default function DistribucionHistoricoMovimientos() {
  return (
    <>
      <PageMeta title="Histórico Movimientos - Distribución" description="CRUD de Histórico de Movimientos" />
      <PageBreadcrumb pageTitle="Histórico Movimientos" />
      <ComponentCard title="Histórico de Movimientos">
        <CrudTable columns={columns} data={data} title="Movimientos" />
      </ComponentCard>
    </>
  );
}
