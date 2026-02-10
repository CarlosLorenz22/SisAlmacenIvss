import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import { Outlet } from "react-router";
import AppHeader from "./AppHeader";
import Backdrop from "./Backdrop";
import AppSidebar from "./AppSidebar";
import ProtectedRoute from "../components/auth/ProtectedRoute";
import SettingsButton from "../components/ui/SettingsButton";
import { useState, useEffect } from "react";

const LayoutContent: React.FC = () => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const [font, setFont] = useState('inter');
  const [fontSize, setFontSize] = useState(16);

  useEffect(() => {
    // Aplicar fuente
    const fontMap: Record<string, string> = {
      inter: 'Inter',
      roboto: 'Roboto',
      poppins: 'Poppins',
      montserrat: 'Montserrat',
      opensans: 'Open Sans',
    };
    document.documentElement.style.fontFamily = fontMap[font] || 'Inter';
  }, [font]);

  useEffect(() => {
    // Aplicar tamaño de fuente
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [fontSize]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen xl:flex bg-[url('/fondo-ivss.png')] bg-cover bg-center bg-fixed dark:bg-none dark:bg-gray-900">
        <div>
          <AppSidebar />
          <Backdrop />
        </div>
        <div
          className={`flex-1 transition-all duration-300 ease-in-out ${
            isExpanded || isHovered ? "lg:ml-[290px]" : "lg:ml-[90px]"
          } ${isMobileOpen ? "ml-0" : ""}`}
        >
          <AppHeader />
          <div className="p-4 mx-auto max-w-(--breakpoint-2xl) md:p-6">
            <Outlet />
          </div>
        </div>
      </div>
      <SettingsButton 
        mode="dashboard"
        onFontChange={setFont}
        onFontSizeChange={setFontSize}
      />
    </ProtectedRoute>
  );
};

const AppLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default AppLayout;
