<?php

namespace App\Http\Controllers\Almacenes\HistorialMovimientos;

use App\Http\Controllers\Controller;
use App\Models\HistorialMovimiento;
use App\Models\TransferenciasPendientes;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Barryvdh\DomPDF\Facade\Pdf;

/**
 * Controlador para Historial de Movimientos
 * 
 * Gestiona la consulta del historial permanente de transferencias
 * de insumos entre almacenes que han sido completadas.
 */
class HistorialMovimientosController extends Controller
{
    /**
     * Obtener historial completo de movimientos del almacén del usuario
     * 
     * Solo muestra movimientos donde el almacén del usuario
     * sea origen o destino de la transferencia.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            // Obtener el almacén del usuario autenticado desde el JWT payload
            $jwtPayload = $request->attributes->get('jwt_payload');
            $userAlmacenId = $jwtPayload['almacen_id'] ?? null;
            
            Log::info('HistorialMovimientos@index - JWT Payload', [
                'almacen_id' => $userAlmacenId,
                'payload' => $jwtPayload
            ]);
            
            if (!$userAlmacenId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario sin almacén asignado'
                ], 403);
            }
            
            // Query con Eloquent usando relaciones eager loading
            $movimientos = HistorialMovimiento::with([
                    'almacenOrigen.institucion',
                    'almacenDestino.institucion', 
                    'insumo.tipoInsumo',
                    'retiro.institucion'
                ])
                ->where(function ($query) use ($userAlmacenId) {
                    $query->where('fk_almacen_origen', $userAlmacenId)
                          ->orWhere('fk_almacen_destino', $userAlmacenId);
                })
                ->orderBy('fecha_aprobacion', 'desc')
                ->orderBy('fecha_creacion', 'desc')
                ->get()
                ->map(function ($mov) use ($userAlmacenId) {
                    $fkAlmacenOrigen = $mov->fk_almacen_origen;
                    
                    // Obtener nombres con verificación segura
                    $almacenOrigenNombre = null;
                    $almacenDestinoNombre = 'Sin almacén asignado';
                    $institucionOrigenNombre = null;
                    $institucionDestinoNombre = null;
                    $nombreInsumo = null;
                    $tipoInsumo = 'Sin tipo';
                    
                    if ($mov->almacenOrigen) {
                        $almacenOrigenNombre = $mov->almacenOrigen->nombre_almacen ?? $mov->almacenOrigen->NOMBRE_ALMACEN;
                        if ($mov->almacenOrigen->institucion) {
                            $institucionOrigenNombre = $mov->almacenOrigen->institucion->nombre_institucion ?? $mov->almacenOrigen->institucion->NOMBRE_INSTITUCION;
                        }
                    }
                    
                    if ($mov->almacenDestino) {
                        $almacenDestinoNombre = $mov->almacenDestino->nombre_almacen ?? $mov->almacenDestino->NOMBRE_ALMACEN ?? 'Sin almacén asignado';
                        if ($mov->almacenDestino->institucion) {
                            $institucionDestinoNombre = $mov->almacenDestino->institucion->nombre_institucion ?? $mov->almacenDestino->institucion->NOMBRE_INSTITUCION;
                        }
                    }
                    
                    if ($mov->insumo) {
                        $nombreInsumo = $mov->insumo->nombre_insumo ?? $mov->insumo->NOMBRE_INSUMO;
                        if ($mov->insumo->tipoInsumo) {
                            $tipoInsumo = $mov->insumo->tipoInsumo->descripcion_tipo ?? $mov->insumo->tipoInsumo->DESCRIPCION_TIPO ?? 'Sin tipo';
                        }
                    }
                    
                    // Si no hay institución destino del almacén, buscar en retiro
                    if (!$institucionDestinoNombre && $mov->retiro && $mov->retiro->institucion) {
                        $institucionDestinoNombre = $mov->retiro->institucion->nombre_institucion ?? $mov->retiro->institucion->NOMBRE_INSTITUCION;
                    }
                    
                    return [
                        'ID_HISTORIAL' => $mov->id_historial,
                        'ID_TRANSFERENCIA' => $mov->fk_id_transferencia,
                        'FK_ID_RETIRO' => $mov->fk_id_retiro,
                        'FK_ALMACEN_ORIGEN' => $fkAlmacenOrigen,
                        'FK_ALMACEN_DESTINO' => $mov->fk_almacen_destino,
                        'FK_ID_INSUMO' => $mov->fk_id_insumo,
                        'CANTIDAD' => $mov->cantidad,
                        'ESTADO' => $mov->estado,
                        'FECHA_ENVIO' => $mov->fecha_envio,
                        'FECHA_RECEPCION' => $mov->fecha_recepcion,
                        'FECHA_MODIFICACION' => $mov->fecha_aprobacion,
                        'OBSERVACION_RECEPTOR' => $mov->observacion_receptor,
                        'NOTA_ENTREGA' => $mov->nota_entrega,
                        'FECHA_CREACION' => $mov->fecha_creacion,
                        'ALMACEN_ORIGEN' => $almacenOrigenNombre,
                        'ALMACEN_DESTINO' => $almacenDestinoNombre,
                        'NOMBRE_INSUMO' => $nombreInsumo,
                        'TIPO_INSUMO' => $tipoInsumo,
                        'INSTITUCION_ORIGEN' => $institucionOrigenNombre,
                        'INSTITUCION_DESTINO' => $institucionDestinoNombre,
                        'TIPO_MOVIMIENTO' => $fkAlmacenOrigen == $userAlmacenId ? 'ENVIADA' : 'RECIBIDA',
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $movimientos
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener historial: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener historial de movimientos',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener detalles de un movimiento específico
     * 
     * @param Request $request
     * @param string $id ID de la transferencia
     * @return JsonResponse
     */
    public function show(Request $request, string $id): JsonResponse
    {
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $userAlmacenId = $jwtPayload['almacen_id'] ?? null;
            
            if (!$userAlmacenId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario sin almacén asignado'
                ], 403);
            }

            $movimiento = TransferenciasPendientes::with([
                    'almacenOrigen.institucion',
                    'almacenDestino.institucion',
                    'insumo',
                    'retiro'
                ])
                ->where('ID_TRANSFERENCIA', $id)
                ->where(function ($query) use ($userAlmacenId) {
                    $query->where('FK_ALMACEN_ORIGEN', $userAlmacenId)
                          ->orWhere('FK_ALMACEN_DESTINO', $userAlmacenId);
                })
                ->first();

            if (!$movimiento) {
                return response()->json([
                    'success' => false,
                    'message' => 'Movimiento no encontrado'
                ], 404);
            }

            $fkAlmacenOrigen = $movimiento->FK_ALMACEN_ORIGEN ?? $movimiento->fk_almacen_origen;

            $data = [
                'id_transferencia' => $movimiento->ID_TRANSFERENCIA ?? $movimiento->id_transferencia,
                'fk_almacen_origen' => $fkAlmacenOrigen,
                'fk_almacen_destino' => $movimiento->FK_ALMACEN_DESTINO ?? $movimiento->fk_almacen_destino,
                'fk_id_insumo' => $movimiento->FK_ID_INSUMO ?? $movimiento->fk_id_insumo,
                'cantidad' => $movimiento->CANTIDAD ?? $movimiento->cantidad,
                'estado' => $movimiento->ESTADO ?? $movimiento->estado,
                'almacen_origen' => $movimiento->almacenOrigen->NOMBRE_ALMACEN ?? $movimiento->almacenOrigen->nombre_almacen ?? null,
                'almacen_destino' => $movimiento->almacenDestino->NOMBRE_ALMACEN ?? $movimiento->almacenDestino->nombre_almacen ?? null,
                'nombre_insumo' => $movimiento->insumo->NOMBRE_INSUMO ?? $movimiento->insumo->nombre_insumo ?? null,
                'tipo_insumo' => $movimiento->insumo->TIPO_INSUMO ?? $movimiento->insumo->tipo_insumo ?? null,
                'descripcion_insumo' => $movimiento->insumo->DESCRIPCION ?? $movimiento->insumo->descripcion ?? null,
                'fecha_movimiento' => $movimiento->retiro->FECHA_MOVIMIENTO ?? $movimiento->retiro->fecha_movimiento ?? null,
                'nota_entrega' => $movimiento->retiro->NOTA_ENTREGA ?? $movimiento->retiro->nota_entrega ?? null,
                'observacion_retiro' => $movimiento->retiro->OBSERVACION ?? $movimiento->retiro->observacion ?? null,
                'institucion_origen' => $movimiento->almacenOrigen->institucion->NOMBRE_INSTITUCION ?? null,
                'institucion_destino' => $movimiento->almacenDestino->institucion->NOMBRE_INSTITUCION ?? null,
                'tipo_movimiento' => $fkAlmacenOrigen == $userAlmacenId ? 'ENVIADA' : 'RECIBIDA',
            ];

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener movimiento {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener detalle del movimiento',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Generar PDF del movimiento del historial
     * Reutiliza la misma plantilla de retiros
     * 
     * @param string $id ID del historial de movimiento
     * @return \Illuminate\Http\Response|\Illuminate\Http\JsonResponse
     */
    public function generarPDF($id)
    {
        try {
            // Obtener directamente del historial con todos los datos necesarios
            // Usamos los datos del HISTORIAL (cantidad, insumo) para mostrar solo ese movimiento específico
            $historial = DB::selectOne("
                SELECT 
                    h.id_historial,
                    h.fk_id_retiro,
                    h.fk_id_insumo as historial_insumo_id,
                    h.cantidad as historial_cantidad,
                    h.estado as historial_estado,
                    h.nota_entrega as historial_nota,
                    h.observacion_receptor,
                    h.fecha_envio,
                    r.id_movimiento_retiro,
                    r.fecha_movimiento,
                    r.observacion,
                    r.nota_entrega,
                    r.estado,
                    r.fecha_creacion,
                    r.fk_id_ciudadano,
                    r.va_a_centro,
                    r.fk_id_institucion,
                    r.fk_id_chofer,
                    r.fk_id_vehiculo,
                    i.nombre_insumo,
                    v.matricula as vehiculo_matricula,
                    v.tipo_vehiculo,
                    v.capacidad_carga,
                    cho.primer_nombre || ' ' || cho.primer_apellido as nombre_chofer,
                    cho.cedula as cedula_chofer,
                    ci.primer_nombre || ' ' || ci.primer_apellido as nombre_ciudadano,
                    inst.nombre_institucion,
                    dv.marca as vehiculo_marca,
                    dv.modelo as vehiculo_modelo,
                    dv.anio as vehiculo_anio,
                    dv.color as vehiculo_color,
                    dv.numero_motor,
                    dv.numero_serial,
                    dv.numero_chasis,
                    dv.kilometraje,
                    dv.combustible,
                    dv.numero_puertas,
                    dv.numero_asientos
                FROM ALMACEN.HISTORIAL_MOVIMIENTOS h
                LEFT JOIN ALMACEN.RETIRO r ON h.fk_id_retiro = r.id_movimiento_retiro
                LEFT JOIN ALMACEN.INSUMOS i ON h.fk_id_insumo = i.id_insumo
                LEFT JOIN ALMACEN.VEHICULOS v ON r.fk_id_vehiculo = v.id_vehiculo
                LEFT JOIN ALMACEN.DETALLES_VEHICULOS dv ON v.matricula = dv.fk_matricula_vehiculo
                LEFT JOIN ALMACEN.CHOFERES cho ON r.fk_id_chofer = cho.id_chofer
                LEFT JOIN SIRA.CIUDADANO ci ON r.fk_id_ciudadano = ci.id_ciudadano
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN inst ON r.fk_id_institucion = inst.id_institucion
                WHERE h.id_historial = ?
            ", [$id]);

            if (!$historial) {
                return response()->json([
                    'success' => false,
                    'message' => 'Movimiento no encontrado en el historial'
                ], 404);
            }

            // Normalizar los nombres de las columnas (Oracle devuelve en minúsculas o mayúsculas)
            $historialArr = (array) $historial;
            
            // Usar la cantidad y nota del HISTORIAL, no del RETIRO (para mostrar solo este movimiento específico)
            $retiroNormalized = (object) [
                'id_movimiento_retiro' => $historialArr['id_historial'] ?? $historialArr['ID_HISTORIAL'] ?? null,
                'cantidad' => $historialArr['historial_cantidad'] ?? $historialArr['HISTORIAL_CANTIDAD'] ?? null,
                'fecha_movimiento' => $historialArr['fecha_movimiento'] ?? $historialArr['FECHA_MOVIMIENTO'] ?? $historialArr['fecha_envio'] ?? $historialArr['FECHA_ENVIO'] ?? null,
                'observacion' => $historialArr['observacion_receptor'] ?? $historialArr['OBSERVACION_RECEPTOR'] ?? $historialArr['observacion'] ?? $historialArr['OBSERVACION'] ?? null,
                'nota_entrega' => $historialArr['historial_nota'] ?? $historialArr['HISTORIAL_NOTA'] ?? $historialArr['nota_entrega'] ?? $historialArr['NOTA_ENTREGA'] ?? null,
                'estado' => $historialArr['historial_estado'] ?? $historialArr['HISTORIAL_ESTADO'] ?? $historialArr['estado'] ?? $historialArr['ESTADO'] ?? null,
                'nombre_insumo' => $historialArr['nombre_insumo'] ?? $historialArr['NOMBRE_INSUMO'] ?? null,
                'vehiculo_matricula' => $historialArr['vehiculo_matricula'] ?? $historialArr['VEHICULO_MATRICULA'] ?? null,
                'tipo_vehiculo' => $historialArr['tipo_vehiculo'] ?? $historialArr['TIPO_VEHICULO'] ?? null,
                'capacidad_carga' => $historialArr['capacidad_carga'] ?? $historialArr['CAPACIDAD_CARGA'] ?? null,
                'nombre_chofer' => $historialArr['nombre_chofer'] ?? $historialArr['NOMBRE_CHOFER'] ?? null,
                'cedula_chofer' => $historialArr['cedula_chofer'] ?? $historialArr['CEDULA_CHOFER'] ?? null,
                'nombre_ciudadano' => $historialArr['nombre_ciudadano'] ?? $historialArr['NOMBRE_CIUDADANO'] ?? null,
                'nombre_institucion' => $historialArr['nombre_institucion'] ?? $historialArr['NOMBRE_INSTITUCION'] ?? null,
                'vehiculo_marca' => $historialArr['vehiculo_marca'] ?? $historialArr['VEHICULO_MARCA'] ?? null,
                'vehiculo_modelo' => $historialArr['vehiculo_modelo'] ?? $historialArr['VEHICULO_MODELO'] ?? null,
                'vehiculo_anio' => $historialArr['vehiculo_anio'] ?? $historialArr['VEHICULO_ANIO'] ?? null,
                'vehiculo_color' => $historialArr['vehiculo_color'] ?? $historialArr['VEHICULO_COLOR'] ?? null,
                'numero_motor' => $historialArr['numero_motor'] ?? $historialArr['NUMERO_MOTOR'] ?? null,
                'numero_serial' => $historialArr['numero_serial'] ?? $historialArr['NUMERO_SERIAL'] ?? null,
                'numero_chasis' => $historialArr['numero_chasis'] ?? $historialArr['NUMERO_CHASIS'] ?? null,
                'kilometraje' => $historialArr['kilometraje'] ?? $historialArr['KILOMETRAJE'] ?? null,
                'combustible' => $historialArr['combustible'] ?? $historialArr['COMBUSTIBLE'] ?? null,
                'numero_puertas' => $historialArr['numero_puertas'] ?? $historialArr['NUMERO_PUERTAS'] ?? null,
                'numero_asientos' => $historialArr['numero_asientos'] ?? $historialArr['NUMERO_ASIENTOS'] ?? null,
            ];

            $pdf = Pdf::loadView('pdf.retiro', ['retiro' => $retiroNormalized]);
            
            // Configurar tamaño de página
            $pdf->setPaper('letter', 'portrait');
            
            // Nombre del archivo con fecha y hora
            $fechaHora = now()->format('Ymd_His');
            $filename = 'orden_salida_' . str_pad($id, 6, '0', STR_PAD_LEFT) . '_' . $fechaHora . '.pdf';
            
            return $pdf->download($filename);

        } catch (\Exception $e) {
            Log::error('Error al generar PDF del historial de movimiento: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al generar el PDF',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
