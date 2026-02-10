interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  // Normalizar el status para manejar diferentes formatos del backend
  const normalizedStatus = status === "A" ? "Activo" : status === "I" ? "Inactivo" : status;
  const isActive = status === "A" || status === "Activo";

  return (
    <span
      className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
        isActive
          ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
          : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
      }`}
    >
      {normalizedStatus}
    </span>
  );
}
