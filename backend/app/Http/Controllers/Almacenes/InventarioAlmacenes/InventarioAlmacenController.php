<?php

namespace App\Http\Controllers\Almacenes\InventarioAlmacenes;

use App\Http\Controllers\Controller;
use App\Models\Inventario;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Controlador CRUD para Inventario del Almacén
 * 
 * Gestiona las operaciones de creación, lectura, actualización
 * y eliminación de inventario. El inventario siempre se filtra
 * por el almacén asignado al usuario autenticado.
 */
class InventarioAlmacenController extends Controller
{
    /**
     * Listar inventario del almacén del usuario
     * 
     * Solo muestra el inventario activo del almacén asignado al usuario.
     * Para usuarios de institución, busca el almacén de su institución.
     * Usa SQL raw con JOINs para compatibilidad con Oracle.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            // Obtener almacén del usuario desde JWT
            $jwtPayload = $request->attributes->get('jwt_payload');
            $userAlmacenId = $jwtPayload['almacen_id'] ?? null;
            $userInstitucionId = $jwtPayload['institucion_id'] ?? null;
            $userFarmaciaId = $jwtPayload['farmacia_id'] ?? null;
            
            // Si no tiene almacén directo pero tiene institución, buscar el almacén de la institución
            if (!$userAlmacenId && $userInstitucionId) {
                $almacenInstitucion = DB::selectOne("
                    SELECT ID_ALMACEN 
                    FROM ALMACEN.ALMACENES 
                    WHERE FK_ID_INSTITUCION = :institucion_id 
                    AND STATUS = 'A'
                    AND ROWNUM = 1
                ", ['institucion_id' => $userInstitucionId]);
                
                $userAlmacenId = $almacenInstitucion->id_almacen ?? null;
            }
            
            // Si no tiene almacén directo pero tiene farmacia, buscar el almacén de la farmacia
            if (!$userAlmacenId && $userFarmaciaId) {
                $almacenFarmacia = DB::selectOne("
                    SELECT ID_ALMACEN 
                    FROM ALMACEN.ALMACENES 
                    WHERE FK_ID_FARMACIA = :farmacia_id 
                    AND STATUS = 'A'
                    AND ROWNUM = 1
                ", ['farmacia_id' => $userFarmaciaId]);
                
                $userAlmacenId = $almacenFarmacia->id_almacen ?? null;
            }
            
            if (!$userAlmacenId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario sin almacén asignado'
                ], 403);
            }
            
            Log::info("Inventario - Usuario almacen_id: {$userAlmacenId}");
            
            // SQL raw con JOINs explícitos para Oracle
            $inventarioRaw = DB::connection('oracle')->select("
                SELECT 
                    I.ID_INVENTARIO,
                    I.CANTIDAD,
                    I.LOTE,
                    I.FECHA_VENCIMIENTO,
                    I.STATUS,
                    I.FK_ID_ALMACEN,
                    I.FK_ID_DETALLE_ALMACEN,
                    I.FK_ID_INSUMO,
                    I.FK_ID_PROVEEDOR,
                    A.NOMBRE_ALMACEN,
                    INS.NOMBRE_INSUMO,
                    P.NOMBRE_PROVEEDOR,
                    D.AREA_DEPOSITO,
                    D.NIVEL_PISO,
                    D.RACK,
                    D.PASILLO
                FROM ALMACEN.INVENTARIO_ALMACEN I
                LEFT JOIN ALMACEN.ALMACENES A ON I.FK_ID_ALMACEN = A.ID_ALMACEN
                LEFT JOIN ALMACEN.INSUMOS INS ON I.FK_ID_INSUMO = INS.ID_INSUMO
                LEFT JOIN ALMACEN.PROVEEDORES P ON I.FK_ID_PROVEEDOR = P.ID_PROVEEDOR
                LEFT JOIN ALMACEN.DETALLES_ALMACENES D ON I.FK_ID_DETALLE_ALMACEN = D.ID_DETALLES
                WHERE I.FK_ID_ALMACEN = :almacen_id
                AND I.STATUS = 'A'
                ORDER BY I.ID_INVENTARIO DESC
            ", ['almacen_id' => $userAlmacenId]);

            // Normalizar keys a MAYÚSCULAS para el frontend
            $inventario = array_map(function($item) {
                $normalized = [];
                foreach ((array)$item as $key => $value) {
                    $normalized[strtoupper($key)] = $value;
                }
                return $normalized;
            }, $inventarioRaw);

            return response()->json([
                'success' => true,
                'data' => $inventario
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener inventario: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el inventario',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Crear un nuevo registro de inventario
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'cantidad' => 'required|integer|min:1',
                'lote' => 'required|string|max:50',
                'fecha_vencimiento' => 'required|date',
                'fk_id_almacen' => 'required|integer',
                'fk_id_detalle_almacen' => 'nullable|integer',
                'fk_id_insumo' => 'required|integer',
                'fk_id_proveedor' => 'required|integer',
            ], [
                'cantidad.required' => 'La cantidad es obligatoria',
                'lote.required' => 'El lote es obligatorio',
                'fecha_vencimiento.required' => 'La fecha de vencimiento es obligatoria',
                'fk_id_almacen.required' => 'El almacén es obligatorio',
                'fk_id_insumo.required' => 'El insumo es obligatorio',
                'fk_id_proveedor.required' => 'El proveedor es obligatorio',
            ]);

            DB::beginTransaction();

            // Obtener siguiente ID
            $nextId = DB::selectOne("SELECT ALMACEN.SEQ_INVENTARIO_ALMACEN.NEXTVAL as id FROM DUAL")->ID 
                   ?? DB::selectOne("SELECT ALMACEN.SEQ_INVENTARIO_ALMACEN.NEXTVAL as id FROM DUAL")->id;

            // Crear registro de inventario
            $inventario = Inventario::create([
                'ID_INVENTARIO' => $nextId,
                'CANTIDAD' => $validated['cantidad'],
                'LOTE' => $validated['lote'],
                'FECHA_VENCIMIENTO' => $validated['fecha_vencimiento'],
                'FK_ID_ALMACEN' => $validated['fk_id_almacen'],
                'FK_ID_DETALLE_ALMACEN' => $validated['fk_id_detalle_almacen'] ?? null,
                'FK_ID_INSUMO' => $validated['fk_id_insumo'],
                'FK_ID_PROVEEDOR' => $validated['fk_id_proveedor'],
                'STATUS' => 'A',
                'FECHA_CREACION' => now(),
                'FECHA_MODIFICACION' => now()
            ]);

            DB::connection('oracle')->getPdo()->commit();

            Log::info("Inventario creado: ID {$nextId}");

            return response()->json([
                'success' => true,
                'message' => 'Inventario creado exitosamente',
                'data' => $inventario
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Error al crear inventario: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el inventario',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Mostrar un registro de inventario específico
     * 
     * @param string $id ID del inventario
     * @return JsonResponse
     */
    public function show(string $id): JsonResponse
    {
        try {
            $inventario = Inventario::with(['almacen', 'insumo', 'proveedor'])->find($id);

            if (!$inventario) {
                return response()->json([
                    'success' => false,
                    'message' => 'Inventario no encontrado'
                ], 404);
            }

            $data = [
                'id_inventario' => $inventario->ID_INVENTARIO ?? $inventario->id_inventario,
                'cantidad' => $inventario->CANTIDAD ?? $inventario->cantidad,
                'lote' => $inventario->LOTE ?? $inventario->lote,
                'fecha_vencimiento' => $inventario->FECHA_VENCIMIENTO ?? $inventario->fecha_vencimiento,
                'status' => $inventario->STATUS ?? $inventario->status,
                'fk_id_almacen' => $inventario->FK_ID_ALMACEN ?? $inventario->fk_id_almacen,
                'fk_id_insumo' => $inventario->FK_ID_INSUMO ?? $inventario->fk_id_insumo,
                'fk_id_proveedor' => $inventario->FK_ID_PROVEEDOR ?? $inventario->fk_id_proveedor,
                'nombre_almacen' => $inventario->almacen->NOMBRE_ALMACEN ?? $inventario->almacen->nombre_almacen ?? null,
                'nombre_insumo' => $inventario->insumo->NOMBRE_INSUMO ?? $inventario->insumo->nombre_insumo ?? null,
                'nombre_proveedor' => $inventario->proveedor->NOMBRE_PROVEEDOR ?? $inventario->proveedor->nombre_proveedor ?? null,
            ];

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener inventario {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el inventario',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Actualizar un registro de inventario
     * 
     * @param Request $request
     * @param string $id ID del inventario
     * @return JsonResponse
     */
    public function update(Request $request, string $id): JsonResponse
    {
        try {
            $validated = $request->validate([
                'cantidad' => 'required|integer|min:1',
                'lote' => 'required|string|max:50',
                'fecha_vencimiento' => 'required|date',
                'fk_id_detalle_almacen' => 'nullable|integer',
                'fk_id_insumo' => 'required|integer',
                'fk_id_proveedor' => 'required|integer',
            ]);

            $inventario = Inventario::find($id);

            if (!$inventario) {
                return response()->json([
                    'success' => false,
                    'message' => 'Inventario no encontrado'
                ], 404);
            }

            // Actualizar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.INVENTARIO_ALMACEN')
                ->where('ID_INVENTARIO', $id)
                ->update([
                    'CANTIDAD' => $validated['cantidad'],
                    'LOTE' => $validated['lote'],
                    'FECHA_VENCIMIENTO' => $validated['fecha_vencimiento'],
                    'FK_ID_DETALLE_ALMACEN' => $validated['fk_id_detalle_almacen'] ?? null,
                    'FK_ID_INSUMO' => $validated['fk_id_insumo'],
                    'FK_ID_PROVEEDOR' => $validated['fk_id_proveedor'],
                    'FECHA_MODIFICACION' => now()
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Inventario actualizado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Inventario actualizado exitosamente',
                'data' => Inventario::find($id)
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al actualizar inventario {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el inventario',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Eliminar un registro de inventario (hard delete)
     * 
     * @param string $id ID del inventario
     * @return JsonResponse
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $inventario = Inventario::find($id);

            if (!$inventario) {
                return response()->json([
                    'success' => false,
                    'message' => 'Inventario no encontrado'
                ], 404);
            }

            // Eliminar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.INVENTARIO_ALMACEN')
                ->where('ID_INVENTARIO', $id)
                ->delete();

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Inventario eliminado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Inventario eliminado exitosamente'
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al eliminar inventario {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el inventario',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}

