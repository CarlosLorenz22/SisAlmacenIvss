<?php

namespace App\Http\Controllers\Almacenes\ProveedoresAlmacenes;

use App\Http\Controllers\Controller;
use App\Models\Proveedores;
use App\Models\TiposProveedores;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

/**
 * Controlador CRUD para Proveedores del Almacén
 * 
 * Gestiona las operaciones de creación, lectura, actualización
 * y eliminación de proveedores.
 */
class ProveedoresAlmacenController extends Controller
{
    /**
     * Número de registros por página
     */
    private const PER_PAGE = 10;

    /**
     * Listar proveedores con paginación
     * 
     * @param Request $request
     * @return JsonResponse Lista paginada de proveedores con tipo
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $page = (int) $request->get('page', 1);
            $offset = ($page - 1) * self::PER_PAGE;
            
            // Usar Query Builder con JOIN para Oracle
            $proveedores = DB::connection('oracle')
                ->table('ALMACEN.PROVEEDORES as p')
                ->leftJoin('ALMACEN.TIPOS_PROVEEDORES as tp', 'p.FK_ID_TIPO_PROVEEDOR', '=', 'tp.ID_TIPO_PROVEEDOR')
                ->select(
                    'p.ID_PROVEEDOR',
                    'p.NOMBRE_PROVEEDOR',
                    'p.TELEFONO',
                    'p.FECHA_REGISTRO',
                    'p.FK_ID_TIPO_PROVEEDOR',
                    'tp.NOMBRE_PROVEEDOR as NOMBRE_TIPO'
                )
                ->orderBy('p.ID_PROVEEDOR', 'asc')
                ->offset($offset)
                ->limit(self::PER_PAGE)
                ->get();

            $total = DB::connection('oracle')
                ->table('ALMACEN.PROVEEDORES')
                ->count();

            // Formatear datos a minúsculas
            $data = $proveedores->map(function ($proveedor) {
                return [
                    'id_proveedor' => $proveedor->id_proveedor ?? $proveedor->ID_PROVEEDOR,
                    'nombre_proveedor' => $proveedor->nombre_proveedor ?? $proveedor->NOMBRE_PROVEEDOR,
                    'telefono' => $proveedor->telefono ?? $proveedor->TELEFONO,
                    'fecha_registro' => $proveedor->fecha_registro ?? $proveedor->FECHA_REGISTRO,
                    'fk_id_tipo_proveedor' => $proveedor->fk_id_tipo_proveedor ?? $proveedor->FK_ID_TIPO_PROVEEDOR,
                    'nombre_tipo' => $proveedor->nombre_tipo ?? $proveedor->NOMBRE_TIPO
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $data,
                'pagination' => [
                    'current_page' => $page,
                    'per_page' => self::PER_PAGE,
                    'total' => $total,
                    'last_page' => ceil($total / self::PER_PAGE)
                ]
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener proveedores: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los proveedores',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Crear un nuevo proveedor
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'nombre_proveedor' => 'required|string|max:255',
            'telefono' => 'nullable|string|max:20',
            'fk_id_tipo_proveedor' => 'required|integer'
        ], [
            'nombre_proveedor.required' => 'El nombre del proveedor es obligatorio',
            'fk_id_tipo_proveedor.required' => 'El tipo de proveedor es obligatorio',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::connection('oracle')->beginTransaction();

            // Obtener siguiente ID de la secuencia
            $nextId = DB::selectOne("SELECT ALMACEN.SEQ_PROVEEDORES.NEXTVAL as id FROM DUAL")->ID 
                   ?? DB::selectOne("SELECT ALMACEN.SEQ_PROVEEDORES.NEXTVAL as id FROM DUAL")->id;

            // Crear proveedor usando Eloquent
            $proveedor = Proveedores::create([
                'ID_PROVEEDOR' => $nextId,
                'NOMBRE_PROVEEDOR' => $request->nombre_proveedor,
                'TELEFONO' => $request->telefono,
                'FK_ID_TIPO_PROVEEDOR' => $request->fk_id_tipo_proveedor,
                'FECHA_REGISTRO' => now(),
                'FECHA_MODIFICACION' => now()
            ]);

            DB::connection('oracle')->getPdo()->commit();

            Log::info("Proveedor creado: ID {$nextId}");

            return response()->json([
                'success' => true,
                'message' => 'Proveedor creado exitosamente',
                'data' => $proveedor
            ], 201);

        } catch (\Exception $e) {
            DB::connection('oracle')->rollBack();
            Log::error("Error al crear proveedor: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el proveedor',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Mostrar un proveedor específico
     * 
     * @param string $id ID del proveedor
     * @return JsonResponse
     */
    public function show(string $id): JsonResponse
    {
        try {
            $proveedor = Proveedores::with('tipoProveedor')->find($id);

            if (!$proveedor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Proveedor no encontrado'
                ], 404);
            }

