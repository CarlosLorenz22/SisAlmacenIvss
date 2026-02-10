import { useEffect, useMemo, useState } from "react";
import CrudTable, { CrudColumn } from "../components/crud/CrudTable";

interface Inventario {
  id: number;
  ubicacion: string;
  insumo: string;
  total: number;
  status: string;
}

export default function Inventario() {
  const [inventario] = useState<Inventario[]>([
    { id: 1, ubicacion: "A-01-P1", insumo: "Tornillos 1/4", total: 500, status: "Activo" },
    { id: 2, ubicacion: "B-02-P2", insumo: "Cables USB", total: 150, status: "Activo" },
    { id: 3, ubicacion: "C-03-P1", insumo: "Guantes", total: 300, status: "Activo" },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);
  const columns: CrudColumn[] = useMemo(() => ([
    { key: "ubicacion", label: "Ubicación" },
    { key: "insumo", label: "Insumo" },
    { key: "total", label: "Total", type: "number" },
    { key: "status", label: "Status", type: "status" },
  ]), []);

  return (
    <div className="p-6 space-y-6">
      <CrudTable
        title="Gestión de Inventario"
        columns={columns}
        data={inventario}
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
