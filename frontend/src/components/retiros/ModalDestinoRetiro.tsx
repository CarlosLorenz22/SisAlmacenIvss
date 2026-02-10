import { useState, useEffect, useCallback, useMemo } from "react";
import Swal from "sweetalert2";
import { useAuth } from "../../context/AuthContext";

/**
 * Props para el componente ModalDestinoRetiro
 */
interface ModalDestinoRetiroProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (destinoId: number, tipoDestino: "almacen" | "farmacia") => void;
  rolId: number;
  almacenOrigenId: number;
  institucionId?: number;
}

/**
 * Representa un destino (almacén o farmacia)
 */
interface Destino {
  id: number;
  nombre: string;
  subtitulo?: string;
}

/**
 * Modal para selección de destino en retiros dinámicos
 * Rol 3: Selecciona almacenes de instituciones
 * Rol 4: Selecciona farmacias de la institución
 * 
 * @component
 * @param {ModalDestinoRetiroProps} props - Props del componente
 */

export default function ModalDestinoRetiro({
  isOpen,
  onClose,
  onConfirm,
  rolId,
  almacenOrigenId,
  institucionId,
}: ModalDestinoRetiroProps) {
  const { token } = useAuth();
  const [destinos, setDestinos] = useState<Destino[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDestino, setSelectedDestino] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Determinar tipo de destino según rol
  const tipoDestino = useMemo<"almacen" | "farmacia">(
    () => (rolId === 3 ? "almacen" : "farmacia"),
    [rolId]
  );

  /**
   * Obtener lista de destinos disponibles
   */
  const fetchDestinos = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      let url = "";

      if (rolId === 3) {
        // Rol 3: Obtener almacenes de instituciones
        url = `/api/retiros-dinamicos/almacenes-destino?almacen_origen_id=${almacenOrigenId}`;
      } else if (rolId === 4 && institucionId) {
        // Rol 4: Obtener farmacias de la institución
        url = `/api/retiros-dinamicos/farmacias-destino?institucion_id=${institucionId}`;
      } else {
        throw new Error("Configuración de rol inválida");
      }

      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al cargar destinos");
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || "Error al procesar respuesta");
      }

      // Normalizar datos según tipo
      const destinosNormalizados: Destino[] = data.data.map((item: any) => {
        if (tipoDestino === "almacen") {
          return {
            id: item.id_almacen || item.ID_ALMACEN,
            nombre: item.nombre_almacen || item.NOMBRE_ALMACEN,
            subtitulo: item.nombre_institucion || item.NOMBRE_INSTITUCION,
          };
        } else {
          return {
            id: item.id_farmacia || item.ID_FARMACIA,
            nombre: item.nombre_farmacia || item.NOMBRE_FARMACIA,
            subtitulo: item.direccion || item.DIRECCION || "Sin dirección",
          };
        }
      });

      setDestinos(destinosNormalizados);
    } catch (error: any) {
      console.error("Error al cargar destinos:", error);
      setError(error.message || "Error al cargar destinos");
      
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Error al cargar destinos",
        confirmButtonColor: "#3b82f6",
      });
    } finally {
      setLoading(false);
    }
  }, [rolId, almacenOrigenId, institucionId, token, tipoDestino]);

  // Cargar destinos cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      setSelectedDestino(null);
      fetchDestinos();
    }
  }, [isOpen, fetchDestinos]);

  /**
   * Confirmar selección de destino
   */
  const handleConfirm = useCallback(() => {
    if (!selectedDestino) {
      Swal.fire({
        icon: "warning",
        title: "Selección requerida",
        text: "Debes seleccionar un destino para continuar",
        confirmButtonColor: "#3b82f6",
      });
      return;
    }

    onConfirm(selectedDestino, tipoDestino);
  }, [selectedDestino, tipoDestino, onConfirm]);

  // Textos dinámicos según rol
  const titulo = useMemo(
    () => (rolId === 3 ? "Selecciona el Almacén de Destino" : "Selecciona la Farmacia de Destino"),
    [rolId]
  );
  
  const subtitulo = useMemo(
    () =>
      rolId === 3
        ? "Elige el almacén de institución que recibirá los insumos"
        : "Elige la farmacia que recibirá los insumos",
    [rolId]
  );

  // No renderizar si no está abierto
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        // Cerrar al hacer click en el overlay
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] flex flex-col animate-scale-in">
        {/* Header */}
        <header className="p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 id="modal-title" className="text-2xl font-bold text-gray-900 dark:text-white">
                {titulo}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{subtitulo}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              aria-label="Cerrar modal"
              title="Cerrar"
            >
              <svg
                className="w-6 h-6 text-gray-600 dark:text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12" role="status" aria-live="polite">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent" aria-label="Cargando destinos"></div>
              <span className="sr-only">Cargando destinos...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-red-600 dark:text-red-400" role="alert">
              <svg className="h-16 w-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <p className="font-semibold">{error}</p>
              <button
                onClick={fetchDestinos}
                className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                Reintentar
              </button>
            </div>
          ) : destinos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-600 dark:text-gray-400" role="status">
              <svg className="h-16 w-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
              <p>No hay destinos disponibles</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3" role="radiogroup" aria-label="Seleccionar destino">
              {destinos.map((destino) => (
                <button
                  key={destino.id}
                  onClick={() => setSelectedDestino(destino.id)}
                  className={`p-4 rounded-lg border-2 text-left transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    selectedDestino === destino.id
                      ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20 shadow-md"
                      : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 hover:shadow bg-white dark:bg-gray-800"
                  }`}
                  role="radio"
                  aria-checked={selectedDestino === destino.id}
                  aria-label={`${destino.nombre}${destino.subtitulo ? `, ${destino.subtitulo}` : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center ${
                        selectedDestino === destino.id
                          ? "border-blue-600 bg-blue-600"
                          : "border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700"
                      }`}
                    >
                      {selectedDestino === destino.id && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-semibold text-sm ${
                          selectedDestino === destino.id
                            ? "text-blue-700 dark:text-blue-400"
                            : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {destino.nombre}
                      </p>
                      {destino.subtitulo && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{destino.subtitulo}</p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="p-6 border-t border-gray-200 dark:border-gray-800 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
            aria-label="Cancelar selección"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedDestino || loading}
            className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label={selectedDestino ? "Confirmar destino seleccionado" : "Selecciona un destino para continuar"}
            title={!selectedDestino ? "Selecciona un destino para continuar" : undefined}
          >
            Confirmar Destino
          </button>
        </footer>
      </div>
    </div>
  );
}
