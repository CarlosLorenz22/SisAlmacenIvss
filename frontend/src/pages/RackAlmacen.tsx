import { useEffect, useMemo, useState } from "react";
import CrudTable, { CrudColumn } from "../components/crud/CrudTable";

interface RackAlmacen {
  id: number;
  nombreAlmacen: string;
  rack: string;
  status: string;
}

export default function RackAlmacen() {
  const [racks] = useState<RackAlmacen[]>([
    { id: 1, nombreAlmacen: "Almacén Central", rack: "R-001", status: "Activo" },
    { id: 2, nombreAlmacen: "Almacén Norte", rack: "R-002", status: "Activo" },
    { id: 3, nombreAlmacen: "Almacén Sur", rack: "R-003", status: "Activo" },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);
  const columns: CrudColumn[] = useMemo(() => ([
    { key: "nombreAlmacen", label: "Nombre Almacén" },
    { key: "rack", label: "Rack" },
    { key: "status", label: "Status", type: "status" },
  ]), []);

  return (
    <div className="p-6 space-y-6">
      <CrudTable
        title="Rack Almacén"
        columns={columns}
        data={racks}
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