            // Formatear respuesta
            $data = [
                'id_proveedor' => $proveedor->ID_PROVEEDOR ?? $proveedor->id_proveedor,
                'nombre_proveedor' => $proveedor->NOMBRE_PROVEEDOR ?? $proveedor->nombre_proveedor,
                'telefono' => $proveedor->TELEFONO ?? $proveedor->telefono,
                'fecha_registro' => $proveedor->FECHA_REGISTRO ?? $proveedor->fecha_registro,
                'fk_id_tipo_proveedor' => $proveedor->FK_ID_TIPO_PROVEEDOR ?? $proveedor->fk_id_tipo_proveedor,
                'nombre_tipo' => $proveedor->tipoProveedor->NOMBRE_PROVEEDOR 
                              ?? $proveedor->tipoProveedor->nombre_proveedor 
                              ?? null
            ];

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener proveedor {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el proveedor',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Actualizar un proveedor existente
     * 
     * @param Request $request
     * @param string $id ID del proveedor
     * @return JsonResponse
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'nombre_proveedor' => 'required|string|max:255',
            'telefono' => 'nullable|string|max:20',
            'fk_id_tipo_proveedor' => 'required|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $proveedor = Proveedores::find($id);

            if (!$proveedor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Proveedor no encontrado'
                ], 404);
            }

            // Actualizar usando Query Builder directamente para Oracle
            DB::connection('oracle')->table('ALMACEN.PROVEEDORES')
                ->where('ID_PROVEEDOR', $id)
                ->update([
                    'NOMBRE_PROVEEDOR' => $request->nombre_proveedor,
                    'TELEFONO' => $request->telefono,
                    'FK_ID_TIPO_PROVEEDOR' => $request->fk_id_tipo_proveedor,
                    'FECHA_MODIFICACION' => now()
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Proveedor actualizado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Proveedor actualizado exitosamente',
                'data' => Proveedores::find($id)
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al actualizar proveedor {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el proveedor',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Eliminar un proveedor (hard delete)
     * 
     * @param string $id ID del proveedor
     * @return JsonResponse
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $proveedor = Proveedores::find($id);

            if (!$proveedor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Proveedor no encontrado'
                ], 404);
            }

            // Eliminar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.PROVEEDORES')
                ->where('ID_PROVEEDOR', $id)
                ->delete();

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Proveedor eliminado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Proveedor eliminado exitosamente'
            ]);

        } catch (\Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al eliminar proveedor {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el proveedor',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener todos los tipos de proveedores
     * 
     * @return JsonResponse Lista de tipos de proveedores
     */
    public function getTipos(): JsonResponse
    {
        try {
            $tipos = TiposProveedores::orderBy('NOMBRE_PROVEEDOR', 'asc')->get();

            // Formatear respuesta
            $data = $tipos->map(function ($tipo) {
                return [
                    'id_tipo_proveedor' => $tipo->ID_TIPO_PROVEEDOR ?? $tipo->id_tipo_proveedor,
                    'nombre_tipo' => $tipo->NOMBRE_PROVEEDOR ?? $tipo->nombre_proveedor
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al obtener tipos de proveedores: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los tipos de proveedores',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
