<?php

namespace App\Http\Controllers\Farmacias;

use App\Http\Controllers\Controller;
use App\Models\UsuarioFarmacia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class UsuariosFarmaciaController extends Controller
{
    /**
     * Obtener todos los usuarios de farmacia
     */
    public function index(Request $request)
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            $query = UsuarioFarmacia::with(['rol', 'farmacia']);

            if ($request->has('farmacia_id')) {
                $query->where('fk_id_farmacia', $request->farmacia_id);
            }

            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            $total = $query->count();
            $usuarios = $query->orderBy('id_usuario_farmacia', 'asc')
                ->skip(($page - 1) * $perPage)
                ->take($perPage)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $usuarios,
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
                'message' => 'Error al obtener usuarios de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener usuario específico
     */
    public function show($id)
    {
        try {
            $usuario = UsuarioFarmacia::with(['rol', 'farmacia'])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $usuario
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener usuario de farmacia',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Crear nuevo usuario de farmacia
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'cedula' => ['required', 'string', 'max:20'],
            'nombre_usuario' => ['required', 'string', 'max:60'],
            'email' => ['required', 'email', 'max:120'],
            'password' => ['required', 'string', 'min:6', 'max:120'],
            'fk_id_rol' => ['required', 'integer'],
            'fk_id_farmacia' => ['required', 'integer', 'exists:FARMACIAS,id_farmacia'],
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

            $newId = DB::selectOne("SELECT SECURITY.SEQ_USUARIOS_FARMACIA_ALM.NEXTVAL AS id FROM DUAL")->id;

            $usuario = new UsuarioFarmacia();
            $usuario->id_usuario_farmacia = $newId;
            $usuario->cedula = $request->cedula;
            $usuario->nombre_usuario = $request->nombre_usuario;
            $usuario->email = $request->email;
            $usuario->password = Hash::make($request->password);
            $usuario->fk_id_rol = $request->fk_id_rol;
            $usuario->fk_id_farmacia = $request->fk_id_farmacia;
            $usuario->status = $request->status ?? 'A';
            $usuario->fecha_creacion = now();
            $usuario->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Usuario de farmacia creado exitosamente',
                'data' => $usuario->load(['rol', 'farmacia'])
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al crear usuario de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar usuario de farmacia
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'nombre_usuario' => ['required', 'string', 'max:60'],
            'email' => ['required', 'email', 'max:120'],
            'password' => ['nullable', 'string', 'min:6', 'max:120'],
            'fk_id_rol' => ['required', 'integer'],
            'fk_id_farmacia' => ['required', 'integer'],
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
            $usuario = UsuarioFarmacia::findOrFail($id);
            
            $usuario->nombre_usuario = $request->nombre_usuario;
            $usuario->email = $request->email;
            if ($request->filled('password')) {
                $usuario->password = Hash::make($request->password);
            }
            $usuario->fk_id_rol = $request->fk_id_rol;
            $usuario->fk_id_farmacia = $request->fk_id_farmacia;
            if ($request->has('status')) {
                $usuario->status = $request->status;
            }
            $usuario->fecha_modificacion = now();
            $usuario->save();

            return response()->json([
                'success' => true,
                'message' => 'Usuario de farmacia actualizado exitosamente',
                'data' => $usuario->load(['rol', 'farmacia'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar usuario de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Desactivar usuario de farmacia
     */
    public function destroy($id)
    {
        try {
            $usuario = UsuarioFarmacia::findOrFail($id);
            $usuario->status = 'I';
            $usuario->fecha_modificacion = now();
            $usuario->save();

            return response()->json([
                'success' => true,
                'message' => 'Usuario de farmacia desactivado exitosamente',
                'data' => $usuario->load(['rol', 'farmacia'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al desactivar usuario de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener usuarios por farmacia
     */
    public function porFarmacia($farmaciaId)
    {
        try {
            $usuarios = UsuarioFarmacia::with(['rol'])
                ->where('fk_id_farmacia', $farmaciaId)
                ->where('status', 'A')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $usuarios
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener usuarios de la farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Validar cédula de usuario de farmacia activo
     * Usado para validar en registro de salidas
     */
    public function validarCedula(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'cedula' => ['required', 'string'],
            'farmacia_id' => ['required', 'integer']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $usuario = UsuarioFarmacia::with(['rol', 'farmacia'])
                ->where('cedula', $request->cedula)
                ->where('fk_id_farmacia', $request->farmacia_id)
                ->where('status', 'A')
                ->first();

            if (!$usuario) {
                return response()->json([
                    'success' => false,
                    'valid' => false,
                    'message' => 'Cédula no válida o usuario inactivo en esta farmacia'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'valid' => true,
                'data' => $usuario
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al validar cédula',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
