import { useState, useEffect } from "react";
import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";
import SettingsButton from "../../components/ui/SettingsButton";

export default function SignIn() {
  const [font, setFont] = useState('inter');
  const [formColor, setFormColor] = useState('red');
  const [colorIntensity, setColorIntensity] = useState(100);
  const [formOpacity, setFormOpacity] = useState(80);
  const [fontSize, setFontSize] = useState(16);

  // Cargar configuración guardada al inicio
  useEffect(() => {
    const savedFont = localStorage.getItem('login_font') || 'inter';
    const savedColor = localStorage.getItem('login_color') || 'red';
    const savedColorIntensity = parseInt(localStorage.getItem('login_colorIntensity') || '100');
    const savedFormOpacity = parseInt(localStorage.getItem('login_formOpacity') || '80');
    const savedFontSize = parseInt(localStorage.getItem('login_fontSize') || '16');
    
    setFont(savedFont);
    setFormColor(savedColor);
    setColorIntensity(savedColorIntensity);
    setFormOpacity(savedFormOpacity);
    setFontSize(savedFontSize);
  }, []);

  useEffect(() => {
    // Aplicar fuente cuando está disponible
    const fontMap: Record<string, string> = {
      inter: 'Inter, sans-serif',
      roboto: 'Roboto, sans-serif',
      poppins: 'Poppins, sans-serif',
      montserrat: 'Montserrat, sans-serif',
      opensans: '"Open Sans", sans-serif',
    };
    
    const selectedFont = fontMap[font] || 'Inter, sans-serif';
    
    // Usar document.documentElement para aplicar globalmente
    document.documentElement.style.fontFamily = selectedFont;
    
    // También verificar si las fuentes han cargado
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        document.documentElement.style.fontFamily = selectedFont;
      });
    }
  }, [font]);

  useEffect(() => {
    // Aplicar tamaño de fuente
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [fontSize]);

  return (
    <>
      <PageMeta
        title="Inicio de Sesión - Sistema de Almacén IVSS"
        description="Página de inicio de sesión del Sistema de Almacén IVSS"
      />
      <AuthLayout>
        <SignInForm formColor={formColor} colorIntensity={colorIntensity} formOpacity={formOpacity} />
        <SettingsButton 
          mode="login"
          onFontChange={setFont}
          onFormColorChange={setFormColor}
          onColorIntensityChange={setColorIntensity}
          onFormOpacityChange={setFormOpacity}
          onFontSizeChange={setFontSize}
        />
      </AuthLayout>
    </>
  );
}
