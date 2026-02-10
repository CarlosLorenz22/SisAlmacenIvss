/**
 * Estilos y configuraciones unificadas para SweetAlert2
 * Usar estas configuraciones para mantener consistencia en todos los modales del sistema
 */

import Swal, { SweetAlertOptions } from 'sweetalert2';

// Colores del tema
export const COLORS = {
  primary: '#3B82F6',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#6366F1',
  dark: '#1E293B',
  light: '#F8FAFC',
  gray: '#6B7280',
};

// Gradientes
export const GRADIENTS = {
  primary: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
  success: 'linear-gradient(135deg, #34D399, #10B981)',
  warning: 'linear-gradient(135deg, #FCD34D, #F59E0B)',
  danger: 'linear-gradient(135deg, #F87171, #EF4444)',
  info: 'linear-gradient(135deg, #818CF8, #6366F1)',
};

/**
 * Animación de carga con spinner
 */
export const loadingHtml = (title: string, subtitle?: string, color: string = COLORS.primary) => `
  <div style="padding: 20px; text-align: center;">
    <div style="display: inline-block; position: relative; width: 80px; height: 80px; margin-bottom: 15px;">
      <style>
        @keyframes spinnerRotate { 100% { transform: rotate(360deg); } }
        @keyframes spinnerDash { 
          0% { stroke-dasharray: 1, 150; stroke-dashoffset: 0; } 
          50% { stroke-dasharray: 90, 150; stroke-dashoffset: -35; } 
          100% { stroke-dasharray: 90, 150; stroke-dashoffset: -124; } 
        }
      </style>
      <svg viewBox="0 0 50 50" style="animation: spinnerRotate 2s linear infinite; width: 100%; height: 100%;">
        <circle cx="25" cy="25" r="20" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" 
                style="animation: spinnerDash 1.5s ease-in-out infinite;"></circle>
      </svg>
    </div>
    <h3 style="color: #2D3748; font-size: 18px; font-weight: 600; margin-bottom: 10px;">${title}</h3>
    ${subtitle ? `<p style="color: #718096; font-size: 14px;">${subtitle}</p>` : ''}
  </div>
`;

/**
 * Animación de éxito con check animado
 */
export const successHtml = (title: string, subtitle?: string) => `
  <div style="text-align: center; padding: 20px;">
    <div style="width: 70px; height: 70px; margin: 0 auto 15px; background: ${GRADIENTS.success}; 
                border-radius: 50%; display: flex; align-items: center; justify-content: center;
                box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);">
      <svg width="35" height="35" fill="none" stroke="white" stroke-width="3" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7">
          <animate attributeName="stroke-dasharray" from="0,100" to="100,0" dur="0.5s" fill="freeze"/>
        </path>
      </svg>
    </div>
    <h3 style="color: #2D3748; font-size: 20px; font-weight: bold; margin-bottom: 10px;">${title}</h3>
    ${subtitle ? `<p style="color: #718096; font-size: 14px;">${subtitle}</p>` : ''}
  </div>
`;

/**
 * Animación de error
 */
export const errorHtml = (title: string, subtitle?: string) => `
  <div style="text-align: center; padding: 20px;">
    <div style="width: 70px; height: 70px; margin: 0 auto 15px; background: ${GRADIENTS.danger}; 
                border-radius: 50%; display: flex; align-items: center; justify-content: center;
                box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);">
      <svg width="35" height="35" fill="none" stroke="white" stroke-width="3" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
      </svg>
    </div>
    <h3 style="color: #2D3748; font-size: 20px; font-weight: bold; margin-bottom: 10px;">${title}</h3>
    ${subtitle ? `<p style="color: #718096; font-size: 14px;">${subtitle}</p>` : ''}
  </div>
`;

/**
 * Animación de advertencia
 */
export const warningHtml = (title: string, subtitle?: string) => `
  <div style="text-align: center; padding: 20px;">
    <div style="width: 70px; height: 70px; margin: 0 auto 15px; background: ${GRADIENTS.warning}; 
                border-radius: 50%; display: flex; align-items: center; justify-content: center;
                box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);">
      <svg width="35" height="35" fill="none" stroke="white" stroke-width="3" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
      </svg>
    </div>
    <h3 style="color: #2D3748; font-size: 20px; font-weight: bold; margin-bottom: 10px;">${title}</h3>
    ${subtitle ? `<p style="color: #718096; font-size: 14px;">${subtitle}</p>` : ''}
  </div>
`;

/**
 * Configuraciones base reutilizables
 */
