<?php

namespace App\Http\Controllers\Almacenes\VehiculosAlmacenes;

use App\Http\Controllers\Controller;
use App\Models\Vehiculos;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

/**
 * Controlador CRUD para Vehículos del Almacén
 * 
 * Gestiona las operaciones de creación, lectura, actualización
 * y eliminación (soft delete) de vehículos registrados.
 */
class VehiculosAlmacenController extends Controller
{
    /**
     * Número de registros por página
     */
    private const PER_PAGE = 10;

    /**
     * Listar vehículos activos con paginación
     * 
     * @param Request $request
     * @return JsonResponse Lista paginada de vehículos
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $page = (int) $request->get('page', 1);
            
            // Usar Eloquent con paginación
            $vehiculos = Vehiculos::where('STATUS', 'A')
                ->orderBy('ID_VEHICULO', 'asc')
                ->paginate(self::PER_PAGE, ['*'], 'page', $page);

            return response()->json([
                'success' => true,
                'data' => $vehiculos->items(),
                'pagination' => [
                    'current_page' => $vehiculos->currentPage(),
                    'per_page' => $vehiculos->perPage(),
                    'total' => $vehiculos->total(),
                    'last_page' => $vehiculos->lastPage()
                ]
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener vehículos: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los vehículos',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Crear un nuevo vehículo
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        // Validar datos de entrada
        $validator = Validator::make($request->all(), [
            'matricula' => 'required|string|max:20',
            'tipo_vehiculo' => 'required|string|max:50',
            'capacidad_carga' => 'required|numeric|min:0'
        ], [
            'matricula.required' => 'La matrícula es obligatoria',
            'tipo_vehiculo.required' => 'El tipo de vehículo es obligatorio',
            'capacidad_carga.required' => 'La capacidad de carga es obligatoria',
            'capacidad_carga.numeric' => 'La capacidad de carga debe ser numérica',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $matricula = strtoupper($request->matricula);
            
            // Verificar si ya existe un vehículo con esta matrícula
            $vehiculoExistente = Vehiculos::whereRaw('UPPER(MATRICULA) = ?', [$matricula])->first();
            
            if ($vehiculoExistente) {
                if ($vehiculoExistente->STATUS === 'A') {
                    // Si existe y está activo, devolver error
                    return response()->json([
                        'success' => false,
                        'message' => 'Ya existe un vehículo con esta matrícula'
                    ], 409);
                } else {
                    // Si existe pero está eliminado, reactivarlo
                    DB::connection('oracle')->table('ALMACEN.VEHICULOS')
                        ->where('ID_VEHICULO', $vehiculoExistente->ID_VEHICULO)
                        ->update([
                            'TIPO_VEHICULO' => $request->tipo_vehiculo,
                            'CAPACIDAD_CARGA' => $request->capacidad_carga,
                            'STATUS' => 'A',
                            'FECHA_MODIFICACION' => now()
                        ]);
                    
                    DB::connection('oracle')->statement('COMMIT');
                    
                    Log::info("Vehículo reactivado: ID {$vehiculoExistente->ID_VEHICULO}, Matrícula {$matricula}");
                    
                    return response()->json([
                        'success' => true,
                        'message' => 'Vehículo reactivado exitosamente',
                        'data' => Vehiculos::find($vehiculoExistente->ID_VEHICULO)
                    ], 201);
                }
            }

            // Si no existe, crear uno nuevo
            DB::beginTransaction();

            // Obtener siguiente ID de la secuencia
            $nextId = DB::selectOne("SELECT ALMACEN.SEQ_VEHICULOS.NEXTVAL as id FROM DUAL")->ID 
                   ?? DB::selectOne("SELECT ALMACEN.SEQ_VEHICULOS.NEXTVAL as id FROM DUAL")->id;

            // Crear vehículo usando Eloquent
            $vehiculo = Vehiculos::create([
                'ID_VEHICULO' => $nextId,
                'MATRICULA' => $matricula,
                'TIPO_VEHICULO' => $request->tipo_vehiculo,
                'CAPACIDAD_CARGA' => $request->capacidad_carga,
                'STATUS' => 'A',
                'FECHA_CREACION' => now(),
                'FECHA_MODIFICACION' => now()
            ]);

            DB::connection('oracle')->getPdo()->commit();

            Log::info("Vehículo creado: ID {$nextId}");

            return response()->json([
                'success' => true,
                'message' => 'Vehículo creado exitosamente',
                'data' => $vehiculo
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Error al crear vehículo: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el vehículo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Mostrar un vehículo específico
     * 
     * @param string $id ID del vehículo
     * @return JsonResponse
     */
    public function show(string $id): JsonResponse
    {
        try {
            $vehiculo = Vehiculos::find($id);

            if (!$vehiculo) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vehículo no encontrado'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $vehiculo
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener vehículo {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el vehículo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Actualizar un vehículo existente
     * 
     * @param Request $request
     * @param string $id ID del vehículo
     * @return JsonResponse
     */
    public function update(Request $request, string $id): JsonResponse
    {
        // Validar datos de entrada
        $validator = Validator::make($request->all(), [
            'tipo_vehiculo' => 'required|string|max:50',
            'capacidad_carga' => 'required|numeric|min:0'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $vehiculo = Vehiculos::find($id);

            if (!$vehiculo) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vehículo no encontrado'
                ], 404);
            }

            // Actualizar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.VEHICULOS')
                ->where('ID_VEHICULO', $id)
                ->update([
                    'TIPO_VEHICULO' => $request->tipo_vehiculo,
                    'CAPACIDAD_CARGA' => $request->capacidad_carga,
                    'FECHA_MODIFICACION' => now()
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Vehículo actualizado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Vehículo actualizado exitosamente',
                'data' => Vehiculos::find($id)
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al actualizar vehículo {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el vehículo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Eliminar un vehículo (soft delete)
     * 
     * Cambia el status a 'I' (Inactivo) en lugar de eliminar físicamente.
     * 
     * @param string $id ID del vehículo
     * @return JsonResponse
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $vehiculo = Vehiculos::find($id);

            if (!$vehiculo) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vehículo no encontrado'
                ], 404);
            }

            // Soft delete usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.VEHICULOS')
                ->where('ID_VEHICULO', $id)
                ->update([
                    'STATUS' => 'I',
                    'FECHA_MODIFICACION' => now()
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Vehículo eliminado (soft): ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Vehículo eliminado exitosamente'
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al eliminar vehículo {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el vehículo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
