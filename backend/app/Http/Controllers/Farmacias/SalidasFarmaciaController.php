<?php

namespace App\Http\Controllers\Farmacias;

use App\Http\Controllers\Controller;
use App\Models\SalidaFarmacia;
use App\Models\UsuarioFarmacia;
use App\Models\Insumos;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class SalidasFarmaciaController extends Controller
{
    /**
     * Obtener todas las salidas de farmacia
     * Filtra automáticamente por la institución del usuario logueado
     */
    public function index(Request $request)
    {
        try {
            $page = $request->get('page', 1);
            $perPage = 10;
            
            // Obtener información del usuario desde el JWT
            $jwtPayload = $request->attributes->get('jwt_payload');
            $institucionId = $jwtPayload['institucion_id'] ?? null;
            
            $query = SalidaFarmacia::with(['insumo', 'institucion', 'farmacia', 'usuarioFarmacia']);

            // Filtrar automáticamente por la institución del usuario
            if ($institucionId) {
                $query->where('fk_id_institucion', $institucionId);
            }

            if ($request->has('farmacia_id')) {
                $query->where('fk_id_farmacia', $request->farmacia_id);
            }

            if ($request->has('institucion_id')) {
                $query->where('fk_id_institucion', $request->institucion_id);
            }

            if ($request->has('estado')) {
                $query->where('estado', $request->estado);
            } else {
                // Por defecto excluir los rechazados/cancelados del listado principal
                $query->whereNotIn('estado', ['RECHAZADA', 'CANCELADA']);
            }

            $total = $query->count();
            $salidas = $query->orderBy('id_salida_farmacia', 'desc')
                ->skip(($page - 1) * $perPage)
                ->take($perPage)
                ->get()
                ->map(function ($salida) {
                    // Obtener nombre del ciudadano desde SIRA.CIUDADANO
                    $nombreSolicitante = 'Sin asignar';
                    if ($salida->cedula_solicitante) {
                        try {
                            $ciudadano = DB::connection('oracle')->selectOne("
                                SELECT PRIMER_NOMBRE, SEGUNDO_NOMBRE, PRIMER_APELLIDO, SEGUNDO_APELLIDO
                                FROM SIRA.CIUDADANO 
                                WHERE ID_CIUDADANO = :cedula
                            ", ['cedula' => $salida->cedula_solicitante]);
                            
                            if ($ciudadano) {
                                $primerNombre = $ciudadano->primer_nombre ?? $ciudadano->PRIMER_NOMBRE ?? '';
                                $segundoNombre = $ciudadano->segundo_nombre ?? $ciudadano->SEGUNDO_NOMBRE ?? '';
                                $primerApellido = $ciudadano->primer_apellido ?? $ciudadano->PRIMER_APELLIDO ?? '';
                                $segundoApellido = $ciudadano->segundo_apellido ?? $ciudadano->SEGUNDO_APELLIDO ?? '';
                                
                                $nombreSolicitante = trim("$primerNombre $segundoNombre $primerApellido $segundoApellido");
                            }
                        } catch (\Exception $e) {
                            // Si falla la consulta, usar la cédula como nombre
                            $nombreSolicitante = $salida->cedula_solicitante;
                        }
                    }
                    
                    // Formatear datos para el frontend
                    return [
                        'id_salida_farmacia' => $salida->id_salida_farmacia,
                        'cedula' => $salida->cedula_solicitante,
                        'nombre_solicitante' => $nombreSolicitante ?: 'Sin asignar',
                        'cantidad_solicitada' => $salida->cantidad,
                        'cantidad_entregada' => $salida->estado === 'ENTREGADA' ? $salida->cantidad : 0,
                        'insumo' => $salida->insumo->nombre_insumo ?? 'Sin insumo',
                        'farmacia_nombre' => $salida->farmacia->nombre_farmacia ?? 'Sin farmacia',
                        'institucion_nombre' => $salida->institucion->nombre_institucion ?? 'Sin institución',
                        'estado' => $salida->estado,
                        'observacion' => $salida->observacion,
                        'fecha_salida' => $salida->fecha_salida,
                        'fecha_creacion' => $salida->fecha_creacion,
                        'lote' => $salida->lote ?? null,
                        'fecha_vencimiento' => $salida->fecha_vencimiento ?? null,
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $salidas,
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
                'message' => 'Error al obtener salidas de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener salida específica
     */
    public function show($id)
    {
        try {
            $salida = SalidaFarmacia::with([
                'insumo', 
                'institucion', 
                'farmacia', 
                'usuarioFarmacia.rol'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $salida
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener salida de farmacia',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Crear nueva salida de farmacia
     * VALIDACIÓN CRÍTICA: cedula_solicitante debe ser usuario activo de la farmacia
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'fk_id_insumo' => ['required', 'integer', 'exists:INSUMOS,id_insumo'],
            'fk_id_institucion' => ['required', 'integer', 'exists:INSTITUCIONES_ALMACEN,id_institucion'],
            'fk_id_farmacia' => ['required', 'integer', 'exists:FARMACIAS,id_farmacia'],
            'cedula_solicitante' => ['required', 'string', 'max:20'],
            'cantidad' => ['required', 'integer', 'min:1'],
            'fecha_salida' => ['nullable', 'date'],
            'observacion' => ['nullable', 'string', 'max:500'],
            'nota_entrega' => ['nullable', 'string', 'max:500'],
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

            // VALIDACIÓN CRÍTICA: Verificar que cedula_solicitante sea usuario activo de la farmacia
            $usuarioFarmacia = UsuarioFarmacia::where('cedula', $request->cedula_solicitante)
                ->where('fk_id_farmacia', $request->fk_id_farmacia)
                ->where('status', 'A')
                ->first();

            if (!$usuarioFarmacia) {
                return response()->json([
                    'success' => false,
                    'message' => 'La cédula del solicitante no corresponde a un usuario activo de esta farmacia'
                ], 422);
            }

            // Verificar que el insumo exista y tenga stock suficiente
            $insumo = Insumos::findOrFail($request->fk_id_insumo);
            
            if ($insumo->cantidad_disponible < $request->cantidad) {
                return response()->json([
                    'success' => false,
                    'message' => 'Stock insuficiente. Disponible: ' . $insumo->cantidad_disponible
                ], 422);
            }

            $newId = DB::selectOne("SELECT ALMACEN.SEQ_SALIDAS_FARMACIA.NEXTVAL AS id FROM DUAL")->id;

            $salida = new SalidaFarmacia();
            $salida->id_salida_farmacia = $newId;
            $salida->fk_id_insumo = $request->fk_id_insumo;
            $salida->fk_id_institucion = $request->fk_id_institucion;
            $salida->fk_id_farmacia = $request->fk_id_farmacia;
            $salida->fk_id_usuario_farmacia = $usuarioFarmacia->id_usuario_farmacia;
            $salida->cedula_solicitante = $request->cedula_solicitante;
            $salida->cantidad = $request->cantidad;
            $salida->fecha_salida = $request->fecha_salida ?? now();
            $salida->observacion = $request->observacion;
            $salida->nota_entrega = $request->nota_entrega;
            $salida->estado = 'PENDIENTE'; // Estado inicial
            $salida->fecha_creacion = now();
            $salida->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Salida de farmacia registrada exitosamente',
                'data' => $salida->load(['insumo', 'institucion', 'farmacia', 'usuarioFarmacia'])
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al registrar salida de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar salida de farmacia
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'cantidad' => ['required', 'integer', 'min:1'],
            'observacion' => ['nullable', 'string', 'max:500'],
            'nota_entrega' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Datos inválidos',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $salida = SalidaFarmacia::findOrFail($id);
            
            // Solo se puede actualizar si está PENDIENTE
            if ($salida->estado !== 'PENDIENTE') {
                return response()->json([
                    'success' => false,
                    'message' => 'Solo se pueden modificar salidas en estado PENDIENTE'
                ], 422);
            }

            $salida->cantidad = $request->cantidad;
            $salida->observacion = $request->observacion;
            $salida->nota_entrega = $request->nota_entrega;
            $salida->fecha_modificacion = now();
            $salida->save();

            return response()->json([
                'success' => true,
                'message' => 'Salida de farmacia actualizada exitosamente',
                'data' => $salida->load(['insumo', 'institucion', 'farmacia', 'usuarioFarmacia'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar salida de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Eliminar salida de farmacia
     */
    public function destroy($id)
    {
        try {
            $salida = SalidaFarmacia::findOrFail($id);
            
            // Solo se puede eliminar si está PENDIENTE
            if ($salida->estado !== 'PENDIENTE') {
                return response()->json([
                    'success' => false,
                    'message' => 'Solo se pueden eliminar salidas en estado PENDIENTE'
                ], 422);
            }

            $salida->delete();

            return response()->json([
                'success' => true,
                'message' => 'Salida de farmacia eliminada exitosamente'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar salida de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Aprobar salida de farmacia
     */
    public function aprobar($id)
    {
        try {
            DB::beginTransaction();

            $salida = SalidaFarmacia::findOrFail($id);
            
            if ($salida->estado !== 'PENDIENTE') {
                return response()->json([
                    'success' => false,
                    'message' => 'Solo se pueden aprobar salidas en estado PENDIENTE'
                ], 422);
            }

            $salida->estado = 'APROBADA';
            $salida->fecha_modificacion = now();
            $salida->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Salida de farmacia aprobada exitosamente',
                'data' => $salida->load(['insumo', 'institucion', 'farmacia', 'usuarioFarmacia'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al aprobar salida de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Rechazar salida de farmacia
     */
    public function rechazar($id)
    {
        try {
            DB::beginTransaction();

            $salida = SalidaFarmacia::findOrFail($id);
            
            if ($salida->estado !== 'PENDIENTE') {
                return response()->json([
                    'success' => false,
                    'message' => 'Solo se pueden rechazar salidas en estado PENDIENTE'
                ], 422);
            }

            $salida->estado = 'RECHAZADA';
            $salida->fecha_modificacion = now();
            $salida->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Salida de farmacia rechazada exitosamente',
                'data' => $salida->load(['insumo', 'institucion', 'farmacia', 'usuarioFarmacia'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al rechazar salida de farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Marcar salida como entregada
     */
    public function entregar($id)
    {
        try {
            DB::beginTransaction();

            $salida = SalidaFarmacia::with('insumo')->findOrFail($id);
            
            if ($salida->estado !== 'APROBADA') {
                return response()->json([
                    'success' => false,
                    'message' => 'Solo se pueden entregar salidas en estado APROBADA'
                ], 422);
            }

            // Descontar del inventario
            $insumo = $salida->insumo;
            if ($insumo->cantidad_disponible < $salida->cantidad) {
                return response()->json([
                    'success' => false,
                    'message' => 'Stock insuficiente para completar la entrega'
                ], 422);
            }

            $insumo->cantidad_disponible -= $salida->cantidad;
            $insumo->save();

            $salida->estado = 'ENTREGADA';
            $salida->fecha_modificacion = now();
            $salida->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Salida de farmacia entregada exitosamente. Stock actualizado.',
                'data' => $salida->load(['insumo', 'institucion', 'farmacia', 'usuarioFarmacia'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error al marcar salida como entregada',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener salidas por farmacia
     */
    public function porFarmacia($farmaciaId)
    {
        try {
            $salidas = SalidaFarmacia::with(['insumo', 'institucion', 'usuarioFarmacia'])
                ->where('fk_id_farmacia', $farmaciaId)
                ->orderBy('fecha_salida', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $salidas
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener salidas de la farmacia',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener salidas por institución (origen)
     */
    public function porInstitucion($institucionId)
    {
        try {
            $salidas = SalidaFarmacia::with(['insumo', 'farmacia', 'usuarioFarmacia'])
                ->where('fk_id_institucion', $institucionId)
                ->orderBy('fecha_salida', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $salidas
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener salidas de la institución',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
