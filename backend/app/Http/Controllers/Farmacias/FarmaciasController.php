<?php

namespace App\Http\Controllers\Farmacias;

use App\Http\Controllers\Controller;
use App\Models\Farmacia;
use App\Models\Instituciones;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class FarmaciasController extends Controller
{
    /**
     * Obtener todas las farmacias
     */
    public function index(Request $request)
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            $query = Farmacia::with('institucion');

            // Filtrar por institución si se proporciona
            if ($request->has('institucion_id')) {
                $query->where('fk_id_institucion', $request->institucion_id);
            }

            // Filtrar por estado
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            $total = $query->count();
            $farmacias = $query->orderBy('id_farmacia', 'asc')
                ->skip(($page - 1) * $perPage)
                ->take($perPage)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $farmacias,
                'pagination' => [
                    'current_page' => (int)$page,
                    'per_page' => $perPage,
                    'total' => $total,
                    'last_page' => ceil($total / $perPage)
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener farmacias',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener farmacia específica
     */
    public function show($id)
    {
        try {
            $farmacia = Farmacia::with(['institucion'])
                ->where('id_farmacia', $id)
                ->firstOrFail();

            return response()->json([
                'success' => true,
                'data' => $farmacia
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener farmacia',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Crear nueva farmacia
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nombre_farmacia' => ['required', 'string', 'max:200'],
            'codigo_farmacia' => ['nullable', 'string', 'max:50'],
            'fk_id_institucion' => ['required', 'integer', 'exists:INSTITUCIONES_ALMACEN,id_institucion'],
            'direccion' => ['nullable', 'string', 'max:300'],
            'telefono' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:120'],
            'responsable' => ['nullable', 'string', 'max:200'],
            'status' => ['nullable', 'string', 'in:A,I']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            // Generar ID desde secuencia Oracle
            $newId = DB::selectOne("SELECT ALMACEN.SEQ_FARMACIAS.NEXTVAL AS id FROM DUAL")->id;

            $farmacia = new Farmacia();
            $farmacia->id_farmacia = $newId;
            $farmacia->nombre_farmacia = $request->nombre_farmacia;
            $farmacia->codigo_farmacia = $request->codigo_farmacia;
            $farmacia->fk_id_institucion = $request->fk_id_institucion;
            $farmacia->direccion = $request->direccion;
            $farmacia->telefono = $request->telefono;
            $farmacia->email = $request->email;
            $farmacia->responsable = $request->responsable;
            $farmacia->status = $request->status ?? 'A';
            $farmacia->fecha_creacion = now();
            $farmacia->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Farmacia creada exitosamente',
                'data' => $farmacia->load('institucion')
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al crear farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar farmacia
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'nombre_farmacia' => ['required', 'string', 'max:200'],
            'codigo_farmacia' => ['nullable', 'string', 'max:50'],
            'fk_id_institucion' => ['required', 'integer'],
            'direccion' => ['nullable', 'string', 'max:300'],
            'telefono' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:120'],
            'responsable' => ['nullable', 'string', 'max:200'],
            'status' => ['nullable', 'string', 'in:A,I']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $farmacia = Farmacia::where('id_farmacia', $id)->firstOrFail();
            
            $farmacia->nombre_farmacia = $request->nombre_farmacia;
            $farmacia->codigo_farmacia = $request->codigo_farmacia;
            $farmacia->fk_id_institucion = $request->fk_id_institucion;
            $farmacia->direccion = $request->direccion;
            $farmacia->telefono = $request->telefono;
            $farmacia->email = $request->email;
            $farmacia->responsable = $request->responsable;
            if ($request->has('status')) {
                $farmacia->status = $request->status;
            }
            $farmacia->fecha_modificacion = now();
            $farmacia->save();

            return response()->json([
                'success' => true,
                'message' => 'Farmacia actualizada exitosamente',
                'data' => $farmacia->load('institucion')
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Eliminar farmacia
     */
    public function destroy($id)
    {
        try {
            $farmacia = Farmacia::where('id_farmacia', $id)->firstOrFail();
            
            // Verificar si tiene almacenes o usuarios asociados
            $countAlmacenes = DB::table('ALMACENES_FARMACIA')->where('fk_id_farmacia', $id)->count();
            if ($countAlmacenes > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se puede eliminar la farmacia porque tiene almacenes asociados'
                ], 409);
            }

            $countUsuarios = DB::connection('oracle')->table('SECURITY.USUARIOS_FARMACIA_ALMACEN')->where('fk_id_farmacia', $id)->count();
            if ($countUsuarios > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se puede eliminar la farmacia porque tiene usuarios asociados'
                ], 409);
            }

            $farmacia->delete();

            return response()->json([
                'success' => true,
                'message' => 'Farmacia eliminada exitosamente'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener farmacias por institución
     */
    public function porInstitucion($institucionId)
    {
        try {
            $farmacias = Farmacia::where('fk_id_institucion', $institucionId)
                ->where('status', 'A')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $farmacias
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener farmacias de la institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
