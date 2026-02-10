<?php

namespace App\Http\Controllers\Almacenes\DetallesAlmacen;

use App\Http\Controllers\Controller;
use App\Models\DetallesAlmacen;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Exception;

class DetallesAlmacenController extends Controller
{
    /**
     * Display a listing of the resource.
     * Obtiene los detalles del almacén del usuario autenticado
     */
    public function index(Request $request): JsonResponse
    {
        try {
            // Obtener el almacén del usuario desde el request (enviado desde frontend)
            $almacenId = $request->query('almacen_id');
            $esFarmacia = $request->query('es_farmacia', false);

            if (!$almacenId) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de almacén no proporcionado'
                ], 400);
            }

            // Determinar qué columna usar según el tipo de almacén
            if ($esFarmacia === 'true' || $esFarmacia === true) {
                // Para farmacias, buscar por FK_ID_ALMACEN_FARMACIA
                $detalles = DB::connection('oracle')->select("
                    SELECT 
                        ID_DETALLES,
                        AREA_DEPOSITO,
                        NIVEL_PISO,
                        RACK,
                        PASILLO,
                        FK_ID_ALMACEN_FARMACIA as FK_ID_ALMACEN,
                        FECHA_CREACION,
                        FECHA_MODIFICACION
                    FROM ALMACEN.DETALLES_ALMACENES
                    WHERE FK_ID_ALMACEN_FARMACIA = :almacen_id
                    ORDER BY ID_DETALLES DESC
                ", ['almacen_id' => $almacenId]);
            } else {
                // Para almacenes normales
                $detalles = DetallesAlmacen::with('almacen')
                    ->where('FK_ID_ALMACEN', $almacenId)
                    ->orderBy('ID_DETALLES', 'desc')
                    ->get();
            }

            return response()->json([
                'success' => true,
                'data' => $detalles,
                'has_details' => count($detalles) > 0
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener detalles del almacén',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $esFarmacia = $request->get('ES_FARMACIA', false);
            
            // Validación de datos - relajar validación para farmacias
            $rules = [
                'AREA_DEPOSITO' => 'required|string|max:100',
                'NIVEL_PISO' => 'required|string|max:50',
                'RACK' => 'required|string|max:50',
                'PASILLO' => 'required|string|max:50',
            ];
            
            if (!$esFarmacia) {
                $rules['FK_ID_ALMACEN'] = 'required|integer';
            } else {
                $rules['FK_ID_ALMACEN_FARMACIA'] = 'required|integer';
            }
            
            $validator = Validator::make($request->all(), $rules, [
                'AREA_DEPOSITO.required' => 'El área de depósito es obligatoria',
                'NIVEL_PISO.required' => 'El nivel de piso es obligatorio',
                'RACK.required' => 'El rack es obligatorio',
                'PASILLO.required' => 'El pasillo es obligatorio',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            if ($esFarmacia) {
                // Insertar para farmacia
                DB::connection('oracle')->statement("
                    INSERT INTO ALMACEN.DETALLES_ALMACENES (
                        id_detalles,
                        area_deposito, 
                        nivel_piso, 
                        rack, 
                        pasillo, 
                        fk_id_almacen_farmacia, 
                        fecha_creacion
                    ) VALUES (
                        ALMACEN.SEQ_DETALLES_ALMACENES.NEXTVAL, 
                        :area, :nivel, :rack, :pasillo, :almacen_id, SYSDATE
                    )
                ", [
                    'area' => $request->AREA_DEPOSITO,
                    'nivel' => $request->NIVEL_PISO,
                    'rack' => $request->RACK,
                    'pasillo' => $request->PASILLO,
                    'almacen_id' => $request->FK_ID_ALMACEN_FARMACIA
                ]);
                
                // Obtener el ID insertado
                $lastId = DB::connection('oracle')->selectOne("
                    SELECT ALMACEN.SEQ_DETALLES_ALMACENES.CURRVAL as id FROM DUAL
                ")->id;
                
                // Obtener el detalle creado
                $detalle = DB::connection('oracle')->selectOne("
                    SELECT * FROM ALMACEN.DETALLES_ALMACENES WHERE id_detalles = :id
                ", ['id' => $lastId]);
            } else {
                // Crear el detalle usando query raw con sequence
                DB::statement("
                    INSERT INTO ALMACEN.DETALLES_ALMACENES (
                        id_detalles,
                        area_deposito, 
                        nivel_piso, 
                        rack, 
                        pasillo, 
                        fk_id_almacen, 
                        fecha_creacion, 
                        fecha_modificacion
                    ) VALUES (
                        ALMACEN.SEQ_DETALLES_ALMACENES.NEXTVAL, 
                        ?, ?, ?, ?, ?, SYSDATE, SYSDATE
                    )
                ", [
                    $request->AREA_DEPOSITO,
                    $request->NIVEL_PISO,
                    $request->RACK,
                    $request->PASILLO,
                    $request->FK_ID_ALMACEN
                ]);
                
                // Obtener el ID insertado
                $lastId = DB::selectOne("
                    SELECT ALMACEN.SEQ_DETALLES_ALMACENES.CURRVAL as id FROM DUAL
                ")->id;
                
                // Obtener el detalle creado con su almacén
                $detalle = DetallesAlmacen::with('almacen')->find($lastId);
            }

            return response()->json([
                'success' => true,
                'message' => 'Detalle de almacén creado exitosamente',
                'data' => $detalle
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el detalle de almacén',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(int $id): JsonResponse
    {
        try {
            $detalle = DetallesAlmacen::with('almacen')->find($id);

            if (!$detalle) {
                return response()->json([
                    'success' => false,
                    'message' => 'Detalle de almacén no encontrado'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $detalle
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el detalle de almacén',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $detalle = DetallesAlmacen::find($id);

            if (!$detalle) {
                return response()->json([
                    'success' => false,
                    'message' => 'Detalle de almacén no encontrado'
                ], 404);
            }

            // Validación de datos
            $validator = Validator::make($request->all(), [
                'AREA_DEPOSITO' => 'required|string|max:100',
                'NIVEL_PISO' => 'required|string|max:50',
                'RACK' => 'required|string|max:50',
                'PASILLO' => 'required|string|max:50'
            ], [
                'AREA_DEPOSITO.required' => 'El área de depósito es obligatoria',
                'NIVEL_PISO.required' => 'El nivel de piso es obligatorio',
                'NIVEL_PISO.string' => 'El nivel de piso debe ser texto',
                'RACK.required' => 'El rack es obligatorio',
                'PASILLO.required' => 'El pasillo es obligatorio'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Actualizar usando query raw
            DB::statement("
                UPDATE ALMACEN.DETALLES_ALMACENES 
                SET area_deposito = ?, 
                    nivel_piso = ?, 
                    rack = ?, 
                    pasillo = ?, 
                    fecha_modificacion = SYSDATE 
                WHERE id_detalles = ?
            ", [
                $request->AREA_DEPOSITO,
                $request->NIVEL_PISO,
                $request->RACK,
                $request->PASILLO,
                $id
            ]);

            // Forzar commit
            DB::connection()->getPdo()->exec('COMMIT');

            // Obtener el detalle actualizado
            $detalleActualizado = DetallesAlmacen::with('almacen')->find($id);

            return response()->json([
                'success' => true,
                'message' => 'Detalle de almacén actualizado exitosamente',
                'data' => $detalleActualizado
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el detalle de almacén',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $detalle = DetallesAlmacen::find($id);

            if (!$detalle) {
                return response()->json([
                    'success' => false,
                    'message' => 'Detalle de almacén no encontrado'
                ], 404);
            }

            // Eliminar usando query raw
            DB::statement("
                DELETE FROM ALMACEN.DETALLES_ALMACENES 
                WHERE id_detalles = ?
            ", [$id]);

            // Forzar commit
            DB::connection()->getPdo()->exec('COMMIT');

            return response()->json([
                'success' => true,
                'message' => 'Detalle de almacén eliminado exitosamente'
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el detalle de almacén',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
