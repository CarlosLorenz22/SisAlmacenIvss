import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const year = new Date().getFullYear();
  return (
    <div className="min-h-screen flex flex-col justify-between bg-white">
      {/* Membrete superior (altura reducida para que todo quepa en pantallas bajas) */}
      <div className="w-full bg-white shadow-theme-sm py-2 flex justify-center">
        <img
          src="/membrete2.jpg"
          alt="Membrete"
          className="h-16 md:h-[72px] w-auto max-w-full select-none object-contain"
          draggable={false}
          loading="eager"
        />
      </div>

      {/* Contenido con fondo tipo marca de agua */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-5 py-4 auth-fondo" style={{ minHeight: '450px' }}>
        {children}
      </main>

      {/* Franja inferior roja (altura reducida) */}
      <footer className="w-full bg-[#9a0a0a] text-white text-center text-[10px] sm:text-xs py-2">
        <div className="max-w-5xl mx-auto leading-4">
          <strong>LA SEGURIDAD SOCIAL ES TU DERECHO</strong>
          <br />
          Instituto Venezolano de los Seguros Sociales (IVSS) © {year}
          <br />
          Dirección General de Informática
        </div>
      </footer>
    </div>
  );
}
