<?php

namespace App\Http\Controllers;

use App\Models\Choferes;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

/**
 * Controlador para la gestión de Choferes
 * 
 * Maneja las operaciones de búsqueda de choferes por cédula,
 * utilizado principalmente en el módulo de retiros.
 */
class ChoferesController extends Controller
{
    /**
     * Buscar chofer por cédula
     * 
     * Busca un chofer activo por su cédula. Si no encuentra coincidencia exacta,
     * intenta con formato alternativo (agregando un cero después de la letra).
     * Ejemplo de cédulas válidas: V25678901, V025678901
     *
     * @param string $cedula Cédula del chofer (formato: V + número)
     * @return JsonResponse Datos del chofer o mensaje de error
     */
    public function buscarPorCedula(string $cedula): JsonResponse
    {
        try {
            Log::info("Buscando chofer con cédula: {$cedula}");
            
            // Buscar chofer activo por cédula exacta usando Eloquent
            $chofer = Choferes::where('CEDULA', $cedula)
                ->where('STATUS', 'A')
                ->first();

            // Si no encuentra, intentar con cero adicional después de la letra
            if (!$chofer && strlen($cedula) > 1) {
                $cedulaConCero = substr($cedula, 0, 1) . '0' . substr($cedula, 1);
                Log::info("No encontrado. Intentando con cero: {$cedulaConCero}");
                
                $chofer = Choferes::where('CEDULA', $cedulaConCero)
                    ->where('STATUS', 'A')
                    ->first();
            }

            if (!$chofer) {
                Log::info('Chofer no encontrado');
                return response()->json([
                    'success' => false,
                    'message' => 'Chofer no encontrado'
                ], 404);
            }

            Log::info('Chofer encontrado: ' . $chofer->CEDULA);

            // Formatear respuesta con nombres normalizados
            return response()->json([
                'success' => true,
                'data' => $this->formatearChofer($chofer)
            ]);
            
        } catch (\Exception $e) {
            Log::error("Error al buscar chofer: {$e->getMessage()}");
            return response()->json([
                'success' => false,
                'message' => 'Error al buscar el chofer',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Formatear datos del chofer para respuesta JSON
     *
     * @param Choferes $chofer Modelo del chofer
     * @return array Datos formateados
     */
    private function formatearChofer(Choferes $chofer): array
    {
        // Soportar tanto mayúsculas como minúsculas (Oracle puede devolver ambas)
        $primerNombre = $chofer->PRIMER_NOMBRE ?? $chofer->primer_nombre ?? '';
        $segundoNombre = $chofer->SEGUNDO_NOMBRE ?? $chofer->segundo_nombre ?? '';
        $primerApellido = $chofer->PRIMER_APELLIDO ?? $chofer->primer_apellido ?? '';
        $segundoApellido = $chofer->SEGUNDO_APELLIDO ?? $chofer->segundo_apellido ?? '';
        
        return [
            'id_chofer' => $chofer->ID_CHOFER ?? $chofer->id_chofer,
            'cedula' => $chofer->CEDULA ?? $chofer->cedula,
            'nombre' => trim("{$primerNombre} {$segundoNombre}"),
            'apellido' => trim("{$primerApellido} {$segundoApellido}"),
            'sexo' => $chofer->SEXO ?? $chofer->sexo,
            'tipo_licencia' => $chofer->TIPO_LICENCIA ?? $chofer->tipo_licencia
        ];
    }
}
