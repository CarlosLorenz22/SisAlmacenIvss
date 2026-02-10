import { useState, useEffect } from "react";
import CrudTable, { CrudColumn } from "../../components/crud/CrudTable";
import RetiroWizard from "../../components/RetiroWizard";
import { retirosApi, Retiro } from "../../api/retiros";
import Swal from "sweetalert2";
import { showLoading, showSuccess, showError, COLORS } from "../../utils/sweetAlertStyles";

const Retiros = () => {
  const [retiros, setRetiros] = useState<Retiro[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const columns: CrudColumn[] = [
    { key: "fecha_movimiento", label: "Fecha Movimiento", type: "date" },
    { 
      key: "nombre_insumo", 
      label: "Insumos",
      render: (row: Retiro) => {
        const cantInsumos = row.cantidad_insumos || row.CANTIDAD_INSUMOS || 1;
        const nombreInsumo = row.nombre_insumo || row.NOMBRE_INSUMO || '';
        if (cantInsumos > 1) {
          return (
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium">{nombreInsumo}</span>
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                {cantInsumos} insumos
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
      render: (row: Retiro) => {
        const value = row.cantidad_total || row.CANTIDAD_TOTAL || row.cantidad || row.CANTIDAD || 0;
        return (
          <span className="font-semibold text-gray-900 dark:text-white">
            {Number(value).toLocaleString()}
          </span>
        );
      }
    },
    { key: "nombre_proveedor", label: "Destino" },
    { key: "matricula", label: "Vehículo" },
    { key: "estado", label: "Estado", type: "status" },
    { 
      key: "nota_entrega", 
      label: "Código de Lote",
      render: (row: Retiro) => {
        const value = row.nota_entrega || row.NOTA_ENTREGA || '';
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
          observacion_receptor: item.OBSERVACION_RECEPTOR || item.observacion_receptor,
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

        setRetiros(normalizedData);
      }
    } catch (error) {
      console.error("Error al cargar retiros:", error);
      showError("Error", "No se pudieron cargar los retiros");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setIsWizardOpen(true);
  };

  const handleCancelar = async (item: Retiro) => {
    // Permitir cancelar retiros PENDIENTES o EN_TRANSITO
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
    setIsWizardOpen(false);
    fetchData();
  };

  const handleWizardCancel = () => {
    setIsWizardOpen(false);
  };

  const handleGenerarPDF = async (item: Retiro) => {
    try {
      showLoading("Generando PDF...", "Por favor espere");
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
    <div className="p-6">
      <CrudTable
        title="Gestión de Retiros"
        columns={columns}
        data={retiros}
        loading={loading}
        onCreate={handleCreate}
        hideView={true}
        hideEdit={true}
        hideDelete={true}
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

      {isWizardOpen && (
        <RetiroWizard
          onComplete={handleWizardComplete}
          onCancel={handleWizardCancel}
        />
      )}
    </div>
  );
};

export default Retiros;
