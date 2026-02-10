import { useState, useEffect } from "react";
import PageMeta from "../components/common/PageMeta";
import CrudTable from "../components/crud/CrudTable";
import RetiroWizard from "../components/RetiroWizard";
import { retirosApi, Retiro } from "../api/retiros";
import Swal from "sweetalert2";
import type { CrudColumn } from "../components/crud/types";
import { showLoading, showSuccess, showError, COLORS, GRADIENTS } from "../utils/sweetAlertStyles";

export default function RegistroSalidas() {
  const [salidas, setSalidas] = useState<Retiro[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const columns: CrudColumn[] = [
    { key: "fecha_movimiento", label: "Fecha de Salida", type: "date", sortable: true },
    { 
      key: "nombre_insumo", 
      label: "Insumos", 
      sortable: true,
      render: (row: Retiro) => {
        const cantInsumos = row.cantidad_insumos || row.CANTIDAD_INSUMOS || 1;
        const nombreInsumo = row.nombre_insumo || row.NOMBRE_INSUMO || '';
        if (cantInsumos > 1) {
          // Mostrar badge cuando hay múltiples insumos
          return (
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium">{nombreInsumo}</span>
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                {cantInsumos} insumos en lote
              </span>
            </div>
          );
        }
        return nombreInsumo;
      }
    },
    { 
      key: "cantidad_total", 
      label: "Cantidad Total", 
      sortable: true,
      render: (row: Retiro) => {
        const value = row.cantidad_total || row.CANTIDAD_TOTAL || row.cantidad || row.CANTIDAD || 0;
        return (
          <span className="font-semibold text-gray-900 dark:text-white">
            {Number(value).toLocaleString()}
          </span>
        );
      }
    },
    { key: "nombre_proveedor", label: "Destino/Solicitante", sortable: true },
    { key: "matricula", label: "Vehículo", sortable: true },
    { key: "estado", label: "Estado", type: "status", sortable: true },
    { 
      key: "nota_entrega", 
      label: "Código de Lote", 
      sortable: true,
      render: (row: Retiro) => {
        const value = row.nota_entrega || row.NOTA_ENTREGA || '';
        // Extraer el código de lote del formato "[LOTE-YYYYMMDD-XXXX]"
        const loteMatch = value?.match(/\[LOTE-\d{8}-\d{4}\]/);
        if (loteMatch) {
          const loteCode = loteMatch[0].replace(/[\[\]]/g, '');
          return (
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-mono font-medium rounded bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              {loteCode}
            </span>
          );
        }
        return value || '-';
      }
    },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await retirosApi.getAll();

      if (response.success) {
        const normalizedData = response.data.map((item: Retiro) => ({
          id_movimiento_retiro: item.ID_MOVIMIENTO_RETIRO || item.id_movimiento_retiro,
          cantidad: item.CANTIDAD || item.cantidad,
          cantidad_total: item.CANTIDAD_TOTAL || item.cantidad_total || item.CANTIDAD || item.cantidad,
          cantidad_insumos: item.CANTIDAD_INSUMOS || item.cantidad_insumos || 1,
          detalle_insumos: item.DETALLE_INSUMOS || item.detalle_insumos,
          fecha_movimiento: item.FECHA_MOVIMIENTO || item.fecha_movimiento,
          observacion: item.OBSERVACION || item.observacion,
          nota_entrega: item.NOTA_ENTREGA || item.nota_entrega,
          estado: item.ESTADO_TRANSFERENCIA || item.ESTADO || item.estado || 'PENDIENTE',
          fecha_creacion: item.FECHA_CREACION || item.fecha_creacion,
          fk_id_insumo: item.FK_ID_INSUMO || item.fk_id_insumo,
          fk_id_proveedor: item.FK_ID_PROVEEDOR || item.fk_id_proveedor,
          fk_institucion: item.FK_INSTITUCION || item.fk_institucion,
          fk_id_vehiculo: item.FK_ID_VEHICULO || item.fk_id_vehiculo,
          fk_id_ciudadano: item.FK_ID_CIUDADANO || item.fk_id_ciudadano,
          fk_id_chofer: item.FK_ID_CHOFER || item.fk_id_chofer,
          va_a_centro: item.VA_A_CENTRO || item.va_a_centro,
          nombre_insumo: item.NOMBRE_INSUMO || item.nombre_insumo,
          nombre_proveedor: item.NOMBRE_PROVEEDOR || item.nombre_proveedor,
          matricula: item.MATRICULA || item.matricula,
          tipo_vehiculo: item.TIPO_VEHICULO || item.tipo_vehiculo,
          capacidad_carga: item.CAPACIDAD_CARGA || item.capacidad_carga,
          nombre_chofer: item.NOMBRE_CHOFER || item.nombre_chofer,
          cedula_chofer: item.CEDULA_CHOFER || item.cedula_chofer,
          nombre_ciudadano: item.NOMBRE_CIUDADANO || item.nombre_ciudadano,
          nombre_institucion: item.NOMBRE_INSTITUCION || item.nombre_institucion,
          vehiculo_marca: item.VEHICULO_MARCA || item.vehiculo_marca,
          vehiculo_modelo: item.VEHICULO_MODELO || item.vehiculo_modelo,
          vehiculo_anio: item.VEHICULO_ANIO || item.vehiculo_anio,
          vehiculo_color: item.VEHICULO_COLOR || item.vehiculo_color,
          numero_motor: item.NUMERO_MOTOR || item.numero_motor,
          numero_serial: item.NUMERO_SERIAL || item.numero_serial,
          numero_chasis: item.NUMERO_CHASIS || item.numero_chasis,
          kilometraje: item.KILOMETRAJE || item.kilometraje,
          combustible: item.COMBUSTIBLE || item.combustible,
          numero_puertas: item.NUMERO_PUERTAS || item.numero_puertas,
          numero_asientos: item.NUMERO_ASIENTOS || item.numero_asientos,
        }));

        setSalidas(normalizedData);
      }
    } catch (error) {
      console.error("Error al cargar salidas:", error);
      showError("Error", "No se pudieron cargar las salidas");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setIsModalOpen(true);
  };

  const handleView = (item: Retiro) => {
    const cantInsumos = item.cantidad_insumos || item.CANTIDAD_INSUMOS || 1;
    const detalleInsumos = item.detalle_insumos || item.DETALLE_INSUMOS || '';
    const cantTotal = item.cantidad_total || item.CANTIDAD_TOTAL || item.cantidad || item.CANTIDAD;
    
    // Extraer código de lote del nota_entrega
    const notaEntrega = item.nota_entrega || item.NOTA_ENTREGA || '';
    const loteMatch = notaEntrega.match(/\[LOTE-\d{8}-\d{4}\]/);
    const loteCode = loteMatch ? loteMatch[0].replace(/[\[\]]/g, '') : null;
    const descripcionNota = notaEntrega.replace(/\s*\[LOTE-\d{8}-\d{4}\]/, '').trim();

    Swal.fire({
      title: '',
      html: `
        <div style="text-align: left; max-width: 550px; margin: 0 auto; max-height: 70vh; overflow-y: auto; padding-right: 8px;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #3B82F6, #1D4ED8); color: white; padding: 20px; border-radius: 12px 12px 0 0; margin: -20px -20px 20px -20px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <div style="background: rgba(255,255,255,0.2); padding: 12px; border-radius: 10px;">
                <svg width="28" height="28" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
              </div>
              <div>
                <h2 style="margin: 0; font-size: 22px; font-weight: bold;">Detalles del Retiro</h2>
                ${loteCode ? `<p style="margin: 4px 0 0 0; font-size: 14px; opacity: 0.9; font-family: monospace;">${loteCode}</p>` : ''}
              </div>
            </div>
          </div>

          <!-- Estado Badge -->
          <div style="display: flex; justify-content: center; margin-bottom: 20px;">
            <span style="background: ${(item.estado || item.ESTADO) === 'PENDIENTE' ? 'linear-gradient(135deg, #FCD34D, #F59E0B)' : (item.estado || item.ESTADO) === 'EN_TRANSITO' ? 'linear-gradient(135deg, #60A5FA, #3B82F6)' : 'linear-gradient(135deg, #34D399, #10B981)'}; 
                        color: ${(item.estado || item.ESTADO) === 'PENDIENTE' ? '#78350F' : 'white'}; 
                        padding: 8px 20px; 
                        border-radius: 25px; 
                        font-weight: bold;
                        font-size: 14px;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
              ${item.estado || item.ESTADO}
            </span>
          </div>

          <!-- Información General -->
          <div style="background: #F8FAFC; border-radius: 10px; padding: 16px; margin-bottom: 16px;">
            <h3 style="color: #1E40AF; font-size: 14px; font-weight: 600; margin: 0 0 12px 0; display: flex; align-items: center; gap: 8px;">
              <svg width="18" height="18" fill="none" stroke="#1E40AF" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Información General
            </h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px;">
              <div><strong>Fecha:</strong> ${item.fecha_movimiento || item.FECHA_MOVIMIENTO}</div>
              <div><strong>Cantidad Total:</strong> <span style="font-weight: bold; color: #1E40AF;">${Number(cantTotal).toLocaleString()}</span></div>
              ${descripcionNota ? `<div style="grid-column: span 2;"><strong>Observaciones:</strong> ${descripcionNota}</div>` : ''}
            </div>
          </div>
          
          <!-- Insumos -->
          <div style="background: #F0FDF4; border-radius: 10px; padding: 16px; margin-bottom: 16px; border: 1px solid #BBF7D0;">
            <h3 style="color: #166534; font-size: 14px; font-weight: 600; margin: 0 0 12px 0; display: flex; align-items: center; gap: 8px;">
              <svg width="18" height="18" fill="none" stroke="#166534" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
              </svg>
              Insumos ${cantInsumos > 1 ? `<span style="background: #166534; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; margin-left: 8px;">${cantInsumos} insumos</span>` : ''}
            </h3>
            ${cantInsumos > 1 && detalleInsumos ? `
              <div style="font-size: 13px;">
                ${detalleInsumos.split(' | ').map((det: string) => `
                  <div style="background: white; padding: 8px 12px; border-radius: 6px; margin-bottom: 6px; display: flex; align-items: center; gap: 8px;">
                    <span style="width: 8px; height: 8px; background: #22C55E; border-radius: 50%;"></span>
                    ${det}
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="font-size: 13px;">
                <div style="background: white; padding: 8px 12px; border-radius: 6px;">
                  <strong>${item.nombre_insumo || item.NOMBRE_INSUMO || 'N/A'}</strong>
                  <span style="margin-left: 10px; color: #666;">Cantidad: ${item.cantidad || item.CANTIDAD}</span>
                </div>
              </div>
            `}
          </div>
          
          <!-- Solicitante y Destino -->
          <div style="background: #FEF3C7; border-radius: 10px; padding: 16px; margin-bottom: 16px; border: 1px solid #FCD34D;">
            <h3 style="color: #92400E; font-size: 14px; font-weight: 600; margin: 0 0 12px 0; display: flex; align-items: center; gap: 8px;">
              <svg width="18" height="18" fill="none" stroke="#92400E" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
              Solicitante y Destino
            </h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px;">
              <div><strong>Nombre:</strong> ${item.nombre_ciudadano || item.NOMBRE_CIUDADANO || 'N/A'}</div>
              <div><strong>Cédula:</strong> ${item.fk_id_ciudadano || item.FK_ID_CIUDADANO || 'N/A'}</div>
              <div><strong>Tipo Destino:</strong> ${(item.va_a_centro || item.VA_A_CENTRO) == 1 ? '🏥 Centro de Salud' : '🏠 Domicilio'}</div>
              ${(item.nombre_institucion || item.NOMBRE_INSTITUCION) ? `<div><strong>Centro:</strong> ${item.nombre_institucion || item.NOMBRE_INSTITUCION}</div>` : ''}
            </div>
          </div>
          
          <!-- Transporte -->
          <div style="background: #EFF6FF; border-radius: 10px; padding: 16px; border: 1px solid #BFDBFE;">
            <h3 style="color: #1E40AF; font-size: 14px; font-weight: 600; margin: 0 0 12px 0; display: flex; align-items: center; gap: 8px;">
              <svg width="18" height="18" fill="none" stroke="#1E40AF" stroke-width="2" viewBox="0 0 24 24">
                <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"/>
              </svg>
              Transporte
            </h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 13px;">
              <div>
                <strong style="color: #1E40AF; display: block; margin-bottom: 6px;">🚗 Vehículo</strong>
                <p style="margin: 4px 0;"><strong>Matrícula:</strong> ${item.matricula || item.MATRICULA || 'N/A'}</p>
                <p style="margin: 4px 0;"><strong>Tipo:</strong> ${item.tipo_vehiculo || item.TIPO_VEHICULO || 'N/A'}</p>
                ${(item.vehiculo_marca || item.VEHICULO_MARCA) ? `<p style="margin: 4px 0;"><strong>Marca/Modelo:</strong> ${item.vehiculo_marca || item.VEHICULO_MARCA} ${item.vehiculo_modelo || item.VEHICULO_MODELO || ''}</p>` : ''}
                ${(item.vehiculo_color || item.VEHICULO_COLOR) ? `<p style="margin: 4px 0;"><strong>Color:</strong> ${item.vehiculo_color || item.VEHICULO_COLOR}</p>` : ''}
              </div>
              <div>
                <strong style="color: #1E40AF; display: block; margin-bottom: 6px;">👤 Chofer</strong>
                <p style="margin: 4px 0;"><strong>Nombre:</strong> ${item.nombre_chofer || item.NOMBRE_CHOFER || 'N/A'}</p>
                <p style="margin: 4px 0;"><strong>Cédula:</strong> ${item.cedula_chofer || item.CEDULA_CHOFER || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>
      `,
      width: 620,
      showCloseButton: true,
      showConfirmButton: true,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3B82F6',
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'rounded-lg'
      }
    });
  };

  const handleEdit = (_item: Retiro) => {
    // Funcionalidad de edición pendiente
    Swal.fire({
      icon: "info",
      title: "Edición",
      text: "La función de edición estará disponible próximamente",
    });
  };

  const handleCancelar = async (item: Retiro) => {
    // Solo permitir cancelar retiros PENDIENTES o EN_TRANSITO
    const estado = (item.estado || '').toUpperCase();
    if (!['PENDIENTE', 'EN_TRANSITO'].includes(estado)) {
      Swal.fire({
        icon: "warning",
        title: "No se puede cancelar",
        text: `Solo se pueden cancelar retiros en estado PENDIENTE o EN_TRANSITO. Este retiro está en estado: ${estado}`,
        confirmButtonColor: COLORS.warning,
      });
      return;
    }

    const cantInsumos = item.cantidad_insumos || item.CANTIDAD_INSUMOS || 1;
    const mensajeLote = cantInsumos > 1 
      ? `<p style="margin-top: 10px; color: #9333ea; font-weight: bold;">⚠️ Este lote contiene ${cantInsumos} insumos que serán cancelados.</p>` 
      : '';

    const result = await Swal.fire({
      title: "¿Cancelar este retiro?",
      html: `
        <div style="text-align: left; padding: 10px;">
          <p style="margin-bottom: 10px;">Esta acción:</p>
          <ul style="list-style: disc; margin-left: 20px;">
            <li>Devolverá la mercancía al almacén de origen</li>
            <li>Marcará el retiro como <strong>CANCELADO</strong></li>
            <li>Esta acción no se puede deshacer</li>
          </ul>
          ${mensajeLote}
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: COLORS.warning,
      cancelButtonColor: COLORS.gray,
      confirmButtonText: "Sí, cancelar retiro",
      cancelButtonText: "No, mantener",
    });

    if (result.isConfirmed) {
      showLoading("Procesando cancelación...", "Devolviendo mercancía al almacén", COLORS.warning);

      try {
        const response = await retirosApi.cancelar(item.id_movimiento_retiro!);
        if (response.success) {
          const insumosCancelados = response.data?.insumos_cancelados || 1;
          const mensaje = insumosCancelados > 1 
            ? `Lote cancelado (${insumosCancelados} insumos devueltos al almacén)`
            : "La mercancía ha sido devuelta al almacén de origen";
          
          showSuccess("Retiro Cancelado", mensaje);
          fetchData();
        }
      } catch (error: any) {
        console.error("Error al cancelar:", error);
        showError("Error al cancelar", error?.response?.data?.message || error?.message || "No se pudo cancelar el retiro");
      }
    }
  };

  const handleWizardComplete = () => {
    setIsModalOpen(false);
    fetchData();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleGenerarPDF = async (item: Retiro) => {
    try {
      const blob = await retirosApi.generarPDF(item.id_movimiento_retiro!);
      
      // Crear URL del blob y descargar
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      
      // El nombre del archivo vendrá del backend con fecha y hora
      const fechaHora = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      link.download = `retiro_${String(item.id_movimiento_retiro).padStart(6, '0')}_${fechaHora}.pdf`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showSuccess("PDF generado", "El PDF se ha descargado correctamente");
    } catch (error: any) {
      console.error("Error al generar PDF:", error);
      showError("Error", error?.response?.data?.message || "No se pudo generar el PDF");
    }
  };

  return (
    <>
      <PageMeta 
        title="Registro de Salidas - Sistema de Almacén IVSS"
        description="Módulo para registrar salidas de insumos"
      />
    <div className="p-6">
      <CrudTable
        title="Registro de Salidas"
        columns={columns}
        data={salidas}
        loading={loading}
        onCreate={handleCreate}
        onView={handleView}
        onEdit={handleEdit}
        customActions={(row: Retiro) => [
          {
            label: "Generar PDF",
            icon: (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            ),
            onClick: () => handleGenerarPDF(row),
            className: "inline-flex items-center justify-center size-8 rounded-md border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30",
          },
          {
            label: "Cancelar Retiro",
            icon: (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            ),
            onClick: () => handleCancelar(row),
            className: ['PENDIENTE', 'EN_TRANSITO'].includes((row.estado || '').toUpperCase())
              ? "inline-flex items-center justify-center size-8 rounded-md border border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-400 dark:hover:bg-amber-900/30"
              : "inline-flex items-center justify-center size-8 rounded-md border border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed dark:border-gray-700 dark:bg-gray-800/20 dark:text-gray-500",
          },
        ]}
      />

      <RetiroWizard
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onComplete={handleWizardComplete}
      />
    </div>
    </>
  );
}
