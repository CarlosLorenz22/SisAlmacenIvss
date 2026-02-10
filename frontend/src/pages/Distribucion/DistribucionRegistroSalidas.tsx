import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "solicitante", label: "Solicitante" },
  { key: "tipoSolicitante", label: "Tipo de Solicitante" },
  { key: "destinatario", label: "Destinatario" },
  { key: "fechaSalida", label: "Fecha de Salida" },
];

const data = [
  { solicitante: "Juan Perez", tipoSolicitante: "Interno", destinatario: "Obra Central", fechaSalida: "2025-11-29" },
];

export default function DistribucionRegistroSalidas() {
  return (
    <>
      <PageMeta title="Registro de Salidas - Distribución" description="CRUD de Registro de Salidas" />
      <PageBreadcrumb pageTitle="Registro de Salidas" />
      <ComponentCard title="Registro de Salidas">
        <CrudTable columns={columns} data={data} title="Salidas" />
      </ComponentCard>
    </>
  );
}
