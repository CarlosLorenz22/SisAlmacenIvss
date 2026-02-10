import { EyeIcon, PencilIcon, TrashBinIcon } from "../icons";

interface TableActionsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function TableActions({ onView, onEdit, onDelete }: TableActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {onView && (
        <button
          onClick={onView}
          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
          title="Ver detalles"
        >
          <EyeIcon className="w-5 h-5" />
        </button>
      )}
      {onEdit && (
        <button
          onClick={onEdit}
          className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
          title="Editar"
        >
          <PencilIcon className="w-5 h-5" />
        </button>
      )}
      {onDelete && (
        <button
          onClick={onDelete}
          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          title="Eliminar"
        >
          <TrashBinIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
