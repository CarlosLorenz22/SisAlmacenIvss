import { useEffect, useMemo, useState } from "react";
import CrudTable, { CrudColumn } from "../components/crud/CrudTable";

interface HistoricoMovimiento {
  id: number;
  ubicacion: string;
  proveedor: string;
  insumo: string;
  movimiento: string;
}

export default function HistoricoMovimientos() {
  const [movimientos] = useState<HistoricoMovimiento[]>([
    { id: 1, ubicacion: "A-01-P1", proveedor: "Proveedor ABC C.A.", insumo: "Tornillos 1/4", movimiento: "Entrada" },
    { id: 2, ubicacion: "B-02-P2", proveedor: "Distribuidora XYZ", insumo: "Cables USB", movimiento: "Salida" },
    { id: 3, ubicacion: "C-03-P1", proveedor: "Suministros Generales", insumo: "Guantes", movimiento: "Entrada" },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);
  const columns: CrudColumn[] = useMemo(() => ([
    { key: "ubicacion", label: "Ubicación" },
    { key: "proveedor", label: "Proveedor" },
    { key: "insumo", label: "Insumo" },
    { key: "movimiento", label: "Movimiento" },
  ]), []);

  return (
    <div className="p-6 space-y-6">
      <CrudTable
        title="Histórico de Movimientos"
        columns={columns}
        data={movimientos}
        loading={loading}
        onCreate={() => {}}
        onView={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
      />
    </div>
  );
}
