import { useEffect, useState } from "react";
import type { CrudColumn } from "./types";

export interface FormField {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "textarea" | "email";
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  options?: { value: string | number; label: string }[];
  min?: number;
  max?: number;
  maxLength?: number;
  rows?: number;
}

// Modal clásico basado en fields
interface CrudModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, any>) => void;
  mode: "create" | "edit" | "view";
  title: string;
  fields: FormField[];
  initialData?: Record<string, any>;
  onFieldChange?: (name: string, value: any, allData: Record<string, any>) => void;
}

// Modal puente usado por CrudTable (state/columns)
interface CrudModalBridgeProps {
  state?: { mode: "view" | "edit" | "delete" | "create" | null; row?: Record<string, any> | null };
  onClose?: () => void;
  columns?: CrudColumn[];
  onConfirmDelete?: (row: Record<string, any>) => void;
  onConfirmEdit?: (payload: Record<string, any>) => void;
  onConfirmCreate?: (payload: Record<string, any>) => void;
}

type CrudModalProps = CrudModalFormProps | CrudModalBridgeProps;

export default function CrudModal(props: CrudModalProps) {
  // Branch: bridge state
  if ("state" in props && props.state) {
    const isOpen = props.state.mode !== null;
    if (!isOpen) return null;
    const row = props.state.row || {};
    const mode = props.state.mode || "view";
    const close = props.onClose || (() => {});

    const handleConfirm = () => {
      if (mode === "delete" && props.onConfirmDelete) props.onConfirmDelete(row);
      else if (mode === "edit" && props.onConfirmEdit) props.onConfirmEdit(row);
      else if (mode === "create" && props.onConfirmCreate) props.onConfirmCreate(row);
      close();
    };

    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={close} />
        <div className="relative w-full max-w-lg overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-white/[0.06] dark:bg-gray-900">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/[0.06]">
            <h3 className="font-semibold text-gray-700 text-sm dark:text-white/90">
              {mode === "view" ? "Ver registro" : mode === "edit" ? "Editar registro" : mode === "delete" ? "Eliminar registro" : "Crear registro"}
            </h3>
            <button onClick={close} aria-label="Cerrar" className="rounded-md p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/10">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="px-5 py-4 space-y-2 max-h-[60vh] overflow-y-auto text-xs text-gray-600 dark:text-gray-300">
            {props.columns?.map((col) => (
              <div key={col.key} className="flex items-start gap-2">
                <span className="w-40 text-gray-500 dark:text-gray-400">{col.label}:</span>
                <span className="flex-1 break-words">{String(row[col.key] ?? "")}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100 dark:border-white/[0.06]">
            <button type="button" onClick={close} className="px-4 py-2 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-white/5">Cancelar</button>
            {(mode === "delete" || mode === "edit" || mode === "create") && (
              <button type="button" onClick={handleConfirm} className="px-4 py-2 text-xs rounded-md bg-gray-900 dark:bg-primary text-white hover:opacity-90">
                {mode === "delete" ? "Eliminar" : mode === "edit" ? "Guardar" : "Crear"}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Branch: original form modal
  const { isOpen, onClose, onSubmit, mode, title, fields, initialData = {}, onFieldChange } = props as CrudModalFormProps;
  const [formData, setFormData] = useState<Record<string, any>>(initialData);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData);
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (name: string, value: any) => {
    const newData = { ...formData, [name]: value };
    setFormData(newData);
    if (onFieldChange) {
      onFieldChange(name, value, newData);
    }
  };

  if (!isOpen) return null;

  const isReadOnly = mode === "view";

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-white/[0.06] dark:bg-gray-900">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/[0.06]">
          <h3 className="font-semibold text-gray-700 text-sm dark:text-white/90">
            {title}
          </h3>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-md p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/10"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-5 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
            {fields.map((field) => (
              <div key={field.name} className="space-y-1">
                <label
                  htmlFor={field.name}
                  className="block text-xs font-medium text-gray-600 dark:text-gray-400"
                >
                  {field.label}
                  {field.required && !isReadOnly && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>

                {field.type === "select" ? (
                  isReadOnly ? (
                    <div className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 dark:border-white/10 dark:text-white">
                      {formData[field.name] 
                        ? field.options?.find(opt => opt.value == formData[field.name])?.label || formData[field.name]
                        : "No especificado"
                      }
                    </div>
                  ) : (
                    <select
                      id={field.name}
                      name={field.name}
                      value={formData[field.name] || ""}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      disabled={field.disabled}
                      required={field.required}
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm bg-white dark:bg-gray-800 dark:border-white/10 dark:text-white disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:cursor-not-allowed"
                    >
                      <option value="">Seleccione una opción</option>
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )
                ) : field.type === "textarea" ? (
                  isReadOnly ? (
                    <div className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 dark:border-white/10 dark:text-white whitespace-pre-wrap min-h-[60px]">
                      {formData[field.name] || "No especificado"}
                    </div>
                  ) : (
                    <textarea
                      id={field.name}
                      name={field.name}
                      value={formData[field.name] || ""}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      disabled={field.disabled}
                      required={field.required}
                      placeholder={field.placeholder}
                      rows={field.rows || 3}
                      maxLength={field.maxLength}
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm bg-white dark:bg-gray-800 dark:border-white/10 dark:text-white disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:cursor-not-allowed resize-none"
                    />
                  )
                ) : (
                  isReadOnly ? (
                    <div className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 dark:border-white/10 dark:text-white">
                      {field.type === "date" && formData[field.name]
                        ? new Date(formData[field.name]).toLocaleDateString('es-ES', { 
                            year: 'numeric', 
                            month: '2-digit', 
                            day: '2-digit' 
                          })
                        : formData[field.name] || "No especificado"
                      }
                    </div>
                  ) : (
                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type}
                      value={formData[field.name] || ""}
                      onChange={(e) => {
                        const value =
                          field.type === "number"
                            ? e.target.valueAsNumber
                            : e.target.value;
                        handleChange(field.name, value);
                      }}
                      disabled={field.disabled}
                      required={field.required}
                      placeholder={field.placeholder}
                      min={field.min}
                      max={field.max}
                      maxLength={field.maxLength}
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm bg-white dark:bg-gray-800 dark:border-white/10 dark:text-white disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:cursor-not-allowed"
                    />
                  )
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-white/5"
            >
              {isReadOnly ? "Cerrar" : "Cancelar"}
            </button>
            {!isReadOnly && (
              <button
                type="submit"
                className="px-4 py-2 text-xs rounded-md bg-gray-900 dark:bg-primary text-white hover:opacity-90"
              >
                {mode === "create" ? "Crear" : "Guardar"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
