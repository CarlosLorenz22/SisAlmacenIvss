<?php

namespace App\Http\Controllers;

use App\Models\Vehiculos;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

/**
 * Controlador para búsqueda de Vehículos
 * 
 * Maneja la búsqueda de vehículos por placa/matrícula,
 * incluyendo sus detalles técnicos. Usado principalmente
 * en el módulo de retiros.
 */
class VehiculosController extends Controller
{
    /**
     * Buscar vehículo por placa (matrícula) con sus detalles
     * 
     * Busca un vehículo activo por su matrícula e incluye
     * los detalles técnicos si existen.
     *
     * @param string $placa Matrícula del vehículo
     * @return JsonResponse Datos del vehículo con detalles o error
     */
    public function buscarPorPlaca(string $placa): JsonResponse
    {
        try {
            Log::info("Buscando vehículo con placa: {$placa}");
            
            // Buscar vehículo activo con sus detalles usando Eloquent
            $vehiculo = Vehiculos::with(['detalles' => function($query) {
                    $query->where('STATUS', 'A');
                }])
                ->whereRaw('UPPER(MATRICULA) = UPPER(?)', [$placa])
                ->where('STATUS', 'A')
                ->first();

            if (!$vehiculo) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vehículo no encontrado'
                ], 404);
            }

            Log::info("Vehículo encontrado: {$vehiculo->MATRICULA}");

            return response()->json([
                'success' => true,
                'data' => $this->formatearVehiculo($vehiculo)
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al buscar vehículo: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al buscar el vehículo',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Formatear datos del vehículo para respuesta JSON
     *
     * @param Vehiculos $vehiculo Modelo del vehículo
     * @return array Datos formateados con detalles incluidos
     */
    private function formatearVehiculo(Vehiculos $vehiculo): array
    {
        $response = [
            'id_vehiculo' => $vehiculo->ID_VEHICULO ?? $vehiculo->id_vehiculo,
            'matricula' => $vehiculo->MATRICULA ?? $vehiculo->matricula,
            'tipo_vehiculo' => $vehiculo->TIPO_VEHICULO ?? $vehiculo->tipo_vehiculo,
            'capacidad_carga' => $vehiculo->CAPACIDAD_CARGA ?? $vehiculo->capacidad_carga,
        ];

        // Agregar detalles si existen
        if ($vehiculo->detalles) {
            $d = $vehiculo->detalles;
            $response['detalles'] = [
                'marca' => $d->MARCA ?? $d->marca,
                'modelo' => $d->MODELO ?? $d->modelo,
                'anio' => $d->ANIO ?? $d->anio,
                'color' => $d->COLOR ?? $d->color,
                'numero_motor' => $d->NUMERO_MOTOR ?? $d->numero_motor,
                'numero_serial' => $d->NUMERO_SERIAL ?? $d->numero_serial,
                'numero_chasis' => $d->NUMERO_CHASIS ?? $d->numero_chasis,
                'kilometraje' => $d->KILOMETRAJE ?? $d->kilometraje,
                'combustible' => $d->COMBUSTIBLE ?? $d->combustible,
                'numero_puertas' => $d->NUMERO_PUERTAS ?? $d->numero_puertas,
                'numero_asientos' => $d->NUMERO_ASIENTOS ?? $d->numero_asientos,
                'observaciones' => $d->OBSERVACIONES ?? $d->observaciones,
            ];
        }

        return $response;
    }
}
