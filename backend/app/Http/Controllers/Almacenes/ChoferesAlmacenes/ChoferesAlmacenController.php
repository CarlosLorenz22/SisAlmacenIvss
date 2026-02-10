<?php

namespace App\Http\Controllers\Almacenes\ChoferesAlmacenes;

use App\Http\Controllers\Controller;
use App\Models\Choferes;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

/**
 * Controlador CRUD para Choferes del Almacén
 * 
 * Gestiona las operaciones de creación, lectura, actualización
 * y eliminación de choferes que realizan retiros de insumos.
 */
class ChoferesAlmacenController extends Controller
{
    /**
     * Listar todos los choferes activos (paginado)
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            $choferes = Choferes::where('STATUS', 'A')
                ->orderBy('ID_CHOFER', 'asc')
                ->paginate($perPage, ['*'], 'page', $page);

            // Formatear respuesta para mantener compatibilidad
            $data = $choferes->map(function ($chofer) {
                return [
                    'id_chofer' => $chofer->ID_CHOFER ?? $chofer->id_chofer,
                    'cedula' => $chofer->CEDULA ?? $chofer->cedula,
                    'primer_nombre' => $chofer->PRIMER_NOMBRE ?? $chofer->primer_nombre,
                    'segundo_nombre' => $chofer->SEGUNDO_NOMBRE ?? $chofer->segundo_nombre,
                    'primer_apellido' => $chofer->PRIMER_APELLIDO ?? $chofer->primer_apellido,
                    'segundo_apellido' => $chofer->SEGUNDO_APELLIDO ?? $chofer->segundo_apellido,
                    'sexo' => $chofer->SEXO ?? $chofer->sexo,
                    'tipo_licencia' => $chofer->TIPO_LICENCIA ?? $chofer->tipo_licencia,
                    'status' => $chofer->STATUS ?? $chofer->status,
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $data,
                'pagination' => [
                    'current_page' => $choferes->currentPage(),
                    'per_page' => $choferes->perPage(),
                    'total' => $choferes->total(),
                    'last_page' => $choferes->lastPage()
                ]
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener choferes: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los choferes',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Crear un nuevo chofer
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        Log::info("Chofer store - Datos recibidos: " . json_encode($request->all()));
        
        $validator = Validator::make($request->all(), [
            'cedula' => 'required|string|max:15',
            'primer_nombre' => 'required|string|max:50',
            'segundo_nombre' => 'nullable|string|max:50',
            'primer_apellido' => 'required|string|max:50',
            'segundo_apellido' => 'nullable|string|max:50',
            'sexo' => 'required|string|max:1|in:M,F',
            'tipo_licencia' => 'required|string|max:20'
        ], [
            'cedula.required' => 'La cédula es obligatoria',
            'primer_nombre.required' => 'El primer nombre es obligatorio',
            'primer_apellido.required' => 'El primer apellido es obligatorio',
            'sexo.required' => 'El sexo es obligatorio',
            'tipo_licencia.required' => 'El tipo de licencia es obligatorio',
        ]);

        if ($validator->fails()) {
            Log::warning("Chofer store - Validación fallida: " . json_encode($validator->errors()->toArray()));
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Verificar si ya existe un chofer ACTIVO con esa cédula
            $existe = Choferes::where('CEDULA', $request->cedula)
                              ->where('STATUS', 'A')
                              ->first();
            if ($existe) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe un chofer activo con esa cédula'
                ], 422);
            }
            
            // Si existe uno inactivo, reactivarlo en lugar de crear uno nuevo
            $inactivo = Choferes::where('CEDULA', $request->cedula)
                                ->where('STATUS', 'I')
                                ->first();
            if ($inactivo) {
                DB::connection('oracle')->table('ALMACEN.CHOFERES')
                    ->where('ID_CHOFER', $inactivo->ID_CHOFER ?? $inactivo->id_chofer)
                    ->update([
                        'PRIMER_NOMBRE' => $request->primer_nombre,
                        'SEGUNDO_NOMBRE' => $request->segundo_nombre,
                        'PRIMER_APELLIDO' => $request->primer_apellido,
                        'SEGUNDO_APELLIDO' => $request->segundo_apellido,
                        'SEXO' => $request->sexo,
                        'TIPO_LICENCIA' => $request->tipo_licencia,
                        'STATUS' => 'A',
                        'FECHA_MODIFICACION' => now()
                    ]);
                DB::connection('oracle')->statement('COMMIT');
                
                Log::info("Chofer reactivado: ID {$inactivo->ID_CHOFER}, Cédula {$request->cedula}");
                
                return response()->json([
                    'success' => true,
                    'message' => 'Chofer reactivado exitosamente',
                    'data' => Choferes::find($inactivo->ID_CHOFER ?? $inactivo->id_chofer)
                ], 201);
            }

            DB::beginTransaction();

            // Obtener siguiente ID de la secuencia
            $nextId = DB::selectOne("SELECT ALMACEN.SEQ_CHOFERES.NEXTVAL as id FROM DUAL")->ID 
                   ?? DB::selectOne("SELECT ALMACEN.SEQ_CHOFERES.NEXTVAL as id FROM DUAL")->id;

            $chofer = Choferes::create([
                'ID_CHOFER' => $nextId,
                'CEDULA' => $request->cedula,
                'PRIMER_NOMBRE' => $request->primer_nombre,
                'SEGUNDO_NOMBRE' => $request->segundo_nombre,
                'PRIMER_APELLIDO' => $request->primer_apellido,
                'SEGUNDO_APELLIDO' => $request->segundo_apellido,
                'SEXO' => $request->sexo,
                'TIPO_LICENCIA' => $request->tipo_licencia,
                'STATUS' => 'A',
                'FECHA_CREACION' => now(),
                'FECHA_MODIFICACION' => now()
            ]);

            DB::connection('oracle')->getPdo()->commit();

            Log::info("Chofer creado: ID {$nextId}, Cédula {$request->cedula}");

            return response()->json([
                'success' => true,
                'message' => 'Chofer creado exitosamente',
                'data' => $chofer
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Error al crear chofer: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el chofer',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Mostrar un chofer específico
     * 
     * @param string $id ID del chofer
     * @return JsonResponse
     */
    public function show(string $id): JsonResponse
    {
        try {
            $chofer = Choferes::find($id);

            if (!$chofer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Chofer no encontrado'
                ], 404);
            }

