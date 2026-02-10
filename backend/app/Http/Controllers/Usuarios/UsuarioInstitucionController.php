<?php

namespace App\Http\Controllers\Usuarios;

use App\Http\Controllers\Controller;
use App\Services\Usuarios\UsuariosInstitucionServices;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class UsuarioInstitucionController extends Controller
{
    protected $usuariosInstitucionServices;

    public function __construct(UsuariosInstitucionServices $usuariosInstitucionServices)
    {
        $this->usuariosInstitucionServices = $usuariosInstitucionServices;
    }

    /**
     * Obtener todos los usuarios de institución con paginación
     */
    public function index(Request $request)
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            $result = $this->usuariosInstitucionServices->obtenerUsuariosInstitucionPaginado($page, $perPage);
            
            return response()->json([
                'success' => true,
                'data' => $result['data'],
                'pagination' => $result['pagination']
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener usuarios de institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener un usuario específico
     */
    public function show($id)
    {
        try {
            $usuario = $this->usuariosInstitucionServices->obtenerUsuarioInstitucion($id);
            
            return response()->json([
                'success' => true,
                'data' => $usuario
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener usuario de institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Crear usuario de institución
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'cedula' => ['required', 'string', 'max:20'],
            'username' => ['required', 'string', 'max:60'],
            'email' => ['required', 'email', 'max:120'],
            'password' => ['required', 'string', 'max:120'],
            'rolId' => ['required', 'integer'],
            'institucionId' => ['required', 'integer']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $resultado = $this->usuariosInstitucionServices->crearUsuarioInstitucion($request->all());
            
            return response()->json($resultado, 201);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'mensaje' => 'Error al crear usuario de institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar usuario de institución
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'username' => ['required', 'string', 'max:60'],
            'email' => ['required', 'email', 'max:120'],
            'password' => ['nullable', 'string', 'max:120'],
            'rolId' => ['required', 'integer'],
            'institucionId' => ['required', 'integer']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $resultado = $this->usuariosInstitucionServices->actualizarUsuarioInstitucion($id, $request->all());
            
            return response()->json($resultado);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'mensaje' => 'Error al actualizar usuario de institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Cambiar estado de usuario de institución
     */
    public function changeStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => ['required', 'string', 'in:A,I']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $resultado = $this->usuariosInstitucionServices->cambiarEstadoUsuarioInstitucion($id, $request->status);
            
            return response()->json($resultado);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'mensaje' => 'Error al cambiar estado del usuario',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Eliminar usuario de institución (soft delete)
     */
    public function destroy($id)
    {
        try {
            $resultado = $this->usuariosInstitucionServices->eliminarUsuarioInstitucion($id);
            
            return response()->json($resultado);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'mensaje' => 'Error al eliminar usuario de institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Validar si una cédula pertenece a un usuario asociado a una institución específica
     */
    public function validarCedulaInstitucion(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'cedula' => ['required', 'string', 'max:20'],
            'institucion_id' => ['required', 'integer']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'valido' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $resultado = $this->usuariosInstitucionServices->validarCedulaInstitucion(
                $request->cedula,
                $request->institucion_id
            );
            
            return response()->json([
                'success' => true,
                ...$resultado
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'valido' => false,
                'mensaje' => 'Error al validar relación cédula-institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
