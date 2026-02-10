<?php

namespace App\Http\Controllers\Almacenes\RetirosAlmacenes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

/**
 * Controlador para retiros dinámicos de insumos
 * Sistema de selección múltiple con cantidades personalizadas
 */
class RetirosDinamicosController extends Controller
{
    /**
     * Obtener insumos disponibles para retiro con su inventario
     * Filtrado por almacén del usuario logueado
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getInsumosDisponibles(Request $request)
    {
        try {
            // Validar parámetros de entrada
            $validator = Validator::make($request->all(), [
                'almacen_id' => 'required|integer|exists:ALMACEN.ALMACENES,ID_ALMACEN'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Parámetros inválidos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $almacenId = $request->query('almacen_id');

            // Obtener insumos con su inventario disponible
            $insumos = DB::connection('oracle')->select("
                SELECT 
                    i.id_insumo,
                    i.nombre_insumo,
                    i.descripcion,
                    i.codigo_insumo,
                    ti.nombre_tipo_insumo,
                    COALESCE(SUM(inv.cantidad), 0) as cantidad_disponible,
                    i.unidad_medida,
                    i.peso,
                    i.volumen
                FROM ALMACEN.INSUMOS i
                LEFT JOIN ALMACEN.TIPOS_INSUMOS ti ON i.fk_id_tipo_insumo = ti.id_tipo_insumo
                LEFT JOIN ALMACEN.INVENTARIO_ALMACEN inv ON i.id_insumo = inv.fk_id_insumo 
                    AND inv.fk_id_almacen = :almacen_id
                WHERE i.status = 'A'
                GROUP BY 
                    i.id_insumo,
                    i.nombre_insumo,
                    i.descripcion,
                    i.codigo_insumo,
                    ti.nombre_tipo_insumo,
                    i.unidad_medida,
                    i.peso,
                    i.volumen
                HAVING COALESCE(SUM(inv.cantidad), 0) > 0
                ORDER BY i.nombre_insumo
            ", ['almacen_id' => $almacenId]);

            return response()->json([
                'success' => true,
                'data' => $insumos
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getInsumosDisponibles: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener insumos disponibles',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener almacenes de destino según el rol del usuario
     * Rol 3: Almacenes de instituciones
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getAlmacenesDestino(Request $request)
    {
        try {
            // Validar parámetros de entrada
            $validator = Validator::make($request->all(), [
                'almacen_origen_id' => 'required|integer|exists:ALMACEN.ALMACENES,ID_ALMACEN'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Parámetros inválidos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $almacenOrigenId = $request->query('almacen_origen_id');

            // Obtener almacenes de instituciones como destino
            $almacenes = DB::connection('oracle')->select("
                SELECT 
                    a.id_almacen,
                    a.nombre_almacen,
                    a.codigo_almacen,
                    inst.id_institucion,
                    inst.nombre_institucion,
                    inst.tipo as tipo_institucion
                FROM ALMACEN.ALMACENES a
                INNER JOIN ALMACEN.INSTITUCIONES_ALMACEN inst ON a.fk_id_institucion = inst.id_institucion
                WHERE a.status = 'A'
                AND a.id_almacen != :almacen_origen_id
                ORDER BY inst.nombre_institucion, a.nombre_almacen
            ", ['almacen_origen_id' => $almacenOrigenId]);

            return response()->json([
                'success' => true,
                'data' => $almacenes
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getAlmacenesDestino: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener almacenes de destino',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener farmacias de destino según la institución del usuario
     * Rol 4: Farmacias de la misma institución
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getFarmaciasDestino(Request $request)
    {
        try {
            // Validar parámetros de entrada
            $validator = Validator::make($request->all(), [
                'institucion_id' => 'required|integer'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Parámetros inválidos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $institucionId = $request->query('institucion_id');
            
            // Verificar que la institución existe
            $institucionExists = DB::connection('oracle')->selectOne("
                SELECT COUNT(*) as count 
                FROM ALMACEN.INSTITUCIONES_ALMACEN 
                WHERE ID_INSTITUCION = :id
            ", ['id' => $institucionId]);
            
            if ($institucionExists->count == 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Institución no encontrada'
                ], 404);
            }

            // Obtener farmacias de la institución
            $farmacias = DB::connection('oracle')->select("
                SELECT 
                    f.ID_FARMACIA,
                    f.NOMBRE_FARMACIA,
                    f.CODIGO_FARMACIA,
                    f.DIRECCION,
                    f.TELEFONO,
                    af.ID_ALMACEN_FARMACIA,
                    af.NOMBRE_ALMACEN as ALMACEN_FARMACIA_NOMBRE
                FROM ALMACEN.FARMACIAS f
                LEFT JOIN ALMACEN.ALMACENES_FARMACIA af ON f.ID_FARMACIA = af.FK_ID_FARMACIA AND af.STATUS = 'A'
                WHERE f.FK_ID_INSTITUCION = :institucion_id
                AND f.STATUS = 'A'
                ORDER BY f.NOMBRE_FARMACIA
            ", ['institucion_id' => $institucionId]);

            return response()->json([
                'success' => true,
                'data' => $farmacias
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getFarmaciasDestino: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener farmacias de destino',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Crear retiro dinámico con múltiples insumos
     * Para Rol 3: Almacén → Institución
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function crearRetiroAlmacen(Request $request)
    {
        // Validación completa de datos
        $validator = Validator::make($request->all(), [
            'almacen_origen_id' => 'required|integer|exists:ALMACEN.ALMACENES,ID_ALMACEN',
            'almacen_destino_id' => 'required|integer|exists:ALMACEN.ALMACENES,ID_ALMACEN|different:almacen_origen_id',
            'insumos' => 'required|array|min:1|max:50',
            'insumos.*.id_insumo' => 'required|integer|exists:ALMACEN.INSUMOS,ID_INSUMO',
            'insumos.*.cantidad' => 'required|integer|min:1|max:999999',
            'observacion' => 'nullable|string|max:500',
        ], [
            'almacen_destino_id.different' => 'El almacén de destino debe ser diferente al de origen',
            'insumos.max' => 'No se pueden procesar más de 50 insumos a la vez',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::connection('oracle')->beginTransaction();
        try {
            $almacenOrigenId = $request->almacen_origen_id;
            $almacenDestinoId = $request->almacen_destino_id;
            $insumos = $request->insumos;
            $observacion = $request->observacion;

            // Obtener institución del almacén destino
            $almacenDestino = DB::connection('oracle')->selectOne("
                SELECT fk_id_institucion 
                FROM ALMACEN.ALMACENES 
                WHERE id_almacen = :id
            ", ['id' => $almacenDestinoId]);

            if (!$almacenDestino) {
                throw new \Exception('Almacén de destino no encontrado');
            }

            $retiros = [];

            // Crear un retiro por cada insumo
            foreach ($insumos as $insumoData) {
                $idInsumo = $insumoData['id_insumo'];
                $cantidad = $insumoData['cantidad'];

                // Verificar inventario disponible
                $inventario = DB::connection('oracle')->selectOne("
                    SELECT COALESCE(SUM(cantidad), 0) as disponible
                    FROM ALMACEN.INVENTARIO_ALMACEN
                    WHERE fk_id_insumo = :id_insumo
                    AND fk_id_almacen = :almacen_id
                ", [
                    'id_insumo' => $idInsumo,
                    'almacen_id' => $almacenOrigenId
                ]);

                if (!$inventario || $inventario->disponible < $cantidad) {
                    throw new \Exception("Inventario insuficiente para el insumo ID: $idInsumo");
                }

                // Obtener nuevo ID para retiro
                $newId = DB::connection('oracle')->selectOne("SELECT ALMACEN.SEQ_RETIRO.NEXTVAL AS id FROM DUAL")->id;

                // Insertar retiro
                DB::connection('oracle')->insert("
                    INSERT INTO ALMACEN.RETIRO (
                        id_movimiento_retiro,
                        cantidad,
                        fecha_movimiento,
                        observacion,
                        estado,
                        fk_id_insumo,
                        fk_id_institucion,
                        va_a_centro,
                        fecha_creacion
                    ) VALUES (
                        :id_movimiento,
                        :cantidad,
                        SYSDATE,
                        :observacion,
                        'PENDIENTE',
                        :fk_id_insumo,
                        :fk_id_institucion,
                        1,
                        SYSDATE
                    )
                ", [
                    'id_movimiento' => $newId,
                    'cantidad' => $cantidad,
                    'observacion' => $observacion,
                    'fk_id_insumo' => $idInsumo,
                    'fk_id_institucion' => $almacenDestino->fk_id_institucion
                ]);

                // Descontar del inventario origen
                DB::connection('oracle')->update("
                    UPDATE ALMACEN.INVENTARIO_ALMACEN
                    SET cantidad = cantidad - :cantidad,
                        fecha_modificacion = SYSDATE
                    WHERE fk_id_insumo = :fk_id_insumo
                    AND fk_id_almacen = :fk_id_almacen
                    AND cantidad >= :cantidad2
                ", [
                    'cantidad' => $cantidad,
                    'fk_id_insumo' => $idInsumo,
                    'fk_id_almacen' => $almacenOrigenId,
                    'cantidad2' => $cantidad
                ]);

                // Agregar al inventario destino
                $existeDestino = DB::connection('oracle')->selectOne("
                    SELECT id_inventario
                    FROM ALMACEN.INVENTARIO_ALMACEN
                    WHERE fk_id_insumo = :fk_id_insumo
                    AND fk_id_almacen = :fk_id_almacen
                ", [
                    'fk_id_insumo' => $idInsumo,
                    'fk_id_almacen' => $almacenDestinoId
                ]);

                if ($existeDestino) {
                    DB::connection('oracle')->update("
                        UPDATE ALMACEN.INVENTARIO_ALMACEN
                        SET cantidad = cantidad + :cantidad,
                            fecha_modificacion = SYSDATE
                        WHERE fk_id_insumo = :fk_id_insumo
                        AND fk_id_almacen = :fk_id_almacen
                    ", [
                        'cantidad' => $cantidad,
                        'fk_id_insumo' => $idInsumo,
                        'fk_id_almacen' => $almacenDestinoId
                    ]);
                } else {
                    $newInvId = DB::connection('oracle')->selectOne("SELECT ALMACEN.SEQ_INVENTARIO_ALMACEN.NEXTVAL AS id FROM DUAL")->id;
                    DB::connection('oracle')->insert("
                        INSERT INTO ALMACEN.INVENTARIO_ALMACEN (
                            id_inventario,
                            cantidad,
                            fk_id_insumo,
                            fk_id_almacen,
                            fecha_creacion,
                            status
                        ) VALUES (
                            :id_inventario,
                            :cantidad,
                            :fk_id_insumo,
                            :fk_id_almacen,
                            SYSDATE,
                            'A'
                        )
                    ", [
                        'id_inventario' => $newInvId,
                        'cantidad' => $cantidad,
                        'fk_id_insumo' => $idInsumo,
                        'fk_id_almacen' => $almacenDestinoId
                    ]);
                }

                $retiros[] = [
                    'id_retiro' => $newId,
                    'id_insumo' => $idInsumo,
                    'cantidad' => $cantidad
                ];
            }

            DB::connection('oracle')->commit();

            return response()->json([
                'success' => true,
                'message' => 'Retiro creado exitosamente',
                'data' => $retiros
            ], 201);

        } catch (\Exception $e) {
            DB::connection('oracle')->rollBack();
            Log::error('Error en crearRetiroAlmacen: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al crear retiro',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Crear retiro dinámico con múltiples insumos
     * Para Rol 4: Institución → Farmacia
     * Crea transferencias en estado PENDIENTE que la farmacia debe aprobar
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function crearRetiroFarmacia(Request $request)
    {
        // Validación completa de datos
        $validator = Validator::make($request->all(), [
            'almacen_origen_id' => 'required|integer',
            'farmacia_destino_id' => 'required|integer',
            'insumos' => 'required|array|min:1|max:50',
            'insumos.*.id_insumo' => 'required|integer',
            'insumos.*.cantidad' => 'required|integer|min:1|max:999999',
            'observacion' => 'nullable|string|max:500',
        ], [
            'insumos.max' => 'No se pueden procesar más de 50 insumos a la vez',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::connection('oracle')->beginTransaction();
        try {
            $almacenOrigenId = $request->almacen_origen_id;
            $farmaciaDestinoId = $request->farmacia_destino_id;
            $insumos = $request->insumos;
            $observacion = $request->observacion ?? 'Transferencia dinámica a farmacia';

            // Obtener JWT payload para información del usuario
            $jwtPayload = $request->attributes->get('jwt_payload');
            $institucionId = $jwtPayload['institucion_id'] ?? null;
            $cedulaUsuario = $jwtPayload['cedula'] ?? 'SISTEMA';
            
            // Si no tenemos institucionId del JWT, obtenerlo del almacén
            if (!$institucionId) {
                $almacenInfo = DB::connection('oracle')->selectOne("
                    SELECT FK_ID_INSTITUCION 
                    FROM ALMACEN.ALMACENES 
                    WHERE ID_ALMACEN = :id
                ", ['id' => $almacenOrigenId]);
                
                if (!$almacenInfo || !$almacenInfo->fk_id_institucion) {
                    throw new \Exception('No se pudo determinar la institución de origen');
                }
                $institucionId = $almacenInfo->fk_id_institucion;
            }

            // Verificar que la farmacia existe y pertenece a la misma institución
            $farmacia = DB::connection('oracle')->selectOne("
                SELECT ID_FARMACIA, NOMBRE_FARMACIA, FK_ID_INSTITUCION 
                FROM ALMACEN.FARMACIAS 
                WHERE ID_FARMACIA = :id AND STATUS = 'A'
            ", ['id' => $farmaciaDestinoId]);

            if (!$farmacia) {
                throw new \Exception('Farmacia no encontrada o inactiva');
            }

            if ($farmacia->fk_id_institucion != $institucionId) {
                throw new \Exception('La farmacia no pertenece a la misma institución');
            }

            $salidas = [];
            $errores = [];

            // Crear una salida por cada insumo
            foreach ($insumos as $insumoData) {
                $idInsumo = $insumoData['id_insumo'];
                $cantidad = $insumoData['cantidad'];

                // Obtener inventario disponible con LOTE y FECHA_VENCIMIENTO
                $inventarioOrigen = DB::connection('oracle')->selectOne("
                    SELECT ID_INVENTARIO, CANTIDAD, LOTE, FECHA_VENCIMIENTO
                    FROM ALMACEN.INVENTARIO_ALMACEN
                    WHERE FK_ID_INSUMO = :id_insumo
                    AND FK_ID_ALMACEN = :almacen_id
                    AND STATUS = 'A'
                    AND CANTIDAD > 0
                    ORDER BY FECHA_VENCIMIENTO ASC NULLS LAST
                ", [
                    'id_insumo' => $idInsumo,
                    'almacen_id' => $almacenOrigenId
                ]);

                $disponible = $inventarioOrigen->cantidad ?? 0;
                
                if ($disponible < $cantidad) {
                    // Obtener nombre del insumo para el mensaje de error
                    $insumoInfo = DB::connection('oracle')->selectOne("
                        SELECT NOMBRE_INSUMO FROM ALMACEN.INSUMOS WHERE ID_INSUMO = :id
                    ", ['id' => $idInsumo]);
                    $nombreInsumo = $insumoInfo->nombre_insumo ?? "ID: $idInsumo";
                    
                    $errores[] = "Inventario insuficiente para '$nombreInsumo'. Disponible: $disponible, Solicitado: $cantidad";
                    continue;
                }

                // Extraer lote y fecha de vencimiento del inventario origen
                $loteOrigen = $inventarioOrigen->lote ?? null;
                $fechaVencOrigen = $inventarioOrigen->fecha_vencimiento ?? null;
                $idInventarioOrigen = $inventarioOrigen->id_inventario;

                // Obtener nuevo ID para salida de farmacia
                $newId = DB::connection('oracle')->selectOne("SELECT ALMACEN.SEQ_SALIDAS_FARMACIA.NEXTVAL AS id FROM DUAL")->id;

                // Insertar salida de farmacia en estado PENDIENTE con LOTE y FECHA_VENCIMIENTO del origen
                DB::connection('oracle')->insert("
                    INSERT INTO ALMACEN.SALIDAS_FARMACIA (
                        ID_SALIDA_FARMACIA,
                        CANTIDAD,
                        FECHA_SALIDA,
                        OBSERVACION,
                        ESTADO,
                        FK_ID_INSUMO,
                        FK_ID_INSTITUCION,
                        FK_ID_FARMACIA,
                        CEDULA_SOLICITANTE,
                        LOTE,
                        FECHA_VENCIMIENTO,
                        FK_ID_INVENTARIO_ORIGEN,
                        FECHA_CREACION
                    ) VALUES (
                        :id_salida,
                        :cantidad,
                        SYSDATE,
                        :observacion,
                        'PENDIENTE',
                        :fk_id_insumo,
                        :fk_id_institucion,
                        :fk_id_farmacia,
                        :cedula,
                        :lote,
                        :fecha_venc,
                        :id_inv_origen,
                        SYSDATE
                    )
                ", [
                    'id_salida' => $newId,
                    'cantidad' => $cantidad,
                    'observacion' => $observacion,
                    'fk_id_insumo' => $idInsumo,
                    'fk_id_institucion' => $institucionId,
                    'fk_id_farmacia' => $farmaciaDestinoId,
                    'cedula' => $cedulaUsuario,
                    'lote' => $loteOrigen,
                    'fecha_venc' => $fechaVencOrigen,
                    'id_inv_origen' => $idInventarioOrigen
                ]);

                // Descontar del inventario origen (institución)
                // Se descuenta inmediatamente al crear la transferencia
                DB::connection('oracle')->update("
                    UPDATE ALMACEN.INVENTARIO_ALMACEN
                    SET CANTIDAD = CANTIDAD - :cantidad,
                        FECHA_MODIFICACION = SYSDATE
                    WHERE ID_INVENTARIO = :id_inventario
                ", [
                    'cantidad' => $cantidad,
                    'id_inventario' => $idInventarioOrigen
                ]);

                // Obtener nombre del insumo para la respuesta
                $insumoInfo = DB::connection('oracle')->selectOne("
                    SELECT NOMBRE_INSUMO FROM ALMACEN.INSUMOS WHERE ID_INSUMO = :id
                ", ['id' => $idInsumo]);

                $salidas[] = [
                    'id_salida' => $newId,
                    'id_insumo' => $idInsumo,
                    'nombre_insumo' => $insumoInfo->nombre_insumo ?? '',
                    'cantidad' => $cantidad,
                    'estado' => 'PENDIENTE'
                ];
            }

            // Si hay errores y no se creó ninguna salida
            if (count($errores) > 0 && count($salidas) === 0) {
                DB::connection('oracle')->rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'No se pudo crear ninguna transferencia',
                    'errors' => $errores
                ], 400);
            }

            DB::connection('oracle')->commit();

            $mensaje = count($salidas) > 0 
                ? 'Transferencia a farmacia creada exitosamente. La farmacia debe aprobar la recepción.'
                : 'Transferencia creada con advertencias';

            return response()->json([
                'success' => true,
                'message' => $mensaje,
                'data' => [
                    'salidas' => $salidas,
                    'farmacia_destino' => [
                        'id' => $farmaciaDestinoId,
                        'nombre' => $farmacia->nombre_farmacia
                    ],
                    'total_insumos' => count($salidas),
                    'advertencias' => $errores
                ]
            ], 201);

        } catch (\Exception $e) {
            DB::connection('oracle')->rollBack();
            Log::error('Error en crearRetiroFarmacia: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al crear transferencia a farmacia',
                'error' => config('app.debug') ? $e->getMessage() : 'Error interno del servidor'
            ], 500);
        }
    }

    /**
     * Obtener transferencias pendientes para la farmacia
     * Usado por la farmacia para ver qué insumos debe aprobar
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getTransferenciasPendientesFarmacia(Request $request)
    {
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $farmaciaId = $jwtPayload['farmacia_id'] ?? null;

            if (!$farmaciaId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no asociado a una farmacia'
                ], 403);
            }

            $transferencias = DB::connection('oracle')->select("
                SELECT 
                    sf.ID_SALIDA_FARMACIA,
                    sf.CANTIDAD,
                    sf.FECHA_SALIDA,
                    sf.OBSERVACION,
                    sf.ESTADO,
                    sf.CEDULA_SOLICITANTE,
                    sf.FECHA_CREACION,
                    sf.LOTE,
                    sf.FECHA_VENCIMIENTO,
                    i.ID_INSUMO,
                    i.NOMBRE_INSUMO,
                    t.DESCRIPCION_TIPO as TIPO_INSUMO,
                    inst.NOMBRE_INSTITUCION as INSTITUCION_ORIGEN
                FROM ALMACEN.SALIDAS_FARMACIA sf
                INNER JOIN ALMACEN.INSUMOS i ON sf.FK_ID_INSUMO = i.ID_INSUMO
                LEFT JOIN ALMACEN.TIPOS_INSUMOS t ON i.FK_ID_TIPO_INSUMO = t.ID_TIPO_INSUMO
                INNER JOIN ALMACEN.INSTITUCIONES_ALMACEN inst ON sf.FK_ID_INSTITUCION = inst.ID_INSTITUCION
                WHERE sf.FK_ID_FARMACIA = :farmacia_id
                AND sf.ESTADO = 'PENDIENTE'
                ORDER BY sf.FECHA_CREACION DESC
            ", ['farmacia_id' => $farmaciaId]);

            return response()->json([
                'success' => true,
                'data' => $transferencias
            ]);

        } catch (\Exception $e) {
            Log::error('Error en getTransferenciasPendientesFarmacia: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener transferencias pendientes',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Aprobar transferencia de insumos (la farmacia confirma recepción)
     * Actualiza el inventario de la farmacia
     * 
     * @param Request $request
     * @param int $id ID de la salida a aprobar
     * @return \Illuminate\Http\JsonResponse
     */
    public function aprobarTransferencia(Request $request, $id)
    {
        // Validar datos de entrada
        $validator = Validator::make($request->all(), [
            'nota_recepcion' => 'nullable|string|max:500',
            'detalle_almacen_id' => 'nullable|integer',
            'lote' => 'nullable|string|max:100',
            'fecha_vencimiento' => 'nullable|date'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::connection('oracle')->beginTransaction();
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $farmaciaId = $jwtPayload['farmacia_id'] ?? null;
            $usuarioFarmaciaId = $jwtPayload['usuario_farmacia_id'] ?? null;
            
            $notaRecepcion = $request->nota_recepcion ?? '';
            $detalleAlmacenId = $request->detalle_almacen_id;

            if (!$farmaciaId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no asociado a una farmacia'
                ], 403);
            }

            // Obtener la transferencia CON LOTE Y FECHA_VENCIMIENTO del origen
            $transferencia = DB::connection('oracle')->selectOne("
                SELECT ID_SALIDA_FARMACIA, FK_ID_INSUMO, FK_ID_FARMACIA, CANTIDAD, ESTADO, LOTE, FECHA_VENCIMIENTO
                FROM ALMACEN.SALIDAS_FARMACIA
                WHERE ID_SALIDA_FARMACIA = :id
            ", ['id' => $id]);

            if (!$transferencia) {
                return response()->json([
                    'success' => false,
                    'message' => 'Transferencia no encontrada'
                ], 404);
            }

            if ($transferencia->fk_id_farmacia != $farmaciaId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tiene permiso para aprobar esta transferencia'
                ], 403);
            }

