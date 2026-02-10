<?php

namespace App\Http\Controllers\Farmacias;

use App\Http\Controllers\Controller;
use App\Models\AlmacenFarmacia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class AlmacenesFarmaciaController extends Controller
{
    /**
     * Obtener todos los almacenes de farmacia
     */
    public function index(Request $request)
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            $query = AlmacenFarmacia::with('farmacia');

            if ($request->has('farmacia_id')) {
                $query->where('fk_id_farmacia', $request->farmacia_id);
            }

            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            $total = $query->count();
            $almacenes = $query->orderBy('id_almacen_farmacia', 'asc')
                ->skip(($page - 1) * $perPage)
                ->take($perPage)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $almacenes,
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
                'message' => 'Error al obtener almacenes de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener almacén específico
     */
    public function show($id)
    {
        try {
            $almacen = AlmacenFarmacia::with('farmacia')->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $almacen
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener almacén de farmacia',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Crear nuevo almacén de farmacia
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nombre_almacen' => ['required', 'string', 'max:200'],
            'codigo_almacen' => ['nullable', 'string', 'max:50'],
            'fk_id_farmacia' => ['required', 'integer'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'capacidad' => ['nullable', 'integer', 'min:0'],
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
            // Validar que la farmacia existe
            $farmacia = DB::connection('oracle')
                ->table('ALMACEN.FARMACIAS')
                ->where('id_farmacia', $request->fk_id_farmacia)
                ->first();
            
            if (!$farmacia) {
                return response()->json([
                    'success' => false,
                    'message' => 'La farmacia especificada no existe',
                    'errors' => ['fk_id_farmacia' => ['La farmacia no existe']]
                ], 422);
            }

            // Validar unicidad del código si se proporciona
            if ($request->codigo_almacen) {
                $existe = DB::connection('oracle')
                    ->table('ALMACEN.ALMACENES_FARMACIA')
                    ->where('codigo_almacen', $request->codigo_almacen)
                    ->where('status', '!=', 'I')
                    ->first();
                
                if ($existe) {
                    return response()->json([
                        'success' => false,
                        'message' => 'El código de almacén ya existe',
                        'errors' => ['codigo_almacen' => ['Este código ya está registrado']]
                    ], 422);
                }
            }

            DB::connection('oracle')->beginTransaction();

            $newId = DB::connection('oracle')->selectOne("SELECT ALMACEN.SEQ_ALMACENES_FARMACIA.NEXTVAL AS id FROM DUAL")->id;

            $almacen = new AlmacenFarmacia();
            $almacen->id_almacen_farmacia = $newId;
            $almacen->nombre_almacen = $request->nombre_almacen;
            $almacen->codigo_almacen = $request->codigo_almacen;
            $almacen->fk_id_farmacia = $request->fk_id_farmacia;
            $almacen->descripcion = $request->descripcion;
            $almacen->capacidad = $request->capacidad;
            $almacen->status = $request->status ?? 'A';
            $almacen->fecha_creacion = now();
            $almacen->save();

            DB::connection('oracle')->commit();

            return response()->json([
                'success' => true,
                'message' => 'Almacén de farmacia creado exitosamente',
                'data' => $almacen->load('farmacia')
            ], 201);

        } catch (\Exception $e) {
            DB::connection('oracle')->rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al crear almacén de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar almacén de farmacia
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'nombre_almacen' => ['required', 'string', 'max:200'],
            'codigo_almacen' => ['nullable', 'string', 'max:50'],
            'fk_id_farmacia' => ['required', 'integer'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'capacidad' => ['nullable', 'integer', 'min:0'],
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
            $almacen = AlmacenFarmacia::findOrFail($id);
            
            $almacen->nombre_almacen = $request->nombre_almacen;
            $almacen->codigo_almacen = $request->codigo_almacen;
            $almacen->fk_id_farmacia = $request->fk_id_farmacia;
            $almacen->descripcion = $request->descripcion;
            $almacen->capacidad = $request->capacidad;
            if ($request->has('status')) {
                $almacen->status = $request->status;
            }
            $almacen->fecha_modificacion = now();
            $almacen->save();

            return response()->json([
                'success' => true,
                'message' => 'Almacén de farmacia actualizado exitosamente',
                'data' => $almacen->load('farmacia')
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar almacén de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Desactivar almacén de farmacia
     */
    public function destroy($id)
    {
        try {
            $almacen = AlmacenFarmacia::findOrFail($id);
            $almacen->status = 'I';
            $almacen->fecha_modificacion = now();
            $almacen->save();

            return response()->json([
                'success' => true,
                'message' => 'Almacén de farmacia desactivado exitosamente',
                'data' => $almacen->load('farmacia')
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al desactivar almacén de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener almacenes por farmacia
     */
    public function porFarmacia($farmaciaId)
    {
        try {
            $almacenes = AlmacenFarmacia::where('fk_id_farmacia', $farmaciaId)
                ->where('status', 'A')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $almacenes
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener almacenes de la farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
