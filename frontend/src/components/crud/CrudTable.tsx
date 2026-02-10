import { useState, useMemo } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../ui/table";
import Badge from "../ui/badge/Badge";
import ActionButtons from "./ActionButtons.tsx";
import CrudModal from "./CrudModal.tsx";
import Pagination from "../common/Pagination.tsx";
import { CrudColumn } from "./types";

// Re-export CrudColumn for convenience
export type { CrudColumn } from "./types";

export interface PaginationInfo {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface CrudTableProps<T extends Record<string, any>> {
  title?: string;
  columns: CrudColumn[];
  data: T[];
  statusKey?: string;
  loading?: boolean;
  skeletonRowCount?: number;
  pagination?: PaginationInfo;
  onPageChange?: (page: number) => void;
  onCreate?: () => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onView?: (row: T) => void;
  onRefresh?: () => Promise<void>;
  hideView?: boolean;
  hideEdit?: boolean;
  hideDelete?: boolean;
  searchPlaceholder?: string;
  searchKeys?: string[];
  customActions?: (row: T) => Array<{
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    className?: string;
  }>;
}

function statusColor(value: string) {
  const v = value?.toLowerCase();
  if (["activo", "active", "a"].includes(v)) return "success";
  if (["pendiente", "pending"].includes(v)) return "warning";
  if (["inactivo", "inactive", "cancel", "eliminado", "i"].includes(v)) return "error";
  return "info";
}

export default function CrudTable<T extends Record<string, any>>({
  title,
  columns,
  data,
  statusKey = "status",
  loading = false,
  skeletonRowCount = 6,
  pagination,
  onPageChange,
  onCreate,
  onEdit,
  onDelete,
  onView,
  hideView,
  hideEdit,
  hideDelete,
  searchPlaceholder = "Buscar...",
  searchKeys,
  customActions,
}: CrudTableProps<T>) {
  const [modalState, setModalState] = useState<{
    mode: "view" | "edit" | "delete" | "create" | null;
    row?: T | null;
  }>({ mode: null, row: null });

  const [searchTerm, setSearchTerm] = useState("");

  const open = (mode: "view" | "edit" | "delete" | "create", row?: T) => {
    setModalState({ mode, row: row ?? null });
  };

  const close = () => setModalState({ mode: null, row: null });

  // Filtrar datos basado en el término de búsqueda
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    
    const term = searchTerm.toLowerCase();
    const keysToSearch = searchKeys || columns.map(c => c.key);
    
    return data.filter(row => {
      return keysToSearch.some(key => {
        const value = row[key] || row[key.toUpperCase()];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(term);
      });
    });
  }, [data, searchTerm, searchKeys, columns]);

  // Paginación
  const currentPage = pagination ? Number(pagination.current_page) : 1;
  const lastPage = pagination ? Number(pagination.last_page) : 1;
  const showPagination = onPageChange && pagination && lastPage > 1;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        <h2 className="font-semibold text-gray-700 text-theme-sm dark:text-white/90">{title}</h2>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Buscador */}
          <div className="relative flex-1 sm:flex-initial">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg
                className="fill-gray-400 dark:fill-gray-500"
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M3.04175 9.37363C3.04175 5.87693 5.87711 3.04199 9.37508 3.04199C12.8731 3.04199 15.7084 5.87693 15.7084 9.37363C15.7084 12.8703 12.8731 15.7053 9.37508 15.7053C5.87711 15.7053 3.04175 12.8703 3.04175 9.37363ZM9.37508 1.54199C5.04902 1.54199 1.54175 5.04817 1.54175 9.37363C1.54175 13.6991 5.04902 17.2053 9.37508 17.2053C11.2674 17.2053 13.003 16.5344 14.357 15.4176L17.177 18.238C17.4699 18.5309 17.9448 18.5309 18.2377 18.238C18.5306 17.9451 18.5306 17.4703 18.2377 17.1774L15.418 14.3573C16.5365 13.0033 17.2084 11.2669 17.2084 9.37363C17.2084 5.04817 13.7011 1.54199 9.37508 1.54199Z"
                />
              </svg>
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full sm:w-64 rounded-lg border border-gray-200 bg-transparent py-2 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:border-brand-800"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
          {onCreate !== undefined && (
            <button
              onClick={() => {
                if (onCreate) {
                  onCreate();
                } else {
                  open("create");
                }
              }}
              className="inline-flex items-center gap-1 rounded-md bg-gray-900 dark:bg-primary px-3 py-1.5 text-white text-xs hover:opacity-90 whitespace-nowrap"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Crear
            </button>
          )}
        </div>
      </div>

      {/* Tabla */}
      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  isHeader
                  className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                >
                  {col.label}
                </TableCell>
              ))}
              <TableCell
                isHeader
                className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Acciones
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {/* Skeleton loading */}
            {loading && Array.from({ length: skeletonRowCount }).map((_, idx) => (
              <TableRow key={`skeleton-${idx}`}>
                {columns.map((_, cidx) => (
                  <TableCell key={`s-${idx}-${cidx}`} className="px-5 py-3">
                    <div className="h-3 w-full max-w-[160px] animate-pulse rounded bg-gray-200/80 dark:bg-white/10" />
                  </TableCell>
                ))}
                <TableCell className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="size-8 animate-pulse rounded-md bg-gray-200/80 dark:bg-white/10" />
                    <div className="size-8 animate-pulse rounded-md bg-gray-200/80 dark:bg-white/10" />
                    <div className="size-8 animate-pulse rounded-md bg-gray-200/80 dark:bg-white/10" />
                  </div>
                </TableCell>
              </TableRow>
            ))}

            {/* Data rows */}
            {!loading && filteredData.map((row, idx) => (
              <TableRow key={idx}>
                {columns.map((col) => {
                  const value = col.render ? col.render(row) : row[col.key];
                  const isRendered = !!col.render;
                  return (
                    <TableCell key={col.key} className="px-5 py-3 text-start text-gray-600 text-theme-xs dark:text-gray-300">
                      {col.type === "status" || col.key === statusKey ? (
                        <Badge size="sm" color={statusColor(String(value))}>{String(value)}</Badge>
                      ) : isRendered ? (
                        <>{value}</>
                      ) : (
                        <span>{String(value ?? '')}</span>
                      )}
                    </TableCell>
                  );
                })}
                <TableCell className="px-5 py-3">
                  <ActionButtons
                    onView={() => { 
                      console.log('CrudTable onView clicked, onView prop:', !!onView);
                      if (onView) {
                        onView(row);
                      } else {
                        open("view", row);
                      }
                    }}
                    onEdit={() => { 
                      console.log('CrudTable onEdit clicked, onEdit prop:', !!onEdit);
                      if (onEdit) {
                        onEdit(row);
                      } else {
                        open("edit", row);
                      }
                    }}
                    onDelete={() => { 
                      console.log('CrudTable onDelete clicked, onDelete prop:', !!onDelete);
                      if (onDelete) {
                        onDelete(row);
                      } else {
                        open("delete", row);
                      }
                    }}
                    hideView={hideView}
                    hideEdit={hideEdit}
                    hideDelete={hideDelete}
                    customActions={customActions ? customActions(row) : undefined}
                  />
                </TableCell>
              </TableRow>
            ))}

            {/* Empty state */}
            {!loading && filteredData.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="px-5 py-6 text-center text-gray-500 text-theme-xs dark:text-gray-400">
                  {searchTerm ? `No se encontraron resultados para "${searchTerm}"` : "Sin registros."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación al final */}
      {showPagination && (
        <div className="px-5 py-4 border-t border-gray-100 dark:border-white/[0.05]">
          <Pagination
            currentPage={currentPage}
            lastPage={lastPage}
            onPageChange={onPageChange}
          />
        </div>
      )}

      {/* Modal interno - Solo se renderiza si hay alguna acción sin handler externo */}
      {(!onView || !onEdit || !onDelete) && modalState.mode && (
        <CrudModal
          state={modalState}
          onClose={close}
          columns={columns}
          onConfirmDelete={(r: Record<string, any>) => onDelete && onDelete(r as T)}
          onConfirmEdit={(payload: Record<string, any>) => onEdit && onEdit(payload as T)}
          onConfirmCreate={(_payload: Record<string, any>) => onCreate && onCreate()}
        />
      )}
    </div>
  );
}
