import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router';
import Swal from 'sweetalert2';
import axios from 'axios';
import { login as loginApi, renewToken as renewTokenApi, logout as logoutApi, type LoginResponse } from '../api/services/auth';
import API_CONFIG from '../config/api.config';

interface User {
  id: number | string;
  cedula: string;
  username: string;
  email: string;
  rol: {
    id: number | string;
    nombre: string;
  };
  almacen: {
    id: number | string;
    nombre: string;
  } | null;
  institucion?: {
    id: number;
    nombre: string;
  } | null;
  farmacia?: {
    id: number;
    nombre: string;
  } | null;
  fk_id_almacen?: number;
  nombre_almacen?: string;
  fk_id_institucion?: number;
  nombre_institucion?: string;
  fk_id_farmacia?: number;
  nombre_farmacia?: string;
  user_type?: 'almacen' | 'institucion' | 'farmacia';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  canRenew: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProviderContent({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [canRenew, setCanRenew] = useState<boolean>(true);
  const [hasShownWarning, setHasShownWarning] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Verificar sesión desde cookie al iniciar
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await axios.get(`${API_CONFIG.apiURL}/me`, {
          withCredentials: true,
        });
        
        setUser(response.data);
        setToken('cookie-based');
        setExpiresAt(Date.now() + API_CONFIG.tokenExpiration);
        setCanRenew(response.data.can_renew !== false);
      } catch (error: any) {
        setUser(null);
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  // Monitorear expiración del token
  useEffect(() => {
    if (!expiresAt || !token) return;

    const checkExpiration = setInterval(() => {
      const now = Date.now();
      const timeRemaining = expiresAt - now;

      // Mostrar alerta 30 segundos antes de expirar
      if (timeRemaining <= 30000 && timeRemaining > 0 && !hasShownWarning && canRenew) {
        setHasShownWarning(true);
        showExpirationWarning(timeRemaining);
      }

      // Si el token expiró, cerrar sesión
      if (timeRemaining <= 0) {
        handleExpiredSession();
      }
    }, 1000);

    return () => clearInterval(checkExpiration);
  }, [expiresAt, token, hasShownWarning, canRenew]);

  const showExpirationWarning = useCallback((timeRemaining: number) => {
    let timerInterval: ReturnType<typeof setInterval>;
    
    Swal.fire({
      title: 'Sesión por expirar',
      html: `<div style="text-align: center;">Tu sesión expirará en <b>${Math.floor(timeRemaining / 1000)}</b> segundos.</div>`,
      icon: 'warning',
      showCancelButton: canRenew,
      confirmButtonText: canRenew ? 'Renovar sesión' : 'Entendido',
      cancelButtonText: 'Cerrar sesión',
      allowOutsideClick: false,
      allowEscapeKey: false,
      customClass: {
        htmlContainer: 'swal2-html-container-centered'
      },
      didOpen: () => {
        const content = Swal.getHtmlContainer();
        const b = content?.querySelector('b');
        
        timerInterval = setInterval(() => {
          const now = Date.now();
          const remaining = Math.max(0, Math.floor((expiresAt! - now) / 1000));
          if (b) {
            b.textContent = remaining.toString();
          }
          if (remaining <= 0) {
            clearInterval(timerInterval);
            Swal.close();
          }
        }, 1000);
      },
      willClose: () => {
        clearInterval(timerInterval);
      }
    }).then(async (result) => {
      if (result.isConfirmed && canRenew) {
        await handleRenewToken();
      } else if (result.isDismissed) {
        logout();
      }
    });
  }, [expiresAt, canRenew]);

  const handleRenewToken = async () => {
    if (!token || !canRenew) return;

    try {
      const response = await fetch('http://127.0.0.1:8000/api/renew-token', {
        method: 'POST',
        credentials: 'include', // Enviar y recibir cookies
      });
      
      if (!response.ok) throw new Error('No se pudo renovar el token');
      
      const result = await response.json();
      const newExpiresAt = Date.now() + (result.expires_in * 1000);
      
      setToken('cookie-based');
      setExpiresAt(newExpiresAt);
      setCanRenew(false);
      setHasShownWarning(false);

      Swal.fire({
        title: 'Sesión renovada',
        html: '<div style="text-align: center;">Tu sesión ha sido extendida por 10 minutos más</div>',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
        customClass: {
          htmlContainer: 'swal2-html-container-centered'
        },
      });
    } catch (error: any) {
      Swal.fire({
        title: 'Error',
        text: error.message || 'No se pudo renovar la sesión',
        icon: 'error',
      });
      logout();
    }
  };

  const handleExpiredSession = () => {
    clearAuth();
    
    // Solo mostrar alerta y redirigir si no estamos ya en signin
    if (location.pathname !== '/signin') {
      Swal.fire({
        title: 'Sesión expirada',
        html: '<div style="text-align: center;">Tu sesión ha expirado. Por favor, inicia sesión nuevamente.</div>',
        icon: 'info',
        confirmButtonText: 'Aceptar',
        customClass: {
          htmlContainer: 'swal2-html-container-centered'
        },
      }).then(() => {
        navigate('/signin', { replace: true });
      });
    }
  };

  const login = async (username: string, password: string) => {
    try {
      const response: LoginResponse = await loginApi({ username, password });
      
      const expiresAtTimestamp = Date.now() + (response.expires_in * 1000);
      
      setUser(response.user);
      setToken('cookie-based'); // Token está en cookie HttpOnly
      setExpiresAt(expiresAtTimestamp);
      setCanRenew(true);
      setHasShownWarning(false);

      // NO guardar token en localStorage - está en cookie HttpOnly
    } catch (error: any) {
      throw new Error(error.message || 'Error al iniciar sesión');
    }
  };

  const logout = () => {
    Swal.fire({
      title: '¿Cerrar sesión?',
      html: '<div style="text-align: center;">Se cerrará tu sesión y estás seguro.</div>',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, cerrar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      customClass: {
        htmlContainer: 'swal2-html-container-centered'
      },
    }).then((result) => {
      if (!result.isConfirmed) return;

      if (token) {
        logoutApi(token).catch(() => {
          // Ignorar errores al hacer logout
        });
      }

      clearAuth();

      Swal.fire({
        title: 'Sesión cerrada',
        html: '<div style="text-align: center;">Has cerrado sesión correctamente.</div>',
        icon: 'success',
        confirmButtonText: 'Aceptar',
        customClass: {
          htmlContainer: 'swal2-html-container-centered'
        },
      }).then(() => {
        if (location.pathname !== '/signin') {
          navigate('/signin', { replace: true });
        }
      });
    });
  };

  const clearAuth = () => {
    setUser(null);
    setToken(null);
    setExpiresAt(null);
    setCanRenew(true);
    setHasShownWarning(false);
    // Ya no hay datos en localStorage
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        logout,
        canRenew,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthProviderContent>{children}</AuthProviderContent>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
