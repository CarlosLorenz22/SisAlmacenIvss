<?php

namespace App\Http\Controllers\Usuarios;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\Usuarios\UsuariosServices;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;

class UsuarioController extends Controller
{
    public function __construct(private UsuariosServices $usuariosServices)
    {
    }

    /**
     * Mostrar la lista de usuarios.
     */
    public function index()
    {
        //
    }

    /**
     * Mostrar el formulario para crear un nuevo Usuario.
     */
    public function create()
    {
        //
    }

    /**
     * Almacenar un Usuario recién creado en la base de datos.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'cedula' => ['required','string','max:20'],
            'username' => ['required','string','max:60'],
            'email' => ['required','string','email','max:120'],
            'password' => ['required','string','max:120'],
            'rolId' => ['required','integer'],
            'almacenId' => ['nullable','integer'],
            'institucionId' => ['nullable','integer'],
        ]);

        $result = $this->usuariosServices->crearUsuarioAlmacen($validated);
        return response()->json($result, 201);
    }

    /**
     * Obtener todos los roles activos
     */
    public function getRoles(): JsonResponse
    {
        $roles = $this->usuariosServices->obtenerRoles();
        return response()->json($roles)
            ->header('Cache-Control', 'no-cache, no-store, must-revalidate')
            ->header('Pragma', 'no-cache')
            ->header('Expires', '0');
    }

    /**
     * Obtener todos los almacenes activos
     */
    public function getAlmacenes(): JsonResponse
    {
        $almacenes = $this->usuariosServices->obtenerAlmacenes();
        return response()->json($almacenes)
            ->header('Cache-Control', 'no-cache, no-store, must-revalidate')
            ->header('Pragma', 'no-cache')
            ->header('Expires', '0');
    }

    /**
     * Mostrar el Usuario especificado.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Mostrar el formulario para editar el Usuario especificado.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Actualizar el Usuario especificado en la base de datos. 
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Eliminar el Usuario especificado de la base de datos.
     */
    public function destroy(string $id)
    {
        //
    }

    /**
     * Consultar ciudadano por cédula en esquema SIRA (tabla CIUDADANO)
     */
    public function showCiudadano(string $cedula): JsonResponse
    {
        $ciudadano = $this->usuariosServices->buscarCiudadanoPorCedula($cedula);
        if (!$ciudadano) {
            return response()->json(['message' => 'No encontrado'], 404);
        }
        return response()->json($ciudadano);
    }

}
