import { useEffect, useMemo, useState } from "react";
import CrudTable, { CrudColumn } from "../components/crud/CrudTable";

interface Servicio {
  id: number;
  servicio: string;
  ubicacion: string;
  status: string;
}

export default function Servicios() {
  const [servicios] = useState<Servicio[]>([
    { id: 1, servicio: "Mantenimiento", ubicacion: "Edificio A", status: "Activo" },
    { id: 2, servicio: "Limpieza", ubicacion: "Edificio B", status: "Activo" },
    { id: 3, servicio: "Seguridad", ubicacion: "Entrada Principal", status: "Activo" },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);
  const columns: CrudColumn[] = useMemo(() => ([
    { key: "servicio", label: "Servicio" },
    { key: "ubicacion", label: "Ubicación" },
    { key: "status", label: "Status", type: "status" },
  ]), []);

  return (
    <div className="p-6 space-y-6">
      <CrudTable
        title="Servicios"
        columns={columns}
        data={servicios}
        statusKey="status"
        loading={loading}
        onCreate={() => {}}
        onView={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
      />
    </div>
  );
}
