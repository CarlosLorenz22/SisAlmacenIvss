<?php

namespace App\Http\Controllers\Almacenes\InsumosAlmacenes;

use App\Http\Controllers\Controller;
use App\Models\Insumos;
use App\Models\TiposInsumos;
use App\Helpers\OracleHelper;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Controlador CRUD para Insumos del Almacén
 * 
 * Gestiona las operaciones de creación, lectura, actualización
 * y eliminación (soft delete) de insumos.
 */
class InsumosAlmacenController extends Controller
{
    /**
     * Listar insumos con inventario en el almacén del usuario
     * 
     * Solo muestra insumos que tienen stock en el almacén asignado al usuario.
     * Para usuarios de institución, busca el almacén de su institución.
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
            
            Log::info("Insumos - Usuario almacen_id: {$userAlmacenId}");
            
            // Query con Eloquent usando join para inventario
            $insumos = Insumos::select([
                    'ALMACEN.INSUMOS.ID_INSUMO',
                    'ALMACEN.INSUMOS.NOMBRE_INSUMO',
                    'ALMACEN.INSUMOS.STATUS',
                    'ALMACEN.INSUMOS.FECHA_VENCIMIENTO',
                    'ALMACEN.INSUMOS.FK_ID_TIPO_INSUMO',
                    'ALMACEN.TIPOS_INSUMOS.DESCRIPCION_TIPO as NOMBRE_TIPO'
                ])
                ->leftJoin('ALMACEN.TIPOS_INSUMOS', 'ALMACEN.INSUMOS.FK_ID_TIPO_INSUMO', '=', 'ALMACEN.TIPOS_INSUMOS.ID_TIPO_INSUMO')
                ->join('ALMACEN.INVENTARIO_ALMACEN', 'ALMACEN.INSUMOS.ID_INSUMO', '=', 'ALMACEN.INVENTARIO_ALMACEN.FK_ID_INSUMO')
                ->where('ALMACEN.INSUMOS.STATUS', 'A')
                ->where('ALMACEN.INVENTARIO_ALMACEN.FK_ID_ALMACEN', $userAlmacenId)
                ->where('ALMACEN.INVENTARIO_ALMACEN.STATUS', 'A')
                ->selectRaw('NVL(SUM(ALMACEN.INVENTARIO_ALMACEN.CANTIDAD), 0) as CANTIDAD_TOTAL')
                ->groupBy([
                    'ALMACEN.INSUMOS.ID_INSUMO',
                    'ALMACEN.INSUMOS.NOMBRE_INSUMO',
                    'ALMACEN.INSUMOS.STATUS',
                    'ALMACEN.INSUMOS.FECHA_VENCIMIENTO',
                    'ALMACEN.INSUMOS.FK_ID_TIPO_INSUMO',
                    'ALMACEN.TIPOS_INSUMOS.DESCRIPCION_TIPO'
                ])
                ->orderBy('ALMACEN.INSUMOS.NOMBRE_INSUMO', 'asc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $insumos
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener insumos: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los insumos',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener todos los insumos disponibles filtrados por almacén del usuario
     * 
     * Usado para desplegables al crear inventario.
     * Muestra insumos que pertenecen al almacén del usuario o son globales (FK_ID_ALMACEN IS NULL).
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getAllAvailable(Request $request): JsonResponse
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
            
            // Filtrar insumos: los del almacén del usuario O los globales (FK_ID_ALMACEN IS NULL)
            if ($userAlmacenId) {
                $insumos = Insumos::with('tipoInsumo')
                    ->where('STATUS', 'A')
                    ->where(function($query) use ($userAlmacenId) {
                        $query->where('FK_ID_ALMACEN', $userAlmacenId)
                              ->orWhereNull('FK_ID_ALMACEN');
                    })
                    ->orderBy('NOMBRE_INSUMO', 'asc')
                    ->get()
                    ->map(function ($insumo) {
                        return [
                            'ID_INSUMO' => $insumo->ID_INSUMO ?? $insumo->id_insumo,
                            'NOMBRE_INSUMO' => $insumo->NOMBRE_INSUMO ?? $insumo->nombre_insumo,
                            'STATUS' => $insumo->STATUS ?? $insumo->status,
                            'FECHA_VENCIMIENTO' => $insumo->FECHA_VENCIMIENTO ?? $insumo->fecha_vencimiento,
                            'FK_ID_TIPO_INSUMO' => $insumo->FK_ID_TIPO_INSUMO ?? $insumo->fk_id_tipo_insumo,
                            'FK_ID_ALMACEN' => $insumo->FK_ID_ALMACEN ?? $insumo->fk_id_almacen,
                            'NOMBRE_TIPO' => $insumo->tipoInsumo->DESCRIPCION_TIPO 
                                          ?? $insumo->tipoInsumo->descripcion_tipo 
                                          ?? null
                        ];
                    })->toArray();
            } else {
                // Sin almacén, devolver todos los insumos activos
                $insumos = Insumos::with('tipoInsumo')
                    ->where('STATUS', 'A')
                    ->orderBy('NOMBRE_INSUMO', 'asc')
                    ->get()
                    ->map(function ($insumo) {
                        return [
                            'ID_INSUMO' => $insumo->ID_INSUMO ?? $insumo->id_insumo,
                            'NOMBRE_INSUMO' => $insumo->NOMBRE_INSUMO ?? $insumo->nombre_insumo,
                            'STATUS' => $insumo->STATUS ?? $insumo->status,
                            'FECHA_VENCIMIENTO' => $insumo->FECHA_VENCIMIENTO ?? $insumo->fecha_vencimiento,
                            'FK_ID_TIPO_INSUMO' => $insumo->FK_ID_TIPO_INSUMO ?? $insumo->fk_id_tipo_insumo,
                            'FK_ID_ALMACEN' => $insumo->FK_ID_ALMACEN ?? $insumo->fk_id_almacen,
                            'NOMBRE_TIPO' => $insumo->tipoInsumo->DESCRIPCION_TIPO 
                                          ?? $insumo->tipoInsumo->descripcion_tipo 
                                          ?? null
                        ];
                    })->toArray();
            }

            return response()->json([
                'success' => true,
                'data' => $insumos
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener insumos disponibles: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los insumos disponibles',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Crear un nuevo insumo
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'nombre_insumo' => 'required|string|max:100',
                'fk_id_tipo_insumo' => 'required|integer',
                'fecha_vencimiento' => 'nullable|date',
            ], [
                'nombre_insumo.required' => 'El nombre del insumo es obligatorio',
                'fk_id_tipo_insumo.required' => 'El tipo de insumo es obligatorio',
            ]);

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

            DB::beginTransaction();

            // Obtener siguiente ID
            $nextId = DB::selectOne("SELECT ALMACEN.SEQ_INSUMOS.NEXTVAL as id FROM DUAL")->ID 
                   ?? DB::selectOne("SELECT ALMACEN.SEQ_INSUMOS.NEXTVAL as id FROM DUAL")->id;

            // Crear insumo con FK_ID_ALMACEN del usuario
            $insumo = Insumos::create([
                'ID_INSUMO' => $nextId,
                'NOMBRE_INSUMO' => $validated['nombre_insumo'],
                'FK_ID_TIPO_INSUMO' => $validated['fk_id_tipo_insumo'],
                'FECHA_VENCIMIENTO' => $validated['fecha_vencimiento'] ?? null,
                'FK_ID_ALMACEN' => $userAlmacenId, // Asociar al almacén del usuario
                'STATUS' => 'A',
                'FECHA_CREACION' => now()
            ]);

            DB::connection('oracle')->getPdo()->commit();

            Log::info("Insumo creado: ID {$nextId}, Almacén: {$userAlmacenId}");

            return response()->json([
                'success' => true,
                'message' => 'Insumo creado exitosamente',
                'data' => $insumo
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Error al crear insumo: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el insumo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Mostrar un insumo específico
     * 
     * @param string $id ID del insumo
     * @return JsonResponse
     */
    public function show(string $id): JsonResponse
    {
        try {
            $insumo = Insumos::with('tipoInsumo')->find($id);

            if (!$insumo) {
                return response()->json([
                    'success' => false,
                    'message' => 'Insumo no encontrado'
                ], 404);
            }

            $data = [
                'id_insumo' => $insumo->ID_INSUMO ?? $insumo->id_insumo,
                'nombre_insumo' => $insumo->NOMBRE_INSUMO ?? $insumo->nombre_insumo,
                'status' => $insumo->STATUS ?? $insumo->status,
                'fecha_vencimiento' => $insumo->FECHA_VENCIMIENTO ?? $insumo->fecha_vencimiento,
                'fk_id_tipo_insumo' => $insumo->FK_ID_TIPO_INSUMO ?? $insumo->fk_id_tipo_insumo,
                'nombre_tipo' => $insumo->tipoInsumo->DESCRIPCION_TIPO 
                              ?? $insumo->tipoInsumo->descripcion_tipo 
                              ?? null
            ];

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener insumo {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el insumo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Actualizar un insumo existente
     * 
     * @param Request $request
     * @param string $id ID del insumo
     * @return JsonResponse
     */
    public function update(Request $request, string $id): JsonResponse
    {
        try {
            $validated = $request->validate([
                'nombre_insumo' => 'required|string|max:100',
                'fk_id_tipo_insumo' => 'required|integer',
                'fecha_vencimiento' => 'nullable|date',
            ]);

            $insumo = Insumos::find($id);

            if (!$insumo) {
                return response()->json([
                    'success' => false,
                    'message' => 'Insumo no encontrado'
                ], 404);
            }

            // Actualizar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.INSUMOS')
                ->where('ID_INSUMO', $id)
                ->update([
                    'NOMBRE_INSUMO' => $validated['nombre_insumo'],
                    'FK_ID_TIPO_INSUMO' => $validated['fk_id_tipo_insumo'],
                    'FECHA_VENCIMIENTO' => $validated['fecha_vencimiento'] ?? null
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Insumo actualizado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Insumo actualizado exitosamente',
                'data' => Insumos::find($id)
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al actualizar insumo {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el insumo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Eliminar un insumo (soft delete)
     * 
     * Cambia el status a 'I' (Inactivo) en lugar de eliminar físicamente.
     * 
     * @param string $id ID del insumo
     * @return JsonResponse
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $insumo = Insumos::find($id);

            if (!$insumo) {
                return response()->json([
                    'success' => false,
                    'message' => 'Insumo no encontrado'
                ], 404);
            }

            // Soft delete usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.INSUMOS')
                ->where('ID_INSUMO', $id)
                ->update([
                    'STATUS' => 'I'
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Insumo inactivado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Insumo inactivado exitosamente'
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al inactivar insumo {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al inactivar el insumo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener tipos de insumos activos
     * 
     * @return JsonResponse Lista de tipos de insumos
     */
    public function getTipos(): JsonResponse
    {
        try {
            $tipos = TiposInsumos::where('ESTATUS', 'A')
                ->orderBy('DESCRIPCION_TIPO', 'asc')
                ->get()
                ->map(function ($tipo) {
                    return [
                        'id_tipo_insumo' => $tipo->ID_TIPO_INSUMO ?? $tipo->id_tipo_insumo,
                        'descripcion_tipo' => $tipo->DESCRIPCION_TIPO ?? $tipo->descripcion_tipo
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $tipos
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener tipos de insumos: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los tipos de insumos',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
