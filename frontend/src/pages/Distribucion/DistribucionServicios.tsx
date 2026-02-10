import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import PageMeta from "../../components/common/PageMeta";

const columns: CrudColumn[] = [
  { key: "servicio", label: "Servicio" },
  { key: "ubicacion", label: "Ubicación" },
];

const data = [
  { servicio: "Mantenimiento", ubicacion: "Zona Norte" },
];

export default function DistribucionServicios() {
  return (
    <>
      <PageMeta title="Servicios - Distribución" description="CRUD de Servicios" />
      <PageBreadcrumb pageTitle="Servicios" />
      <ComponentCard title="Servicios">
        <CrudTable columns={columns} data={data} title="Servicios" />
      </ComponentCard>
    </>
  );
}
