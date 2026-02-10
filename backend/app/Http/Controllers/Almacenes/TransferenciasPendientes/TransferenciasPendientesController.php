<?php

namespace App\Http\Controllers\Almacenes\TransferenciasPendientes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use App\Models\TransferenciasPendientes;

class TransferenciasPendientesController extends Controller
{
    /**
     * Listar todas las transferencias pendientes
     * Agrupa por código de lote (nota_entrega) para mostrar múltiples insumos juntos
     */
    public function index(Request $request)
    {
        try {
            // Obtener datos del usuario autenticado desde el JWT payload
            $jwtPayload = $request->attributes->get('jwt_payload');
            $userAlmacenId = $jwtPayload['almacen_id'] ?? null;
            $userInstitucionId = $jwtPayload['institucion_id'] ?? null;
            
            // Si tiene almacén, filtrar por almacén destino
            // Si NO tiene almacén pero tiene institución, filtrar por institución destino
            if (!$userAlmacenId && !$userInstitucionId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario sin almacén ni institución asignada'
                ], 403);
            }
            
            // Query dinámico según el tipo de usuario
            if ($userAlmacenId) {
                // Usuario con almacén (usuario normal)
                $whereClause = "t.fk_almacen_destino = :user_id";
                $bindParam = ['user_id' => $userAlmacenId];
            } else {
                // Usuario de institución (sin almacén asignado)
                $whereClause = "r.fk_id_institucion = :user_id";
                $bindParam = ['user_id' => $userInstitucionId];
            }
            
