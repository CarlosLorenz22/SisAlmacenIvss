import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { EyeCloseIcon, EyeIcon, UserCircleIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";

interface SignInFormProps {
  formColor?: string;
  colorIntensity?: number;
  formOpacity?: number;
}

export default function SignInForm({ formColor = 'red', colorIntensity = 100, formOpacity = 80 }: SignInFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username || !password) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos requeridos',
        text: 'Por favor ingrese usuario y contraseña',
      });
      return;
    }

    setLoading(true);
    try {
      await login(username, password);
      await Swal.fire({
        icon: 'success',
        title: '¡Bienvenido!',
        text: 'Inicio de sesión exitoso',
        timer: 2000,
        showConfirmButton: false,
        timerProgressBar: true,
      });
      // La navegación se hace desde el login exitoso
      navigate('/', { replace: true });
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error de autenticación',
        text: error.message || 'Usuario o contraseña incorrectos',
      });
    } finally {
      setLoading(false);
    }
  };

  // Mapa de colores base para el formulario
  const colorMapRgb: Record<string, [number, number, number]> = {
    gray: [31, 41, 55],
    blue: [30, 58, 138],
    purple: [88, 28, 135],
    green: [20, 83, 45],
    red: [154, 10, 10],
    orange: [124, 45, 18],
    pink: [131, 24, 67],
    indigo: [55, 48, 163],
  };

  // Aplicar intensidad al color (ajustar luminosidad)
  const applyIntensity = (rgb: [number, number, number], intensity: number): [number, number, number] => {
    if (intensity === 100) return rgb;
    
    // Si intensity < 100, hacer más claro
    // Si intensity > 100 no hay, pero la escala es 30-100, así que solo aclarar
    const factor = intensity / 100;
    return [
      Math.round(rgb[0] + (255 - rgb[0]) * (1 - factor)),
      Math.round(rgb[1] + (255 - rgb[1]) * (1 - factor)),
      Math.round(rgb[2] + (255 - rgb[2]) * (1 - factor))
    ];
  };

  const selectedColorRgb = colorMapRgb[formColor] || colorMapRgb.red;
  const intensifiedColor = applyIntensity(selectedColorRgb, colorIntensity);
  const formBgStyle = {
    backgroundColor: `rgba(${intensifiedColor[0]}, ${intensifiedColor[1]}, ${intensifiedColor[2]}, ${formOpacity / 100})`
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div 
        style={formBgStyle}
        className="backdrop-blur-md rounded-xl p-8 sm:p-10 shadow-theme-xl text-white/90 border border-white/10 flex flex-col transition-all duration-500">
        <div className="flex flex-col items-center text-center mb-4">
          <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-theme-lg overflow-hidden border border-gray-200 logo-pulse">
            <img src="/logo_color.png" alt="Logo" className="w-full h-full object-contain p-2" draggable={false} />
          </div>
          <h1 className="mt-3 text-xl font-semibold">Bienvenido</h1>
          <p className="text-xs text-white/80">Sistema de Almacen IVSS</p>
        </div>
        <form onSubmit={handleSubmit} className="">
          <div className="space-y-5">
            <div>
              <Label className="text-white/80">Nombre de usuario</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60">
                  <UserCircleIcon className="size-5" />
                </span>
                <Input 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  autoComplete="username"
                  className="pl-10 text-white placeholder:text-white/60 dark:bg-gray-900/40 border-white/20" 
                  placeholder="Nombre de usuario" 
                />
              </div>
            </div>
            <div>
              <Label className="text-white/80">Contraseña</Label>
              <div className="relative">
                <Input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  autoComplete="current-password"
                  className="pr-10 text-white placeholder:text-white/60 dark:bg-gray-900/40 border-white/20" 
                  placeholder="Contraseña" 
                />
                <span onClick={() => setShowPassword(!showPassword)} className="absolute z-30 -translate-y-1/2 cursor-pointer right-3 top-1/2 text-white/70">
                  {showPassword ? (<EyeIcon className="size-5" />) : (<EyeCloseIcon className="size-5" />)}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-white/80">
              <div className="flex items-center gap-3">
                <Checkbox checked={isChecked} onChange={setIsChecked} />
                <span className="block text-theme-sm">Recordarme</span>
              </div>
              <Link to="/reset-password" className="text-sm text-white hover:text-white/90 underline">Recuperar contraseña</Link>
            </div>
            <Button 
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-600 hover:to-blue-600 text-white disabled:opacity-50" 
              size="sm"
            >
              {loading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
