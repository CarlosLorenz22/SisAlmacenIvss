import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "./context/AuthContext";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";

// Componentes críticos cargados inmediatamente
import Home from "./pages/Dashboard/Home";
import SignIn from "./pages/AuthPages/SignIn";

// Lazy loading para rutas menos críticas
const Register = lazy(() => import("./pages/AuthPages/Register"));
const Almacenes = lazy(() => import("./pages/Almacenes"));
const AdminMasterAlmacenes = lazy(() => import("./pages/AdminMaster/AdminMasterAlmacenes"));
const Usuarios = lazy(() => import("./pages/Usuarios"));
const UsuariosInstitucion = lazy(() => import("./pages/UsuariosInstitucion"));
const Instituciones = lazy(() => import("./pages/Instituciones"));
const Distribuciones = lazy(() => import("./pages/Distribuciones"));
const Proveedores = lazy(() => import("./pages/Proveedores"));
const Choferes = lazy(() => import("./pages/Choferes/Choferes"));
const Vehiculos = lazy(() => import("./pages/Vehiculos/Vehiculos"));
const DetallesAlmacen = lazy(() => import("./pages/DetallesAlmacen"));
const RackAlmacen = lazy(() => import("./pages/RackAlmacen"));
const Servicios = lazy(() => import("./pages/Servicios"));
const Insumos = lazy(() => import("./pages/Insumos"));
const InventarioAlmacen = lazy(() => import("./pages/InventarioAlmacen"));
const HistoricoMovimientos = lazy(() => import("./pages/HistoricoMovimientos"));
const HistorialMovimientos = lazy(() => import("./pages/HistorialMovimientos"));
const RegistroSalidas = lazy(() => import("./pages/RegistroSalidas"));
const TransferenciasPendientes = lazy(() => import("./pages/TransferenciasPendientes"));
const Farmacias = lazy(() => import("./pages/Farmacias"));
const UsuariosFarmacia = lazy(() => import("./pages/UsuariosFarmacia"));
const AlmacenesFarmacia = lazy(() => import("./pages/AlmacenesFarmacia"));
const SalidasFarmacia = lazy(() => import("./pages/SalidasFarmacia"));
const RecepcionInsumos = lazy(() => import("./pages/RecepcionInsumos"));
const InventarioFarmacia = lazy(() => import("./pages/InventarioFarmacia"));

// Componente de loading
const PageLoader = () => (
  <div className="flex h-screen items-center justify-center">
    <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
  </div>
);

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Dashboard Layout con módulos */}
            <Route element={<AppLayout />}>
              <Route index path="/" element={<Home />} />
              <Route path="/inicio" element={<Home />} />
              <Route path="/almacenes" element={<Almacenes />} />
              <Route path="/adminmaster-almacenes" element={<AdminMasterAlmacenes />} />
              <Route path="/usuarios" element={<Usuarios />} />
              <Route path="/usuarios-institucion" element={<UsuariosInstitucion />} />
              <Route path="/instituciones" element={<Instituciones />} />
              <Route path="/distribuciones" element={<Distribuciones />} />
              <Route path="/proveedores" element={<Proveedores />} />
              <Route path="/proveedor" element={<Proveedores />} />
              <Route path="/choferes" element={<Choferes />} />
              <Route path="/vehiculos" element={<Vehiculos />} />
              <Route path="/retiros" element={<RegistroSalidas />} />
              <Route path="/detalles-almacen" element={<DetallesAlmacen />} />
              <Route path="/rack-almacen" element={<RackAlmacen />} />
              <Route path="/servicios" element={<Servicios />} />
              <Route path="/gestion-insumos" element={<Insumos />} />
              <Route path="/inventario" element={<InventarioAlmacen />} />
              <Route path="/historico-movimientos" element={<HistoricoMovimientos />} />
              <Route path="/historial-movimientos" element={<HistorialMovimientos />} />
              <Route path="/registro-salidas" element={<RegistroSalidas />} />
              <Route path="/transferencias-pendientes" element={<TransferenciasPendientes />} />
              <Route path="/recepcion-insumos" element={<RecepcionInsumos />} />
              <Route path="/inventario-farmacia" element={<InventarioFarmacia />} />
              <Route path="/farmacias" element={<Farmacias />} />
              <Route path="/usuarios-farmacia" element={<UsuariosFarmacia />} />
              <Route path="/almacenes-farmacia" element={<AlmacenesFarmacia />} />
              <Route path="/salidas-farmacia" element={<SalidasFarmacia />} />
            </Route>

            {/* Auth Layout */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/register" element={<Register />} />

            {/* Fallback Route */}
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </Router>
  );
}