export const swalBaseConfig: SweetAlertOptions = {
  customClass: {
    popup: 'rounded-xl swal-high-z',
    confirmButton: 'rounded-lg px-6 py-2.5',
    cancelButton: 'rounded-lg px-6 py-2.5',
    container: 'swal-container-high-z',
  },
  showCloseButton: true,
  focusConfirm: false,
};

/**
 * Modal de confirmación estilizado
 */
export const showConfirmation = async (options: {
  title: string;
  text?: string;
  html?: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}) => {
  const iconColor = options.type === 'danger' ? COLORS.danger : 
                    options.type === 'warning' ? COLORS.warning : COLORS.info;

  return await Swal.fire({
    ...swalBaseConfig,
    title: options.title,
    text: options.text,
    html: options.html,
    icon: options.type === 'danger' ? 'warning' : options.type || 'question',
    iconColor: iconColor,
    showCancelButton: true,
    confirmButtonColor: options.type === 'danger' ? COLORS.danger : COLORS.primary,
    cancelButtonColor: COLORS.gray,
    confirmButtonText: options.confirmText || 'Confirmar',
    cancelButtonText: options.cancelText || 'Cancelar',
  });
};

/**
 * Modal de carga
 */
export const showLoading = (title: string, subtitle?: string, color?: string) => {
  Swal.fire({
    title: '',
    html: loadingHtml(title, subtitle, color),
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    width: 350,
    customClass: {
      container: 'swal-container-high-z',
      popup: 'swal-high-z',
    },
  });
};

/**
 * Modal de éxito
 */
export const showSuccess = (title: string, subtitle?: string, autoClose: boolean = true) => {
  return Swal.fire({
    title: '',
    html: successHtml(title, subtitle),
    timer: autoClose ? 2500 : undefined,
    timerProgressBar: autoClose,
    showConfirmButton: !autoClose,
    confirmButtonText: 'Aceptar',
    confirmButtonColor: COLORS.success,
    customClass: {
      container: 'swal-container-high-z',
      popup: 'swal-high-z',
    },
  });
};

/**
 * Modal de error
 */
export const showError = (title: string, subtitle?: string) => {
  return Swal.fire({
    title: '',
    html: errorHtml(title, subtitle),
    confirmButtonText: 'Aceptar',
    confirmButtonColor: COLORS.danger,
    customClass: {
      container: 'swal-container-high-z',
      popup: 'swal-high-z',
    },
  });
};

/**
 * Modal de advertencia
 */
export const showWarning = (title: string, subtitle?: string) => {
  return Swal.fire({
    title: '',
    html: warningHtml(title, subtitle),
    confirmButtonText: 'Aceptar',
    confirmButtonColor: COLORS.warning,
    customClass: {
      container: 'swal-container-high-z',
      popup: 'swal-high-z',
    },
  });
};

/**
 * Toast notification (esquina)
 */
export const showToast = (title: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    },
  });

  return Toast.fire({
    icon: type,
    title: title,
  });
};

/**
 * Modal de detalles estilizado con header
 */
export const showDetails = (options: {
  title: string;
  subtitle?: string;
  icon?: string;
  headerGradient?: string;
  content: string;
  width?: number;
}) => {
  const gradient = options.headerGradient || GRADIENTS.primary;
  
  return Swal.fire({
    title: '',
    html: `
      <div style="text-align: left; margin: 0 auto;">
        <!-- Header -->
        <div style="background: ${gradient}; color: white; padding: 20px; border-radius: 12px 12px 0 0; margin: -20px -20px 20px -20px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            ${options.icon ? `
              <div style="background: rgba(255,255,255,0.2); padding: 12px; border-radius: 10px;">
                ${options.icon}
              </div>
            ` : ''}
            <div>
              <h2 style="margin: 0; font-size: 22px; font-weight: bold;">${options.title}</h2>
              ${options.subtitle ? `<p style="margin: 4px 0 0 0; font-size: 14px; opacity: 0.9;">${options.subtitle}</p>` : ''}
            </div>
          </div>
        </div>
        ${options.content}
      </div>
    `,
    width: options.width || 550,
    showCloseButton: true,
    showConfirmButton: true,
    confirmButtonText: 'Cerrar',
    confirmButtonColor: COLORS.primary,
    customClass: {
      popup: 'rounded-xl',
      confirmButton: 'rounded-lg',
    },
  });
};

export default {
  COLORS,
  GRADIENTS,
  loadingHtml,
  successHtml,
  errorHtml,
  warningHtml,
  showConfirmation,
  showLoading,
  showSuccess,
  showError,
  showWarning,
  showToast,
  showDetails,
};
