interface ActionButtonsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  hideView?: boolean;
  hideEdit?: boolean;
  hideDelete?: boolean;
  customActions?: Array<{
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    className?: string;
  }>;
}

export default function ActionButtons({ onView, onEdit, onDelete, hideView, hideEdit, hideDelete, customActions }: ActionButtonsProps) {
  const base = "inline-flex items-center justify-center size-8 rounded-md border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-white/[0.08] dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10";
  return (
    <div className="flex items-center gap-2">
      {!hideView && (
        <button aria-label="Ver" onClick={onView} className={base}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
        </button>
      )}
      {!hideEdit && (
        <button aria-label="Editar" onClick={onEdit} className={base}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" /></svg>
        </button>
      )}
      {!hideDelete && (
        <button aria-label="Eliminar" onClick={onDelete} className={base + " text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>
        </button>
      )}
      {customActions?.map((action, index) => (
        <button
          key={index}
          aria-label={action.label}
          onClick={action.onClick}
          className={action.className || base}
        >
          {action.icon}
        </button>
      ))}
    </div>
  );
}