            if ($transferencia->estado !== 'PENDIENTE') {
                return response()->json([
                    'success' => false,
                    'message' => 'Esta transferencia ya fue procesada'
                ], 400);
            }

            // Usar el lote y fecha de vencimiento que vienen de la transferencia (origen)
            $lote = $transferencia->lote;
            $fechaVencimiento = $transferencia->fecha_vencimiento;

            // Actualizar estado a APROBADA con nota
            DB::connection('oracle')->update("
                UPDATE ALMACEN.SALIDAS_FARMACIA
                SET ESTADO = 'APROBADA',
                    FK_ID_USUARIO_FARMACIA = :usuario_id,
                    NOTA_RECEPCION = :nota,
                    FECHA_MODIFICACION = SYSDATE
                WHERE ID_SALIDA_FARMACIA = :id
            ", [
                'usuario_id' => $usuarioFarmaciaId,
                'nota' => $notaRecepcion,
                'id' => $id
            ]);

            // Buscar almacén de la farmacia
            $almacenFarmacia = DB::connection('oracle')->selectOne("
                SELECT ID_ALMACEN_FARMACIA 
                FROM ALMACEN.ALMACENES_FARMACIA 
                WHERE FK_ID_FARMACIA = :farmacia_id AND STATUS = 'A'
            ", ['farmacia_id' => $farmaciaId]);

            if ($almacenFarmacia) {
                $almacenFarmaciaId = $almacenFarmacia->id_almacen_farmacia;
                $idInsumo = $transferencia->fk_id_insumo;
                $cantidad = $transferencia->cantidad;

                // Si no se especificó detalle, obtener el primero disponible para la farmacia
                if (!$detalleAlmacenId) {
                    $detalleDefault = DB::connection('oracle')->selectOne("
                        SELECT ID_DETALLES 
                        FROM ALMACEN.DETALLES_ALMACENES 
                        WHERE FK_ID_ALMACEN_FARMACIA = :almacen_id
                        ORDER BY ID_DETALLES
                    ", ['almacen_id' => $almacenFarmaciaId]);
                    
                    $detalleAlmacenId = $detalleDefault ? $detalleDefault->id_detalles : null;
                }

                // Verificar si ya existe inventario para este insumo con mismo lote
                $existeInventario = DB::connection('oracle')->selectOne("
                    SELECT ID_INVENTARIO_FARMACIA, CANTIDAD_TOTAL
                    FROM ALMACEN.INVENTARIO_FARMACIA
                    WHERE FK_ID_INSUMO = :insumo_id
                    AND FK_ID_ALMACEN_FARMACIA = :almacen_id
                    AND (FK_ID_DETALLE_ALMACEN = :detalle_id OR (FK_ID_DETALLE_ALMACEN IS NULL AND :detalle_id2 IS NULL))
                    AND (LOTE = :lote OR (LOTE IS NULL AND :lote2 IS NULL))
                    AND STATUS = 'A'
                ", [
                    'insumo_id' => $idInsumo,
                    'almacen_id' => $almacenFarmaciaId,
                    'detalle_id' => $detalleAlmacenId,
                    'detalle_id2' => $detalleAlmacenId,
                    'lote' => $lote,
                    'lote2' => $lote
                ]);

                if ($existeInventario) {
                    // Actualizar cantidad
                    DB::connection('oracle')->update("
                        UPDATE ALMACEN.INVENTARIO_FARMACIA
                        SET CANTIDAD_TOTAL = CANTIDAD_TOTAL + :cantidad,
                            FECHA_MODIFICACION = SYSDATE
                        WHERE ID_INVENTARIO_FARMACIA = :inv_id
                    ", [
                        'cantidad' => $cantidad,
                        'inv_id' => $existeInventario->id_inventario_farmacia
                    ]);
                } else {
                    // Crear nuevo registro de inventario
                    $newInvId = DB::connection('oracle')->selectOne("SELECT ALMACEN.SEQ_INVENTARIO_FARMACIA.NEXTVAL AS id FROM DUAL")->id;
                    
                    DB::connection('oracle')->insert("
                        INSERT INTO ALMACEN.INVENTARIO_FARMACIA (
                            ID_INVENTARIO_FARMACIA,
                            CANTIDAD_TOTAL,
                            FK_ID_INSUMO,
                            FK_ID_ALMACEN_FARMACIA,
                            FK_ID_DETALLE_ALMACEN,
                            LOTE,
                            FECHA_VENCIMIENTO,
                            FECHA_CREACION,
                            STATUS
                        ) VALUES (
                            :id,
                            :cantidad,
                            :insumo_id,
                            :almacen_id,
                            :detalle_id,
                            :lote,
                            :fecha_venc,
                            SYSDATE,
                            'A'
                        )
                    ", [
                        'id' => $newInvId,
                        'cantidad' => $cantidad,
                        'insumo_id' => $idInsumo,
                        'almacen_id' => $almacenFarmaciaId,
                        'detalle_id' => $detalleAlmacenId,
                        'lote' => $lote,
                        'fecha_venc' => $fechaVencimiento
                    ]);
                }
            }

            // Registrar en historial de movimientos
            try {
                $newHistId = DB::connection('oracle')->selectOne("SELECT ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS.NEXTVAL AS id FROM DUAL")->id;
                
                DB::connection('oracle')->insert("
                    INSERT INTO ALMACEN.HISTORIAL_MOVIMIENTOS (
                        ID_MOVIMIENTO,
                        TIPO_MOVIMIENTO,
                        CANTIDAD,
                        FK_ID_INSUMO,
                        ORIGEN_TIPO,
                        ORIGEN_ID,
                        DESTINO_TIPO,
                        DESTINO_ID,
                        OBSERVACION,
                        FECHA_MOVIMIENTO
                    ) VALUES (
                        :id,
                        'TRANSFERENCIA_FARMACIA',
                        :cantidad,
                        :insumo_id,
                        'INSTITUCION',
                        :origen_id,
                        'FARMACIA',
                        :destino_id,
                        :observacion,
                        SYSDATE
                    )
                ", [
                    'id' => $newHistId,
                    'cantidad' => $transferencia->cantidad,
                    'insumo_id' => $transferencia->fk_id_insumo,
                    'origen_id' => $jwtPayload['institucion_id'] ?? 0,
                    'destino_id' => $farmaciaId,
                    'observacion' => 'Transferencia aprobada por farmacia'
                ]);
            } catch (\Exception $e) {
                // El historial es opcional, no fallar si no se puede registrar
                Log::warning('No se pudo registrar historial: ' . $e->getMessage());
            }

            DB::connection('oracle')->commit();

            return response()->json([
                'success' => true,
                'message' => 'Transferencia aprobada exitosamente. Insumos agregados al inventario.'
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->rollBack();
            Log::error('Error en aprobarTransferencia: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al aprobar transferencia',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Rechazar transferencia de insumos
     * Devuelve los insumos al inventario de la institución
     * 
     * @param Request $request
     * @param int $id ID de la salida a rechazar
     * @return \Illuminate\Http\JsonResponse
     */
    public function rechazarTransferencia(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'motivo' => 'nullable|string|max:500'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::connection('oracle')->beginTransaction();
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $farmaciaId = $jwtPayload['farmacia_id'] ?? null;
            $usuarioFarmaciaId = $jwtPayload['usuario_farmacia_id'] ?? null;
            $motivo = $request->motivo ?? 'Rechazado por la farmacia';

            if (!$farmaciaId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no asociado a una farmacia'
                ], 403);
            }

            // Obtener la transferencia
            $transferencia = DB::connection('oracle')->selectOne("
                SELECT sf.ID_SALIDA_FARMACIA, sf.FK_ID_INSUMO, sf.FK_ID_FARMACIA, 
                       sf.FK_ID_INSTITUCION, sf.CANTIDAD, sf.ESTADO,
                       a.ID_ALMACEN as ALMACEN_ORIGEN_ID
                FROM ALMACEN.SALIDAS_FARMACIA sf
                INNER JOIN ALMACEN.ALMACENES a ON sf.FK_ID_INSTITUCION = a.FK_ID_INSTITUCION AND a.STATUS = 'A'
                WHERE sf.ID_SALIDA_FARMACIA = :id
            ", ['id' => $id]);

            if (!$transferencia) {
                return response()->json([
                    'success' => false,
                    'message' => 'Transferencia no encontrada'
                ], 404);
            }

            if ($transferencia->fk_id_farmacia != $farmaciaId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tiene permiso para rechazar esta transferencia'
                ], 403);
            }

            if ($transferencia->estado !== 'PENDIENTE') {
                return response()->json([
                    'success' => false,
                    'message' => 'Esta transferencia ya fue procesada'
                ], 400);
            }

            // Actualizar estado a RECHAZADA
            DB::connection('oracle')->update("
                UPDATE ALMACEN.SALIDAS_FARMACIA
                SET ESTADO = 'RECHAZADA',
                    FK_ID_USUARIO_FARMACIA = :usuario_id,
                    OBSERVACION = OBSERVACION || ' | RECHAZADO: ' || :motivo,
                    FECHA_MODIFICACION = SYSDATE
                WHERE ID_SALIDA_FARMACIA = :id
            ", [
                'usuario_id' => $usuarioFarmaciaId,
                'motivo' => $motivo,
                'id' => $id
            ]);

            // Devolver los insumos al inventario de la institución
            if ($transferencia->almacen_origen_id) {
                DB::connection('oracle')->update("
                    UPDATE ALMACEN.INVENTARIO_ALMACEN
                    SET CANTIDAD = CANTIDAD + :cantidad,
                        FECHA_MODIFICACION = SYSDATE
                    WHERE FK_ID_INSUMO = :insumo_id
                    AND FK_ID_ALMACEN = :almacen_id
                    AND STATUS = 'A'
                ", [
                    'cantidad' => $transferencia->cantidad,
                    'insumo_id' => $transferencia->fk_id_insumo,
                    'almacen_id' => $transferencia->almacen_origen_id
                ]);
            }

            DB::connection('oracle')->commit();

            return response()->json([
                'success' => true,
                'message' => 'Transferencia rechazada. Los insumos han sido devueltos al inventario de la institución.'
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->rollBack();
            Log::error('Error en rechazarTransferencia: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al rechazar transferencia',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener historial de transferencias (aprobadas y rechazadas)
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getHistorialTransferencias(Request $request)
    {
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $farmaciaId = $jwtPayload['farmacia_id'] ?? null;
            $institucionId = $jwtPayload['institucion_id'] ?? null;
            $rolId = $jwtPayload['id_rol'] ?? null;

            $whereClause = "";
            $params = [];

            // Filtrar según el rol
            if ($rolId == 5 && $farmaciaId) {
                // Rol 5: Usuario de farmacia ve las de su farmacia
                $whereClause = "WHERE sf.FK_ID_FARMACIA = :farmacia_id";
                $params['farmacia_id'] = $farmaciaId;
            } elseif ($rolId == 4 && $institucionId) {
                // Rol 4: Usuario de institución ve las de su institución
                $whereClause = "WHERE sf.FK_ID_INSTITUCION = :institucion_id";
                $params['institucion_id'] = $institucionId;
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'No tiene permiso para ver el historial'
                ], 403);
            }

            $historial = DB::connection('oracle')->select("
                SELECT 
                    sf.ID_SALIDA_FARMACIA,
                    sf.CANTIDAD,
                    sf.FECHA_SALIDA,
                    sf.OBSERVACION,
                    sf.ESTADO,
                    sf.CEDULA_SOLICITANTE,
                    sf.FECHA_CREACION,
                    sf.FECHA_MODIFICACION,
                    sf.NOTA_RECEPCION,
                    i.ID_INSUMO,
                    i.NOMBRE_INSUMO,
                    t.DESCRIPCION_TIPO as TIPO_INSUMO,
                    inst.NOMBRE_INSTITUCION as INSTITUCION_ORIGEN,
                    f.NOMBRE_FARMACIA as FARMACIA_DESTINO
                FROM ALMACEN.SALIDAS_FARMACIA sf
                INNER JOIN ALMACEN.INSUMOS i ON sf.FK_ID_INSUMO = i.ID_INSUMO
                LEFT JOIN ALMACEN.TIPOS_INSUMOS t ON i.FK_ID_TIPO_INSUMO = t.ID_TIPO_INSUMO
                INNER JOIN ALMACEN.INSTITUCIONES_ALMACEN inst ON sf.FK_ID_INSTITUCION = inst.ID_INSTITUCION
                INNER JOIN ALMACEN.FARMACIAS f ON sf.FK_ID_FARMACIA = f.ID_FARMACIA
                {$whereClause}
                ORDER BY sf.FECHA_CREACION DESC
            ", $params);

            return response()->json([
                'success' => true,
                'data' => $historial
            ]);

        } catch (\Exception $e) {
            Log::error('Error en getHistorialTransferencias: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener historial',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener detalles de almacén de farmacia para seleccionar ubicación
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getDetallesAlmacenFarmacia(Request $request)
    {
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $farmaciaId = $jwtPayload['farmacia_id'] ?? null;

            if (!$farmaciaId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no asociado a una farmacia'
                ], 403);
            }

            // Obtener el almacén de la farmacia
            $almacenFarmacia = DB::connection('oracle')->selectOne("
                SELECT ID_ALMACEN_FARMACIA 
                FROM ALMACEN.ALMACENES_FARMACIA 
                WHERE FK_ID_FARMACIA = :farmacia_id AND STATUS = 'A'
            ", ['farmacia_id' => $farmaciaId]);

            if (!$almacenFarmacia) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontró almacén de farmacia'
                ], 404);
            }

            // Obtener los detalles (ubicaciones) del almacén desde DETALLES_ALMACENES
            $detalles = DB::connection('oracle')->select("
                SELECT 
                    ID_DETALLES as id,
                    AREA_DEPOSITO as nombre,
                    NIVEL_PISO as nivel,
                    RACK,
                    PASILLO
                FROM ALMACEN.DETALLES_ALMACENES
                WHERE FK_ID_ALMACEN_FARMACIA = :almacen_id
                ORDER BY AREA_DEPOSITO
            ", ['almacen_id' => $almacenFarmacia->id_almacen_farmacia]);

            return response()->json([
                'success' => true,
                'data' => $detalles
            ]);

        } catch (\Exception $e) {
            Log::error('Error en getDetallesAlmacenFarmacia: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener detalles del almacén',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener el inventario de la farmacia
     * Muestra todos los insumos disponibles en el almacén de la farmacia
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getInventarioFarmacia(Request $request)
    {
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $farmaciaId = $jwtPayload['farmacia_id'] ?? null;

            if (!$farmaciaId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no asociado a una farmacia'
                ], 403);
            }

            // Obtener el almacén de la farmacia
            $almacenFarmacia = DB::connection('oracle')->selectOne("
                SELECT ID_ALMACEN_FARMACIA, NOMBRE_ALMACEN
                FROM ALMACEN.ALMACENES_FARMACIA 
                WHERE FK_ID_FARMACIA = :farmacia_id AND STATUS = 'A'
            ", ['farmacia_id' => $farmaciaId]);

            if (!$almacenFarmacia) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontró almacén de farmacia'
                ], 404);
            }

            // Obtener el inventario
            $inventario = DB::connection('oracle')->select("
                SELECT 
                    invf.ID_INVENTARIO_FARMACIA as id,
                    invf.CANTIDAD_TOTAL as cantidad,
                    invf.LOTE,
                    invf.FECHA_VENCIMIENTO,
                    invf.FECHA_CREACION,
                    i.ID_INSUMO,
                    i.NOMBRE_INSUMO,
                    t.DESCRIPCION_TIPO as TIPO_INSUMO,
                    da.AREA_DEPOSITO || 
                        CASE WHEN da.NIVEL_PISO IS NOT NULL THEN ' - Piso ' || da.NIVEL_PISO ELSE '' END ||
                        CASE WHEN da.RACK IS NOT NULL THEN ' - Rack ' || da.RACK ELSE '' END ||
                        CASE WHEN da.PASILLO IS NOT NULL THEN ' - Pasillo ' || da.PASILLO ELSE '' END as UBICACION
                FROM ALMACEN.INVENTARIO_FARMACIA invf
                INNER JOIN ALMACEN.INSUMOS i ON invf.FK_ID_INSUMO = i.ID_INSUMO
                LEFT JOIN ALMACEN.TIPOS_INSUMOS t ON i.FK_ID_TIPO_INSUMO = t.ID_TIPO_INSUMO
                LEFT JOIN ALMACEN.DETALLES_ALMACENES da ON invf.FK_ID_DETALLE_ALMACEN = da.ID_DETALLES
                WHERE invf.FK_ID_ALMACEN_FARMACIA = :almacen_id
                AND invf.STATUS = 'A'
                AND invf.CANTIDAD_TOTAL > 0
                ORDER BY i.NOMBRE_INSUMO, invf.FECHA_VENCIMIENTO
            ", ['almacen_id' => $almacenFarmacia->id_almacen_farmacia]);

            // Calcular totales
            $totalItems = count($inventario);
            $totalUnidades = array_sum(array_map(fn($item) => $item->cantidad, $inventario));

            return response()->json([
                'success' => true,
                'data' => $inventario,
                'meta' => [
                    'almacen' => $almacenFarmacia->nombre_almacen,
                    'total_items' => $totalItems,
                    'total_unidades' => $totalUnidades
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error en getInventarioFarmacia: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener inventario de farmacia',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
