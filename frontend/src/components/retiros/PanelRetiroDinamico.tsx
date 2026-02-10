import { useState, useCallback, useMemo } from "react";
import Swal from "sweetalert2";

/**
 * Representa un insumo seleccionado con su cantidad
 */
interface InsumoSeleccionado {
  id_insumo: number;
  nombre_insumo: string;
  cantidad_disponible: number;
  cantidad_seleccionada: number;
  unidad_medida?: string;
}

/**
 * Props para el componente PanelRetiroDinamico
 */
interface PanelRetiroDinamicoProps {
  insumosSeleccionados: InsumoSeleccionado[];
  onUpdateCantidad: (idInsumo: number, cantidad: number) => void;
  onRemoveInsumo: (idInsumo: number) => void;
  onConfirmar: () => void;
  onToggleSelect: (idInsumo: number) => void; // Nueva prop para agregar insumos desde drop
  onCerrar: () => void;
}

/**
 * Panel lateral para gestionar retiros dinámicos de insumos
 * Permite ajustar cantidades con slider e input numérico
 * 
 * @component
 * @param {PanelRetiroDinamicoProps} props - Props del componente
 */

export default function PanelRetiroDinamico({
  insumosSeleccionados,
  onUpdateCantidad,
  onRemoveInsumo,
  onConfirmar,
  onToggleSelect,
  onCerrar,
}: PanelRetiroDinamicoProps) {
  // Estado local para items expandidos
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const [isDragOver, setIsDragOver] = useState(false);

  /**
   * Handler para cuando se arrastra algo sobre el panel
   */
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  }, []);

  /**
   * Handler para cuando se sale del área de drop
   */
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    // Solo cambiar estado si realmente salimos del panel (no de un elemento hijo)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX >= rect.right ||
      e.clientY < rect.top ||
      e.clientY >= rect.bottom
    ) {
      setIsDragOver(false);
    }
  }, []);

  /**
   * Handler para cuando se suelta un insumo en el panel
   */
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    try {
      const data = e.dataTransfer.getData('application/json');
      if (data) {
        const insumo = JSON.parse(data);
        
        // Llamar a la función para agregar el insumo
        onToggleSelect(insumo.id_insumo);
      }
    } catch (error) {
      // Error al procesar drop silencioso
    }
  }, [onToggleSelect]);

  /**
   * Toggle de expansión de items (reservado para futuras mejoras)
   */
  const toggleExpand = useCallback((idInsumo: number) => {
    setExpandedItems((prev) => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(idInsumo)) {
        newExpanded.delete(idInsumo);
      } else {
        newExpanded.add(idInsumo);
      }
      return newExpanded;
    });
  }, []);

  /**
   * Maneja cambios en el slider de cantidad
   */
  const handleSliderChange = useCallback(
    (idInsumo: number, value: number) => {
      onUpdateCantidad(idInsumo, value);
    },
    [onUpdateCantidad]
  );

  /**
   * Maneja cambios en el input numérico con validación
   */
  const handleInputChange = useCallback(
    (idInsumo: number, value: string) => {
      const cantidad = parseInt(value, 10) || 0;
      const insumo = insumosSeleccionados.find((i) => i.id_insumo === idInsumo);
      
      if (!insumo) return;

      // Validar rango
      if (cantidad >= 0 && cantidad <= insumo.cantidad_disponible) {
        onUpdateCantidad(idInsumo, cantidad);
      } else if (cantidad > insumo.cantidad_disponible) {
        // Si excede el máximo, establecer al máximo disponible
        onUpdateCantidad(idInsumo, insumo.cantidad_disponible);
        
        Swal.fire({
          icon: "warning",
          title: "Cantidad excedida",
          text: `La cantidad máxima disponible es ${insumo.cantidad_disponible} ${insumo.unidad_medida || 'unidades'}`,
          toast: true,
          position: "top-end",
          timer: 3000,
          showConfirmButton: false,
        });
      }
    },
    [insumosSeleccionados, onUpdateCantidad]
  );

  // Cálculos memoizados para rendimiento
  const totalInsumos = useMemo(() => insumosSeleccionados.length, [insumosSeleccionados]);
  
  const totalCantidad = useMemo(
    () => insumosSeleccionados.reduce((sum, i) => sum + i.cantidad_seleccionada, 0),
    [insumosSeleccionados]
  );

  /**
   * Valida que todos los insumos tengan cantidad válida
   */
  const isValid = useMemo(
    () => insumosSeleccionados.every((i) => i.cantidad_seleccionada > 0),
    [insumosSeleccionados]
  );

  return (
    <aside
      className={`fixed top-16 right-0 h-[calc(100vh-4rem)] w-96 bg-white dark:bg-gray-900 shadow-2xl border-l border-gray-200 dark:border-gray-800 z-[9999] flex flex-col animate-slide-in-right ${
        isDragOver ? 'ring-4 ring-primary ring-opacity-50' : ''
      }`}
      role="complementary"
      aria-label="Panel de retiro de insumos"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Header */}
      <header className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Retiro de Insumos
          </h2>
          <button
            onClick={onCerrar}
            className="flex items-center justify-center w-10 h-10 bg-red-500 hover:bg-red-600 rounded-lg transition-colors shadow-lg hover:shadow-xl shrink-0"
            aria-label="Cerrar panel y desactivar modo retiro"
            title="Cerrar y volver al catálogo"
          >
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Estadísticas */}
        <div className="flex gap-4 text-sm">
          <div>
            <p className="text-gray-600 dark:text-gray-400">Insumos</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalInsumos}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Cantidad Total</p>
            <p className="text-2xl font-bold text-primary">{totalCantidad}</p>
          </div>
        </div>
      </header>

      {/* Lista de insumos seleccionados */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {totalInsumos === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <svg 
              className="w-24 h-24 text-gray-300 dark:text-gray-700 mb-4"
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5}
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" 
              />
            </svg>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Arrastra insumos aquí
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Mantén presionado un insumo del catálogo y arrástralo hasta esta zona para agregarlo al retiro
            </p>
          </div>
        ) : (
          insumosSeleccionados.map((insumo) => (
          <div
            key={insumo.id_insumo}
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {insumo.nombre_insumo}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Disponible: {insumo.cantidad_disponible} {insumo.unidad_medida || "unidades"}
                </p>
              </div>
              <button
                onClick={() => onRemoveInsumo(insumo.id_insumo)}
                className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-600 dark:text-red-400 transition-colors"
                title="Eliminar"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>

            {/* Cantidad seleccionada con botones +/- */}
            <div className="mb-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Cantidad a retirar</p>
              <div className="flex items-center gap-2">
                {/* Botón - */}
                <button
                  onClick={() => {
                    const newValue = Math.max(0, insumo.cantidad_seleccionada - 1);
                    onUpdateCantidad(insumo.id_insumo, newValue);
                  }}
                  disabled={insumo.cantidad_seleccionada <= 0}
                  className="flex items-center justify-center w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors shadow-md hover:shadow-lg"
                  title="Disminuir cantidad"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>

                {/* Input manual */}
                <div className="flex-1 flex items-center justify-center gap-2 p-3 bg-white dark:bg-gray-900 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                  <input
                    type="number"
                    min="0"
                    max={insumo.cantidad_disponible}
                    value={insumo.cantidad_seleccionada}
                    onChange={(e) => handleInputChange(insumo.id_insumo, e.target.value)}
                    className="text-3xl font-bold text-center w-full bg-transparent border-none focus:outline-none text-gray-900 dark:text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    / {insumo.cantidad_disponible}
                  </span>
                </div>

                {/* Botón + */}
                <button
                  onClick={() => {
                    const newValue = Math.min(insumo.cantidad_disponible, insumo.cantidad_seleccionada + 1);
                    onUpdateCantidad(insumo.id_insumo, newValue);
                  }}
                  disabled={insumo.cantidad_seleccionada >= insumo.cantidad_disponible}
                  className="flex items-center justify-center w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors shadow-md hover:shadow-lg"
                  title="Aumentar cantidad"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Slider simplificado */}
            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max={insumo.cantidad_disponible}
                value={insumo.cantidad_seleccionada}
                onChange={(e) => handleSliderChange(insumo.id_insumo, parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                style={{
                  background: `linear-gradient(to right, rgb(37, 99, 235) 0%, rgb(37, 99, 235) ${
                    (insumo.cantidad_seleccionada / insumo.cantidad_disponible) * 100
                  }%, rgb(229, 231, 235) ${
                    (insumo.cantidad_seleccionada / insumo.cantidad_disponible) * 100
                  }%, rgb(229, 231, 235) 100%)`,
                }}
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>0</span>
                <span>{insumo.cantidad_disponible}</span>
              </div>
            </div>
          </div>
        ))
        )}
      </div>

      {/* Footer con botón */}
      <footer className="p-4 border-t border-gray-200 dark:border-gray-800">
        <button
          onClick={onConfirmar}
          disabled={!isValid || totalCantidad === 0}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          aria-label={isValid ? "Continuar al destino" : "Selecciona cantidades válidas para continuar"}
          title={!isValid ? "Todos los insumos deben tener cantidad mayor a 0" : undefined}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
          Continuar al Destino
        </button>
        <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2" role="status">
          {totalCantidad === 0
            ? "Selecciona cantidades para continuar"
            : !isValid
            ? "Todos los insumos deben tener cantidad mayor a 0"
            : `${totalInsumos} ${totalInsumos === 1 ? "insumo" : "insumos"} listos para transferir`}
        </p>
      </footer>
    </aside>
  );
}
