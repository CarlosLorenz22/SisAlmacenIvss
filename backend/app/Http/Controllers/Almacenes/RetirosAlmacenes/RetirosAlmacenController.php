<?php

namespace App\Http\Controllers\Almacenes\RetirosAlmacenes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\TransferenciasPendientes;

class RetirosAlmacenController extends Controller
{
    /**
     * Display a listing of the resource.
     * Agrupa los retiros por código de lote para mostrarlos como un solo registro
     */
    public function index()
    {
        try {
            // Obtener retiros activos (NO completados, NO rechazados, NO cancelados)
            // Agrupados por nota_entrega (código de lote) para mostrar múltiples insumos juntos
            $retiros = DB::select("
                SELECT 
                    MIN(r.id_movimiento_retiro) as id_movimiento_retiro,
                    SUM(r.cantidad) as cantidad_total,
                    r.fecha_movimiento,
                    r.observacion,
                    r.nota_entrega,
                    MIN(r.estado) as estado,
                    MIN(r.fecha_creacion) as fecha_creacion,
                    r.fk_id_ciudadano,
                    r.va_a_centro,
                    r.fk_id_institucion,
                    r.fk_id_chofer,
                    r.fk_id_vehiculo,
                    LISTAGG(DISTINCT i.nombre_insumo, ', ') WITHIN GROUP (ORDER BY i.nombre_insumo) as nombre_insumo,
                    LISTAGG(DISTINCT r.cantidad || ' x ' || i.nombre_insumo, ' | ') WITHIN GROUP (ORDER BY i.nombre_insumo) as detalle_insumos,
                    COUNT(DISTINCT r.fk_id_insumo) as cantidad_insumos,
                    CASE 
                        WHEN r.va_a_centro = 1 AND r.fk_id_institucion IS NOT NULL THEN MAX(inst.nombre_institucion)
                        WHEN MAX(r.fk_id_proveedor) IS NOT NULL THEN MAX(p.nombre_proveedor)
                        ELSE 'Sin asignar'
                    END as nombre_proveedor,
                    MAX(v.matricula) as matricula,
                    MAX(v.tipo_vehiculo) as tipo_vehiculo,
                    MAX(v.capacidad_carga) as capacidad_carga,
                    MAX(cho.primer_nombre || ' ' || cho.primer_apellido) as nombre_chofer,
                    MAX(cho.cedula) as cedula_chofer,
                    MAX(ci.primer_nombre || ' ' || ci.primer_apellido) as nombre_ciudadano,
                    MAX(inst.nombre_institucion) as nombre_institucion,
                    MAX(dv.marca) as vehiculo_marca,
                    MAX(dv.modelo) as vehiculo_modelo,
                    MAX(dv.anio) as vehiculo_anio,
                    MAX(dv.color) as vehiculo_color,
                    MAX(dv.numero_motor) as numero_motor,
                    MAX(dv.numero_serial) as numero_serial,
                    MAX(dv.numero_chasis) as numero_chasis,
                    MAX(dv.kilometraje) as kilometraje,
                    MAX(dv.combustible) as combustible,
                    MAX(dv.numero_puertas) as numero_puertas,
                    MAX(dv.numero_asientos) as numero_asientos
                FROM ALMACEN.RETIRO r
                LEFT JOIN ALMACEN.INSUMOS i ON r.fk_id_insumo = i.id_insumo
                LEFT JOIN ALMACEN.PROVEEDORES p ON r.fk_id_proveedor = p.id_proveedor
                LEFT JOIN ALMACEN.VEHICULOS v ON r.fk_id_vehiculo = v.id_vehiculo
                LEFT JOIN ALMACEN.DETALLES_VEHICULOS dv ON v.matricula = dv.fk_matricula_vehiculo
                LEFT JOIN ALMACEN.CHOFERES cho ON r.fk_id_chofer = cho.id_chofer
                LEFT JOIN SIRA.CIUDADANO ci ON r.fk_id_ciudadano = ci.id_ciudadano
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN inst ON r.fk_id_institucion = inst.id_institucion
                WHERE r.estado NOT IN ('COMPLETADA', 'COMPLETADO', 'RECHAZADA', 'CANCELADO', 'CANCELADA')
                AND NOT EXISTS (
                    SELECT 1
                    FROM ALMACEN.TRANSFERENCIAS_PENDIENTES tp
                    WHERE tp.fk_id_retiro = r.id_movimiento_retiro
                    AND tp.estado IN ('APROBADA', 'RECHAZADA', 'CANCELADA')
                )
                GROUP BY r.nota_entrega, r.fecha_movimiento, r.observacion, r.fk_id_ciudadano, 
                         r.va_a_centro, r.fk_id_institucion, r.fk_id_chofer, r.fk_id_vehiculo
                ORDER BY MIN(r.fecha_creacion) DESC
                FETCH FIRST 100 ROWS ONLY
            ");

            return response()->json([
                'success' => true,
                'data' => $retiros
            ]);
        } catch (\Exception $e) {
            Log::error('Error en RetirosAlmacenController@index: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los retiros',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Formatear cédula si viene en el request
        if ($request->has('fk_id_ciudadano') && !empty($request->fk_id_ciudadano)) {
            $request->merge([
                'fk_id_ciudadano' => \App\Helpers\CedulaHelper::formatearParaSIRA($request->fk_id_ciudadano)
            ]);
        }
        
        $validator = Validator::make($request->all(), [
            'cantidad' => 'required|numeric|min:0',
            'fecha_movimiento' => 'required|date',
            'observacion' => 'nullable|string|max:200',
            'nota_entrega' => 'nullable|string|max:100',
            'estado' => 'required|string|max:20',
            'fk_id_insumo' => 'required|integer',
            'fk_id_proveedor' => 'nullable|integer',
            'fk_id_institucion' => 'nullable|integer',
            'fk_id_vehiculo' => 'nullable|integer',
            'fk_id_ciudadano' => 'nullable|string|max:10',  // Cédula como string
            'fk_id_chofer' => 'nullable|integer',
            'va_a_centro' => 'nullable|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::statement("
                INSERT INTO ALMACEN.RETIRO (
                    id_movimiento_retiro,
                    cantidad,
                    fecha_movimiento,
                    observacion,
                    nota_entrega,
                    estado,
                    fk_id_insumo,
                    fk_id_proveedor,
                    fk_id_institucion,
                    fk_id_vehiculo,
                    fk_id_ciudadano,
                    fk_id_chofer,
                    va_a_centro,
                    fecha_creacion,
                    fecha_modificacion
                ) VALUES (SEQ_RETIRO.NEXTVAL, ?, TO_DATE(?, 'YYYY-MM-DD'), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, SYSDATE, SYSDATE)
            ", [
                $request->cantidad,
                $request->fecha_movimiento,
                $request->observacion,
                $request->nota_entrega,
                $request->estado,
                $request->fk_id_insumo,
                $request->fk_id_proveedor,
                $request->fk_id_institucion,
                $request->fk_id_vehiculo,
                $request->fk_id_ciudadano,
                $request->fk_id_chofer,
                $request->va_a_centro
            ]);

            DB::connection('oracle')->getPdo()->exec('COMMIT');

            return response()->json([
                'success' => true,
                'message' => 'Retiro creado exitosamente'
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el retiro',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        // Formatear cédula si viene en el request
        if ($request->has('fk_id_ciudadano') && !empty($request->fk_id_ciudadano)) {
            $request->merge([
                'fk_id_ciudadano' => \App\Helpers\CedulaHelper::formatearParaSIRA($request->fk_id_ciudadano)
            ]);
        }
        
        $validator = Validator::make($request->all(), [
            'cantidad' => 'required|numeric|min:0',
            'fecha_movimiento' => 'required|date',
            'observacion' => 'nullable|string|max:200',
            'nota_entrega' => 'nullable|string|max:100',
            'estado' => 'required|string|max:20',
            'fk_id_insumo' => 'required|integer',
            'fk_id_proveedor' => 'nullable|integer',
            'fk_id_institucion' => 'nullable|integer',
            'fk_id_vehiculo' => 'nullable|integer',
            'fk_id_ciudadano' => 'nullable|string|max:10',  // Cédula como string
            'fk_id_chofer' => 'nullable|integer',
            'va_a_centro' => 'nullable|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::statement("
                UPDATE ALMACEN.RETIRO 
                SET cantidad = ?,
                    fecha_movimiento = TO_DATE(?, 'YYYY-MM-DD'),
                    observacion = ?,
                    nota_entrega = ?,
                    estado = ?,
                    fk_id_insumo = ?,
                    fk_id_proveedor = ?,
                    fk_id_institucion = ?,
                    fk_id_vehiculo = ?,
                    fk_id_ciudadano = ?,
                    fk_id_chofer = ?,
                    va_a_centro = ?,
                    fecha_modificacion = SYSDATE
                WHERE id_movimiento_retiro = ?
            ", [
                $request->cantidad,
                $request->fecha_movimiento,
                $request->observacion,
                $request->nota_entrega,
                $request->estado,
                $request->fk_id_insumo,
                $request->fk_id_proveedor,
                $request->fk_id_institucion,
                $request->fk_id_vehiculo,
                $request->fk_id_ciudadano,
                $request->fk_id_chofer,
                $request->va_a_centro,
                $id
            ]);

            DB::connection('oracle')->getPdo()->exec('COMMIT');

            return response()->json([
                'success' => true,
                'message' => 'Retiro actualizado exitosamente'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el retiro',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Cancelar un retiro y devolver la mercancía al almacén
     */
    public function cancelar(string $id)
    {
        // Validar que el ID sea numérico
        if (!is_numeric($id)) {
            return response()->json([
                'success' => false,
                'message' => 'ID de retiro inválido'
            ], 400);
        }
        
        DB::beginTransaction();
        try {
            // Obtener datos del retiro
            $retiro = DB::selectOne("
                SELECT r.*, tp.fk_almacen_origen, tp.fk_almacen_destino, tp.id_transferencia
                FROM ALMACEN.RETIRO r
                LEFT JOIN ALMACEN.TRANSFERENCIAS_PENDIENTES tp ON tp.fk_id_retiro = r.id_movimiento_retiro
                WHERE r.id_movimiento_retiro = :id
            ", ['id' => (int)$id]);

            if (!$retiro) {
                return response()->json([
                    'success' => false,
                    'message' => 'Retiro no encontrado'
                ], 404);
            }

            // Verificar que el retiro no esté ya completado
            if (in_array($retiro->estado, ['COMPLETADA', 'COMPLETADO', 'APROBADA', 'CANCELADO'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se puede cancelar un retiro que ya fue completado o cancelado'
                ], 400);
            }

            // Obtener todos los retiros del mismo lote (mismo nota_entrega)
            $notaEntrega = $retiro->nota_entrega;
            $retirosDelLote = [];
            
            if ($notaEntrega) {
                $retirosDelLote = DB::select("
                    SELECT r.id_movimiento_retiro, r.fk_id_insumo, r.cantidad, r.fecha_movimiento,
                           tp.fk_almacen_origen, tp.fk_almacen_destino, tp.id_transferencia, tp.fecha_envio
                    FROM ALMACEN.RETIRO r
                    LEFT JOIN ALMACEN.TRANSFERENCIAS_PENDIENTES tp ON tp.fk_id_retiro = r.id_movimiento_retiro
                    WHERE r.nota_entrega = ?
                    AND r.estado NOT IN ('COMPLETADA', 'COMPLETADO', 'APROBADA', 'CANCELADO', 'CANCELADA')
                ", [$notaEntrega]);
            }
            
            // Si no hay múltiples retiros, usar solo el actual
            if (empty($retirosDelLote)) {
                $retirosDelLote = [(object)[
                    'id_movimiento_retiro' => $id,
                    'fk_id_insumo' => $retiro->fk_id_insumo,
                    'cantidad' => $retiro->cantidad,
                    'fk_almacen_origen' => $retiro->fk_almacen_origen,
                    'fk_almacen_destino' => $retiro->fk_almacen_destino ?? null,
                    'id_transferencia' => $retiro->id_transferencia ?? null,
                    'fecha_envio' => $retiro->fecha_movimiento ?? now(),
                    'fecha_movimiento' => $retiro->fecha_movimiento ?? now()
                ]];
            }

            $cantidadInsumosCancelados = 0;
            $cantidadTotalDevuelta = 0;

            // Procesar cada retiro del lote
            foreach ($retirosDelLote as $retiroLote) {
                $almacenOrigen = $retiroLote->fk_almacen_origen;
                $insumoId = $retiroLote->fk_id_insumo;
                $cantidad = $retiroLote->cantidad;
                $retiroId = $retiroLote->id_movimiento_retiro;

                // Si tenemos almacén origen, devolver la mercancía
                if ($almacenOrigen && $insumoId && $cantidad > 0) {
                    // Devolver cantidad al inventario
                    DB::statement("
                        UPDATE ALMACEN.INVENTARIO_ALMACEN 
                        SET cantidad = cantidad + ?
                        WHERE fk_id_insumo = ? AND fk_id_almacen = ?
                    ", [$cantidad, $insumoId, $almacenOrigen]);

                    $cantidadTotalDevuelta += $cantidad;

                    Log::info('Mercancía devuelta al inventario (lote)', [
                        'retiro_id' => $retiroId,
                        'insumo_id' => $insumoId,
                        'cantidad' => $cantidad,
                        'almacen_id' => $almacenOrigen
                    ]);
                }

                // NUEVO: Agregar al historial de movimientos con estado CANCELADA
                if ($retiroLote->id_transferencia) {
                    DB::statement("
                        INSERT INTO ALMACEN.HISTORIAL_MOVIMIENTOS (
                            ID_HISTORIAL, FK_ID_TRANSFERENCIA, FK_ID_RETIRO, FK_ALMACEN_ORIGEN, FK_ALMACEN_DESTINO,
                            FK_ID_INSUMO, CANTIDAD, TIPO_MOVIMIENTO, ESTADO,
                            FECHA_ENVIO, FECHA_RECEPCION, FECHA_APROBACION, OBSERVACION_RECEPTOR,
                            NOTA_ENTREGA, FECHA_CREACION, FECHA_MODIFICACION
                        ) VALUES (ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS.NEXTVAL, ?, ?, ?, ?, ?, ?, 'ENVIADA', 'CANCELADA', ?, SYSTIMESTAMP, SYSTIMESTAMP, 'Retiro cancelado por el almacén origen - Mercancía devuelta', ?, SYSTIMESTAMP, SYSTIMESTAMP)
                    ", [
                        $retiroLote->id_transferencia,
                        $retiroId,
                        $almacenOrigen,
                        $retiroLote->fk_almacen_destino,
                        $insumoId,
                        $cantidad,
                        $retiroLote->fecha_envio ?? now(),
                        $notaEntrega
                    ]);
                    
                    // Eliminar de TRANSFERENCIAS_PENDIENTES (ya está en historial)
                    DB::statement("
                        DELETE FROM ALMACEN.TRANSFERENCIAS_PENDIENTES 
                        WHERE fk_id_retiro = ?
                    ", [$retiroId]);
                } else {
                    // Si no hay transferencia asociada, solo actualizar el estado
                    DB::statement("
                        UPDATE ALMACEN.TRANSFERENCIAS_PENDIENTES 
                        SET estado = 'CANCELADA', fecha_modificacion = SYSDATE
                        WHERE fk_id_retiro = ?
                    ", [$retiroId]);
                }

                // Actualizar estado del retiro a CANCELADO
                DB::statement("
                    UPDATE ALMACEN.RETIRO 
                    SET estado = 'CANCELADO', fecha_modificacion = SYSDATE
                    WHERE id_movimiento_retiro = ?
                ", [$retiroId]);

                $cantidadInsumosCancelados++;
            }

            DB::commit();

            $mensaje = $cantidadInsumosCancelados > 1 
                ? "Lote cancelado exitosamente ({$cantidadInsumosCancelados} insumos). La mercancía ha sido devuelta al almacén."
                : 'Retiro cancelado exitosamente. La mercancía ha sido devuelta al almacén.';

            return response()->json([
                'success' => true,
                'message' => $mensaje,
                'data' => [
                    'insumos_cancelados' => $cantidadInsumosCancelados,
                    'cantidad_devuelta' => $cantidadTotalDevuelta
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al cancelar retiro: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al cancelar el retiro',
                'error' => $e->getMessage()
            ], 500);
        }
    }

     /* Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            DB::statement("
                DELETE FROM ALMACEN.RETIRO 
                WHERE id_movimiento_retiro = ?
            ", [$id]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Retiro eliminado exitosamente'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el retiro',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get lists for dropdowns
     */
    public function getInsumos(Request $request)
    {
        try {
            // Obtener el almacén del usuario autenticado desde el JWT payload
            $jwtPayload = $request->attributes->get('jwt_payload');
            $userAlmacenId = $jwtPayload['almacen_id'] ?? null;
            
            if (!$userAlmacenId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario sin almacén asignado'
                ], 403);
            }
            
            // Cache por 3 minutos
            $cacheKey = "insumos_almacen_{$userAlmacenId}";
            $insumos = Cache::remember($cacheKey, 180, function () use ($userAlmacenId) {
                return DB::select("
                    SELECT DISTINCT i.id_insumo, i.nombre_insumo 
                    FROM ALMACEN.INSUMOS i
                    INNER JOIN ALMACEN.INVENTARIO_ALMACEN inv ON i.id_insumo = inv.fk_id_insumo
                    WHERE i.status = 'A' AND inv.fk_id_almacen = :almacen_id AND inv.cantidad > 0
                    ORDER BY i.nombre_insumo
                ", ['almacen_id' => $userAlmacenId]);
            });

            return response()->json([
                'success' => true,
                'data' => $insumos
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener insumos',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getProveedores()
    {
        try {
            $proveedores = DB::select("
                SELECT id_proveedor, nombre_proveedor 
                FROM ALMACEN.PROVEEDORES 
                ORDER BY nombre_proveedor
            ");

            return response()->json([
                'success' => true,
                'data' => $proveedores
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener proveedores',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getVehiculos()
    {
        try {
            $vehiculos = DB::select("
                SELECT id_vehiculo, matricula 
                FROM ALMACEN.VEHICULOS 
                WHERE status = 'A'
                ORDER BY matricula
            ");

            return response()->json([
                'success' => true,
                'data' => $vehiculos
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener vehículos',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener inventario de insumos con cantidad disponible
     */
    public function getInventario(Request $request)
    {
        try {
            // Intentar obtener el almacén del usuario autenticado desde el JWT payload
            $jwtPayload = $request->attributes->get('jwt_payload');
            $userAlmacenId = $jwtPayload['almacen_id'] ?? null;
            
            // Si hay almacén asignado, filtrar por ese almacén
            if ($userAlmacenId) {
                $cacheKey = "inventario_almacen_{$userAlmacenId}";
                $inventario = Cache::remember($cacheKey, 120, function () use ($userAlmacenId) {
                    return DB::select("
                        SELECT 
                            i.ID_INSUMO as id_insumo,
                            i.NOMBRE_INSUMO as nombre_insumo,
                            NVL(SUM(inv.CANTIDAD), 0) as cantidad_disponible
                        FROM ALMACEN.INSUMOS i
                        LEFT JOIN ALMACEN.INVENTARIO_ALMACEN inv ON i.ID_INSUMO = inv.FK_ID_INSUMO AND inv.STATUS = 'A' AND inv.FK_ID_ALMACEN = :almacen_id
                        WHERE i.STATUS = 'A'
                        GROUP BY i.ID_INSUMO, i.NOMBRE_INSUMO
                        HAVING NVL(SUM(inv.CANTIDAD), 0) > 0
                        ORDER BY i.NOMBRE_INSUMO
                    ", ['almacen_id' => $userAlmacenId]);
                });
            } else {
                // Si no hay usuario autenticado, mostrar todos los insumos disponibles en todos los almacenes
                $cacheKey = "inventario_general";
                $inventario = Cache::remember($cacheKey, 120, function () {
                    return DB::select("
                        SELECT 
                            i.ID_INSUMO as id_insumo,
                            i.NOMBRE_INSUMO as nombre_insumo,
                            NVL(SUM(inv.CANTIDAD), 0) as cantidad_disponible
                        FROM ALMACEN.INSUMOS i
                        LEFT JOIN ALMACEN.INVENTARIO_ALMACEN inv ON i.ID_INSUMO = inv.FK_ID_INSUMO AND inv.STATUS = 'A'
                        WHERE i.STATUS = 'A'
                        GROUP BY i.ID_INSUMO, i.NOMBRE_INSUMO
                        HAVING NVL(SUM(inv.CANTIDAD), 0) > 0
                        ORDER BY i.NOMBRE_INSUMO
                    ");
                });
            }

            return response()->json([
                'success' => true,
                'data' => $inventario
            ]);
        } catch (\Exception $e) {
            Log::error('Error al obtener inventario: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el inventario',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Crear retiro desde el wizard (múltiples insumos)
     */
    public function storeWizard(Request $request)
    {
        Log::info('Datos recibidos en storeWizard:', $request->all());
        
        // Formatear cédula antes de validar
        if ($request->has('fk_id_ciudadano') && !empty($request->fk_id_ciudadano)) {
            $cedulaFormateada = \App\Helpers\CedulaHelper::formatearParaSIRA($request->fk_id_ciudadano);
            $request->merge(['fk_id_ciudadano' => $cedulaFormateada]);
            Log::info('Cédula formateada para SIRA: ' . $cedulaFormateada);
        }
        
        $validator = Validator::make($request->all(), [
            'fecha_movimiento' => 'required|date',
            'nota_entrega' => 'nullable|string|max:100',
            'observacion' => 'nullable|string|max:200',
            'estado' => 'required|string|max:20',
            'insumos' => 'required|array|min:1',
            'insumos.*.fk_id_insumo' => 'required',
            'insumos.*.cantidad' => 'required|numeric|min:1',
            'fk_id_ciudadano' => 'required|string|min:2|max:10',  // Cédula variable (ej: V12345 o V30429913)
            'va_a_centro' => 'required|boolean',
            'fk_id_institucion' => 'nullable',
            'fk_id_chofer' => 'required',
            'fk_id_vehiculo' => 'required'
        ]);

        if ($validator->fails()) {
            Log::error('Errores de validación en wizard:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        // Obtener almacén del usuario desde el JWT
        $jwtPayload = $request->attributes->get('jwt_payload');
        $userAlmacenId = $jwtPayload['almacen_id'] ?? null;

        if (!$userAlmacenId) {
            return response()->json([
                'success' => false,
                'message' => 'Usuario sin almacén asignado'
            ], 403);
        }

        // Si se envía a un centro, verificar que ese centro tenga un almacén configurado
        $almacenDestinoId = null;
        if ($request->va_a_centro && $request->fk_id_institucion) {
            $almacenDestinoConfig = DB::selectOne(
                "SELECT id_almacen FROM ALMACEN.ALMACENES WHERE fk_id_institucion = ? AND status = 'A' AND ROWNUM = 1",
                [$request->fk_id_institucion]
            );

            if (!$almacenDestinoConfig) {
                return response()->json([
                    'success' => false,
                    'message' => 'El centro seleccionado no tiene un almacén asignado. Registre un almacén para la institución antes de crear el retiro.'
                ], 400);
            }

            $almacenDestinoId = $almacenDestinoConfig->id_almacen;
        }

        DB::beginTransaction();
        try {
            // Generar un código de lote único para agrupar todos los insumos de este retiro
            $codigoLote = 'LOTE-' . date('Ymd') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
            
            // Si el usuario no proporcionó nota de entrega, usar el código de lote
            $notaEntregaBase = $request->nota_entrega ?: $codigoLote;
            
            // Para múltiples insumos, agregar el código de lote a la nota
            $cantidadInsumos = count($request->insumos);
            $notaFinal = $cantidadInsumos > 1 
                ? $notaEntregaBase . ' [' . $codigoLote . ']' 
                : $notaEntregaBase;
            
            // Crear un retiro por cada insumo (pero agrupados por el código de lote)
            foreach ($request->insumos as $insumo) {
                // Preparar valores con escape manual para Oracle
                $cantidad = (float) $insumo['cantidad'];
                $fecha = $request->fecha_movimiento;
                $observacion = $request->observacion ? "'" . str_replace("'", "''", $request->observacion) . "'" : "NULL";
                $nota = "'" . str_replace("'", "''", $notaFinal) . "'";
                $estado = "'" . str_replace("'", "''", $request->estado) . "'";
                $insumoId = (int) $insumo['fk_id_insumo'];
                $ciudadano = "'" . str_replace("'", "''", $request->fk_id_ciudadano) . "'";
                $centro = $request->va_a_centro ? 1 : 0;
                $institucion = $request->fk_id_institucion ? (int) $request->fk_id_institucion : 'NULL';
                $proveedor = ($request->fk_id_proveedor ?? null) ? (int) $request->fk_id_proveedor : 'NULL';
                $chofer = (int) $request->fk_id_chofer;
                $vehiculo = (int) $request->fk_id_vehiculo;
                
                DB::statement("
                    INSERT INTO ALMACEN.RETIRO (
                        id_movimiento_retiro,
                        cantidad,
                        fecha_movimiento,
                        observacion,
                        nota_entrega,
                        estado,
                        fk_id_insumo,
                        fk_id_ciudadano,
                        fk_id_proveedor,
                        va_a_centro,
                        fk_id_institucion,
                        fk_id_chofer,
                        fk_id_vehiculo,
                        fecha_creacion,
                        fecha_modificacion
                    ) VALUES (SEQ_RETIRO.NEXTVAL, $cantidad, TO_DATE('$fecha', 'YYYY-MM-DD'), $observacion, $nota, $estado, $insumoId, $ciudadano, $proveedor, $centro, $institucion, $chofer, $vehiculo, SYSDATE, SYSDATE)
                ");

                // Obtener el ID del retiro recién creado
                $retiroId = DB::selectOne("SELECT SEQ_RETIRO.CURRVAL as id FROM DUAL")->id;

                // Usar el almacén del usuario autenticado como almacén origen
                $almacenOrigen = $userAlmacenId;

                if ($almacenOrigen) {
                    // Actualizar inventario (resta la cantidad)
                    DB::statement("
                        UPDATE ALMACEN.INVENTARIO_ALMACEN 
                        SET cantidad = cantidad - $cantidad
                        WHERE fk_id_insumo = $insumoId AND fk_id_almacen = $almacenOrigen
                    ");

                    // Si va a centro, crear transferencia pendiente
                    // El almacén destino se asignará cuando el centro registre su almacén
                        if ($request->va_a_centro && $request->fk_id_institucion) {
                            $fk_almacen_destino = $almacenDestinoId;

                            Log::info('Creando transferencia pendiente (wizard)', [
                                'fk_id_retiro' => $retiroId,
                                'fk_almacen_origen' => $almacenOrigen,
                                'fk_almacen_destino' => $fk_almacen_destino,
                                'fk_id_insumo' => $insumoId,
                                'cantidad' => $cantidad,
                                'estado' => 'EN_TRANSITO'
                            ]);

                            // Evitar crear transferencias duplicadas para el mismo retiro + insumo
                            $existeTrans = DB::selectOne(
                                "SELECT 1 FROM ALMACEN.TRANSFERENCIAS_PENDIENTES tp WHERE tp.fk_id_retiro = ? AND tp.fk_id_insumo = ? AND tp.estado IN ('PENDIENTE','EN_TRANSITO')",
                                [$retiroId, $insumoId]
                            );

                            if ($existeTrans) {
                                Log::warning('Transferencia ya existe, saltando creación', ['fk_id_retiro' => $retiroId, 'fk_id_insumo' => $insumoId]);
                            } else {
                                // Obtener datos del inventario origen (LOTE y FECHA_VENCIMIENTO)
                                $inventarioOrigen = DB::selectOne("
                                    SELECT lote, fecha_vencimiento 
                                    FROM ALMACEN.INVENTARIO_ALMACEN 
                                    WHERE fk_id_insumo = ? 
                                    AND fk_id_almacen = ?
                                    AND ROWNUM = 1
                                ", [$insumoId, $almacenOrigen]);

                                $lote = $inventarioOrigen->lote ?? null;
                                $fechaVencimiento = $inventarioOrigen->fecha_vencimiento ?? null;

                                DB::statement(
                                    "INSERT INTO ALMACEN.TRANSFERENCIAS_PENDIENTES (
                                        id_transferencia,
                                        fk_id_retiro,
                                        fk_almacen_origen,
                                        fk_almacen_destino,
                                        fk_id_insumo,
                                        cantidad,
                                        lote,
                                        fecha_vencimiento,
                                        estado,
                                        fecha_envio,
                                        fecha_creacion,
                                        fecha_modificacion
                                    ) VALUES (ALMACEN.SEQ_TRANSFERENCIAS_PENDIENTES.NEXTVAL, ?, ?, ?, ?, ?, ?, ?, 'EN_TRANSITO', SYSDATE, SYSDATE, SYSDATE)"
                                , [$retiroId, $almacenOrigen, $fk_almacen_destino, $insumoId, $cantidad, $lote, $fechaVencimiento]);

                                // Actualizar estado del retiro a EN_TRANSITO si es hacia un centro
                                if ($request->va_a_centro && $request->fk_id_institucion) {
                                    DB::statement(
                                        "UPDATE ALMACEN.RETIRO SET estado = 'EN_TRANSITO', fecha_modificacion = SYSDATE WHERE id_movimiento_retiro = ?",
                                        [$retiroId]
                                    );
                                }
                            }
                        }
                }
            }

            DB::commit();

            $mensajeExito = $cantidadInsumos > 1 
                ? "Retiro creado exitosamente con {$cantidadInsumos} insumos (Lote: {$codigoLote})"
                : "Retiro creado exitosamente";

            return response()->json([
                'success' => true,
                'message' => $mensajeExito,
                'codigo_lote' => $codigoLote,
                'cantidad_insumos' => $cantidadInsumos
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al crear retiro en wizard: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el retiro',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        try {
            $retiro = DB::selectOne("
                SELECT 
                    r.id_movimiento_retiro,
                    r.cantidad,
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
                    r.fk_id_insumo,
                    r.fk_id_proveedor,
                    i.nombre_insumo,
                    CASE 
                        WHEN r.va_a_centro = 1 AND r.fk_id_institucion IS NOT NULL THEN inst.nombre_institucion
                        WHEN r.fk_id_proveedor IS NOT NULL THEN p.nombre_proveedor
                        ELSE 'Sin asignar'
                    END as nombre_proveedor,
                    v.matricula,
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
                    dv.numero_asientos,
                    CASE 
                        WHEN EXISTS (
                            SELECT 1 FROM ALMACEN.TRANSFERENCIAS_PENDIENTES tp 
                            WHERE tp.fk_id_retiro = r.id_movimiento_retiro 
                            AND tp.estado = 'RECHAZADA'
                        ) THEN 'RECHAZADA'
                        WHEN EXISTS (
                            SELECT 1 FROM ALMACEN.TRANSFERENCIAS_PENDIENTES tp 
                            WHERE tp.fk_id_retiro = r.id_movimiento_retiro 
                            AND tp.estado = 'APROBADA'
                        ) THEN 'COMPLETADA'
                        WHEN EXISTS (
                            SELECT 1 FROM ALMACEN.TRANSFERENCIAS_PENDIENTES tp 
                            WHERE tp.fk_id_retiro = r.id_movimiento_retiro 
                            AND tp.estado IN ('PENDIENTE', 'EN_TRANSITO')
                        ) THEN 'EN_TRANSITO'
                        ELSE r.estado
                    END as estado_transferencia,
                    (SELECT tp.observacion_receptor FROM ALMACEN.TRANSFERENCIAS_PENDIENTES tp 
                     WHERE tp.fk_id_retiro = r.id_movimiento_retiro 
                     AND tp.estado = 'APROBADA'
                     AND ROWNUM = 1) as observacion_receptor
                FROM ALMACEN.RETIRO r
                LEFT JOIN ALMACEN.INSUMOS i ON r.fk_id_insumo = i.id_insumo
                LEFT JOIN ALMACEN.PROVEEDORES p ON r.fk_id_proveedor = p.id_proveedor
                LEFT JOIN ALMACEN.VEHICULOS v ON r.fk_id_vehiculo = v.id_vehiculo
                LEFT JOIN ALMACEN.DETALLES_VEHICULOS dv ON v.matricula = dv.fk_matricula_vehiculo
                LEFT JOIN ALMACEN.CHOFERES cho ON r.fk_id_chofer = cho.id_chofer
                LEFT JOIN SIRA.CIUDADANO ci ON r.fk_id_ciudadano = ci.id_ciudadano
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN inst ON r.fk_id_institucion = inst.id_institucion
                WHERE r.id_movimiento_retiro = ?
            ", [$id]);

            if (!$retiro) {
                return response()->json([
                    'success' => false,
                    'message' => 'Retiro no encontrado'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $retiro
            ]);
        } catch (\Exception $e) {
            Log::error('Error en RetirosAlmacenController@show: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el retiro',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generar PDF del retiro (muestra solo el retiro específico seleccionado)
     */
    public function generarPDF($id)
    {
        try {
            // Obtener datos completos del retiro específico (NO del lote)
            $retiroBase = DB::selectOne("
                SELECT 
                    r.id_movimiento_retiro,
                    r.cantidad,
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
                    ti.descripcion_tipo as tipo_insumo,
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
                FROM ALMACEN.RETIRO r
                LEFT JOIN ALMACEN.INSUMOS i ON r.fk_id_insumo = i.id_insumo
                LEFT JOIN ALMACEN.TIPOS_INSUMOS ti ON i.fk_id_tipo_insumo = ti.id_tipo_insumo
                LEFT JOIN ALMACEN.VEHICULOS v ON r.fk_id_vehiculo = v.id_vehiculo
                LEFT JOIN ALMACEN.DETALLES_VEHICULOS dv ON v.matricula = dv.fk_matricula_vehiculo
                LEFT JOIN ALMACEN.CHOFERES cho ON r.fk_id_chofer = cho.id_chofer
                LEFT JOIN SIRA.CIUDADANO ci ON r.fk_id_ciudadano = ci.id_ciudadano
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN inst ON r.fk_id_institucion = inst.id_institucion
                WHERE r.id_movimiento_retiro = :id
            ", ['id' => $id]);

            if (!$retiroBase) {
                return response()->json([
                    'success' => false,
                    'message' => 'Retiro no encontrado'
                ], 404);
            }

            // Convertir a array para facilitar el acceso con ??
            $r = (array) $retiroBase;

            // Normalizar los nombres de las columnas (Oracle devuelve en mayúsculas o minúsculas)
            $retiroNormalized = (object) [
                'id_movimiento_retiro' => $r['id_movimiento_retiro'] ?? $r['ID_MOVIMIENTO_RETIRO'] ?? null,
                'cantidad' => $r['cantidad'] ?? $r['CANTIDAD'] ?? 0,
                'fecha_movimiento' => $r['fecha_movimiento'] ?? $r['FECHA_MOVIMIENTO'] ?? null,
                'observacion' => $r['observacion'] ?? $r['OBSERVACION'] ?? null,
                'nota_entrega' => $r['nota_entrega'] ?? $r['NOTA_ENTREGA'] ?? null,
                'estado' => $r['estado'] ?? $r['ESTADO'] ?? null,
                'nombre_insumo' => $r['nombre_insumo'] ?? $r['NOMBRE_INSUMO'] ?? 'N/A',
                'tipo_insumo' => $r['tipo_insumo'] ?? $r['TIPO_INSUMO'] ?? null,
                'vehiculo_matricula' => $r['vehiculo_matricula'] ?? $r['VEHICULO_MATRICULA'] ?? null,
                'tipo_vehiculo' => $r['tipo_vehiculo'] ?? $r['TIPO_VEHICULO'] ?? null,
                'capacidad_carga' => $r['capacidad_carga'] ?? $r['CAPACIDAD_CARGA'] ?? null,
                'nombre_chofer' => $r['nombre_chofer'] ?? $r['NOMBRE_CHOFER'] ?? null,
                'cedula_chofer' => $r['cedula_chofer'] ?? $r['CEDULA_CHOFER'] ?? null,
                'nombre_ciudadano' => $r['nombre_ciudadano'] ?? $r['NOMBRE_CIUDADANO'] ?? null,
                'nombre_institucion' => $r['nombre_institucion'] ?? $r['NOMBRE_INSTITUCION'] ?? null,
                'vehiculo_marca' => $r['vehiculo_marca'] ?? $r['VEHICULO_MARCA'] ?? null,
                'vehiculo_modelo' => $r['vehiculo_modelo'] ?? $r['VEHICULO_MODELO'] ?? null,
                'vehiculo_anio' => $r['vehiculo_anio'] ?? $r['VEHICULO_ANIO'] ?? null,
                'vehiculo_color' => $r['vehiculo_color'] ?? $r['VEHICULO_COLOR'] ?? null,
                'numero_motor' => $r['numero_motor'] ?? $r['NUMERO_MOTOR'] ?? null,
                'numero_serial' => $r['numero_serial'] ?? $r['NUMERO_SERIAL'] ?? null,
                'numero_chasis' => $r['numero_chasis'] ?? $r['NUMERO_CHASIS'] ?? null,
                'kilometraje' => $r['kilometraje'] ?? $r['KILOMETRAJE'] ?? null,
                'combustible' => $r['combustible'] ?? $r['COMBUSTIBLE'] ?? null,
                'numero_puertas' => $r['numero_puertas'] ?? $r['NUMERO_PUERTAS'] ?? null,
                'numero_asientos' => $r['numero_asientos'] ?? $r['NUMERO_ASIENTOS'] ?? null,
            ];

            // Obtener nota_entrega para buscar todos los insumos del lote
            $notaEntrega = $retiroNormalized->nota_entrega;
            $insumosNormalizados = [];
            $cantidadTotal = 0;
            
            // Extraer el código de lote [LOTE-YYYYMMDD-HHMM] para buscar insumos del mismo lote
            $loteCode = null;
            if ($notaEntrega && preg_match('/\[LOTE-\d{8}-\d{4}\]/', $notaEntrega, $matches)) {
                $loteCode = $matches[0];
            }
            
            if ($loteCode) {
                // Obtener TODOS los insumos del mismo lote (buscar por código de lote)
                $insumosLote = DB::select("
                    SELECT 
                        r.id_movimiento_retiro,
                        r.cantidad,
                        r.nota_entrega as lote,
                        i.nombre_insumo,
                        ti.descripcion_tipo as tipo_insumo
                    FROM ALMACEN.RETIRO r
                    LEFT JOIN ALMACEN.INSUMOS i ON r.fk_id_insumo = i.id_insumo
                    LEFT JOIN ALMACEN.TIPOS_INSUMOS ti ON i.fk_id_tipo_insumo = ti.id_tipo_insumo
                    WHERE r.nota_entrega LIKE :lote_pattern
                    ORDER BY r.id_movimiento_retiro
                ", ['lote_pattern' => '%' . $loteCode . '%']);
                
                foreach ($insumosLote as $insumo) {
                    $ins = (array) $insumo;
                    $cantidad = $ins['cantidad'] ?? $ins['CANTIDAD'] ?? 0;
                    $cantidadTotal += $cantidad;
                    $insumosNormalizados[] = (object) [
                        'nombre_insumo' => $ins['nombre_insumo'] ?? $ins['NOMBRE_INSUMO'] ?? 'Sin nombre',
                        'cantidad' => $cantidad,
                        'lote' => $ins['lote'] ?? $ins['LOTE'] ?? $notaEntrega ?? 'N/A',
                        'tipo_insumo' => $ins['tipo_insumo'] ?? $ins['TIPO_INSUMO'] ?? 'N/A',
                    ];
                }
            }
            
            // Si no hay insumos en el lote, usar el insumo individual
            if (empty($insumosNormalizados)) {
                $cantidadTotal = $retiroNormalized->cantidad ?? 0;
                $insumosNormalizados[] = (object) [
                    'nombre_insumo' => $retiroNormalized->nombre_insumo ?? 'N/A',
                    'cantidad' => $cantidadTotal,
                    'lote' => $notaEntrega ?? 'N/A',
                    'tipo_insumo' => $retiroNormalized->tipo_insumo ?? 'N/A',
                ];
            }
            
            $retiroNormalized->cantidad_total = $cantidadTotal;

            $pdf = Pdf::loadView('pdf.retiro', [
                'retiro' => $retiroNormalized,
                'insumos' => $insumosNormalizados
            ]);
            
            // Configurar tamaño de página
            $pdf->setPaper('letter', 'portrait');
            
            // Nombre del archivo con fecha y hora
            $fechaHora = now()->format('Ymd_His');
            $filename = 'retiro_' . str_pad($id, 6, '0', STR_PAD_LEFT) . '_' . $fechaHora . '.pdf';
            
            return $pdf->download($filename);

        } catch (\Exception $e) {
            Log::error('Error al generar PDF del retiro: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al generar el PDF',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
