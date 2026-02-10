<?php

namespace App\Http\Controllers;

use App\Models\Instituciones;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Exception;

class InstitucionesController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $page = $request->get('page', 1);
            $perPage = $request->get('per_page', 10);
            
            $total = Instituciones::count();
            $instituciones = Instituciones::orderBy('ID_INSTITUCION', 'asc')
                ->skip(($page - 1) * $perPage)
                ->take($perPage)
                ->get();

            $lastPage = $perPage > 0 ? (int)ceil($total / $perPage) : 1;

            return response()->json([
                'success' => true,
                'message' => 'Instituciones obtenidas correctamente',
                'data' => $instituciones,
                'pagination' => [
                    'current_page' => (int)$page,
                    'per_page' => (int)$perPage,
                    'total' => (int)$total,
                    'last_page' => $lastPage
                ]
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener las instituciones',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all instituciones without pagination
     */
    public function getAll(): JsonResponse
    {
        try {
            $instituciones = Instituciones::orderBy('ID_INSTITUCION', 'asc')->get();

            return response()->json([
                'success' => true,
                'message' => 'Instituciones obtenidas correctamente',
                'data' => $instituciones
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener las instituciones',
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
            Log::info('Datos recibidos en store instituciones:', $request->all());
            
            // Validación de datos
            $validator = Validator::make($request->all(), [
                'NOMBRE_INSTITUCION' => 'required|string|max:200',
                'TIPO_INSTITUCION' => 'nullable|string|max:100',
                'DIRECCION' => 'nullable|string|max:500',
                'TELEFONO' => 'nullable|string|max:20',
                'EMAIL' => 'nullable|email|max:100',
                'STATUS' => 'nullable|in:A,I'
            ], [
                'NOMBRE_INSTITUCION.required' => 'El nombre de la institución es obligatorio',
                'NOMBRE_INSTITUCION.max' => 'El nombre no puede exceder 200 caracteres',
                'EMAIL.email' => 'El email debe ser válido',
                'STATUS.in' => 'El status debe ser A (Activo) o I (Inactivo)'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Obtener el siguiente ID de la secuencia
            $nextId = DB::selectOne('SELECT ALMACEN.SEQ_INSTITUCIONES.NEXTVAL as next_id FROM DUAL')->NEXT_ID ?? 
                      DB::selectOne('SELECT ALMACEN.SEQ_INSTITUCIONES.NEXTVAL as next_id FROM DUAL')->next_id;

            // Crear usando Eloquent
            $institucion = new Instituciones();
            $institucion->ID_INSTITUCION = $nextId;
            $institucion->NOMBRE_INSTITUCION = $request->NOMBRE_INSTITUCION;
            $institucion->TIPO_INSTITUCION = $request->TIPO_INSTITUCION;
            $institucion->DIRECCION = $request->DIRECCION;
            $institucion->TELEFONO = $request->TELEFONO;
            $institucion->EMAIL = $request->EMAIL;
            $institucion->STATUS = $request->STATUS ?? 'A';
            $institucion->FECHA_CREACION = now();
            $institucion->save();

            // Forzar commit
            DB::connection()->getPdo()->exec('COMMIT');

            return response()->json([
                'success' => true,
                'message' => 'Institución creada exitosamente',
                'data' => $institucion
            ], 201);
        } catch (Exception $e) {
            Log::error('Error al crear institución:', [
                'message' => $e->getMessage(),
                'line' => $e->getLine(),
                'file' => $e->getFile()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Error al crear la institución',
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
            $institucion = Instituciones::find($id);

            if (!$institucion) {
                return response()->json([
                    'success' => false,
                    'message' => 'Institución no encontrada'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $institucion
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener la institución',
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
            $institucion = Instituciones::find($id);

            if (!$institucion) {
                return response()->json([
                    'success' => false,
                    'message' => 'Institución no encontrada'
                ], 404);
            }

            // Validación de datos
            $validator = Validator::make($request->all(), [
                'NOMBRE_INSTITUCION' => 'required|string|max:200',
                'TIPO_INSTITUCION' => 'nullable|string|max:100',
                'DIRECCION' => 'nullable|string|max:500',
                'TELEFONO' => 'nullable|string|max:20',
                'EMAIL' => 'nullable|email|max:100',
                'STATUS' => 'nullable|in:A,I'
            ], [
                'NOMBRE_INSTITUCION.required' => 'El nombre de la institución es obligatorio',
                'NOMBRE_INSTITUCION.max' => 'El nombre no puede exceder 200 caracteres',
                'EMAIL.email' => 'El email debe ser válido',
                'STATUS.in' => 'El status debe ser A (Activo) o I (Inactivo)'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Actualizar usando SQL directo
            DB::statement("
                UPDATE ALMACEN.INSTITUCIONES_ALMACEN 
                SET 
                    NOMBRE_INSTITUCION = :nombre,
                    TIPO_INSTITUCION = :tipo,
                    DIRECCION = :direccion,
                    TELEFONO = :telefono,
                    EMAIL = :email,
                    STATUS = :status,
                    FECHA_MODIFICACION = SYSDATE
                WHERE ID_INSTITUCION = :id
            ", [
                'nombre' => $request->NOMBRE_INSTITUCION,
                'tipo' => $request->TIPO_INSTITUCION,
                'direccion' => $request->DIRECCION,
                'telefono' => $request->TELEFONO,
                'email' => $request->EMAIL,
                'status' => $request->STATUS ?? $institucion->STATUS,
                'id' => $id
            ]);
            
            // Forzar commit
            DB::connection()->getPdo()->exec('COMMIT');
            
            // Recargar datos actualizados
            $institucionActualizada = Instituciones::find($id);

            return response()->json([
                'success' => true,
                'message' => 'Institución actualizada exitosamente',
                'data' => $institucionActualizada
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar la institución',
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
            $institucion = Instituciones::find($id);

            if (!$institucion) {
                return response()->json([
                    'success' => false,
                    'message' => 'Institución no encontrada'
                ], 404);
            }

            // Verificar si tiene almacenes asociados
            $result = DB::selectOne('SELECT COUNT(*) as TOTAL FROM ALMACEN.ALMACENES WHERE FK_ID_INSTITUCION = ?', [$id]);
            $almacenesCount = $result->TOTAL ?? $result->total ?? 0;

            if ($almacenesCount > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se puede eliminar la institución porque tiene ' . $almacenesCount . ' almacenes asociados'
                ], 400);
            }

            // Eliminar físicamente usando SQL directo
            DB::statement('DELETE FROM ALMACEN.INSTITUCIONES_ALMACEN WHERE ID_INSTITUCION = :id', ['id' => $id]);
            
            // Forzar commit
            DB::connection()->getPdo()->exec('COMMIT');

            return response()->json([
                'success' => true,
                'message' => 'Institución eliminada exitosamente'
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar la institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
