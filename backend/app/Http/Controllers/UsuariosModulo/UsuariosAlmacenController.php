<?php

namespace App\Http\Controllers\UsuariosModulo;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\UsuariosAlmacen;
use App\Models\RolesUsuarios;
use App\Models\Almacen;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Exception;

class UsuariosAlmacenController extends Controller
{
    /**
     * Display a listing of the resource.
     * Obtiene todos los usuarios con sus relaciones
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            $total = UsuariosAlmacen::count();
            $usuarios = UsuariosAlmacen::with(['rol', 'almacen'])
                ->orderBy('id_usuario', 'asc')
                ->skip(($page - 1) * $perPage)
                ->take($perPage)
                ->get()
                ->map(function($usuario) {
                    // Normalizar datos para el frontend
                    $data = [
                        'id_usuario' => $usuario->ID_USUARIO ?? $usuario->id_usuario,
                        'cedula' => $usuario->CEDULA ?? $usuario->cedula,
                        'nombre_usuario' => $usuario->NOMBRE_USUARIO ?? $usuario->nombre_usuario,
                        'email' => $usuario->EMAIL ?? $usuario->email,
                        'status' => $usuario->STATUS ?? $usuario->status,
                        'fk_id_rol' => $usuario->FK_ID_ROL ?? $usuario->fk_id_rol,
                        'fk_id_almacen' => $usuario->FK_ID_ALMACEN ?? $usuario->fk_id_almacen,
                    ];
                    
                    // Agregar rol normalizado
                    if ($usuario->rol) {
                        $data['rol'] = [
                            'id_rol' => $usuario->rol->ID_ROL ?? $usuario->rol->id_rol,
                            'nombre_rol' => $usuario->rol->NOMBRE_ROL ?? $usuario->rol->nombre_rol,
                        ];
                    }
                    
                    // Agregar almacén normalizado
                    if ($usuario->almacen) {
                        $data['almacen'] = [
                            'id_almacen' => $usuario->almacen->ID_ALMACEN ?? $usuario->almacen->id_almacen,
                            'nombre_almacen' => $usuario->almacen->NOMBRE_ALMACEN ?? $usuario->almacen->nombre_almacen,
                        ];
                    }
                    
                    return $data;
                });

            return response()->json([
                'success' => true,
                'message' => 'Usuarios obtenidos correctamente',
                'data' => $usuarios,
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
                'message' => 'Error al obtener los usuarios',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtiene los roles disponibles para el dropdown
     */
    public function getRoles(): JsonResponse
    {
        try {
            $roles = RolesUsuarios::where('ESTATUS', 'A')
                ->orderBy('NOMBRE_ROL')
                ->get(['ID_ROL', 'NOMBRE_ROL']);

            return response()->json([
                'success' => true,
                'data' => $roles
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener los roles',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtiene los almacenes disponibles para el dropdown
     */
    public function getAlmacenes(): JsonResponse
    {
        try {
            $almacenes = Almacen::where('status', 'A')
                ->orderBy('nombre_almacen')
                ->get(['id_almacen', 'nombre_almacen']);

            return response()->json([
                'success' => true,
                'data' => $almacenes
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
     * Crea un nuevo usuario
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // Validación de datos
            $validator = Validator::make($request->all(), [
                'cedula' => 'required|string|max:20',
                'nombre_usuario' => 'required|string|max:255',
                'email' => 'required|email|max:255',
                'clave' => 'required|string|min:6',
                'fk_id_rol' => 'required|integer',
                'fk_id_almacen' => 'nullable|integer',
                'status' => 'nullable|in:A,I'
            ], [
                'cedula.required' => 'La cédula es obligatoria',
                'nombre_usuario.required' => 'El nombre de usuario es obligatorio',
                'email.required' => 'El email es obligatorio',
                'email.email' => 'El email debe ser válido',
                'clave.required' => 'La contraseña es obligatoria',
                'clave.min' => 'La contraseña debe tener al menos 6 caracteres',
                'fk_id_rol.required' => 'El rol es obligatorio',
                'fk_id_almacen' => 'El almacén es opcional',
                'status.in' => 'El status debe ser A (Activo) o I (Inactivo)'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()->all(),
                    'debug' => $request->all()
                ], 422);
            }

            // Crear el usuario
            try {
                $id = DB::connection('oracle')->selectOne('SELECT SECURITY.SEQU_USUARIOS_ALMACEN.NEXTVAL as id FROM dual');
                \Log::info('ID generado: ' . json_encode($id));
            } catch (\Exception $e) {
                \Log::error('Error generando ID: ' . $e->getMessage());
                throw $e;
            }
            
            try {
                DB::connection('oracle')->insert(
                    'INSERT INTO SECURITY.USUARIOS_ALMACEN (ID_USUARIO, CEDULA, NOMBRE_USUARIO, EMAIL, CLAVE, FK_ID_ROL, FK_ID_ALMACEN, STATUS, FECHA_CREACION, FECHA_MODIFICACION) VALUES (?, ?, ?, ?, ?, ?, ?, ?, SYSDATE, SYSDATE)',
                    [
                        $id->id,
                        $request->cedula,
                        $request->nombre_usuario,
                        $request->email,
                        Hash::make($request->clave),
                        $request->fk_id_rol,
                        $request->fk_id_almacen ?? null,
                        $request->status ?? 'A'
                    ]
                );
                \Log::info('Usuario insertado exitosamente');
            } catch (\Exception $e) {
                \Log::error('Error insertando usuario: ' . $e->getMessage());
                throw $e;
            }

            return response()->json([
                'success' => true,
                'message' => 'Usuario creado exitosamente',
                'data' => ['id' => $id->id]
            ], 201);
        } catch (Exception $e) {
            \Log::error('Error al crear usuario almacén', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'request' => $request->all()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el usuario',
                'error' => $e->getMessage(),
                'debug' => config('app.debug') ? $e->getTraceAsString() : null
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(int $id): JsonResponse
    {
        try {
            $usuario = UsuariosAlmacen::with(['rol', 'almacen'])->find($id);

            if (!$usuario) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no encontrado'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $usuario
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el usuario',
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
            $usuario = UsuariosAlmacen::find($id);

            if (!$usuario) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no encontrado'
                ], 404);
            }

            // Validación de datos
            $validator = Validator::make($request->all(), [
                'cedula' => 'required|string|max:20',
                'nombre_usuario' => 'required|string|max:255',
                'email' => 'required|email|max:255',
                'clave' => 'nullable|string|min:6',
                'fk_id_rol' => 'required|integer',
                'fk_id_almacen' => 'required|integer',
                'status' => 'nullable|in:A,I'
            ], [
                'cedula.required' => 'La cédula es obligatoria',
                'cedula.unique' => 'Ya existe un usuario con esta cédula',
                'nombre_usuario.required' => 'El nombre de usuario es obligatorio',
                'email.required' => 'El email es obligatorio',
                'email.email' => 'El email debe ser válido',
                'email.unique' => 'Ya existe un usuario con este email',
                'clave.min' => 'La contraseña debe tener al menos 6 caracteres',
                'fk_id_rol.required' => 'El rol es obligatorio',
                'fk_id_rol.exists' => 'El rol seleccionado no existe',
                'fk_id_almacen.required' => 'El almacén es obligatorio',
                'fk_id_almacen.exists' => 'El almacén seleccionado no existe',
                'status.in' => 'El status debe ser A (Activo) o I (Inactivo)'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Preparar datos para actualizar
            $updateData = [
                $request->cedula,
                $request->nombre_usuario,
                $request->email,
                $request->fk_id_rol,
                $request->fk_id_almacen,
                $request->status ?? $usuario->status,
                $id
            ];

            // Si se proporciona nueva contraseña, incluirla en la actualización
            if ($request->filled('clave')) {
                DB::connection('oracle')->update('UPDATE SECURITY.USUARIOS_ALMACEN SET CEDULA = ?, NOMBRE_USUARIO = ?, EMAIL = ?, CLAVE = ?, FK_ID_ROL = ?, FK_ID_ALMACEN = ?, STATUS = ?, FECHA_MODIFICACION = SYSDATE WHERE ID_USUARIO = ?', [
                    $request->cedula,
                    $request->nombre_usuario,
                    $request->email,
                    Hash::make($request->clave),
                    $request->fk_id_rol,
                    $request->fk_id_almacen,
                    $request->status ?? $usuario->status,
                    $id
                ]);
            } else {
                DB::connection('oracle')->update('UPDATE SECURITY.USUARIOS_ALMACEN SET CEDULA = ?, NOMBRE_USUARIO = ?, EMAIL = ?, FK_ID_ROL = ?, FK_ID_ALMACEN = ?, STATUS = ?, FECHA_MODIFICACION = SYSDATE WHERE ID_USUARIO = ?', $updateData);
            }

            // Forzar commit usando conexión PDO
            DB::connection('oracle')->getPdo()->exec('COMMIT');

            // Obtener el usuario actualizado
            $usuarioActualizado = UsuariosAlmacen::with(['rol', 'almacen'])->find($id);

            return response()->json([
                'success' => true,
                'message' => 'Usuario actualizado exitosamente',
                'data' => $usuarioActualizado
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el usuario',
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
            $usuario = UsuariosAlmacen::find($id);

            if (!$usuario) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no encontrado'
                ], 404);
            }

            // Eliminar usando query raw para forzar el commit
            DB::connection('oracle')->delete('DELETE FROM SECURITY.USUARIOS_ALMACEN WHERE ID_USUARIO = ?', [$id]);

            // Forzar commit usando conexión PDO
            DB::connection('oracle')->getPdo()->exec('COMMIT');

            return response()->json([
                'success' => true,
                'message' => 'Usuario eliminado exitosamente'
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el usuario',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
