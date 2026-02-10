import { useState } from "react";

/**
 * Props para el componente InsumoCardSeleccionable
 */
interface InsumoCardSeleccionableProps {
  id_insumo: number;
  nombre_insumo: string;
  cantidad_disponible: number;
  nombre_tipo?: string;
  unidad_medida?: string;
  isSelected: boolean;
  onToggleSelect: (idInsumo: number) => void;
}

/**
 * Card de insumo arrastrable (Drag and Drop)
 * Permite arrastrar insumos hacia la bandeja lateral para seleccionarlos
 * 
 * @component
 * @param {InsumoCardSeleccionableProps} props - Props del componente
 */
export default function InsumoCardSeleccionable({
  id_insumo,
  nombre_insumo,
  cantidad_disponible,
  nombre_tipo,
  unidad_medida = "unidades",
  isSelected,
  onToggleSelect,
}: InsumoCardSeleccionableProps) {
  // Estado para control del drag
  const [isDragging, setIsDragging] = useState(false);

  /**
   * Iniciar drag - Guardar datos del insumo
   */
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    setIsDragging(true);
    
    // Guardar datos del insumo en el evento drag
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/json', JSON.stringify({
      id_insumo,
      nombre_insumo,
      cantidad_disponible,
      unidad_medida
    }));
  };

  /**
   * Terminar drag
   */
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    setIsDragging(false);
  };

  /**
   * Click para deseleccionar (si ya está seleccionado)
   */
  const handleClick = () => {
    if (isSelected) {
      onToggleSelect(id_insumo);
    }
  };

  return (
    <div
      draggable={!isSelected}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      className={`relative rounded-lg border-2 transition-all duration-200 overflow-hidden ${
        isSelected
          ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-lg scale-105 cursor-pointer"
          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-lg hover:border-primary hover:scale-105 cursor-move"
      } ${
        isDragging ? "opacity-30 scale-90 rotate-2" : ""
      }`}
      role="button"
      aria-pressed={isSelected}
      aria-label={`${nombre_insumo}, ${cantidad_disponible} ${unidad_medida} disponibles. ${isSelected ? 'Seleccionado, click para deseleccionar' : 'Arrastra hacia la bandeja lateral'}`}
      tabIndex={0}
    >
      {/* Indicador visual mientras se arrastra */}
      {isDragging && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-blue-500/30 flex items-center justify-center backdrop-blur-sm z-10">
          <div className="text-center">
            <p className="text-white font-bold text-base drop-shadow-lg">👋 Arrastrando...</p>
            <p className="text-white/80 text-xs mt-1">Suelta en la bandeja</p>
          </div>
        </div>
      )}

      <div className="p-4">
        {/* Icono de drag para cards no seleccionadas */}
        {!isSelected && (
          <div className="absolute top-2 right-2 opacity-40 hover:opacity-100 transition-opacity">
            <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </div>
        )}
        
        {/* Checkbox indicator */}
        {isSelected && (
          <div className="absolute top-2 right-2">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        )}

        {/* Contenido del card */}
        <h3 className={`font-semibold text-sm mb-3 pr-8 line-clamp-2 ${
          isSelected ? "text-primary" : "text-gray-800 dark:text-white"
        }`}>
          {nombre_insumo}
        </h3>

        <div className="flex items-baseline gap-1 mb-2">
          <span className={`text-2xl font-bold ${
            isSelected ? "text-primary" : "text-gray-900 dark:text-white"
          }`}>
            {cantidad_disponible}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {unidad_medida || "unidades"}
          </span>
        </div>

        {nombre_tipo && (
          <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${
            isSelected
              ? "bg-primary/20 text-primary"
              : "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300"
          }`}>
            {nombre_tipo}
          </span>
        )}

        {!isSelected && (
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
            <p className="text-xs font-medium text-primary dark:text-primary-400 text-center flex items-center justify-center gap-1">
              <span>👉</span>
              <span>Arrastra a la bandeja</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
