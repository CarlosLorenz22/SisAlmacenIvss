<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Usuarios\UsuarioController;
use App\Http\Controllers\Usuarios\UsuarioInstitucionController;
use App\Http\Controllers\LoginAlmacen\LoginAlmacenController;
use App\Http\Controllers\Almacenes\AlmacenController;
use App\Http\Controllers\UsuariosModulo\UsuariosAlmacenController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Almacenes\DetallesAlmacen\DetallesAlmacenController;
use App\Http\Controllers\Almacenes\InventarioAlmacenes\InventarioAlmacenController;
use App\Http\Controllers\Almacenes\InsumosAlmacenes\InsumosAlmacenController;
use App\Http\Controllers\Almacenes\ProveedoresAlmacenes\ProveedoresAlmacenController;
use App\Http\Controllers\Almacenes\ChoferesAlmacenes\ChoferesAlmacenController;
use App\Http\Controllers\Almacenes\VehiculosAlmacenes\VehiculosAlmacenController;
use App\Http\Controllers\Almacenes\DetallesVehiculos\DetallesVehiculosController;
use App\Http\Controllers\Almacenes\RetirosAlmacenes\RetirosAlmacenController;
use App\Http\Controllers\Almacenes\RetirosAlmacenes\RetirosDinamicosController;
use App\Http\Controllers\Almacenes\TransferenciasPendientes\TransferenciasPendientesController;
use App\Http\Controllers\Almacenes\HistorialMovimientos\HistorialMovimientosController;
use App\Http\Controllers\CiudadanosController;
use App\Http\Controllers\ChoferesController;
use App\Http\Controllers\VehiculosController;
use App\Http\Controllers\InstitucionesController;
use App\Http\Controllers\Farmacias\FarmaciasController;
use App\Http\Controllers\Farmacias\AlmacenesFarmaciaController;
use App\Http\Controllers\Farmacias\UsuariosFarmaciaController;
use App\Http\Controllers\Farmacias\SalidasFarmaciaController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Rutas públicas de autenticación con rate limiting estricto
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/login', [LoginAlmacenController::class, 'login']); // 10 intentos por minuto
});

Route::middleware('throttle:60,1')->group(function () {
    Route::post('/renew-token', [LoginAlmacenController::class, 'renewToken']); // 60 por minuto
});

// Endpoint de debug para verificar cookies (SOLO DESARROLLO)
if (app()->environment('local')) {
    Route::get('/debug-cookies', function (Request $request) {
        return response()->json([
            'all_cookies' => $request->cookies->all(),
            'auth_token_exists' => $request->cookie('auth_token') !== null,
            'auth_token_value' => $request->cookie('auth_token') ? 'EXISTS (hidden for security)' : 'NOT FOUND',
            'headers' => [
                'cookie' => $request->header('Cookie'),
                'origin' => $request->header('Origin'),
                'referer' => $request->header('Referer'),
            ],
        ]);
    });
    
    // Test de CORS simple
    Route::get('/test-cors', function (Request $request) {
        return response()->json([
            'message' => 'CORS works!',
            'origin' => $request->header('Origin'),
            'time' => now()->toDateTimeString(),
        ]);
    });
}

// Ruta /me sin middleware porque hace su propia validación del JWT
Route::get('/me', [LoginAlmacenController::class, 'me']);

// Rutas protegidas con JWT

