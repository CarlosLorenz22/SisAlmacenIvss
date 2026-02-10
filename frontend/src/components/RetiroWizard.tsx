import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import * as retiroService from "../services/retiroService";
import type { Insumo, Ciudadano, Chofer, Vehiculo, Centro } from "../services/retiroService";
import { API_BASE_URL, getAuthHeaders } from "../config/api";
import { useAuth } from "../context/AuthContext";

// Configuración base para SweetAlert con z-index alto (por encima del modal)
const swalConfig = {
  customClass: {
    container: 'swal-wizard-container',
    popup: 'swal-wizard-popup'
  }
};

interface InsumoSeleccionado {
  id_insumo: number;
  nombre_insumo: string;
  cantidad_disponible: number;
  cantidad_retirar: number;
}

interface RetiroWizardProps {
  isOpen?: boolean;
  onComplete?: () => void;
  onCancel?: () => void;
  onClose?: () => void;
}

export default function RetiroWizard({ isOpen = true, onComplete, onCancel, onClose }: RetiroWizardProps) {
  const { user: authUser, isAuthenticated } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;
  const [isVisible, setIsVisible] = useState(true); // Control interno de visibilidad

  // Paso 1: Insumos
  const [insumosDisponibles, setInsumosDisponibles] = useState<Insumo[]>([]);
  const [insumosSeleccionados, setInsumosSeleccionados] = useState<InsumoSeleccionado[]>([
    { id_insumo: 0, nombre_insumo: "", cantidad_disponible: 0, cantidad_retirar: 0 }
  ]);
  const [busquedaInsumo, setBusquedaInsumo] = useState<string[]>([""]);

  // Paso 2: Institución (AHORA ES EL PASO 2)
  const [centros, setCentros] = useState<Centro[]>([]);
  const [centroSeleccionado, setCentroSeleccionado] = useState<number | "">("");
  const [busquedaCentro, setBusquedaCentro] = useState<string>("");
  const [cargandoCentros, setCargandoCentros] = useState<boolean>(false);
  const [almacenAsignado, setAlmacenAsignado] = useState<any | null>(null);
  const [errorAlmacen, setErrorAlmacen] = useState<string>("");

  // Paso 3: Solicitante (AHORA ES EL PASO 3)
  const [tipoNacionalidad, setTipoNacionalidad] = useState<"V" | "E">("V");
  const [cedulaSolicitante, setCedulaSolicitante] = useState("");
  const [solicitante, setSolicitante] = useState<Ciudadano | null>(null);
  const [buscandoSolicitante, setBuscandoSolicitante] = useState(false);
  const [errorSolicitante, setErrorSolicitante] = useState("");

  // Paso 4: Chofer
  const [tipoNacionalidadChofer, setTipoNacionalidadChofer] = useState<"V" | "E">("V");
  const [cedulaChofer, setCedulaChofer] = useState("");
  const [chofer, setChofer] = useState<Chofer | null>(null);
  const [buscandoChofer, setBuscandoChofer] = useState(false);
  const [errorChofer, setErrorChofer] = useState("");

  // Paso 5: Vehículo
  const [placaVehiculo, setPlacaVehiculo] = useState("");
  const [vehiculo, setVehiculo] = useState<Vehiculo | null>(null);
  const [buscandoVehiculo, setBuscandoVehiculo] = useState(false);
  const [errorVehiculo, setErrorVehiculo] = useState("");

  // Datos adicionales
  const [fechaMovimiento, setFechaMovimiento] = useState(new Date().toISOString().split('T')[0]);
  const [notaEntrega, setNotaEntrega] = useState("");
  const [observacion, setObservacion] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchInsumosDisponibles();
      fetchCentros();
      resetForm();
      setIsVisible(true); // Resetear visibilidad al abrir
    }
  }, [isOpen]);

  // Cuando cambia el centro seleccionado, verificar almacén
  useEffect(() => {
    const checkAlmacen = async () => {
      if (centroSeleccionado) {
        setAlmacenAsignado(null);
        setErrorAlmacen("");
        try {
          const almacen = await retiroService.getAlmacenPorInstitucion(centroSeleccionado as number);
          setAlmacenAsignado(almacen);
          setErrorAlmacen("");
        } catch (err: any) {
          setAlmacenAsignado(null);
          setErrorAlmacen(err?.message || 'La institución no tiene un almacén asignado.');
        }
      } else {
        setAlmacenAsignado(null);
        setErrorAlmacen("");
      }
    };
    checkAlmacen();
  }, [centroSeleccionado]);

  // Búsqueda automática de ciudadano
  useEffect(() => {
    if (cedulaSolicitante.length > 0 && cedulaSolicitante.length < 7) {
      setErrorSolicitante("");
    }
    
    if (cedulaSolicitante.length >= 7 && cedulaSolicitante.length <= 10 && !buscandoSolicitante) {
      const timer = setTimeout(() => {
        buscarCiudadanoHandler(tipoNacionalidad, cedulaSolicitante);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [cedulaSolicitante, tipoNacionalidad]);

  // Búsqueda automática de chofer
  useEffect(() => {
    if (cedulaChofer.length > 0 && cedulaChofer.length < 7) {
      setErrorChofer("");
    }
    
    if (cedulaChofer.length >= 7 && cedulaChofer.length <= 10 && !buscandoChofer) {
      const timer = setTimeout(() => {
        buscarChoferHandler(tipoNacionalidadChofer, cedulaChofer);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [cedulaChofer, tipoNacionalidadChofer]);

  // Búsqueda automática de vehículo
  useEffect(() => {
    if (placaVehiculo.length >= 6 && !buscandoVehiculo) {
      const timer = setTimeout(() => {
        buscarVehiculo(placaVehiculo);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [placaVehiculo]);

  const resetForm = () => {
    setCurrentStep(1);
    setInsumosSeleccionados([{ id_insumo: 0, nombre_insumo: "", cantidad_disponible: 0, cantidad_retirar: 0 }]);
    setBusquedaInsumo([""]);
    setCentroSeleccionado("");
    setBusquedaCentro("");
    setAlmacenAsignado(null);
    setErrorAlmacen("");
    setCedulaSolicitante("");
    setSolicitante(null);
    setErrorSolicitante("");
    setCedulaChofer("");
    setChofer(null);
    setErrorChofer("");
    setPlacaVehiculo("");
    setVehiculo(null);
    setErrorVehiculo("");
    setFechaMovimiento(new Date().toISOString().split('T')[0]);
    setNotaEntrega("");
    setObservacion("");
  };

  const fetchInsumosDisponibles = async () => {
    try {
      const data = await retiroService.getInsumosDisponibles();
      setInsumosDisponibles(data);
    } catch (error) {
      Swal.fire({
        ...swalConfig,
        icon: "error",
        title: "Error de Conexión",
        text: "No se pudo conectar con el servidor.",
      });
    }
  };

  const fetchCentros = async () => {
    setCargandoCentros(true);
    try {
      const data = await retiroService.getAllCentros();
      setCentros(data);
    } catch (error) {
      console.error("Error al cargar centros:", error);
    } finally {
      setCargandoCentros(false);
    }
  };

  const getCentrosFiltrados = () => {
    if (!busquedaCentro.trim()) return centros;
    const termino = busquedaCentro.toLowerCase();
    return centros.filter(centro => 
      centro.nombre_institucion?.toLowerCase().includes(termino) ||
      centro.tipo_institucion?.toLowerCase().includes(termino) ||
      centro.direccion?.toLowerCase().includes(termino)
    );
  };

  const buscarCiudadanoHandler = async (tipo: string, cedula: string) => {
    if (!cedula || cedula.length < 7) return;
    
    setBuscandoSolicitante(true);
    setErrorSolicitante("");
    try {
      const data = await retiroService.buscarCiudadano(tipo, cedula);
      setSolicitante(data);
      
      // Validar que el ciudadano esté asociado a la institución seleccionada
      if (centroSeleccionado && data) {
        // Pasar cédula con prefijo de nacionalidad para mejor búsqueda
        const cedulaCompleta = tipo + cedula;
        const validacion = await retiroService.validarCedulaInstitucion(cedulaCompleta, centroSeleccionado as number);
        
        if (!validacion.valido) {
          setSolicitante(null);
          // Mostrar mensaje unificado - no tiene relación con el almacén destino
          setErrorSolicitante("Este ciudadano no tiene relación con el almacén de destino. Ingrese la cédula correcta.");
          return;
        }
      }
      
      setErrorSolicitante("");
    } catch (error: any) {
      setSolicitante(null);
      setErrorSolicitante(error.message || "Ciudadano no encontrado");
    } finally {
      setBuscandoSolicitante(false);
    }
  };

  const buscarChoferHandler = async (tipo: string, cedula: string) => {
    if (!cedula || cedula.length < 7) return;
    
    setBuscandoChofer(true);
    setErrorChofer("");
    try {
      const data = await retiroService.buscarChofer(tipo, cedula);
      setChofer(data);
      setErrorChofer("");
    } catch (error: any) {
      setChofer(null);
      setErrorChofer(error.message || "Chofer no encontrado");
    } finally {
      setBuscandoChofer(false);
    }
  };

  const buscarVehiculo = async (placa: string) => {
    if (!placa) return;
    setBuscandoVehiculo(true);
    setErrorVehiculo("");
    try {
      const response = await fetch(`${API_BASE_URL}/vehiculos/buscar/${placa}`, { 
        credentials: 'include', 
        headers: getAuthHeaders() 
      });
      const data = await response.json();
      
      if (data.success && data.data) {
        setVehiculo(data.data);
        setErrorVehiculo("");
      } else {
        setVehiculo(null);
        setErrorVehiculo("Vehículo no encontrado");
      }
    } catch (error) {
      setVehiculo(null);
      setErrorVehiculo("Error al buscar el vehículo");
    } finally {
      setBuscandoVehiculo(false);
    }
  };

  const agregarInsumo = () => {
    setInsumosSeleccionados([
      ...insumosSeleccionados,
      { id_insumo: 0, nombre_insumo: "", cantidad_disponible: 0, cantidad_retirar: 0 }
    ]);
    setBusquedaInsumo([...busquedaInsumo, ""]);
  };

  const eliminarInsumo = (index: number) => {
    if (insumosSeleccionados.length > 1) {
      setInsumosSeleccionados(insumosSeleccionados.filter((_, i) => i !== index));
      setBusquedaInsumo(busquedaInsumo.filter((_, i) => i !== index));
    }
  };

  const actualizarInsumo = (index: number, campo: string, valor: any) => {
    const nuevosInsumos = [...insumosSeleccionados];
    
    if (campo === "id_insumo") {
      const insumo = insumosDisponibles.find(ins => ins.id_insumo === parseInt(valor));
      if (insumo) {
        nuevosInsumos[index] = {
          id_insumo: insumo.id_insumo,
          nombre_insumo: insumo.nombre_insumo,
          cantidad_disponible: insumo.cantidad_disponible || 0,
          cantidad_retirar: 0
        };
      }
    } else if (campo === "cantidad_retirar") {
      nuevosInsumos[index].cantidad_retirar = parseInt(valor) || 0;
    }
    
    setInsumosSeleccionados(nuevosInsumos);
  };

  const buscarInsumo = (index: number, texto: string) => {
    const nuevaBusqueda = [...busquedaInsumo];
    nuevaBusqueda[index] = texto;
    setBusquedaInsumo(nuevaBusqueda);

    const insumoEncontrado = insumosDisponibles.find(
      ins => ins.nombre_insumo.toLowerCase() === texto.toLowerCase()
    );
    
    if (insumoEncontrado) {
      const nuevosInsumos = [...insumosSeleccionados];
      nuevosInsumos[index] = {
        id_insumo: insumoEncontrado.id_insumo,
        nombre_insumo: insumoEncontrado.nombre_insumo,
        cantidad_disponible: insumoEncontrado.cantidad_disponible || 0,
        cantidad_retirar: nuevosInsumos[index].cantidad_retirar
      };
      setInsumosSeleccionados(nuevosInsumos);
    } else {
      const nuevosInsumos = [...insumosSeleccionados];
      nuevosInsumos[index] = {
        id_insumo: 0,
        nombre_insumo: "",
        cantidad_disponible: 0,
        cantidad_retirar: nuevosInsumos[index].cantidad_retirar
      };
      setInsumosSeleccionados(nuevosInsumos);
    }
  };

  const getInsumosFiltrados = (index: number) => {
    const busqueda = busquedaInsumo[index] || "";
    if (!busqueda) return insumosDisponibles;
    return insumosDisponibles.filter(ins =>
      ins.nombre_insumo.toLowerCase().includes(busqueda.toLowerCase())
    );
  };

  const validarPasoActual = () => {
    switch (currentStep) {
      case 1: // Insumos
        if (insumosSeleccionados.some(ins => ins.id_insumo === 0)) {
          Swal.fire({ ...swalConfig, icon: "warning", title: "Validación", text: "Debe seleccionar todos los insumos" });
          return false;
        }
        if (insumosSeleccionados.some(ins => ins.cantidad_retirar <= 0)) {
          Swal.fire({ ...swalConfig, icon: "warning", title: "Validación", text: "Debe especificar la cantidad a retirar" });
          return false;
        }
        if (insumosSeleccionados.some(ins => ins.cantidad_retirar > ins.cantidad_disponible)) {
          Swal.fire({ ...swalConfig, icon: "warning", title: "Validación", text: "La cantidad no puede ser mayor a la disponible" });
          return false;
        }
        break;
      
      case 2: // Institución
        if (!centroSeleccionado) {
          Swal.fire({ ...swalConfig, icon: "warning", title: "Validación", text: "Debe seleccionar una institución destino" });
          return false;
        }
        if (!almacenAsignado) {
          Swal.fire({ ...swalConfig, icon: "error", title: "Sin almacén", text: "La institución no tiene almacén asignado" });
          return false;
        }
        break;
      
      case 3: // Solicitante
        if (!solicitante) {
          Swal.fire({ ...swalConfig, icon: "warning", title: "Validación", text: "Debe buscar y seleccionar un solicitante" });
          return false;
        }
        break;
      
      case 4: // Chofer
        if (!chofer) {
          Swal.fire({ ...swalConfig, icon: "warning", title: "Validación", text: "Debe buscar y seleccionar un chofer" });
          return false;
        }
        break;
      
      case 5: // Vehículo
        if (!vehiculo) {
          Swal.fire({ ...swalConfig, icon: "warning", title: "Validación", text: "Debe buscar y seleccionar un vehículo" });
          return false;
        }
        break;
    }
    return true;
  };

  const siguientePaso = () => {
    if (validarPasoActual()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const pasoAnterior = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);

    if (!validarPasoActual()) {
      setSubmitting(false);
      return;
    }

    if (!isAuthenticated || !authUser) {
      setSubmitting(false);
      Swal.fire({ ...swalConfig, icon: 'error', title: 'Sesión expirada', text: 'Debe iniciar sesión.' });
      return;
    }

    const retiroData = {
      fecha_movimiento: fechaMovimiento,
      nota_entrega: notaEntrega || '',
      observacion: observacion || '',
      estado: "PENDIENTE",
      insumos: insumosSeleccionados.map(ins => ({
        fk_id_insumo: ins.id_insumo,
        cantidad: ins.cantidad_retirar
      })),
      fk_id_ciudadano: solicitante?.id_ciudadano || '',
      va_a_centro: true,
      fk_id_institucion: centroSeleccionado,
      fk_id_chofer: chofer?.id_chofer,
      fk_id_vehiculo: vehiculo?.id_vehiculo,
    };

    // Mostrar animación de camión saliendo del almacén
    Swal.fire({
      title: '',
      html: `
        <div style="padding: 20px;">
          <h2 style="color: #2D3748; margin-bottom: 20px; font-size: 20px; font-weight: 600;">Procesando Retiro...</h2>
          <div style="position: relative; height: 140px; background: linear-gradient(180deg, #87CEEB 0%, #E0F4FF 60%, #90EE90 60%, #228B22 100%); border-radius: 12px; overflow: hidden; margin-bottom: 15px;">
            <style>
              @keyframes truckExit { 
                0% { left: 60px; } 
                20% { left: 60px; }
                100% { left: calc(100% + 100px); } 
              }
              @keyframes wheelSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
              @keyframes doorOpen { 
                0% { transform: scaleX(1); } 
                15% { transform: scaleX(0); }
                100% { transform: scaleX(0); }
              }
              @keyframes smokeRise { 
                0% { opacity: 0.8; transform: translateY(0) scale(0.5); } 
                100% { opacity: 0; transform: translateY(-20px) scale(1.2); } 
              }
              @keyframes sunPulse {
                0%, 100% { transform: scale(1); opacity: 0.9; }
                50% { transform: scale(1.1); opacity: 1; }
              }
              @keyframes cloudMove {
                0% { transform: translateX(0); }
                100% { transform: translateX(30px); }
              }
            </style>
            
            <!-- Sol -->
            <div style="position: absolute; top: 10px; right: 20px; width: 30px; height: 30px; background: radial-gradient(circle, #FFD700, #FFA500); border-radius: 50%; animation: sunPulse 2s ease-in-out infinite; box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);"></div>
            
            <!-- Nubes -->
            <div style="position: absolute; top: 15px; left: 30%; animation: cloudMove 4s ease-in-out infinite alternate;">
              <div style="width: 40px; height: 15px; background: white; border-radius: 10px; position: relative;">
                <div style="position: absolute; top: -8px; left: 8px; width: 20px; height: 20px; background: white; border-radius: 50%;"></div>
                <div style="position: absolute; top: -5px; left: 20px; width: 15px; height: 15px; background: white; border-radius: 50%;"></div>
              </div>
            </div>
            
            <!-- Almacén (edificio) -->
            <div style="position: absolute; left: 10px; bottom: 25px; width: 70px; height: 80px; background: linear-gradient(180deg, #4A5568, #2D3748); border-radius: 5px 5px 0 0;">
              <div style="position: absolute; top: 8px; left: 50%; transform: translateX(-50%); color: white; font-size: 9px; font-weight: bold; text-align: center;">ALMACÉN<br/>IVSS</div>
              <!-- Puerta del almacén que se abre -->
              <div style="position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 35px; height: 45px; background: #1A202C; border-radius: 3px 3px 0 0; overflow: hidden;">
                <div style="width: 100%; height: 100%; background: repeating-linear-gradient(0deg, #ED8936 0px, #ED8936 8px, #DD6B20 8px, #DD6B20 10px); animation: doorOpen 3s ease-out forwards;"></div>
              </div>
            </div>
            
            <!-- Camión animado -->
            <div style="position: absolute; bottom: 25px; animation: truckExit 3s ease-in-out forwards;">
              <!-- Humo del escape -->
              <div style="position: absolute; left: -5px; bottom: 25px; width: 6px; height: 6px; background: #A0AEC0; border-radius: 50%; animation: smokeRise 0.4s ease-out infinite;"></div>
              <div style="position: absolute; left: -8px; bottom: 28px; width: 5px; height: 5px; background: #CBD5E0; border-radius: 50%; animation: smokeRise 0.4s ease-out 0.2s infinite;"></div>
              
              <!-- Caja del camión -->
              <div style="position: relative;">
                <div style="width: 55px; height: 35px; background: linear-gradient(180deg, #C53030, #9B2C2C); border-radius: 4px; display: flex; align-items: center; justify-content: center; border: 2px solid #7B2020;">
                  <svg width="20" height="20" fill="white" viewBox="0 0 24 24"><path d="M20 6h-8l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"/></svg>
                </div>
                <!-- Cabina del conductor -->
                <div style="position: absolute; right: -25px; bottom: 0; width: 27px; height: 28px; background: linear-gradient(180deg, #3182CE, #2B6CB0); border-radius: 4px 8px 0 0; border: 2px solid #1E4E8C;">
                  <div style="position: absolute; top: 4px; right: 3px; width: 14px; height: 9px; background: #90CDF4; border-radius: 2px;"></div>
                </div>
              </div>
              <!-- Ruedas -->
              <div style="position: absolute; bottom: -6px; left: 6px; width: 12px; height: 12px; background: #1A202C; border-radius: 50%; border: 2px solid #4A5568; animation: wheelSpin 0.2s linear infinite;">
                <div style="position: absolute; top: 50%; left: 50%; width: 4px; height: 4px; background: #718096; border-radius: 50%; transform: translate(-50%, -50%);"></div>
              </div>
              <div style="position: absolute; bottom: -6px; right: -18px; width: 12px; height: 12px; background: #1A202C; border-radius: 50%; border: 2px solid #4A5568; animation: wheelSpin 0.2s linear infinite;">
                <div style="position: absolute; top: 50%; left: 50%; width: 4px; height: 4px; background: #718096; border-radius: 50%; transform: translate(-50%, -50%);"></div>
              </div>
            </div>
            
            <!-- Carretera -->
            <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 25px; background: #4A5568;">
              <div style="position: absolute; top: 10px; left: 0; right: 0; height: 4px; background: repeating-linear-gradient(90deg, #F6E05E 0px, #F6E05E 20px, transparent 20px, transparent 40px);"></div>
            </div>
          </div>
          <p style="color: #718096; font-size: 14px;">Registrando salida de insumos...</p>
          <div style="width: 100%; height: 4px; background: #E2E8F0; border-radius: 2px; overflow: hidden; margin-top: 10px;">
            <div style="width: 100%; height: 100%; background: linear-gradient(90deg, #3182CE, #63B3ED); animation: progressBar 3s linear forwards;"></div>
          </div>
          <style>@keyframes progressBar { 0% { transform: translateX(-100%); } 100% { transform: translateX(0); } }</style>
        </div>
      `,
      ...swalConfig,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      width: 450,
    });

    try {
      const result = await retiroService.crearRetiro(retiroData);
      
      // Cerrar el wizard inmediatamente
      Swal.close();
      setIsVisible(false);
      
      // Notificar al padre para que cierre el modal
      if (onClose) onClose();
      else if (onCancel) onCancel();
      
      // Mostrar éxito con animación del camión llegando
      Swal.fire({
        title: '',
        html: `
          <div style="text-align: center; padding: 20px;">
            <style>
              @keyframes checkScale { 
                0% { transform: scale(0); opacity: 0; }
                50% { transform: scale(1.2); }
                100% { transform: scale(1); opacity: 1; }
              }
              @keyframes checkDraw {
                0% { stroke-dashoffset: 50; }
                100% { stroke-dashoffset: 0; }
              }
              @keyframes badgeBounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-5px); }
              }
              @keyframes confetti {
                0% { transform: translateY(0) rotate(0deg); opacity: 1; }
                100% { transform: translateY(100px) rotate(720deg); opacity: 0; }
              }
            </style>
            
            <!-- Confeti decorativo -->
            <div style="position: absolute; top: 20px; left: 20%; width: 8px; height: 8px; background: #48BB78; border-radius: 50%; animation: confetti 1.5s ease-out forwards;"></div>
            <div style="position: absolute; top: 30px; left: 70%; width: 6px; height: 6px; background: #3182CE; border-radius: 50%; animation: confetti 1.5s ease-out 0.2s forwards;"></div>
            <div style="position: absolute; top: 25px; left: 40%; width: 7px; height: 7px; background: #ED8936; border-radius: 50%; animation: confetti 1.5s ease-out 0.4s forwards;"></div>
            <div style="position: absolute; top: 35px; left: 55%; width: 5px; height: 5px; background: #9F7AEA; border-radius: 50%; animation: confetti 1.5s ease-out 0.3s forwards;"></div>
            
            <!-- Círculo de check animado -->
            <div style="width: 80px; height: 80px; margin: 0 auto 20px; position: relative; animation: checkScale 0.5s ease-out forwards;">
              <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #48BB78, #38A169); border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(72, 187, 120, 0.4);">
                <svg width="40" height="40" fill="none" stroke="white" stroke-width="3" viewBox="0 0 24 24" style="stroke-dasharray: 50; animation: checkDraw 0.5s ease-out 0.3s forwards; stroke-dashoffset: 50;">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
              </div>
            </div>
            
            <h2 style="color: #2D3748; font-size: 24px; font-weight: bold; margin-bottom: 15px;">¡Retiro Registrado!</h2>
            
            <!-- Badge de estado -->
            <div style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 28px; background: linear-gradient(135deg, #3182CE, #2B6CB0); border-radius: 30px; color: white; font-weight: bold; font-size: 15px; margin-bottom: 15px; animation: badgeBounce 1s ease-in-out infinite; box-shadow: 0 4px 12px rgba(49, 130, 206, 0.3);">
              <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>
              EN TRÁNSITO
            </div>
            
            <p style="color: #718096; font-size: 14px; max-width: 280px; margin: 0 auto;">${result.message || 'La salida ha sido registrada exitosamente y está en camino al destino'}</p>
          </div>
        `,
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
        ...swalConfig,
        allowOutsideClick: false,
        width: 420,
        didClose: () => {
          if (onComplete) onComplete();
        }
      });

      setSubmitting(false);

    } catch (error: any) {
      Swal.fire({
        ...swalConfig,
        icon: 'error',
        title: 'Error al crear retiro',
        text: error?.message || 'Error desconocido',
        confirmButtonColor: '#E53E3E',
      });
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (onClose) onClose();
    else if (onCancel) onCancel();
  };

  if (!isOpen || !isVisible) return null;

  const stepLabels = [
    { num: 1, label: 'Insumos', icon: 'M20 6h-8l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z' },
    { num: 2, label: 'Institución', icon: 'M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5m-4 0h4' },
    { num: 3, label: 'Solicitante', icon: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z' },
    { num: 4, label: 'Chofer', icon: 'M5.121 17.804A13.937 13.937 0 0 1 12 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z' },
    { num: 5, label: 'Vehículo', icon: 'M8 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm-8-3h8M5 11l1-5h12l1 5M5 11v5a1 1 0 0 0 1 1h1m-2-6h14m0 0v5a1 1 0 0 1-1 1h-1' }
  ];

  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Crear Retiro - Paso {currentStep} de {totalSteps}
            </h3>
            <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Progress Steps */}
          <div className="mt-4 flex items-center justify-between">
            {stepLabels.map((step, idx) => (
              <div key={step.num} className="flex items-center">
                <div className={`flex flex-col items-center ${idx > 0 ? 'ml-2' : ''}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    currentStep >= step.num 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d={step.icon} />
                    </svg>
                  </div>
                  <span className={`text-xs mt-1 ${currentStep >= step.num ? 'text-blue-600 font-medium' : 'text-gray-500'}`}>
                    {step.label}
                  </span>
                </div>
                {idx < stepLabels.length - 1 && (
                  <div className={`h-1 w-12 mx-2 rounded ${currentStep > step.num ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Paso 1: Insumos */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Selección de Insumos</h4>
              
              {insumosSeleccionados.map((insumo, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Insumo</label>
                      <input
                        type="text"
                        list={`insumos-list-${index}`}
                        value={busquedaInsumo[index] || insumo.nombre_insumo}
                        onChange={(e) => buscarInsumo(index, e.target.value)}
                        placeholder="Buscar insumo..."
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2.5 px-4 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      />
                      <datalist id={`insumos-list-${index}`}>
                        {getInsumosFiltrados(index).map(ins => (
                          <option key={ins.id_insumo} value={ins.nombre_insumo}>
                            Disponible: {ins.cantidad_disponible}
                          </option>
                        ))}
                      </datalist>
                      {insumo.id_insumo > 0 && (
                        <p className="text-sm text-green-600 mt-1">Disponible: {insumo.cantidad_disponible}</p>
                      )}
                    </div>
                    
                    <div className="w-32">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cantidad</label>
                      <input
                        type="number"
                        min="1"
                        max={insumo.cantidad_disponible}
                        value={insumo.cantidad_retirar || ''}
                        onChange={(e) => actualizarInsumo(index, "cantidad_retirar", e.target.value)}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2.5 px-4 text-gray-900 dark:text-white focus:border-blue-500"
                      />
                    </div>
                    
                    {insumosSeleccionados.length > 1 && (
                      <button
                        onClick={() => eliminarInsumo(index)}
                        className="mt-7 p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
              
              <button
                onClick={agregarInsumo}
                className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Agregar otro insumo
              </button>
            </div>
          )}

          {/* Paso 2: Institución */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Seleccionar Institución Destino</h4>
              
              <div className="relative">
                <input
                  type="text"
                  value={busquedaCentro}
                  onChange={(e) => setBusquedaCentro(e.target.value)}
                  placeholder="Buscar institución..."
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-3 px-4 pr-10 text-gray-900 dark:text-white focus:border-blue-500"
                />
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              
              <p className="text-sm text-gray-500">{getCentrosFiltrados().length} instituciones encontradas</p>
              
              <div className="max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                {cargandoCentros ? (
                  <div className="p-4 text-center text-gray-500">Cargando...</div>
                ) : getCentrosFiltrados().length > 0 ? (
                  getCentrosFiltrados().map((centro) => (
                    <div
                      key={centro.id_institucion}
                      onClick={() => setCentroSeleccionado(centro.id_institucion)}
                      className={`p-3 cursor-pointer border-b last:border-b-0 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors ${
                        centroSeleccionado === centro.id_institucion ? 'bg-blue-100 dark:bg-blue-900/40 border-l-4 border-l-blue-500' : ''
                      }`}
                    >
                      <p className="font-medium text-gray-900 dark:text-white">{centro.nombre_institucion}</p>
                      {centro.tipo_institucion && <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded">{centro.tipo_institucion}</span>}
                      {centro.direccion && <p className="text-sm text-gray-500 mt-1">{centro.direccion}</p>}
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-500">No se encontraron instituciones</div>
                )}
              </div>

              {centroSeleccionado && almacenAsignado && (
                <div className="p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg text-green-800 dark:text-green-200">
                  <strong>Almacén destino:</strong> {almacenAsignado.NOMBRE_ALMACEN || almacenAsignado.nombre_almacen}
                </div>
              )}
              
              {errorAlmacen && (
                <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-800 dark:text-red-200">
                  {errorAlmacen}
                </div>
              )}
            </div>
          )}

          {/* Paso 3: Solicitante */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Datos del Solicitante</h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cédula del Solicitante</label>
                <div className="flex gap-2">
                  <select
                    value={tipoNacionalidad}
                    onChange={(e) => setTipoNacionalidad(e.target.value as "V" | "E")}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2.5 px-3 text-gray-900 dark:text-white"
                  >
                    <option value="V">V</option>
                    <option value="E">E</option>
                  </select>
                  <input
                    type="text"
                    value={cedulaSolicitante}
                    onChange={(e) => setCedulaSolicitante(e.target.value.replace(/\D/g, ''))}
                    placeholder="Ej: 30429913"
                    className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2.5 px-4 text-gray-900 dark:text-white focus:border-blue-500"
                  />
                  {buscandoSolicitante && (
                    <div className="flex items-center px-3 text-blue-600">
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    </div>
                  )}
                </div>
                {errorSolicitante && <p className="text-red-500 text-sm mt-2">{errorSolicitante}</p>}
              </div>

              {solicitante && (
                <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-semibold text-green-800 dark:text-green-200">Solicitante encontrado</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-600 dark:text-gray-400">Cédula:</span> <span className="font-medium text-gray-900 dark:text-white">{solicitante.cedula}</span></div>
                    <div><span className="text-gray-600 dark:text-gray-400">Nombre:</span> <span className="font-medium text-gray-900 dark:text-white">{solicitante.nombre} {solicitante.apellido}</span></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Paso 4: Chofer */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Datos del Chofer</h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cédula del Chofer</label>
                <div className="flex gap-2">
                  <select
                    value={tipoNacionalidadChofer}
                    onChange={(e) => setTipoNacionalidadChofer(e.target.value as "V" | "E")}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2.5 px-3 text-gray-900 dark:text-white"
                  >
                    <option value="V">V</option>
                    <option value="E">E</option>
                  </select>
                  <input
                    type="text"
                    value={cedulaChofer}
                    onChange={(e) => setCedulaChofer(e.target.value.replace(/\D/g, ''))}
                    placeholder="Ej: 25678901"
                    className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2.5 px-4 text-gray-900 dark:text-white focus:border-blue-500"
                  />
                  {buscandoChofer && (
                    <div className="flex items-center px-3 text-blue-600">
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    </div>
                  )}
                </div>
                {errorChofer && <p className="text-red-500 text-sm mt-2">{errorChofer}</p>}
              </div>

              {chofer && (
                <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-semibold text-green-800 dark:text-green-200">Chofer encontrado</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-600 dark:text-gray-400">Cédula:</span> <span className="font-medium text-gray-900 dark:text-white">{chofer.cedula}</span></div>
                    <div><span className="text-gray-600 dark:text-gray-400">Nombre:</span> <span className="font-medium text-gray-900 dark:text-white">{chofer.nombre} {chofer.apellido}</span></div>
                    {chofer.tipo_licencia && <div><span className="text-gray-600 dark:text-gray-400">Licencia:</span> <span className="font-medium text-gray-900 dark:text-white">{chofer.tipo_licencia}</span></div>}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Paso 5: Vehículo */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Datos del Vehículo</h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Placa del Vehículo</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={placaVehiculo}
                    onChange={(e) => setPlacaVehiculo(e.target.value.toUpperCase())}
                    placeholder="Ej: ABC123"
                    className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2.5 px-4 text-gray-900 dark:text-white focus:border-blue-500 uppercase"
                  />
                  {buscandoVehiculo && (
                    <div className="flex items-center px-3 text-blue-600">
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    </div>
                  )}
                </div>
                {errorVehiculo && <p className="text-red-500 text-sm mt-2">{errorVehiculo}</p>}
              </div>

              {vehiculo && (
                <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-semibold text-green-800 dark:text-green-200">Vehículo encontrado</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-600 dark:text-gray-400">Matrícula:</span> <span className="font-medium text-gray-900 dark:text-white">{vehiculo.matricula}</span></div>
                    <div><span className="text-gray-600 dark:text-gray-400">Tipo:</span> <span className="font-medium text-gray-900 dark:text-white">{vehiculo.tipo_vehiculo}</span></div>
                    {vehiculo.capacidad_carga && <div><span className="text-gray-600 dark:text-gray-400">Capacidad:</span> <span className="font-medium text-gray-900 dark:text-white">{vehiculo.capacidad_carga} kg</span></div>}
                  </div>
                </div>
              )}

              {/* Datos adicionales */}
              <div className="border-t pt-4 mt-4">
                <h5 className="font-medium text-gray-900 dark:text-white mb-3">Información adicional</h5>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha</label>
                    <input
                      type="date"
                      value={fechaMovimiento}
                      onChange={(e) => setFechaMovimiento(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2 px-3 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nota de entrega</label>
                    <input
                      type="text"
                      value={notaEntrega}
                      onChange={(e) => setNotaEntrega(e.target.value)}
                      placeholder="Opcional"
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2 px-3 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observación</label>
                  <textarea
                    value={observacion}
                    onChange={(e) => setObservacion(e.target.value)}
                    placeholder="Opcional"
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2 px-3 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between flex-shrink-0">
          <button
            onClick={currentStep === 1 ? handleClose : pasoAnterior}
            className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            {currentStep === 1 ? 'Cancelar' : 'Anterior'}
          </button>
          
          {currentStep < totalSteps ? (
            <button
              onClick={siguientePaso}
              disabled={(currentStep === 3 && (!solicitante || !!errorSolicitante))}
              className={`px-5 py-2.5 text-white rounded-lg transition-colors flex items-center gap-2 ${
                (currentStep === 3 && (!solicitante || !!errorSolicitante))
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              Siguiente
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Procesando...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Crear Retiro
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}






