import { useState, useEffect } from 'react';

interface SettingsButtonProps {
  mode?: 'login' | 'dashboard';
  onFontChange?: (font: string) => void;
  onFormColorChange?: (color: string) => void;
  onColorIntensityChange?: (intensity: number) => void;
  onFormOpacityChange?: (opacity: number) => void;
  onFontSizeChange?: (size: number) => void;
  onTextTransformChange?: (transform: string) => void;
}

export default function SettingsButton({ 
  mode = 'login',
  onFontChange,
  onFormColorChange,
  onColorIntensityChange,
  onFormOpacityChange,
  onFontSizeChange,
  onTextTransformChange
}: SettingsButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentFont, setCurrentFont] = useState('inter');
  const [currentColor, setCurrentColor] = useState('gray');
  const [currentColorIntensity, setCurrentColorIntensity] = useState(100);
  const [currentFormOpacity, setCurrentFormOpacity] = useState(80);
  const [currentFontSize, setCurrentFontSize] = useState(16);
  const [currentTextTransform, setCurrentTextTransform] = useState('normal');

  // Cargar configuración guardada
  useEffect(() => {
    const storagePrefix = mode === 'login' ? 'login_' : 'dashboard_';
    
    const savedFont = localStorage.getItem(`${storagePrefix}font`);
    const savedColor = localStorage.getItem(`${storagePrefix}color`);
    const savedColorIntensity = localStorage.getItem(`${storagePrefix}colorIntensity`);
    const savedFormOpacity = localStorage.getItem(`${storagePrefix}formOpacity`);
    const savedFontSize = localStorage.getItem(`${storagePrefix}fontSize`);
    const savedTextTransform = localStorage.getItem(`${storagePrefix}textTransform`);
    
    // Solo aplicar si existen valores guardados
    if (savedFont) {
      setCurrentFont(savedFont);
      if (onFontChange) onFontChange(savedFont);
    }
    if (savedColor) {
      setCurrentColor(savedColor);
      if (onFormColorChange) onFormColorChange(savedColor);
    }
    if (savedColorIntensity) {
      const intensity = parseInt(savedColorIntensity);
      setCurrentColorIntensity(intensity);
      if (onColorIntensityChange) onColorIntensityChange(intensity);
    }
    if (savedFormOpacity) {
      const opacity = parseInt(savedFormOpacity);
      setCurrentFormOpacity(opacity);
      if (onFormOpacityChange) onFormOpacityChange(opacity);
    }
    if (savedFontSize) {
      const fontSize = parseInt(savedFontSize);
      setCurrentFontSize(fontSize);
      if (onFontSizeChange) onFontSizeChange(fontSize);
    }
    if (savedTextTransform) {
      setCurrentTextTransform(savedTextTransform);
      if (onTextTransformChange) onTextTransformChange(savedTextTransform);
      // Aplicar globalmente
      applyTextTransform(savedTextTransform);
    }
  }, [mode]);

  const handleFontChange = (font: string) => {
    const storagePrefix = mode === 'login' ? 'login_' : 'dashboard_';
    setCurrentFont(font);
    localStorage.setItem(`${storagePrefix}font`, font);
    if (onFontChange) onFontChange(font);
  };

  const handleColorChange = (color: string) => {
    const storagePrefix = mode === 'login' ? 'login_' : 'dashboard_';
    setCurrentColor(color);
    localStorage.setItem(`${storagePrefix}color`, color);
    if (onFormColorChange) onFormColorChange(color);
  };

  const handleColorIntensityChange = (intensity: number) => {
    const storagePrefix = mode === 'login' ? 'login_' : 'dashboard_';
    setCurrentColorIntensity(intensity);
    localStorage.setItem(`${storagePrefix}colorIntensity`, intensity.toString());
    if (onColorIntensityChange) onColorIntensityChange(intensity);
  };

  const handleFontSizeChange = (size: number) => {
    const storagePrefix = mode === 'login' ? 'login_' : 'dashboard_';
    setCurrentFontSize(size);
    localStorage.setItem(`${storagePrefix}fontSize`, size.toString());
    if (onFontSizeChange) onFontSizeChange(size);
  };

  const handleFormOpacityChange = (opacity: number) => {
    const storagePrefix = mode === 'login' ? 'login_' : 'dashboard_';
    setCurrentFormOpacity(opacity);
    localStorage.setItem(`${storagePrefix}formOpacity`, opacity.toString());
    if (onFormOpacityChange) onFormOpacityChange(opacity);
  };

  // Función para aplicar transformación de texto globalmente
  const applyTextTransform = (transform: string) => {
    const root = document.documentElement;
    // Eliminar clases anteriores
    root.classList.remove('text-transform-uppercase', 'text-transform-lowercase', 'text-transform-capitalize', 'text-transform-normal');
    
    if (transform === 'uppercase') {
      root.classList.add('text-transform-uppercase');
    } else if (transform === 'lowercase') {
      root.classList.add('text-transform-lowercase');
    } else if (transform === 'capitalize') {
      root.classList.add('text-transform-capitalize');
    } else {
      root.classList.add('text-transform-normal');
    }
  };

  const handleTextTransformChange = (transform: string) => {
    const storagePrefix = mode === 'login' ? 'login_' : 'dashboard_';
    setCurrentTextTransform(transform);
    localStorage.setItem(`${storagePrefix}textTransform`, transform);
    if (onTextTransformChange) onTextTransformChange(transform);
    applyTextTransform(transform);
  };

  const fonts = [
    { value: 'inter', label: 'Inter (Moderno)' },
    { value: 'roboto', label: 'Roboto (Clásico)' },
    { value: 'poppins', label: 'Poppins (Elegante)' },
    { value: 'montserrat', label: 'Montserrat (Bold)' },
    { value: 'opensans', label: 'Open Sans (Limpio)' },
  ];

  const textTransforms = [
    { value: 'normal', label: 'Normal', example: 'Texto Normal' },
    { value: 'uppercase', label: 'MAYÚSCULAS', example: 'TODO MAYÚSCULAS' },
    { value: 'lowercase', label: 'minúsculas', example: 'todo minúsculas' },
    { value: 'capitalize', label: 'Capitalizar', example: 'Cada Palabra Mayúscula' },
  ];

  const colors = [
    { value: 'gray', label: 'Gris', bg: 'bg-gray-800/80', preview: 'bg-gray-600' },
    { value: 'blue', label: 'Azul', bg: 'bg-blue-800/80', preview: 'bg-blue-600' },
    { value: 'purple', label: 'Púrpura', bg: 'bg-purple-800/80', preview: 'bg-purple-600' },
    { value: 'green', label: 'Verde', bg: 'bg-green-800/80', preview: 'bg-green-600' },
    { value: 'red', label: 'Rojo', bg: 'bg-red-800/80', preview: 'bg-red-600' },
    { value: 'orange', label: 'Naranja', bg: 'bg-orange-800/80', preview: 'bg-orange-600' },
    { value: 'pink', label: 'Rosa', bg: 'bg-pink-800/80', preview: 'bg-pink-600' },
    { value: 'indigo', label: 'Índigo', bg: 'bg-indigo-800/80', preview: 'bg-indigo-600' },
  ];

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-full shadow-2xl flex items-center justify-center text-white transition-all duration-300 hover:scale-110 group"
        title="Configuración de apariencia"
      >
        <svg 
          className={`w-6 h-6 transition-transform duration-500 ${isOpen ? 'rotate-180' : 'group-hover:rotate-90'}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {/* Panel de configuración */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Panel */}
          <div className="fixed bottom-24 right-6 z-50 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-slideInUp">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Personalización
              </h3>
              <p className="text-xs text-white/80 mt-1">
                {mode === 'login' ? 'Ajusta la apariencia del login' : 'Ajusta la apariencia del dashboard'}
              </p>
            </div>

            <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
              {/* Tamaño de fuente */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Tamaño de letra: <span className="text-blue-600 dark:text-blue-400">{currentFontSize}px</span>
                </label>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="12"
                    max="20"
                    value={currentFontSize}
                    onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>12px</span>
                    <span>14px</span>
                    <span>16px</span>
                    <span>18px</span>
                    <span>20px</span>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                    <p style={{ fontSize: `${currentFontSize}px` }} className="text-gray-700 dark:text-gray-300">
                      Ejemplo de texto con el tamaño seleccionado
                    </p>
                  </div>
                </div>
              </div>

              {/* Fuente */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Tipo de fuente
                </label>
                <div className="space-y-2">
                  {fonts.map((font) => (
                    <button
                      key={font.value}
                      onClick={() => handleFontChange(font.value)}
                      className={`w-full text-left px-4 py-2.5 rounded-lg border transition-all ${
                        currentFont === font.value
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 text-gray-700 dark:text-gray-300'
                      }`}
                      style={{ fontFamily: font.value === 'inter' ? 'Inter' : font.value === 'roboto' ? 'Roboto' : font.value === 'poppins' ? 'Poppins' : font.value === 'montserrat' ? 'Montserrat' : 'Open Sans' }}
                    >
                      <span className="text-sm font-medium">{font.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Estilo de texto (mayúsculas/minúsculas) */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Estilo de texto
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {textTransforms.map((transform) => (
                    <button
                      key={transform.value}
                      onClick={() => handleTextTransformChange(transform.value)}
                      className={`text-left px-3 py-2.5 rounded-lg border transition-all ${
                        currentTextTransform === transform.value
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span className="text-xs font-medium block">{transform.label}</span>
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 block mt-0.5">{transform.example}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color del formulario - Solo en modo login */}
              {mode === 'login' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Color del formulario
                  </label>
                  <div className="grid grid-cols-4 gap-3">
                    {colors.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => handleColorChange(color.value)}
                        className={`group relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all hover:scale-105 ${
                          currentColor === color.value
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-200 dark:border-gray-700'
                        }`}
                        title={color.label}
                      >
                        <div className={`w-8 h-8 ${color.preview} rounded-full shadow-lg ring-2 ring-white dark:ring-gray-800`} />
                        <span className="text-[10px] font-medium text-gray-600 dark:text-gray-400">{color.label}</span>
                        {currentColor === color.value && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Intensidad del color - Solo en modo login */}
              {mode === 'login' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Intensidad del color: <span className="text-blue-600 dark:text-blue-400">{currentColorIntensity}%</span>
                  </label>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="30"
                      max="100"
                      value={currentColorIntensity}
                      onChange={(e) => handleColorIntensityChange(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-blue-600"
                    />
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>Claro</span>
                      <span>Normal</span>
                      <span>Oscuro</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Transparencia del formulario - Solo en modo login */}
              {mode === 'login' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Transparencia del formulario: <span className="text-blue-600 dark:text-blue-400">{currentFormOpacity}%</span>
                  </label>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="20"
                      max="100"
                      value={currentFormOpacity}
                      onChange={(e) => handleFormOpacityChange(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-blue-600"
                    />
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>20%</span>
                      <span>40%</span>
                      <span>60%</span>
                      <span>80%</span>
                      <span>100%</span>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                      <p style={{ opacity: currentFormOpacity / 100 }} className="text-gray-700 dark:text-gray-300">
                        Vista previa de transparencia
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setIsOpen(false)}
                className="w-full px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-medium rounded-lg transition-all"
              >
                Listo
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideInUp {
          animation: slideInUp 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