Route::middleware('auth.jwt')->group(function () {
    Route::post('/logout', [LoginAlmacenController::class, 'logout']);
    
    // Dashboard - Conteos por rol (DEBE IR ANTES DE apiResource)
    // Rol 1: Admin Master
    Route::get('/usuarios/count', [DashboardController::class, 'getUsuariosRegistrados']);
    Route::get('/almacenes/count', [DashboardController::class, 'getAlmacenesRegistrados']);
    Route::get('/usuarios/activos/count', [DashboardController::class, 'getUsuariosActivos']);

    // Rol 2: Encargado Almacén Principal
    Route::get('/instituciones/count', [DashboardController::class, 'getInstitucionesRegistradas']);
    Route::get('/distribuciones/count', [DashboardController::class, 'getDistribucionesRegistradas']);

    // Rol 3: Usuario de Distribución
    Route::get('/servicios/count', [DashboardController::class, 'getServiciosRegistrados']);
    Route::get('/insumos/count', [DashboardController::class, 'getInsumosRegistrados']);
    Route::get('/movimientos/count', [DashboardController::class, 'getMovimientosRegistrados']);
    Route::get('/salidas/count', [DashboardController::class, 'getSalidasRegistradas']);

    // Rol 4: Encargado de Institución
    Route::get('/institucion/insumos/count', [DashboardController::class, 'getInsumosInstitucion']);
    Route::get('/institucion/farmacias/count', [DashboardController::class, 'getFarmaciasInstitucion']);
    Route::get('/institucion/usuarios-farmacia/count', [DashboardController::class, 'getUsuariosFarmaciaInstitucion']);
    Route::get('/institucion/transferencias-pendientes/count', [DashboardController::class, 'getTransferenciasPendientesInstitucion']);

    // Almacenes - IMPORTANTE: Rutas personalizadas ANTES del apiResource
    Route::get('/almacenes-tipos', [AlmacenController::class, 'getTipos']);
    Route::get('/almacenes-instituciones', [AlmacenController::class, 'getInstituciones']);
    Route::get('/almacenes-institucion/{id}', [AlmacenController::class, 'almacenesPorInstitucion']);
    Route::get('/almacenes-by-institucion/{id}', [AlmacenController::class, 'getAlmacenPorInstitucion']);
    Route::apiResource('almacenes', AlmacenController::class);

    // Detalles de Almacén
    Route::apiResource('detalles-almacen', DetallesAlmacenController::class);

    // Proveedores
    Route::get('/proveedores/tipos', [ProveedoresAlmacenController::class, 'getTipos']);
    Route::apiResource('proveedores', ProveedoresAlmacenController::class);

    // Choferes
    Route::apiResource('choferes', ChoferesAlmacenController::class);

    // Vehiculos
    Route::apiResource('vehiculos', VehiculosAlmacenController::class);

    // Detalles Vehiculos
    Route::get('detalles-vehiculos/matricula/{matricula}', [DetallesVehiculosController::class, 'getByMatricula']);
    Route::apiResource('detalles-vehiculos', DetallesVehiculosController::class);

    // Insumos e Inventario
    Route::get('/insumos/tipos', [InsumosAlmacenController::class, 'getTipos']);
    Route::get('/insumos/available', [InsumosAlmacenController::class, 'getAllAvailable']);
    Route::apiResource('insumos', InsumosAlmacenController::class);
    Route::apiResource('inventario', InventarioAlmacenController::class);
    
    // Retiros
    Route::get('/retiros/insumos', [RetirosAlmacenController::class, 'getInsumos']);
    Route::get('/retiros/inventario', [RetirosAlmacenController::class, 'getInventario']);
    Route::get('/retiros/proveedores', [RetirosAlmacenController::class, 'getProveedores']);
    Route::get('/retiros/vehiculos', [RetirosAlmacenController::class, 'getVehiculos']);
    Route::get('/retiros/{id}/pdf', [RetirosAlmacenController::class, 'generarPDF']);
    Route::post('/retiros/wizard', [RetirosAlmacenController::class, 'storeWizard']);
    Route::post('/retiros/{id}/cancelar', [RetirosAlmacenController::class, 'cancelar']);
    Route::apiResource('retiros', RetirosAlmacenController::class);

    // Retiros Dinámicos
    Route::get('/retiros-dinamicos/insumos-disponibles', [RetirosDinamicosController::class, 'getInsumosDisponibles']);
    Route::get('/retiros-dinamicos/almacenes-destino', [RetirosDinamicosController::class, 'getAlmacenesDestino']);
    Route::get('/retiros-dinamicos/farmacias-destino', [RetirosDinamicosController::class, 'getFarmaciasDestino']);
    Route::post('/retiros-dinamicos/almacen', [RetirosDinamicosController::class, 'crearRetiroAlmacen']);
    Route::post('/retiros-dinamicos/farmacia', [RetirosDinamicosController::class, 'crearRetiroFarmacia']);
    
    // Transferencias a Farmacia (retiros dinámicos)
    Route::get('/retiros-dinamicos/transferencias-farmacia/pendientes', [RetirosDinamicosController::class, 'getTransferenciasPendientesFarmacia']);
    Route::get('/retiros-dinamicos/transferencias-farmacia/historial', [RetirosDinamicosController::class, 'getHistorialTransferencias']);
    Route::get('/retiros-dinamicos/transferencias-farmacia/detalles-almacen', [RetirosDinamicosController::class, 'getDetallesAlmacenFarmacia']);
    Route::get('/retiros-dinamicos/transferencias-farmacia/inventario', [RetirosDinamicosController::class, 'getInventarioFarmacia']);
    Route::post('/retiros-dinamicos/transferencias-farmacia/{id}/aprobar', [RetirosDinamicosController::class, 'aprobarTransferencia']);
    Route::post('/retiros-dinamicos/transferencias-farmacia/{id}/rechazar', [RetirosDinamicosController::class, 'rechazarTransferencia']);

    // Transferencias Pendientes
    Route::post('/transferencias-pendientes/aprobar-lote', [TransferenciasPendientesController::class, 'aprobarLote']);
    Route::post('/transferencias-pendientes/rechazar-lote', [TransferenciasPendientesController::class, 'rechazarLote']);
    Route::post('/transferencias-pendientes/{id}/aprobar-con-inventario', [TransferenciasPendientesController::class, 'aprobarConInventario']);
    Route::post('/transferencias-pendientes/{id}/aprobar', [TransferenciasPendientesController::class, 'aprobar']);
    Route::post('/transferencias-pendientes/{id}/rechazar', [TransferenciasPendientesController::class, 'rechazar']);
    Route::post('/transferencias-pendientes/agregar-inventario', [TransferenciasPendientesController::class, 'agregarInventario']);
    Route::get('/transferencias-pendientes/institucion/{institucionId}', [TransferenciasPendientesController::class, 'porInstitucion']);
    Route::get('/transferencias-pendientes/almacen/{almacenId}', [TransferenciasPendientesController::class, 'porAlmacenDestino']);
    Route::get('/transferencias-pendientes', [TransferenciasPendientesController::class, 'index']);

    // Historial de Movimientos
    Route::get('/historial-movimientos', [HistorialMovimientosController::class, 'index']);
    Route::get('/historial-movimientos/{id}', [HistorialMovimientosController::class, 'show']);
    Route::get('/historial-movimientos/{id}/pdf', [HistorialMovimientosController::class, 'generarPDF']);

    // Búsqueda de entidades
    Route::get('/ciudadanos/buscar/{cedula}', [CiudadanosController::class, 'buscarPorCedula']);
    Route::get('/choferes/buscar/{cedula}', [ChoferesController::class, 'buscarPorCedula']);
    Route::get('/vehiculos/buscar/{placa}', [VehiculosController::class, 'buscarPorPlaca']);

    // Instituciones
    Route::apiResource('instituciones', InstitucionesController::class);
    Route::get('/instituciones-todas', [InstitucionesController::class, 'getAll']);
    Route::get('/centros', [InstitucionesController::class, 'index']);

    // Usuarios Almacén
    Route::get('/usuarios-almacen/roles', [UsuariosAlmacenController::class, 'getRoles']);
    Route::get('/usuarios-almacen/almacenes', [UsuariosAlmacenController::class, 'getAlmacenes']);
    Route::apiResource('usuarios-almacen', UsuariosAlmacenController::class);

    // Consulta de ciudadano
    Route::get('/ciudadano/{cedula}', [UsuarioController::class, 'showCiudadano']);

    // Endpoints para usuarios
    Route::get('/roles', [UsuarioController::class, 'getRoles']);
    Route::get('/almacenes-lista', [UsuarioController::class, 'getAlmacenes']);

    // Usuarios de Institución
    Route::get('/usuarios-institucion', [UsuarioInstitucionController::class, 'index']);
    Route::get('/usuarios-institucion/{id}', [UsuarioInstitucionController::class, 'show']);
    Route::post('/usuarios-institucion', [UsuarioInstitucionController::class, 'store']);
    Route::put('/usuarios-institucion/{id}', [UsuarioInstitucionController::class, 'update']);
    Route::put('/usuarios-institucion/{id}/status', [UsuarioInstitucionController::class, 'changeStatus']);
    Route::delete('/usuarios-institucion/{id}', [UsuarioInstitucionController::class, 'destroy']);
    Route::post('/usuarios-institucion/validar-cedula-institucion', [UsuarioInstitucionController::class, 'validarCedulaInstitucion']);

    // ============================================
    // RUTAS MÓDULO DE FARMACIAS
    // ============================================

    // Gestión de Farmacias
    Route::apiResource('farmacias', FarmaciasController::class);
    Route::get('/farmacias/institucion/{institucionId}', [FarmaciasController::class, 'porInstitucion']);

    // Almacenes de Farmacia
    Route::apiResource('farmacias-almacenes', AlmacenesFarmaciaController::class);
    Route::get('/farmacias-almacenes/farmacia/{farmaciaId}', [AlmacenesFarmaciaController::class, 'porFarmacia']);

    // Usuarios de Farmacia
    Route::apiResource('farmacias-usuarios', UsuariosFarmaciaController::class);
    Route::get('/farmacias-usuarios/farmacia/{farmaciaId}', [UsuariosFarmaciaController::class, 'porFarmacia']);
    Route::post('/farmacias-usuarios/validar-cedula', [UsuariosFarmaciaController::class, 'validarCedula']);

    // Registro de Salida (Institución → Farmacia)
    Route::apiResource('farmacias-salidas', SalidasFarmaciaController::class);
    Route::post('/farmacias-salidas/{id}/aprobar', [SalidasFarmaciaController::class, 'aprobar']);
    Route::post('/farmacias-salidas/{id}/rechazar', [SalidasFarmaciaController::class, 'rechazar']);
    Route::post('/farmacias-salidas/{id}/entregar', [SalidasFarmaciaController::class, 'entregar']);
    Route::get('/farmacias-salidas/farmacia/{farmaciaId}', [SalidasFarmaciaController::class, 'porFarmacia']);
    Route::get('/farmacias-salidas/institucion/{institucionId}', [SalidasFarmaciaController::class, 'porInstitucion']);
});
