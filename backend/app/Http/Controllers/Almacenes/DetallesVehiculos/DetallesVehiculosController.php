<?php

namespace App\Http\Controllers\Almacenes\DetallesVehiculos;

use App\Http\Controllers\Controller;
use App\Models\DetallesVehiculo;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

/**
 * Controlador CRUD para Detalles de Vehículos
 * 
 * Gestiona la información técnica detallada de los vehículos
 * como marca, modelo, año, motor, serial, chasis, etc.
 */
class DetallesVehiculosController extends Controller
{
    /**
     * Listar todos los detalles de vehículos activos (paginado)
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            $detalles = DetallesVehiculo::activo()
                ->orderBy('ID_DETALLE_VEHICULO', 'asc')
                ->paginate($perPage, ['*'], 'page', $page);

            return response()->json([
                'success' => true,
                'data' => $detalles->items(),
                'pagination' => [
                    'current_page' => $detalles->currentPage(),
                    'per_page' => $detalles->perPage(),
                    'total' => $detalles->total(),
                    'last_page' => $detalles->lastPage()
                ]
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener detalles de vehículos: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los detalles de vehículos',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener detalles por matrícula de vehículo
     * 
     * @param string $matricula
     * @return JsonResponse
     */
    public function getByMatricula(string $matricula): JsonResponse
    {
        try {
            $detalle = DetallesVehiculo::activo()
                ->deVehiculo($matricula)
                ->first();

            if (!$detalle) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontraron detalles para este vehículo'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $detalle
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener detalle por matrícula {$matricula}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el detalle',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Crear un nuevo detalle de vehículo
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        Log::info("DetallesVehiculo store - Datos recibidos: " . json_encode($request->all()));
        
        $validator = Validator::make($request->all(), [
            'fk_matricula_vehiculo' => 'required|string|max:20',
            'marca' => 'required|string|max:50',
            'modelo' => 'required|string|max:50',
            'anio' => 'required|integer|min:1900|max:2100',
            'color' => 'required|string|max:30',
            'numero_motor' => 'nullable|string|max:50',
            'numero_serial' => 'nullable|string|max:50',
            'numero_chasis' => 'nullable|string|max:50',
            'kilometraje' => 'nullable|numeric|min:0',
            'combustible' => 'nullable|string|max:20',
            'numero_puertas' => 'nullable|integer|min:1|max:10',
            'numero_asientos' => 'nullable|integer|min:1|max:50',
            'observaciones' => 'nullable|string|max:500'
        ], [
            'fk_matricula_vehiculo.required' => 'La matrícula del vehículo es obligatoria',
            'marca.required' => 'La marca es obligatoria',
            'modelo.required' => 'El modelo es obligatorio',
            'anio.required' => 'El año es obligatorio',
            'color.required' => 'El color es obligatorio',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            // Obtener siguiente ID
            $nextId = DB::selectOne("SELECT ALMACEN.SEQ_DETALLES_VEHICULOS.NEXTVAL as id FROM DUAL")->ID 
                   ?? DB::selectOne("SELECT ALMACEN.SEQ_DETALLES_VEHICULOS.NEXTVAL as id FROM DUAL")->id;

            // Crear detalle
            $detalle = DetallesVehiculo::create([
                'ID_DETALLE_VEHICULO' => $nextId,
                'FK_MATRICULA_VEHICULO' => $request->fk_matricula_vehiculo,
                'MARCA' => $request->marca,
                'MODELO' => $request->modelo,
                'ANIO' => $request->anio,
                'COLOR' => $request->color,
                'NUMERO_MOTOR' => $request->numero_motor,
                'NUMERO_SERIAL' => $request->numero_serial,
                'NUMERO_CHASIS' => $request->numero_chasis,
                'KILOMETRAJE' => $request->kilometraje,
                'COMBUSTIBLE' => $request->combustible,
                'NUMERO_PUERTAS' => $request->numero_puertas,
                'NUMERO_ASIENTOS' => $request->numero_asientos,
                'OBSERVACIONES' => $request->observaciones,
                'STATUS' => 'A'
            ]);

            DB::connection('oracle')->getPdo()->commit();

            Log::info("Detalle de vehículo creado: ID {$nextId}");

            return response()->json([
                'success' => true,
                'message' => 'Detalle de vehículo creado exitosamente',
                'data' => $detalle
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Error al crear detalle de vehículo: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el detalle de vehículo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Mostrar un detalle de vehículo específico
     * 
     * @param string $id
     * @return JsonResponse
     */
    public function show(string $id): JsonResponse
    {
        try {
            $detalle = DetallesVehiculo::find($id);

            if (!$detalle) {
                return response()->json([
                    'success' => false,
                    'message' => 'Detalle no encontrado'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $detalle
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener detalle {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el detalle',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Actualizar un detalle de vehículo
     * 
     * @param Request $request
     * @param string $id
     * @return JsonResponse
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'marca' => 'required|string|max:50',
            'modelo' => 'required|string|max:50',
            'anio' => 'required|integer|min:1900|max:2100',
            'color' => 'required|string|max:30',
            'numero_motor' => 'nullable|string|max:50',
            'numero_serial' => 'nullable|string|max:50',
            'numero_chasis' => 'nullable|string|max:50',
            'kilometraje' => 'nullable|numeric|min:0',
            'combustible' => 'nullable|string|max:20',
            'numero_puertas' => 'nullable|integer|min:1|max:10',
            'numero_asientos' => 'nullable|integer|min:1|max:50',
            'observaciones' => 'nullable|string|max:500'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $detalle = DetallesVehiculo::find($id);

            if (!$detalle) {
                return response()->json([
                    'success' => false,
                    'message' => 'Detalle no encontrado'
                ], 404);
            }

            // Actualizar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.DETALLES_VEHICULOS')
                ->where('ID_DETALLE_VEHICULO', $id)
                ->update([
                    'MARCA' => $request->marca,
                    'MODELO' => $request->modelo,
                    'ANIO' => $request->anio,
                    'COLOR' => $request->color,
                    'NUMERO_MOTOR' => $request->numero_motor,
                    'NUMERO_SERIAL' => $request->numero_serial,
                    'NUMERO_CHASIS' => $request->numero_chasis,
                    'KILOMETRAJE' => $request->kilometraje,
                    'COMBUSTIBLE' => $request->combustible,
                    'NUMERO_PUERTAS' => $request->numero_puertas,
                    'NUMERO_ASIENTOS' => $request->numero_asientos,
                    'OBSERVACIONES' => $request->observaciones
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Detalle de vehículo actualizado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Detalle de vehículo actualizado exitosamente',
                'data' => DetallesVehiculo::find($id)
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al actualizar detalle {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el detalle de vehículo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Eliminar un detalle de vehículo (soft delete)
     * 
     * @param string $id
     * @return JsonResponse
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $detalle = DetallesVehiculo::find($id);

            if (!$detalle) {
                return response()->json([
                    'success' => false,
                    'message' => 'Detalle no encontrado'
                ], 404);
            }

            // Soft delete usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.DETALLES_VEHICULOS')
                ->where('ID_DETALLE_VEHICULO', $id)
                ->update(['STATUS' => 'I']);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Detalle de vehículo desactivado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Detalle de vehículo eliminado exitosamente'
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al eliminar detalle {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el detalle de vehículo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
