import { useEffect, useState } from "react";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import Button from "../ui/button/Button";
import { 
  createUsuarioAlmacen, 
  fetchCiudadanoByCedula, 
  fetchRoles, 
  fetchAlmacenes,
  type Rol,
  type Almacen
} from "../../api/services/usuarios";

interface CitizenData {
  PRIMER_NOMBRE: string;
  SEGUNDO_NOMBRE?: string;
  PRIMER_APELLIDO: string;
  SEGUNDO_APELLIDO?: string;
  CEDULA: string;
}

export default function RegisterWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<number>(1);
  const [adminPass, setAdminPass] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [cedula, setCedula] = useState<string>("");
  const [loadingCedula, setLoadingCedula] = useState<boolean>(false);
  const [citizen, setCitizen] = useState<CitizenData | null>(null);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(false);

  // Campos paso 3
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [rolId, setRolId] = useState<number | null>(null);
  const [almacenId, setAlmacenId] = useState<number | null>(null);
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);
  const [submitMsg, setSubmitMsg] = useState<string>("");

  // Catálogos
  const [roles, setRoles] = useState<Rol[]>([]);
  const [almacenes, setAlmacenes] = useState<Almacen[]>([]);
  const [loadingCatalogs, setLoadingCatalogs] = useState<boolean>(false);

  const ADMIN_PASSWORD = "1234567"; // Contraseña de administrador fija

  const validateAdminPassword = () => {
    if (adminPass === ADMIN_PASSWORD) {
      setError("");
      setStep(2);
    } else {
      setError("Contraseña de administrador incorrecta");
    }
  };

  const handleBuscarCedula = async () => {
    setLoadingCedula(true);
    setError("");
    try {
      const data = await fetchCiudadanoByCedula(cedula.trim());
      setCitizen(data);
      // Preparar username/email por defecto
      setUsername(
        (data.PRIMER_NOMBRE + "." + data.PRIMER_APELLIDO).toLowerCase().replace(/\s+/g, "")
      );
      setEmail(
        (data.PRIMER_NOMBRE + "." + data.PRIMER_APELLIDO + "@ivss.local").toLowerCase().replace(/\s+/g, "")
      );
      setAutoAdvance(true);
    } catch (e: any) {
      setError(e?.message || "Cedula no encontrada");
    } finally {
      setLoadingCedula(false);
    }
  };

  useEffect(() => {
    if (autoAdvance && citizen) {
      const t = setTimeout(() => {
        setStep(3);
        loadCatalogs();
      }, 1400);
      return () => clearTimeout(t);
    }
  }, [autoAdvance, citizen]);

  const loadCatalogs = async () => {
    setLoadingCatalogs(true);
    try {
      const [rolesData, almacenesData] = await Promise.all([
        fetchRoles(),
        fetchAlmacenes()
      ]);
      setRoles(rolesData);
      setAlmacenes(almacenesData);
      if (rolesData.length > 0) setRolId(rolesData[0].id);
      if (almacenesData.length > 0) setAlmacenId(almacenesData[0].id);
    } catch (e: any) {
      setError(e?.message || "Error cargando catálogos");
    } finally {
      setLoadingCatalogs(false);
    }
  };

  const handleSubmitUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!citizen || !rolId) {
      setSubmitMsg("Faltan datos requeridos");
      return;
    }
    
    if (!password || password.trim() === '') {
      setSubmitMsg("La contraseña es requerida");
      return;
    }
    
    setSubmitLoading(true);
    setSubmitMsg("");
    try {
      await createUsuarioAlmacen({
        cedula: citizen.CEDULA,
        username,
        email,
        password,
        rolId,
        almacenId,
      });
      setSubmitMsg("Usuario creado correctamente");
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (e: any) {
      setSubmitMsg(e?.message || "Error creando usuario");
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className={`w-full mx-auto ${step === 3 ? 'max-w-[680px]' : 'max-w-[440px]'}`}>
      <div className="bg-gray-900/80 backdrop-blur rounded-xl p-6 shadow-theme-xl border border-white/10 text-white relative overflow-hidden">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Registro de Usuario</h2>
          <button onClick={onClose} className="text-xs underline opacity-80 hover:opacity-100">Volver</button>
        </div>
        <div className="flex mb-5 gap-2 text-xs">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`flex-1 h-2 rounded-full transition-all ${step >= s ? "bg-blue-500" : "bg-white/20"}`}></div>
          ))}
        </div>
        {step === 1 && (
          <div className="animate-fade-in">
            <p className="text-xs mb-4 text-white/70">Paso 1: Validar contraseña de administrador para poder agregar usuarios.</p>
            <Label className="text-white/80">Contraseña administrador</Label>
            <Input type="password" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} placeholder="Ingrese contraseña" className="mt-1 text-white bg-gray-800/60 border-white/20" />
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            <Button onClick={validateAdminPassword} className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-500" size="sm">Validar</Button>
          </div>
        )}
        {step === 2 && (
          <div className="animate-fade-in">
            <p className="text-xs mb-4 text-white/70">Paso 2: Ingrese la cédula para consultar datos del ciudadano.</p>
            {!citizen && (
              <>
                <Label className="text-white/80">Cédula</Label>
                <Input value={cedula} onChange={(e) => setCedula(e.target.value)} placeholder="Ej: V12345678" className="mt-1 text-white bg-gray-800/60 border-white/20" />
                {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
                <Button disabled={!cedula || loadingCedula} onClick={handleBuscarCedula} className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-500 disabled:opacity-50" size="sm">{loadingCedula ? "Buscando..." : "Buscar"}</Button>
              </>
            )}
            {citizen && (
              <div className="mt-2 animate-pulse-once">
                <h3 className="text-sm font-semibold mb-2">Ciudadano encontrado</h3>
                <div className="space-y-1 text-xs">
                  <p><span className="opacity-60">Cédula:</span> {citizen.CEDULA}</p>
                  <p><span className="opacity-60">Nombre(s):</span> {citizen.PRIMER_NOMBRE} {citizen.SEGUNDO_NOMBRE}</p>
                  <p><span className="opacity-60">Apellido(s):</span> {citizen.PRIMER_APELLIDO} {citizen.SEGUNDO_APELLIDO}</p>
                  <p className="text-[10px] italic text-white/50">Avanzando automáticamente al paso 3...</p>
                </div>
              </div>
            )}
          </div>
        )}
        {step === 3 && citizen && (
          <form onSubmit={handleSubmitUsuario} className="animate-fade-in space-y-4">
            <p className="text-xs text-white/70">Paso 3: Complete los datos del usuario a crear.</p>
            
            {loadingCatalogs && <p className="text-xs text-white/50">Cargando catálogos...</p>}
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-white/60">Cédula</Label>
                <Input disabled value={citizen.CEDULA} className="bg-gray-800/50 border-white/10 text-sm" />
              </div>
              <div>
                <Label className="text-white/60">Nombres completos</Label>
                <Input disabled value={`${citizen.PRIMER_NOMBRE} ${citizen.SEGUNDO_NOMBRE || ''}`} className="bg-gray-800/50 border-white/10 text-sm" />
              </div>
              <div>
                <Label className="text-white/60">Apellidos completos</Label>
                <Input disabled value={`${citizen.PRIMER_APELLIDO} ${citizen.SEGUNDO_APELLIDO || ''}`} className="bg-gray-800/50 border-white/10 text-sm" />
              </div>
              <div>
                <Label className="text-white/80">Nombre de usuario *</Label>
                <Input 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                  className="bg-gray-800/60 border-white/20 text-sm" 
                  placeholder="usuario123"
                />
              </div>
              <div>
                <Label className="text-white/80">Correo electrónico *</Label>
                <Input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="bg-gray-800/60 border-white/20 text-sm" 
                  placeholder="correo@ejemplo.com"
                />
              </div>
              <div>
                <Label className="text-white/80">Contraseña *</Label>
                <Input 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="bg-gray-800/60 border-white/20 text-sm" 
                  placeholder="••••••••"
                />
              </div>
              <div>
                <Label className="text-white/80">Rol *</Label>
                <select 
                  value={rolId || ''} 
                  onChange={(e) => setRolId(Number(e.target.value))} 
                  className="w-full mt-1 rounded-md bg-gray-800/60 border border-white/20 text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={loadingCatalogs}
                >
                  {roles.map(rol => (
                    <option key={rol.id} value={rol.id}>{rol.nombre}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-white/80">Almacén</Label>
                <select 
                  value={almacenId || ''} 
                  onChange={(e) => setAlmacenId(e.target.value ? Number(e.target.value) : null)} 
                  className="w-full mt-1 rounded-md bg-gray-800/60 border border-white/20 text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loadingCatalogs}
                >
                  <option value="">Sin almacén asignado</option>
                  {almacenes.map(almacen => (
                    <option key={almacen.id} value={almacen.id}>{almacen.nombre}</option>
                  ))}
                </select>
              </div>
            </div>

            {submitMsg && (
              <div className={`rounded-lg p-4 ${submitMsg.includes("correctamente") ? "bg-green-500/20 border border-green-500/50" : "bg-red-500/20 border border-red-500/50"}`}>
                <div className="flex items-center gap-3">
                  {submitMsg.includes("correctamente") ? (
                    <svg className="w-6 h-6 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${submitMsg.includes("correctamente") ? "text-green-300" : "text-red-300"}`}>
                      {submitMsg.includes("correctamente") ? "¡Éxito!" : "Error"}
                    </p>
                    <p className={`text-xs mt-1 ${submitMsg.includes("correctamente") ? "text-green-400" : "text-red-400"}`}>
                      {submitMsg}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <Button 
              type="submit"
              disabled={submitLoading || loadingCatalogs || !username || !email || !password || !rolId} 
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 disabled:opacity-50" 
              size="sm"
            >
              {submitLoading ? "Creando..." : "Crear usuario"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