            // Transferencias agrupadas por código de lote (nota_entrega)
            $transferencias = DB::select("
                SELECT 
                    MIN(t.id_transferencia) as id_transferencia,
                    MIN(t.fk_id_retiro) as fk_id_retiro,
                    MIN(t.fk_almacen_origen) as fk_almacen_origen,
                    MIN(t.fk_almacen_destino) as fk_almacen_destino,
                    SUM(t.cantidad) as cantidad_total,
                    MIN(t.estado) as estado,
                    MIN(t.fecha_envio) as fecha_envio,
                    MIN(t.fecha_creacion) as fecha_creacion,
                    MIN(ao.nombre_almacen) as almacen_origen,
                    MIN(NVL(ad.nombre_almacen, 'Sin almacén asignado')) as almacen_destino,
                    LISTAGG(DISTINCT i.nombre_insumo, ', ') WITHIN GROUP (ORDER BY i.nombre_insumo) as nombre_insumo,
                    LISTAGG(DISTINCT t.cantidad || ' x ' || i.nombre_insumo, ' | ') WITHIN GROUP (ORDER BY i.nombre_insumo) as detalle_insumos,
                    COUNT(DISTINCT t.fk_id_insumo) as cantidad_insumos,
                    MIN(r.fecha_movimiento) as fecha_movimiento,
                    r.nota_entrega,
                    MIN(io.nombre_institucion) as institucion_origen,
                    MIN(NVL(id.nombre_institucion, inst_retiro.nombre_institucion)) as institucion_destino
                FROM ALMACEN.TRANSFERENCIAS_PENDIENTES t
                INNER JOIN ALMACEN.ALMACENES ao ON t.fk_almacen_origen = ao.id_almacen
                LEFT JOIN ALMACEN.ALMACENES ad ON t.fk_almacen_destino = ad.id_almacen
                INNER JOIN ALMACEN.INSUMOS i ON t.fk_id_insumo = i.id_insumo
                INNER JOIN ALMACEN.RETIRO r ON t.fk_id_retiro = r.id_movimiento_retiro
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN io ON ao.fk_id_institucion = io.id_institucion
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN id ON ad.fk_id_institucion = id.id_institucion
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN inst_retiro ON r.fk_id_institucion = inst_retiro.id_institucion
                WHERE $whereClause
                AND t.estado IN ('PENDIENTE', 'EN_TRANSITO')
                AND NOT EXISTS (
                    SELECT 1 FROM ALMACEN.HISTORIAL_MOVIMIENTOS h 
                    WHERE h.fk_id_transferencia = t.id_transferencia
                )
                GROUP BY r.nota_entrega
                ORDER BY MIN(t.fecha_creacion) DESC
            ", $bindParam);

            return response()->json([
                'success' => true,
                'data' => $transferencias
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener transferencias',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Listar transferencias por almacén destino (para el receptor)
     */
    public function porAlmacenDestino($almacenId)
    {
        try {
            $transferencias = DB::select("
                SELECT 
                    t.id_transferencia,
                    t.fk_id_retiro,
                    t.fk_almacen_origen,
                    t.fk_almacen_destino,
                    t.fk_id_insumo,
                    t.cantidad,
                    t.estado,
                    t.fecha_envio,
                    ao.nombre_almacen as almacen_origen,
                    i.nombre_insumo,
                    r.fecha_movimiento,
                    r.nota_entrega
                FROM ALMACEN.TRANSFERENCIAS_PENDIENTES t
                INNER JOIN ALMACEN.ALMACENES ao ON t.fk_almacen_origen = ao.id_almacen
                INNER JOIN ALMACEN.INSUMOS i ON t.fk_id_insumo = i.id_insumo
                INNER JOIN ALMACEN.RETIRO r ON t.fk_id_retiro = r.id_movimiento_retiro
                WHERE t.fk_almacen_destino = :almacen_id
                AND t.estado IN ('PENDIENTE', 'EN_TRANSITO')
                ORDER BY t.fecha_creacion DESC
            ", ['almacen_id' => $almacenId]);

            return response()->json([
                'success' => true,
                'data' => $transferencias
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener transferencias',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Listar transferencias por institución (para centros receptores)
     */
    public function porInstitucion($institucionId)
    {
        try {
            $transferencias = DB::select("
                SELECT 
                    t.id_transferencia,
                    t.fk_id_retiro,
                    t.fk_almacen_origen,
                    t.fk_almacen_destino,
                    t.fk_id_insumo,
                    t.cantidad,
                    t.estado,
                    t.fecha_envio,
                    t.fecha_creacion,
                    ao.nombre_almacen as almacen_origen,
                    i.nombre_insumo,
                    i.tipo_insumo,
                    r.fecha_movimiento,
                    r.nota_entrega,
                    r.observacion,
                    inst_origen.nombre_institucion as institucion_origen
                FROM ALMACEN.TRANSFERENCIAS_PENDIENTES t
                INNER JOIN ALMACEN.RETIRO r ON t.fk_id_retiro = r.id_movimiento_retiro
                INNER JOIN ALMACEN.INSUMOS i ON t.fk_id_insumo = i.id_insumo
                INNER JOIN ALMACEN.ALMACENES ao ON t.fk_almacen_origen = ao.id_almacen
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN inst_origen ON ao.fk_id_institucion = inst_origen.id_institucion
                WHERE r.fk_id_institucion = :institucion_id
                AND t.estado IN ('PENDIENTE', 'EN_TRANSITO')
                ORDER BY t.fecha_envio DESC
            ", ['institucion_id' => $institucionId]);

            return response()->json([
                'success' => true,
                'data' => $transferencias
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener transferencias',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Aprobar transferencia con inventario en una sola transacción (RECOMENDADO)
     * Realiza TODOS los cambios de forma atómica
     */
    public function aprobarConInventario(Request $request, $id)
    {
        \Log::info('===== INICIANDO APROBACIÓN DE TRANSFERENCIA =====', ['id' => $id]);
        
        DB::beginTransaction();
        try {
            $validator = Validator::make($request->all(), [
                'observacion' => 'nullable|string|max:1000',
                'fk_id_detalle_almacen' => 'nullable|integer',
            ]);

            if ($validator->fails()) {
                \Log::warning('Validación fallida', ['errors' => $validator->errors()]);
                return response()->json([
                    'success' => false,
                    'errors' => $validator->errors()
                ], 422);
            }

            $transferencia = TransferenciasPendientes::findOrFail($id);
            \Log::info('Transferencia encontrada', [
                'estado' => $transferencia->estado,
                'origen' => $transferencia->fk_almacen_origen,
                'destino' => $transferencia->fk_almacen_destino
            ]);

            // IMPORTANTE: Capturar TODOS los datos ANTES de modificar nada
            $datosTransferencia = [
                'id_transferencia' => $transferencia->id_transferencia,
                'fk_id_retiro' => $transferencia->fk_id_retiro,
                'fk_almacen_origen' => $transferencia->fk_almacen_origen,
                'fk_almacen_destino' => $transferencia->fk_almacen_destino,
                'fk_id_insumo' => $transferencia->fk_id_insumo,
                'cantidad' => $transferencia->cantidad,
                'fecha_envio' => $transferencia->fecha_envio,
                'fecha_creacion' => $transferencia->fecha_creacion,
            ];

            // Validar que no haya sido procesada antes (no esté en historial)
            $yaEnHistorial = DB::selectOne(
                "SELECT COUNT(*) as total FROM ALMACEN.HISTORIAL_MOVIMIENTOS WHERE fk_id_transferencia = ?",
                [$id]
            );

            if ($yaEnHistorial && $yaEnHistorial->total > 0) {
                \Log::warning('Transferencia ya procesada', ['id' => $id]);
                return response()->json([
                    'success' => false,
                    'message' => 'Esta transferencia ya fue procesada anteriormente'
                ], 400);
            }

            // Validar que la transferencia esté pendiente o en tránsito
            if (!in_array($transferencia->estado, ['PENDIENTE', 'EN_TRANSITO'])) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'La transferencia no puede ser aprobada en su estado actual: ' . $transferencia->estado
                ], 400);
            }

            // La transferencia puede tener fk_almacen_destino asignado desde la creación
            // Lo importante es que NO esté en estado APROBADA
            // (Si está APROBADA, ya fue procesada)

            // Obtener el retiro y la institución destino
            $retiro = DB::selectOne("
                SELECT fk_id_institucion 
                FROM ALMACEN.RETIRO 
                WHERE id_movimiento_retiro = ?
            ", [$transferencia->fk_id_retiro]);

            if (!$retiro) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Retiro no encontrado'
                ], 404);
            }

            // Si la transferencia ya tiene almacén destino, usarlo
            // Si no, buscar si existe almacén para la institución
            $almacenDestino = null;
            
            if ($transferencia->fk_almacen_destino) {
                // La transferencia ya tiene almacén destino asignado
                $almacenDestino = (object) [
                    'id_almacen' => $transferencia->fk_almacen_destino
                ];
            } else {
                // Buscar almacén para la institución
                $almacenDestino = DB::selectOne("
                    SELECT id_almacen 
                    FROM ALMACEN.ALMACENES 
                    WHERE fk_id_institucion = ? 
                    AND status = 'A'
                    AND ROWNUM = 1
                ", [$retiro->fk_id_institucion]);
            }

            // CASE A: Centro SÍ tiene almacén
            if ($almacenDestino) {
                // Verificar si el insumo ya existe en inventario destino
                $inventarioExiste = DB::selectOne("
                    SELECT cantidad 
                    FROM ALMACEN.INVENTARIO_ALMACEN 
                    WHERE fk_id_insumo = ? 
                    AND fk_id_almacen = ?
                ", [$transferencia->fk_id_insumo, $almacenDestino->id_almacen]);

                if ($inventarioExiste) {
                    // Actualizar cantidad
                    if ($request->fk_id_detalle_almacen) {
                        // Si se proporciona ubicación, actualizar también
                        DB::statement("
                            UPDATE ALMACEN.INVENTARIO_ALMACEN 
                            SET cantidad = cantidad + ?,
                                fk_id_detalle_almacen = ?,
                                fecha_modificacion = SYSDATE
                            WHERE fk_id_insumo = ? AND fk_id_almacen = ?
                        ", [
                            $transferencia->cantidad,
                            $request->fk_id_detalle_almacen,
                            $transferencia->fk_id_insumo,
                            $almacenDestino->id_almacen
                        ]);
                    } else {
                        // Sin ubicación, solo actualizar cantidad
                        DB::statement("
                            UPDATE ALMACEN.INVENTARIO_ALMACEN 
                            SET cantidad = cantidad + ?,
                                fecha_modificacion = SYSDATE
                            WHERE fk_id_insumo = ? AND fk_id_almacen = ?
                        ", [
                            $transferencia->cantidad,
                            $transferencia->fk_id_insumo,
                            $almacenDestino->id_almacen
                        ]);
                    }
                } else {
                    // Insertar nuevo registro usando datos de la transferencia
                    // Obtener la siguiente secuencia para ID
                    $nextId = DB::selectOne("SELECT NVL(MAX(ID_INVENTARIO), 0) + 1 as next_id FROM ALMACEN.INVENTARIO_ALMACEN")->next_id;
                    
                    // En una transferencia entre almacenes, el proveedor es NULL
                    // ya que no viene de un proveedor externo sino de otro almacén
                    DB::statement("
                        INSERT INTO ALMACEN.INVENTARIO_ALMACEN (
                            ID_INVENTARIO,
                            FK_ID_ALMACEN,
                            FK_ID_INSUMO,
                            FK_ID_DETALLE_ALMACEN,
                            FK_ID_PROVEEDOR,
                            CANTIDAD,
                            LOTE,
                            FECHA_VENCIMIENTO,
                            STATUS,
                            FECHA_CREACION,
                            FECHA_MODIFICACION
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'A', SYSDATE, SYSDATE)
                    ", [
                        $nextId,
                        $almacenDestino->id_almacen,
                        $transferencia->fk_id_insumo,
                        $request->fk_id_detalle_almacen ?? null,
                        null, // FK_ID_PROVEEDOR es NULL en transferencias (proviene de otro almacén, no de proveedor)
                        $transferencia->cantidad,
                        $transferencia->lote,
                        $transferencia->fecha_vencimiento
                    ]);
                }

                // Actualizar transferencia
                $observacion = $request->observacion ?? 'Mercancía recibida correctamente';
                
                $transferencia->update([
                    'estado' => 'APROBADA',
                    'fk_almacen_destino' => $almacenDestino->id_almacen,
                    'fecha_recepcion' => now(),
                    'observacion_receptor' => $observacion,
                    'fecha_modificacion' => now(),
                ]);

                // Actualizar el retiro a COMPLETADA y guardar la nota del receptor
                DB::statement("
                    UPDATE ALMACEN.RETIRO 
                    SET estado = 'COMPLETADA', 
                        nota_entrega = ?,
                        fecha_modificacion = SYSDATE 
                    WHERE id_movimiento_retiro = ?
                ", [$observacion, $transferencia->fk_id_retiro]);

                $mensaje = 'Transferencia aprobada e inventario actualizado';
                $tiene_almacen = true;
            } else {
                // CASE B: Centro NO tiene almacén configurado
                $observacion = $request->observacion ?? 'Mercancía recibida correctamente';
                
                $transferencia->update([
                    'estado' => 'APROBADA',
                    'fecha_recepcion' => now(),
                    'observacion_receptor' => $observacion,
                    'fecha_modificacion' => now(),
                ]);

                // Actualizar el retiro a COMPLETADA y guardar la nota del receptor
                DB::statement("
                    UPDATE ALMACEN.RETIRO 
                    SET estado = 'COMPLETADA',
                        nota_entrega = ?,
                        fecha_modificacion = SYSDATE 
                    WHERE id_movimiento_retiro = ?
                ", [$observacion, $transferencia->fk_id_retiro]);

                $mensaje = 'Transferencia aprobada. Configure almacén para agregar al inventario';
                $tiene_almacen = false;
            }

            // Mover a historial permanente
            \Log::info('Insertando en historial', ['transferencia_id' => $datosTransferencia['id_transferencia']]);
            
            // Obtener nota de entrega del retiro
            try {
                $notaRetiro = DB::selectOne("SELECT nota_entrega FROM ALMACEN.RETIRO WHERE id_movimiento_retiro = ?", [$datosTransferencia['fk_id_retiro']]);
                $notaEntrega = $notaRetiro ? $notaRetiro->nota_entrega : null;
            } catch (\Exception $e) {
                \Log::warning('No se pudo obtener nota_entrega', ['error' => $e->getMessage()]);
                $notaEntrega = null;
            }
            
            try {
                $insertResult = DB::statement("
                    INSERT INTO ALMACEN.HISTORIAL_MOVIMIENTOS (
                        ID_HISTORIAL,
                        FK_ID_TRANSFERENCIA,
                        FK_ID_RETIRO,
                        FK_ALMACEN_ORIGEN,
                        FK_ALMACEN_DESTINO,
                        FK_ID_INSUMO,
                        CANTIDAD,
                        TIPO_MOVIMIENTO,
                        ESTADO,
                        FECHA_ENVIO,
                        FECHA_RECEPCION,
                        FECHA_APROBACION,
                        OBSERVACION_RECEPTOR,
                        NOTA_ENTREGA,
                        FECHA_CREACION,
                        FECHA_MODIFICACION
                    ) VALUES (ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS.NEXTVAL, ?, ?, ?, ?, ?, ?, 'ENVIADA', 'APROBADA', ?, ?, SYSTIMESTAMP, ?, ?, ?, SYSTIMESTAMP)
                ", [
                    $datosTransferencia['id_transferencia'],
                    $datosTransferencia['fk_id_retiro'],
                    $datosTransferencia['fk_almacen_origen'],
                    $datosTransferencia['fk_almacen_destino'],
                    $datosTransferencia['fk_id_insumo'],
                    $datosTransferencia['cantidad'],
                    $datosTransferencia['fecha_envio'],
                    now(),
                    $observacion,
                    $notaEntrega,
                    $datosTransferencia['fecha_creacion']
                ]);
                \Log::info('Insertado en historial exitosamente', ['result' => $insertResult]);
            } catch (\Exception $historialError) {
                \Log::error('ERROR CRÍTICO al insertar en historial', [
                    'error' => $historialError->getMessage(),
                    'trace' => $historialError->getTraceAsString(),
                    'datos' => $datosTransferencia,
                    'observacion' => $observacion,
                    'nota_entrega' => $notaEntrega
                ]);
                throw $historialError;
            }

            // Eliminar de TRANSFERENCIAS_PENDIENTES (ya está en historial permanente)
            \Log::info('Eliminando de TRANSFERENCIAS_PENDIENTES', ['id' => $id]);
            DB::statement("DELETE FROM ALMACEN.TRANSFERENCIAS_PENDIENTES WHERE id_transferencia = ?", [$id]);
            \Log::info('Eliminado de TRANSFERENCIAS_PENDIENTES exitosamente');

            DB::commit();
            \Log::info('===== APROBACIÓN COMPLETADA EXITOSAMENTE =====');

            return response()->json([
                'success' => true,
                'message' => $mensaje,
                'tiene_almacen' => $tiene_almacen
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error en TransferenciasPendientes@aprobarConInventario: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al procesar transferencia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Aprobar transferencia (DEPRECATED - Solo mantener para compatibilidad)
     * USAR aprobarConInventario() EN SU LUGAR
     */
    public function aprobar(Request $request, $id)
    {
        // Redirigir al nuevo método
        return $this->aprobarConInventario($request, $id);
    }

    /**
     * Rechazar transferencia (devolver al almacén origen)
     */
    public function rechazar(Request $request, $id)
    {
        \Log::info('===== INICIANDO RECHAZO DE TRANSFERENCIA =====', ['id' => $id]);
        
        DB::beginTransaction();
        try {
            $transferencia = TransferenciasPendientes::findOrFail($id);
            \Log::info('Transferencia encontrada', ['estado' => $transferencia->estado]);

            // IMPORTANTE: Capturar TODOS los datos ANTES de modificar nada
            $datosTransferencia = [
                'id_transferencia' => $transferencia->id_transferencia,
                'fk_id_retiro' => $transferencia->fk_id_retiro,
                'fk_almacen_origen' => $transferencia->fk_almacen_origen,
                'fk_almacen_destino' => $transferencia->fk_almacen_destino,
                'fk_id_insumo' => $transferencia->fk_id_insumo,
                'cantidad' => $transferencia->cantidad,
                'fecha_envio' => $transferencia->fecha_envio,
                'fecha_creacion' => $transferencia->fecha_creacion,
            ];

            // Validar que no haya sido procesada antes (no esté en historial)
            $yaEnHistorial = DB::selectOne(
                "SELECT COUNT(*) as total FROM ALMACEN.HISTORIAL_MOVIMIENTOS WHERE fk_id_transferencia = ?",
                [$id]
            );

            if ($yaEnHistorial && $yaEnHistorial->total > 0) {
                \Log::warning('Transferencia ya procesada', ['id' => $id]);
                return response()->json([
                    'success' => false,
                    'message' => 'Esta transferencia ya fue procesada anteriormente'
                ], 400);
            }

            if (!in_array($transferencia->estado, ['PENDIENTE', 'EN_TRANSITO'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'La transferencia no puede ser rechazada'
                ], 400);
            }

            // Verificar si el insumo existe en el inventario origen
            $inventarioExiste = DB::selectOne("
                SELECT cantidad 
                FROM ALMACEN.INVENTARIO_ALMACEN 
                WHERE fk_id_insumo = ? 
                AND fk_id_almacen = ?
            ", [$transferencia->fk_id_insumo, $transferencia->fk_almacen_origen]);

            if ($inventarioExiste) {
                // Devolver la cantidad al inventario origen
                DB::statement("
                    UPDATE ALMACEN.INVENTARIO_ALMACEN 
                    SET cantidad = cantidad + ?
                    WHERE fk_id_insumo = ? AND fk_id_almacen = ?
                ", [$transferencia->cantidad, $transferencia->fk_id_insumo, $transferencia->fk_almacen_origen]);
            } else {
                // Si no existe, crear el registro
                DB::statement("
                    INSERT INTO ALMACEN.INVENTARIO_ALMACEN (
                        fk_id_almacen,
                        fk_id_insumo,
                        cantidad,
                        fecha_creacion,
                        fecha_modificacion
                    ) VALUES (?, ?, ?, SYSDATE, SYSDATE)
                ", [$transferencia->fk_almacen_origen, $transferencia->fk_id_insumo, $transferencia->cantidad]);
            }

            $transferencia->update([
                'estado' => 'RECHAZADA',
                'fecha_recepcion' => now(),
                'observacion_receptor' => $request->observacion ?? 'Rechazado',
                'fecha_modificacion' => now(),
            ]);

            // Actualizar el retiro a RECHAZADA también
            DB::statement("
                UPDATE ALMACEN.RETIRO 
                SET estado = 'RECHAZADA', 
                    nota_entrega = ?,
                    fecha_modificacion = SYSDATE 
                WHERE id_movimiento_retiro = ?
            ", [($request->observacion ?? 'Rechazado'), $transferencia->fk_id_retiro]);

            // Mover a historial permanente
            \Log::info('Insertando transferencia rechazada en historial', ['transferencia_id' => $datosTransferencia['id_transferencia']]);
            
            // Obtener nota de entrega del retiro
            $notaEntrega = DB::selectOne("SELECT nota_entrega FROM ALMACEN.RETIRO WHERE id_movimiento_retiro = ?", [$datosTransferencia['fk_id_retiro']])->nota_entrega ?? null;
            
            DB::statement("
                INSERT INTO ALMACEN.HISTORIAL_MOVIMIENTOS (
                    ID_HISTORIAL,
                    FK_ID_TRANSFERENCIA,
                    FK_ID_RETIRO,
                    FK_ALMACEN_ORIGEN,
                    FK_ALMACEN_DESTINO,
                    FK_ID_INSUMO,
                    CANTIDAD,
                    TIPO_MOVIMIENTO,
                    ESTADO,
                    FECHA_ENVIO,
                    FECHA_RECEPCION,
                    FECHA_APROBACION,
                    OBSERVACION_RECEPTOR,
                    NOTA_ENTREGA,
                    FECHA_CREACION,
                    FECHA_MODIFICACION
                ) VALUES (ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS.NEXTVAL, ?, ?, ?, ?, ?, ?, 'ENVIADA', 'RECHAZADA', ?, ?, SYSTIMESTAMP, ?, ?, ?, SYSTIMESTAMP)
            ", [
                $datosTransferencia['id_transferencia'],
                $datosTransferencia['fk_id_retiro'],
                $datosTransferencia['fk_almacen_origen'],
                $datosTransferencia['fk_almacen_destino'],
                $datosTransferencia['fk_id_insumo'],
                $datosTransferencia['cantidad'],
                $datosTransferencia['fecha_envio'],
                now(),
                $request->observacion ?? 'Rechazado',
                $notaEntrega,
                $datosTransferencia['fecha_creacion']
            ]);
            \Log::info('Insertado en historial exitosamente');

            // Eliminar de TRANSFERENCIAS_PENDIENTES (ya está en historial permanente)
            \Log::info('Eliminando de TRANSFERENCIAS_PENDIENTES', ['id' => $id]);
            DB::statement("DELETE FROM ALMACEN.TRANSFERENCIAS_PENDIENTES WHERE id_transferencia = ?", [$id]);
            \Log::info('Eliminado de TRANSFERENCIAS_PENDIENTES exitosamente');

            DB::commit();
            \Log::info('===== RECHAZO COMPLETADO EXITOSAMENTE =====');

            return response()->json([
                'success' => true,
                'message' => 'Transferencia rechazada, mercancía devuelta al almacén origen'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al rechazar transferencia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Agregar inventario desde transferencias aprobadas (para centros que configuraron almacén después)
     */
    public function agregarInventario(Request $request)
    {
        DB::beginTransaction();
        try {
            $validator = Validator::make($request->all(), [
                'id_transferencia' => 'required|integer',
                'fk_id_detalle_almacen' => 'nullable|integer',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'errors' => $validator->errors()
                ], 422);
            }

            $transferencia = TransferenciasPendientes::findOrFail($request->id_transferencia);

            // Verificar que está aprobada y sin almacén destino
            if ($transferencia->estado !== 'APROBADA') {
                return response()->json([
                    'success' => false,
                    'message' => 'La transferencia debe estar aprobada'
                ], 400);
            }

            if ($transferencia->fk_almacen_destino) {
                return response()->json([
                    'success' => false,
                    'message' => 'Esta transferencia ya fue agregada al inventario'
                ], 400);
            }

            // Obtener el retiro para saber la institución
            $retiro = DB::selectOne("
                SELECT fk_id_institucion 
                FROM ALMACEN.RETIRO 
                WHERE id_movimiento_retiro = ?
            ", [$transferencia->fk_id_retiro]);

            // Obtener el almacén de la institución
            $almacenDestino = DB::selectOne("
                SELECT id_almacen 
                FROM ALMACEN.ALMACENES 
                WHERE fk_id_institucion = ? 
                AND status = 'A'
                AND ROWNUM = 1
            ", [$retiro->fk_id_institucion]);

            if (!$almacenDestino) {
                return response()->json([
                    'success' => false,
                    'message' => 'Debe configurar un almacén para su institución primero'
                ], 400);
            }

            // Verificar si ya existe el insumo en inventario
            $inventarioExiste = DB::selectOne("
                SELECT cantidad 
                FROM ALMACEN.INVENTARIO_ALMACEN 
                WHERE fk_id_insumo = ? 
                AND fk_id_almacen = ?
            ", [$transferencia->fk_id_insumo, $almacenDestino->id_almacen]);

            if ($inventarioExiste) {
                // Actualizar cantidad
                DB::statement("
                    UPDATE ALMACEN.INVENTARIO_ALMACEN 
                    SET cantidad = cantidad + ?,
                        fk_id_detalle_almacen = ?,
                        fecha_modificacion = SYSDATE
                    WHERE fk_id_insumo = ? AND fk_id_almacen = ?
                ", [
                    $transferencia->cantidad, 
                    $request->fk_id_detalle_almacen,
                    $transferencia->fk_id_insumo, 
                    $almacenDestino->id_almacen
                ]);
            } else {
                // Insertar nuevo
                DB::statement("
                    INSERT INTO ALMACEN.INVENTARIO_ALMACEN (
                        fk_id_almacen,
                        fk_id_insumo,
                        fk_id_detalle_almacen,
                        cantidad,
                        fecha_creacion,
                        fecha_modificacion
                    ) VALUES (?, ?, ?, ?, SYSDATE, SYSDATE)
                ", [
                    $almacenDestino->id_almacen,
                    $transferencia->fk_id_insumo,
                    $request->fk_id_detalle_almacen,
                    $transferencia->cantidad
                ]);
            }

            // Actualizar transferencia
            $transferencia->update([
                'fk_almacen_destino' => $almacenDestino->id_almacen,
                'observacion_receptor' => ($transferencia->observacion_receptor ?? '') . ' - Inventario agregado manualmente',
                'fecha_modificacion' => now(),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Inventario agregado exitosamente'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al agregar inventario',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Aprobar un lote completo de transferencias
     * Procesa todas las transferencias con el mismo código de lote (nota_entrega)
     */
    public function aprobarLote(Request $request)
    {
        \Log::info('===== INICIANDO APROBACIÓN DE LOTE =====', ['nota_entrega' => $request->nota_entrega]);
        
        DB::beginTransaction();
        try {
            $validator = Validator::make($request->all(), [
                'nota_entrega' => 'required|string',
                'observacion' => 'nullable|string|max:1000',
                'fk_id_detalle_almacen' => 'nullable|integer',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'errors' => $validator->errors()
                ], 422);
            }

            $notaEntrega = $request->nota_entrega;
            $observacion = $request->observacion ?? 'Lote recibido correctamente';
            $fkIdDetalleAlmacen = $request->fk_id_detalle_almacen;

            // Obtener TODAS las transferencias del lote
            $transferencias = DB::select("
                SELECT 
                    t.id_transferencia,
                    t.fk_id_retiro,
                    t.fk_almacen_origen,
                    t.fk_almacen_destino,
                    t.fk_id_insumo,
                    t.cantidad,
                    t.estado,
                    t.fecha_envio,
                    t.fecha_creacion,
                    t.lote,
                    t.fecha_vencimiento,
                    r.fk_id_institucion
                FROM ALMACEN.TRANSFERENCIAS_PENDIENTES t
                INNER JOIN ALMACEN.RETIRO r ON t.fk_id_retiro = r.id_movimiento_retiro
                WHERE r.nota_entrega = :nota_entrega
                AND t.estado IN ('PENDIENTE', 'EN_TRANSITO')
            ", ['nota_entrega' => $notaEntrega]);

            if (empty($transferencias)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontraron transferencias pendientes para este lote'
                ], 404);
            }

            \Log::info('Transferencias encontradas en lote', ['cantidad' => count($transferencias)]);

            // Obtener almacén destino (usar el de la primera transferencia o buscar por institución)
            $primeraTransferencia = $transferencias[0];
            $almacenDestinoId = $primeraTransferencia->fk_almacen_destino;
            
            if (!$almacenDestinoId) {
                // Buscar almacén para la institución destino
                $almacenDestino = DB::selectOne("
                    SELECT id_almacen 
                    FROM ALMACEN.ALMACENES 
                    WHERE fk_id_institucion = ? 
                    AND status = 'A'
                    AND ROWNUM = 1
                ", [$primeraTransferencia->fk_id_institucion]);
                
                $almacenDestinoId = $almacenDestino ? $almacenDestino->id_almacen : null;
            }

            $tieneAlmacen = !is_null($almacenDestinoId);
            $insumosActualizados = 0;
            $retiroId = $primeraTransferencia->fk_id_retiro;

            // Procesar cada transferencia del lote
            foreach ($transferencias as $transferencia) {
                // Validar que no haya sido procesada antes
                $yaEnHistorial = DB::selectOne(
                    "SELECT COUNT(*) as total FROM ALMACEN.HISTORIAL_MOVIMIENTOS WHERE fk_id_transferencia = ?",
                    [$transferencia->id_transferencia]
                );

                if ($yaEnHistorial && $yaEnHistorial->total > 0) {
                    \Log::warning('Transferencia ya procesada, saltando', ['id' => $transferencia->id_transferencia]);
                    continue;
                }

                // Si tiene almacén, agregar al inventario
                if ($tieneAlmacen) {
                    $inventarioExiste = DB::selectOne("
                        SELECT cantidad 
                        FROM ALMACEN.INVENTARIO_ALMACEN 
                        WHERE fk_id_insumo = ? 
                        AND fk_id_almacen = ?
                    ", [$transferencia->fk_id_insumo, $almacenDestinoId]);

                    if ($inventarioExiste) {
                        DB::statement("
                            UPDATE ALMACEN.INVENTARIO_ALMACEN 
                            SET cantidad = cantidad + ?,
                                fecha_modificacion = SYSDATE
                            WHERE fk_id_insumo = ? AND fk_id_almacen = ?
                        ", [
                            $transferencia->cantidad,
                            $transferencia->fk_id_insumo,
                            $almacenDestinoId
                        ]);
                    } else {
                        $nextId = DB::selectOne("SELECT NVL(MAX(ID_INVENTARIO), 0) + 1 as next_id FROM ALMACEN.INVENTARIO_ALMACEN")->next_id;
                        DB::statement("
                            INSERT INTO ALMACEN.INVENTARIO_ALMACEN (
                                ID_INVENTARIO, FK_ID_ALMACEN, FK_ID_INSUMO, FK_ID_PROVEEDOR,
                                FK_ID_DETALLE_ALMACEN, CANTIDAD, LOTE, FECHA_VENCIMIENTO, STATUS, FECHA_CREACION, FECHA_MODIFICACION
                            ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, 'A', SYSDATE, SYSDATE)
                        ", [
                            $nextId,
                            $almacenDestinoId,
                            $transferencia->fk_id_insumo,
                            $fkIdDetalleAlmacen,
                            $transferencia->cantidad,
                            $transferencia->lote,
                            $transferencia->fecha_vencimiento
                        ]);
                    }
                }

                // Insertar en historial permanente (una entrada por insumo)
                DB::statement("
                    INSERT INTO ALMACEN.HISTORIAL_MOVIMIENTOS (
                        ID_HISTORIAL, FK_ID_TRANSFERENCIA, FK_ID_RETIRO, FK_ALMACEN_ORIGEN, FK_ALMACEN_DESTINO,
                        FK_ID_INSUMO, CANTIDAD, TIPO_MOVIMIENTO, ESTADO,
                        FECHA_ENVIO, FECHA_RECEPCION, FECHA_APROBACION, OBSERVACION_RECEPTOR,
                        NOTA_ENTREGA, FECHA_CREACION, FECHA_MODIFICACION
                    ) VALUES (ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS.NEXTVAL, ?, ?, ?, ?, ?, ?, 'ENVIADA', 'APROBADA', ?, ?, SYSTIMESTAMP, ?, ?, ?, SYSTIMESTAMP)
                ", [
                    $transferencia->id_transferencia,
                    $transferencia->fk_id_retiro,
                    $transferencia->fk_almacen_origen,
                    $tieneAlmacen ? $almacenDestinoId : $transferencia->fk_almacen_destino,
                    $transferencia->fk_id_insumo,
                    $transferencia->cantidad,
                    $transferencia->fecha_envio,
                    now(),
                    $observacion,
                    $notaEntrega,
                    $transferencia->fecha_creacion
                ]);

                // Eliminar de TRANSFERENCIAS_PENDIENTES
                DB::statement("DELETE FROM ALMACEN.TRANSFERENCIAS_PENDIENTES WHERE id_transferencia = ?", 
                    [$transferencia->id_transferencia]);

                $insumosActualizados++;
            }

            // Actualizar el retiro a COMPLETADA
            DB::statement("
                UPDATE ALMACEN.RETIRO 
                SET estado = 'COMPLETADA',
                    fecha_modificacion = SYSDATE 
                WHERE id_movimiento_retiro = ?
            ", [$retiroId]);

            DB::commit();
            \Log::info('===== LOTE APROBADO EXITOSAMENTE =====', [
                'insumos_procesados' => $insumosActualizados,
                'tiene_almacen' => $tieneAlmacen
            ]);

            return response()->json([
                'success' => true,
                'message' => "Lote aprobado correctamente. {$insumosActualizados} insumo(s) procesado(s).",
                'tiene_almacen' => $tieneAlmacen,
                'insumos_procesados' => $insumosActualizados
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Error en aprobarLote: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al aprobar el lote',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Rechazar un lote completo de transferencias
     * Devuelve todos los insumos del lote al almacén origen
     */
    public function rechazarLote(Request $request)
    {
        \Log::info('===== INICIANDO RECHAZO DE LOTE =====', ['nota_entrega' => $request->nota_entrega]);
        
        DB::beginTransaction();
        try {
            $validator = Validator::make($request->all(), [
                'nota_entrega' => 'required|string',
                'observacion' => 'nullable|string|max:1000',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'errors' => $validator->errors()
                ], 422);
            }

            $notaEntrega = $request->nota_entrega;
            $observacion = $request->observacion ?? 'Lote rechazado';

            // Obtener TODAS las transferencias del lote
            $transferencias = DB::select("
                SELECT 
                    t.id_transferencia,
                    t.fk_id_retiro,
                    t.fk_almacen_origen,
                    t.fk_almacen_destino,
                    t.fk_id_insumo,
                    t.cantidad,
                    t.estado,
                    t.fecha_envio,
                    t.fecha_creacion
                FROM ALMACEN.TRANSFERENCIAS_PENDIENTES t
                INNER JOIN ALMACEN.RETIRO r ON t.fk_id_retiro = r.id_movimiento_retiro
                WHERE r.nota_entrega = :nota_entrega
                AND t.estado IN ('PENDIENTE', 'EN_TRANSITO')
            ", ['nota_entrega' => $notaEntrega]);

            if (empty($transferencias)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontraron transferencias pendientes para este lote'
                ], 404);
            }

            \Log::info('Transferencias encontradas en lote para rechazar', ['cantidad' => count($transferencias)]);

            $insumosDevueltos = 0;
            $retiroId = $transferencias[0]->fk_id_retiro;

            // Procesar cada transferencia del lote
            foreach ($transferencias as $transferencia) {
                // Validar que no haya sido procesada antes
                $yaEnHistorial = DB::selectOne(
                    "SELECT COUNT(*) as total FROM ALMACEN.HISTORIAL_MOVIMIENTOS WHERE fk_id_transferencia = ?",
                    [$transferencia->id_transferencia]
                );

                if ($yaEnHistorial && $yaEnHistorial->total > 0) {
                    \Log::warning('Transferencia ya procesada, saltando', ['id' => $transferencia->id_transferencia]);
                    continue;
                }

                // Devolver al inventario origen
                $inventarioExiste = DB::selectOne("
                    SELECT cantidad 
                    FROM ALMACEN.INVENTARIO_ALMACEN 
                    WHERE fk_id_insumo = ? 
                    AND fk_id_almacen = ?
                ", [$transferencia->fk_id_insumo, $transferencia->fk_almacen_origen]);

                if ($inventarioExiste) {
                    DB::statement("
                        UPDATE ALMACEN.INVENTARIO_ALMACEN 
                        SET cantidad = cantidad + ?
                        WHERE fk_id_insumo = ? AND fk_id_almacen = ?
                    ", [$transferencia->cantidad, $transferencia->fk_id_insumo, $transferencia->fk_almacen_origen]);
                } else {
                    DB::statement("
                        INSERT INTO ALMACEN.INVENTARIO_ALMACEN (
                            fk_id_almacen, fk_id_insumo, cantidad, fecha_creacion, fecha_modificacion
                        ) VALUES (?, ?, ?, SYSDATE, SYSDATE)
                    ", [$transferencia->fk_almacen_origen, $transferencia->fk_id_insumo, $transferencia->cantidad]);
                }

                // Insertar en historial permanente (una entrada por insumo)
                DB::statement("
                    INSERT INTO ALMACEN.HISTORIAL_MOVIMIENTOS (
                        ID_HISTORIAL, FK_ID_TRANSFERENCIA, FK_ID_RETIRO, FK_ALMACEN_ORIGEN, FK_ALMACEN_DESTINO,
                        FK_ID_INSUMO, CANTIDAD, TIPO_MOVIMIENTO, ESTADO,
                        FECHA_ENVIO, FECHA_RECEPCION, FECHA_APROBACION, OBSERVACION_RECEPTOR,
                        NOTA_ENTREGA, FECHA_CREACION, FECHA_MODIFICACION
                    ) VALUES (ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS.NEXTVAL, ?, ?, ?, ?, ?, ?, 'ENVIADA', 'RECHAZADA', ?, ?, SYSTIMESTAMP, ?, ?, ?, SYSTIMESTAMP)
                ", [
                    $transferencia->id_transferencia,
                    $transferencia->fk_id_retiro,
                    $transferencia->fk_almacen_origen,
                    $transferencia->fk_almacen_destino,
                    $transferencia->fk_id_insumo,
                    $transferencia->cantidad,
                    $transferencia->fecha_envio,
                    now(),
                    $observacion,
                    $notaEntrega,
                    $transferencia->fecha_creacion
                ]);

                // Eliminar de TRANSFERENCIAS_PENDIENTES
                DB::statement("DELETE FROM ALMACEN.TRANSFERENCIAS_PENDIENTES WHERE id_transferencia = ?", 
                    [$transferencia->id_transferencia]);

                $insumosDevueltos++;
            }

            // Actualizar el retiro a RECHAZADA
            DB::statement("
                UPDATE ALMACEN.RETIRO 
                SET estado = 'RECHAZADA',
                    nota_entrega = ?,
                    fecha_modificacion = SYSDATE 
                WHERE id_movimiento_retiro = ?
            ", [$observacion, $retiroId]);

            DB::commit();
            \Log::info('===== LOTE RECHAZADO EXITOSAMENTE =====', ['insumos_devueltos' => $insumosDevueltos]);

            return response()->json([
                'success' => true,
                'message' => "Lote rechazado. {$insumosDevueltos} insumo(s) devuelto(s) al almacén origen.",
                'insumos_devueltos' => $insumosDevueltos
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Error en rechazarLote: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al rechazar el lote',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
