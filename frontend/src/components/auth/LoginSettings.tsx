import { useState, useEffect } from 'react';

interface LoginSettingsProps {
  onThemeChange: (theme: 'light' | 'dark') => void;
  onFontChange: (font: string) => void;
  onFormColorChange: (color: string) => void;
}

export default function LoginSettings({ onThemeChange, onFontChange, onFormColorChange }: LoginSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark'>('light');
  const [currentFont, setCurrentFont] = useState('inter');
  const [currentColor, setCurrentColor] = useState('gray');

  // Cargar configuración guardada
  useEffect(() => {
    const savedTheme = localStorage.getItem('login_theme') as 'light' | 'dark' || 'light';
    const savedFont = localStorage.getItem('login_font') || 'inter';
    const savedColor = localStorage.getItem('login_color') || 'gray';
    
    setCurrentTheme(savedTheme);
    setCurrentFont(savedFont);
    setCurrentColor(savedColor);
    
    onThemeChange(savedTheme);
    onFontChange(savedFont);
    onFormColorChange(savedColor);
  }, []);

  const handleThemeChange = (theme: 'light' | 'dark') => {
    setCurrentTheme(theme);
    localStorage.setItem('login_theme', theme);
    onThemeChange(theme);
  };

  const handleFontChange = (font: string) => {
    setCurrentFont(font);
    localStorage.setItem('login_font', font);
    onFontChange(font);
  };

  const handleColorChange = (color: string) => {
    setCurrentColor(color);
    localStorage.setItem('login_color', color);
    onFormColorChange(color);
  };

  const fonts = [
    { value: 'inter', label: 'Inter (Moderno)' },
    { value: 'roboto', label: 'Roboto (Clásico)' },
    { value: 'poppins', label: 'Poppins (Elegante)' },
    { value: 'montserrat', label: 'Montserrat (Bold)' },
    { value: 'opensans', label: 'Open Sans (Limpio)' },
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
              <p className="text-xs text-white/80 mt-1">Ajusta la apariencia del login</p>
            </div>

            <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
              {/* Tema */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Modo de color
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleThemeChange('light')}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
                      currentTheme === 'light'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Claro</span>
                  </button>
                  <button
                    onClick={() => handleThemeChange('dark')}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
                      currentTheme === 'dark'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                    </svg>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Oscuro</span>
                  </button>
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

              {/* Color del formulario */}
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
