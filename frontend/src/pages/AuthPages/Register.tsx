import { useState, useEffect } from "react";
import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import RegisterWizard from "../../components/auth/RegisterWizard";
import SettingsButton from "../../components/ui/SettingsButton";

export default function Register() {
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
    document.documentElement.style.fontFamily = selectedFont;
    
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        document.documentElement.style.fontFamily = selectedFont;
      });
    }
  }, [font]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [fontSize]);

  return (
    <>
      <PageMeta
        title="Registro de Usuario - Sistema de Almacén IVSS"
        description="Página de registro del Sistema de Almacén IVSS"
      />
      <AuthLayout>
        <RegisterWizard onClose={() => window.location.href = "/signin"} />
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
