<?php

namespace App\Http\Controllers\Almacenes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Almacen;
use App\Models\TipoAlmacen;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Exception;

class AlmacenController extends Controller
{
    /**
     * Get all tipos de almacén (types of warehouse)
     * Obtiene todos los tipos de almacén disponibles para el dropdown
     * 
     * @return JsonResponse
     */
    public function getTipos(): JsonResponse
    {
        try {
            $tipos = TipoAlmacen::where('ESTATUS', 'A')
                ->orderBy('NOMBRE_TIPO', 'asc')
                ->get(['ID_TIPO_ALMACEN', 'NOMBRE_TIPO', 'DESCRIPCION']);

            return response()->json([
                'success' => true,
                'message' => 'Tipos de almacén obtenidos correctamente',
                'data' => $tipos
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los tipos de almacén',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all instituciones
     * Obtiene todas las instituciones disponibles
     * 
     * @return JsonResponse
     */
    public function getInstituciones(): JsonResponse
    {
        try {
            $instituciones = \App\Models\Instituciones::where('STATUS', 'A')
                ->orderBy('NOMBRE_INSTITUCION', 'asc')
                ->get(['ID_INSTITUCION', 'NOMBRE_INSTITUCION']);

            return response()->json([
                'success' => true,
                'message' => 'Instituciones obtenidas correctamente',
                'data' => $instituciones
            ], 200);
        } catch (Exception $e) {
            Log::error("Error al obtener instituciones: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener las instituciones',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Display a listing of the resource.
     * Obtiene todos los almacenes con su relación de tipo de almacén
     * 
     * @return JsonResponse
     */
    /**
     * Obtener almacenes por institución
     */
    public function almacenesPorInstitucion($institucionId): JsonResponse
    {
        try {
            $almacenes = Almacen::with([
                'tipoAlmacen' => function($query) {
                    $query->select('ID_TIPO_ALMACEN', 'NOMBRE_TIPO', 'DESCRIPCION');
                },
                'institucion' => function($query) {
                    $query->select('ID_INSTITUCION', 'NOMBRE_INSTITUCION');
                }
            ])
            ->where('FK_ID_INSTITUCION', $institucionId)
            ->orderBy('ID_ALMACEN', 'desc')
            ->get();

            // Normalizar para incluir el nombre de la institución
            $data = $almacenes->map(function($a) {
                return [
                    'ID_ALMACEN' => $a->ID_ALMACEN ?? $a->id_almacen,
                    'NOMBRE_ALMACEN' => $a->NOMBRE_ALMACEN ?? $a->nombre_almacen,
                    'TIPO_ALMACEN' => $a->tipoAlmacen,
                    'FK_ID_TIPO' => $a->FK_ID_TIPO ?? $a->fk_id_tipo,
                    'STATUS' => $a->STATUS ?? $a->status,
                    'FK_ID_INSTITUCION' => $a->FK_ID_INSTITUCION ?? $a->fk_id_institucion,
                    'INSTITUCION' => $a->institucion ? $a->institucion->nombre_institucion : 'Sin institución',
                ];
            });

            return response()->json([
                'success' => true,
                'message' => 'Almacenes obtenidos correctamente',
                'data' => $data
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los almacenes',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function index(Request $request): JsonResponse
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            $total = Almacen::count();
            $almacenes = Almacen::with(['tipoAlmacen', 'institucion'])
            ->orderBy('id_almacen', 'asc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get();

            // Normalizar datos para el frontend
            $data = $almacenes->map(function($a) {
                $tipoAlmacen = null;
                if ($a->tipoAlmacen) {
                    $tipoAlmacen = [
                        'ID_TIPO_ALMACEN' => (int)($a->tipoAlmacen->id_tipo_almacen ?? $a->tipoAlmacen->ID_TIPO_ALMACEN),
                        'NOMBRE_TIPO' => $a->tipoAlmacen->nombre_tipo ?? $a->tipoAlmacen->NOMBRE_TIPO ?? 'Sin tipo',
                        'DESCRIPCION' => $a->tipoAlmacen->descripcion ?? $a->tipoAlmacen->DESCRIPCION ?? '',
                    ];
                }
                
                $fkIdTipo = $a->fk_id_tipo ?? $a->FK_ID_TIPO;
                
                return [
                    'ID_ALMACEN' => (int)($a->id_almacen ?? $a->ID_ALMACEN),
                    'NOMBRE_ALMACEN' => $a->nombre_almacen ?? $a->NOMBRE_ALMACEN,
                    'TIPO_ALMACEN' => $tipoAlmacen,
                    'FK_ID_TIPO' => $fkIdTipo ? (int)$fkIdTipo : null,
                    'STATUS' => $a->status ?? $a->STATUS,
                    'FK_ID_INSTITUCION' => $a->fk_id_institucion ?? $a->FK_ID_INSTITUCION,
                    'INSTITUCION' => $a->institucion ? ($a->institucion->nombre_institucion ?? $a->institucion->NOMBRE_INSTITUCION) : 'Sin institución',
                ];
            });

            return response()->json([
                'success' => true,
                'message' => 'Almacenes obtenidos correctamente',
                'data' => $data,
                'pagination' => [
                    'current_page' => (int)$page,
                    'per_page' => $perPage,
                    'total' => $total,
                    'last_page' => ceil($total / $perPage)
                ]
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los almacenes',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     * Crea un nuevo almacén con validación de datos
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            Log::info('Datos recibidos en store:', $request->all());
            
            // Validación de datos
            $validator = Validator::make($request->all(), [
                'NOMBRE_ALMACEN' => 'required|string|max:255',
                'FK_ID_TIPO' => 'required|integer',
                'FK_ID_INSTITUCION' => 'nullable|integer',
                'INSTITUCION' => 'nullable|string|max:255',
                'STATUS' => 'nullable|in:A,I'
            ], [
                'NOMBRE_ALMACEN.required' => 'El nombre del almacén es obligatorio',
                'NOMBRE_ALMACEN.unique' => 'Ya existe un almacén con este nombre',
                'NOMBRE_ALMACEN.max' => 'El nombre no puede exceder 255 caracteres',
                'FK_ID_TIPO.required' => 'El tipo de almacén es obligatorio',
                'FK_ID_TIPO.exists' => 'El tipo de almacén seleccionado no existe',
                'FK_ID_INSTITUCION.exists' => 'La institución seleccionada no existe',
                'STATUS.in' => 'El status debe ser A (Activo) o I (Inactivo)'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $fkIdInstitucion = null;

            // Si se envía FK_ID_INSTITUCION, usar directamente
            if ($request->filled('FK_ID_INSTITUCION')) {
                $fkIdInstitucion = $request->FK_ID_INSTITUCION;
            }

            // Obtener el siguiente ID de la secuencia
            $nextId = DB::selectOne('SELECT ALMACEN.SEQ_ALMACENES.NEXTVAL as next_id FROM DUAL')->NEXT_ID ?? DB::selectOne('SELECT ALMACEN.SEQ_ALMACENES.NEXTVAL as next_id FROM DUAL')->next_id;

            // Crear usando Eloquent
            $almacen = new Almacen();
            $almacen->ID_ALMACEN = $nextId;
            $almacen->NOMBRE_ALMACEN = $request->NOMBRE_ALMACEN;
            $almacen->FK_ID_TIPO = $request->FK_ID_TIPO;
            $almacen->FK_ID_INSTITUCION = $fkIdInstitucion;
            $almacen->STATUS = $request->STATUS ?? 'A';
            $almacen->FECHA_CREACION = now();
            $almacen->save();

            // Forzar commit
            DB::connection()->getPdo()->exec('COMMIT');

            // Recargar con relaciones
            $almacen = Almacen::with('tipoAlmacen', 'institucion')->find($nextId);

            return response()->json([
                'success' => true,
                'message' => 'Almacén creado exitosamente',
                'data' => $almacen
            ], 201);
        } catch (Exception $e) {
            Log::error('Error al crear almacén:', [
                'message' => $e->getMessage(),
                'line' => $e->getLine(),
                'file' => $e->getFile(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el almacén',
                'error' => $e->getMessage(),
                'line' => $e->getLine()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     * Obtiene un almacén específico por su ID
     * 
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $almacen = Almacen::with('tipoAlmacen')->find($id);

            if (!$almacen) {
                return response()->json([
                    'success' => false,
                    'message' => 'Almacén no encontrado'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Almacén creado exitosamente',
                'data' => $almacen
            ], 201);
        } catch (Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el almacén',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     * Actualiza un almacén existente
     * 
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $almacen = Almacen::find($id);

            if (!$almacen) {
                return response()->json([
                    'success' => false,
                    'message' => 'Almacén no encontrado'
                ], 404);
            }

            // Validación de datos
            $validator = Validator::make($request->all(), [
                'NOMBRE_ALMACEN' => 'required|string|max:255|unique:ALMACENES,NOMBRE_ALMACEN,' . $id . ',ID_ALMACEN',
                'FK_ID_TIPO' => 'required|integer|exists:TIPOS_ALMACEN,ID_TIPO_ALMACEN',
                'STATUS' => 'nullable|in:A,I'
            ], [
                'NOMBRE_ALMACEN.required' => 'El nombre del almacén es obligatorio',
                'NOMBRE_ALMACEN.unique' => 'Ya existe un almacén con este nombre',
                'NOMBRE_ALMACEN.max' => 'El nombre no puede exceder 255 caracteres',
                'FK_ID_TIPO.required' => 'El tipo de almacén es obligatorio',
                'FK_ID_TIPO.exists' => 'El tipo de almacén seleccionado no existe',
                'STATUS.in' => 'El status debe ser A (Activo) o I (Inactivo)'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Actualizar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.ALMACENES')
                ->where('ID_ALMACEN', $id)
                ->update([
                    'NOMBRE_ALMACEN' => $request->NOMBRE_ALMACEN,
                    'FK_ID_TIPO' => $request->FK_ID_TIPO,
                    'STATUS' => $request->STATUS ?? $almacen->STATUS,
                    'FECHA_MODIFICACION' => now()
                ]);

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Almacén actualizado: ID {$id}");
            
            // Obtener el registro actualizado directamente de la BD
            $almacenActualizado = Almacen::with('tipoAlmacen')->find($id);

            return response()->json([
                'success' => true,
                'message' => 'Almacén actualizado exitosamente',
                'data' => $almacenActualizado
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el almacén',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     * Elimina un almacén de forma permanente de la base de datos
     * 
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $almacen = Almacen::find($id);

            if (!$almacen) {
                return response()->json([
                    'success' => false,
                    'message' => 'Almacén no encontrado'
                ], 404);
            }

            // Eliminar usando Query Builder para Oracle
            DB::connection('oracle')->table('ALMACEN.ALMACENES')
                ->where('ID_ALMACEN', $id)
                ->delete();

            // Commit explícito para Oracle
            DB::connection('oracle')->statement('COMMIT');

            Log::info("Almacén eliminado: ID {$id}");

            return response()->json([
                'success' => true,
                'message' => 'Almacén eliminado exitosamente'
            ], 200);
        } catch (Exception $e) {
            DB::connection('oracle')->statement('ROLLBACK');
            Log::error("Error al eliminar almacén {$id}: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el almacén',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

        /**
         * Obtener almacén activo por ID de institución (para retiros)
         * Retorna JSON normalizado para consumo desde el frontend.
         *
         * @param int $institucionId
         * @return JsonResponse
         */
        public function getAlmacenPorInstitucion($institucionId): JsonResponse
        {
            try {
                Log::info('Buscando almacén para institución: ' . $institucionId);

                $almacen = Almacen::where('FK_ID_INSTITUCION', $institucionId)
                    ->where('STATUS', 'A')
                    ->first();

                if (!$almacen) {
                    Log::info('No se encontró almacén para institución: ' . $institucionId);
                    return response()->json([
                        'success' => false,
                        'message' => 'La institución seleccionada no tiene un almacén asignado.'
                    ], 404);
                }

                $data = [
                    'ID_ALMACEN' => $almacen->id_almacen ?? $almacen->ID_ALMACEN ?? null,
                    'NOMBRE_ALMACEN' => $almacen->nombre_almacen ?? $almacen->NOMBRE_ALMACEN ?? null,
                    'FK_ID_INSTITUCION' => $almacen->fk_id_institucion ?? $almacen->FK_ID_INSTITUCION ?? null,
                ];

                Log::info('Almacén encontrado:', $data);

                return response()->json([
                    'success' => true,
                    'data' => $data
                ], 200);
            } catch (Exception $e) {
                Log::error('Error en getAlmacenPorInstitucion: ' . $e->getMessage());
                return response()->json([
                    'success' => false,
                    'message' => 'Error al buscar el almacén',
                    'error' => $e->getMessage()
                ], 500);
            }
        }
}