            $data = [
                'id_chofer' => $chofer->ID_CHOFER ?? $chofer->id_chofer,
                'cedula' => $chofer->CEDULA ?? $chofer->cedula,
                'primer_nombre' => $chofer->PRIMER_NOMBRE ?? $chofer->primer_nombre,
                'segundo_nombre' => $chofer->SEGUNDO_NOMBRE ?? $chofer->segundo_nombre,
                'primer_apellido' => $chofer->PRIMER_APELLIDO ?? $chofer->primer_apellido,
                'segundo_apellido' => $chofer->SEGUNDO_APELLIDO ?? $chofer->segundo_apellido,
                'sexo' => $chofer->SEXO ?? $chofer->sexo,
                'tipo_licencia' => $chofer->TIPO_LICENCIA ?? $chofer->tipo_licencia,
                'status' => $chofer->STATUS ?? $chofer->status,
            ];

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener chofer {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el chofer',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Actualizar un chofer
     * 
     * @param Request $request
     * @param string $id ID del chofer
     * @return JsonResponse
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'cedula' => 'required|string|max:15',
            'primer_nombre' => 'required|string|max:50',
            'segundo_nombre' => 'nullable|string|max:50',
            'primer_apellido' => 'required|string|max:50',
            'segundo_apellido' => 'nullable|string|max:50',
            'sexo' => 'required|string|max:1|in:M,F',
            'tipo_licencia' => 'required|string|max:20'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $chofer = Choferes::find($id);

            if (!$chofer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Chofer no encontrado'
                ], 404);
            }

            // Actualizar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.CHOFERES')
                ->where('ID_CHOFER', $id)
                ->update([
                    'CEDULA' => $request->cedula,
                    'PRIMER_NOMBRE' => $request->primer_nombre,
                    'SEGUNDO_NOMBRE' => $request->segundo_nombre,
                    'PRIMER_APELLIDO' => $request->primer_apellido,
                    'SEGUNDO_APELLIDO' => $request->segundo_apellido,
                    'SEXO' => $request->sexo,
                    'TIPO_LICENCIA' => $request->tipo_licencia,
                    'FECHA_MODIFICACION' => now()
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Chofer actualizado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Chofer actualizado exitosamente',
                'data' => Choferes::find($id)
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al actualizar chofer {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el chofer',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Eliminar un chofer (soft delete)
     * 
     * @param string $id ID del chofer
     * @return JsonResponse
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $chofer = Choferes::find($id);

            if (!$chofer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Chofer no encontrado'
                ], 404);
            }

            // Soft delete usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.CHOFERES')
                ->where('ID_CHOFER', $id)
                ->update([
                    'STATUS' => 'I',
                    'FECHA_MODIFICACION' => now()
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Chofer eliminado (soft): ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Chofer eliminado exitosamente'
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al eliminar chofer {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el chofer',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
