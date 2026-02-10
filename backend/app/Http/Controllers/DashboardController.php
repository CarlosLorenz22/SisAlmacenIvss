<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Obtener conteo de usuarios registrados (Rol 1: Admin Master)
     */
    public function getUsuariosRegistrados(): JsonResponse
    {
        try {
            $count = DB::table('SECURITY.USUARIOS_ALMACEN')->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener usuarios registrados',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de almacenes registrados (Rol 1: Admin Master)
     */
    public function getAlmacenesRegistrados(): JsonResponse
    {
        try {
            $count = DB::table('ALMACEN.ALMACENES')->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener almacenes registrados',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de usuarios activos (Roles 1 y 2)
     */
    public function getUsuariosActivos(): JsonResponse
    {
        try {
            $count = DB::table('SECURITY.USUARIOS_ALMACEN')
                ->where('STATUS', 'A')
                ->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener usuarios activos',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de instituciones registradas (Rol 2: Encargado Almacén Principal)
     */
    public function getInstitucionesRegistradas(): JsonResponse
    {
        try {
            $count = DB::table('ALMACEN.INSTITUCIONES_ALMACEN')
                ->where('STATUS', 'A')
                ->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener instituciones registradas',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de distribuciones registradas (Rol 2: Encargado Almacén Principal)
     * Distribuciones son almacenes con fk_id_tipo = 3 (Secundario) SIN institución asignada
     */
    public function getDistribucionesRegistradas(): JsonResponse
    {
        try {
            $count = DB::table('ALMACEN.ALMACENES')
                ->where('FK_ID_TIPO', 3)
                ->whereNull('FK_ID_INSTITUCION')
                ->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener distribuciones registradas',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de servicios registrados (Rol 3: Usuario de Distribución)
     * Servicios = Receptores
     */
    public function getServiciosRegistrados(): JsonResponse
    {
        try {
            $count = DB::table('ALMACEN.RECEPTORES')->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener servicios registrados',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de insumos registrados (Rol 3: Usuario de Distribución)
     */
    public function getInsumosRegistrados(): JsonResponse
    {
        try {
            $count = DB::table('ALMACEN.INSUMOS')->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener insumos registrados',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de movimientos registrados (Rol 3: Usuario de Distribución)
     * Movimientos = Detalles Almacén
     */
    public function getMovimientosRegistrados(): JsonResponse
    {
        try {
            $count = DB::table('ALMACEN.DETALLES_ALMACENES')->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener movimientos registrados',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de salidas registradas (Rol 3: Usuario de Distribución)
     * Salidas = Retiros
     */
    public function getSalidasRegistradas(): JsonResponse
    {
        try {
            $count = DB::table('ALMACEN.RETIRO')->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener salidas registradas',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ========================================
    // MÉTODOS PARA ROL 4: ENCARGADO DE INSTITUCIÓN
    // ========================================

    /**
     * Obtener conteo de insumos de la institución (Rol 4)
     */
    public function getInsumosInstitucion(Request $request): JsonResponse
    {
        try {
            // Obtener el almacén del usuario desde el JWT
            $jwtPayload = $request->attributes->get('jwt_payload');
            \Log::info('Dashboard Institucion - JWT Payload', ['payload' => $jwtPayload]);
            $almacenId = $jwtPayload['almacen_id'] ?? null;
            
            if (!$almacenId) {
                \Log::info('Dashboard Institucion - Sin almacen_id');
                return response()->json([
                    'success' => true,
                    'count' => 0
                ], 200);
            }

            $count = DB::table('ALMACEN.INVENTARIO_ALMACEN')
                ->where('FK_ID_ALMACEN', $almacenId)
                ->where('CANTIDAD', '>', 0)
                ->count();
            
            \Log::info('Dashboard Institucion - Insumos count', ['count' => $count, 'almacen_id' => $almacenId]);
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            \Log::error('Dashboard Institucion - Error insumos', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener insumos de institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de farmacias de la institución (Rol 4)
     */
    public function getFarmaciasInstitucion(Request $request): JsonResponse
    {
        try {
            // Obtener la institución del usuario desde el JWT
            $jwtPayload = $request->attributes->get('jwt_payload');
            $institucionId = $jwtPayload['institucion_id'] ?? null;
            
            if (!$institucionId) {
                return response()->json([
                    'success' => true,
                    'count' => 0
                ], 200);
            }

            $count = DB::table('ALMACEN.FARMACIAS')
                ->where('FK_ID_INSTITUCION', $institucionId)
                ->where('STATUS', 'A')
                ->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener farmacias de institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de usuarios de farmacia de la institución (Rol 4)
     */
    public function getUsuariosFarmaciaInstitucion(Request $request): JsonResponse
    {
        try {
            // Obtener los IDs de farmacias de la institución
            $jwtPayload = $request->attributes->get('jwt_payload');
            $institucionId = $jwtPayload['institucion_id'] ?? null;
            
            if (!$institucionId) {
                return response()->json([
                    'success' => true,
                    'count' => 0
                ], 200);
            }

            // Usuarios de farmacia que pertenecen a farmacias de esta institución
            $count = DB::table('SECURITY.USUARIOS_FARMACIA_ALMACEN as u')
                ->join('ALMACEN.FARMACIAS as f', 'u.FK_ID_FARMACIA', '=', 'f.ID_FARMACIA')
                ->where('f.FK_ID_INSTITUCION', $institucionId)
                ->where('u.STATUS', 'A')
                ->count();
            
            \Log::info('Dashboard Institucion - Usuarios farmacia count', ['count' => $count, 'institucion_id' => $institucionId]);
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener usuarios de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener conteo de transferencias pendientes para la institución (Rol 4)
     */
    public function getTransferenciasPendientesInstitucion(Request $request): JsonResponse
    {
        try {
            // Obtener el almacén de destino del usuario
            $jwtPayload = $request->attributes->get('jwt_payload');
            $almacenId = $jwtPayload['almacen_id'] ?? null;
            
            if (!$almacenId) {
                return response()->json([
                    'success' => true,
                    'count' => 0
                ], 200);
            }

            // Transferencias donde el almacén es destino y estado es EN_TRANSITO
            $count = DB::table('ALMACEN.TRANSFERENCIAS_PENDIENTES')
                ->where('FK_ALMACEN_DESTINO', $almacenId)
                ->where('ESTADO', 'EN_TRANSITO')
                ->count();
            
            \Log::info('Dashboard Institucion - Transferencias pendientes count', ['count' => $count, 'almacen_id' => $almacenId]);
            
            return response()->json([
                'success' => true,
                'count' => $count
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener transferencias pendientes',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}

