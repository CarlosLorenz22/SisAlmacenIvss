<?php

namespace App\Http\Controllers\Almacenes\RetirosAlmacenes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\TransferenciasPendientes;

class RetirosAlmacenControllerOptimized extends Controller
{
    /**
     * Display a listing of the resource - OPTIMIZADO
     */
    public function index()
    {
        try {
            // Consulta optimizada sin subqueries repetidas
            $retiros = DB::select("
                SELECT /*+ INDEX(r IDX_RETIRO_ESTADO_FECHA) */
                    r.id_movimiento_retiro,
                    r.cantidad,
                    r.fecha_movimiento,
                    r.observacion,
                    r.nota_entrega,
                    r.estado,
                    r.fecha_creacion,
                    r.fk_id_ciudadano,
                    r.va_a_centro,
                    r.fk_id_institucion,
                    r.fk_id_chofer,
                    r.fk_id_vehiculo,
                    r.fk_id_insumo,
                    r.fk_id_proveedor,
                    i.nombre_insumo,
                    CASE 
                        WHEN r.va_a_centro = 1 AND r.fk_id_institucion IS NOT NULL THEN inst.nombre_institucion
                        WHEN r.fk_id_proveedor IS NOT NULL THEN p.nombre_proveedor
                        ELSE 'Sin asignar'
                    END as nombre_proveedor,
                    v.matricula,
                    v.tipo_vehiculo,
                    v.capacidad_carga,
                    cho.primer_nombre || ' ' || cho.primer_apellido as nombre_chofer,
                    cho.cedula as cedula_chofer,
                    ci.primer_nombre || ' ' || ci.primer_apellido as nombre_ciudadano,
                    inst.nombre_institucion,
                    dv.marca as vehiculo_marca,
                    dv.modelo as vehiculo_modelo,
                    dv.anio as vehiculo_anio,
                    dv.color as vehiculo_color,
                    dv.numero_motor,
                    dv.numero_serial,
                    dv.numero_chasis,
                    dv.kilometraje,
                    dv.combustible,
                    dv.numero_puertas,
                    dv.numero_asientos,
                    tp.estado as estado_transferencia,
                    tp.observacion_receptor
                FROM ALMACEN.RETIRO r
                LEFT JOIN ALMACEN.INSUMOS i ON r.fk_id_insumo = i.id_insumo
                LEFT JOIN ALMACEN.PROVEEDORES p ON r.fk_id_proveedor = p.id_proveedor
                LEFT JOIN ALMACEN.VEHICULOS v ON r.fk_id_vehiculo = v.id_vehiculo
                LEFT JOIN ALMACEN.DETALLES_VEHICULOS dv ON v.matricula = dv.fk_matricula_vehiculo
                LEFT JOIN ALMACEN.CHOFERES cho ON r.fk_id_chofer = cho.id_chofer
                LEFT JOIN SIRA.CIUDADANO ci ON r.fk_id_ciudadano = ci.id_ciudadano
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN inst ON r.fk_id_institucion = inst.id_institucion
                LEFT JOIN (
                    SELECT fk_id_retiro, estado, observacion_receptor,
                           ROW_NUMBER() OVER (PARTITION BY fk_id_retiro ORDER BY fecha_creacion DESC) as rn
                    FROM ALMACEN.TRANSFERENCIAS_PENDIENTES
                    WHERE estado IN ('APROBADA', 'RECHAZADA')
                ) tp ON r.id_movimiento_retiro = tp.fk_id_retiro AND tp.rn = 1
                WHERE tp.fk_id_retiro IS NULL
                ORDER BY r.fecha_creacion DESC
                FETCH FIRST 100 ROWS ONLY
            ");

            return response()->json([
                'success' => true,
                'data' => $retiros
            ]);
        } catch (\Exception $e) {
            Log::error('Error en RetirosAlmacenController@index: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener retiros',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener inventario del almacén - OPTIMIZADO CON CACHE
     */
    public function getInventario(Request $request)
    {
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $almacenId = $jwtPayload['almacen_id'] ?? null;

            if (!$almacenId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario sin almacén asignado'
                ], 403);
            }

            // Cache por 2 minutos
            $cacheKey = "inventario_almacen_{$almacenId}";
            $inventario = Cache::remember($cacheKey, 120, function () use ($almacenId) {
                return DB::select("
                    SELECT /*+ INDEX(inv IDX_INV_FK_ALMACEN) */
                        inv.id_inventario,
                        inv.fk_id_almacen,
                        inv.fk_id_insumo,
                        inv.cantidad,
                        inv.fecha_entrada,
                        inv.fecha_vencimiento,
                        inv.lote,
                        inv.ubicacion_fisica,
                        ins.nombre_insumo,
                        ins.descripcion as descripcion_insumo,
                        ti.descripcion_tipo as tipo_insumo,
                        a.nombre_almacen
                    FROM ALMACEN.INVENTARIO_ALMACEN inv
                    INNER JOIN ALMACEN.INSUMOS ins ON inv.fk_id_insumo = ins.id_insumo
                    LEFT JOIN ALMACEN.TIPOS_INSUMOS ti ON ins.fk_id_tipo_insumo = ti.id_tipo_insumo
                    INNER JOIN ALMACEN.ALMACENES a ON inv.fk_id_almacen = a.id_almacen
                    WHERE inv.fk_id_almacen = :almacen_id
                    AND inv.cantidad > 0
                    ORDER BY inv.fecha_entrada DESC
                ", ['almacen_id' => $almacenId]);
            });

            return response()->json([
                'success' => true,
                'data' => $inventario
            ]);
        } catch (\Exception $e) {
            Log::error('Error al obtener inventario: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener inventario',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener insumos disponibles - OPTIMIZADO CON CACHE
     */
    public function getInsumos(Request $request)
    {
        try {
            $jwtPayload = $request->attributes->get('jwt_payload');
            $almacenId = $jwtPayload['almacen_id'] ?? null;

            if (!$almacenId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario sin almacén asignado'
                ], 403);
            }

            // Cache por 5 minutos
            $cacheKey = "insumos_almacen_{$almacenId}";
            $insumos = Cache::remember($cacheKey, 300, function () use ($almacenId) {
                return DB::select("
                    SELECT DISTINCT
                        ins.id_insumo,
                        ins.nombre_insumo,
                        ins.descripcion,
                        ti.descripcion_tipo as tipo_insumo,
                        SUM(inv.cantidad) as cantidad_disponible
                    FROM ALMACEN.INSUMOS ins
                    LEFT JOIN ALMACEN.TIPOS_INSUMOS ti ON ins.fk_id_tipo_insumo = ti.id_tipo_insumo
                    INNER JOIN ALMACEN.INVENTARIO_ALMACEN inv ON ins.id_insumo = inv.fk_id_insumo
                    WHERE inv.fk_id_almacen = :almacen_id
                    AND inv.cantidad > 0
                    GROUP BY ins.id_insumo, ins.nombre_insumo, ins.descripcion, ti.descripcion_tipo
                    ORDER BY ins.nombre_insumo
                ", ['almacen_id' => $almacenId]);
            });

            return response()->json([
                'success' => true,
                'data' => $insumos
            ]);
        } catch (\Exception $e) {
            Log::error('Error al obtener insumos: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener insumos',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Limpiar caché cuando se modifica inventario
     */
    private function clearInventarioCache($almacenId)
    {
        Cache::forget("inventario_almacen_{$almacenId}");
        Cache::forget("insumos_almacen_{$almacenId}");
    }
}
