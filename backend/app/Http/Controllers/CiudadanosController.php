<?php

namespace App\Http\Controllers;

use App\Helpers\CedulaHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CiudadanosController extends Controller
{
    /**
     * Buscar ciudadano por cédula (formato: V + número, ej: V30429913)
     * Automáticamente formatea la cédula para SIRA agregando ceros: V30429913 -> V030429913
     */
    public function buscarPorCedula($cedula)
    {
        try {
            // Validar formato de cédula
            if (!CedulaHelper::validarFormato($cedula)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Formato de cédula inválido. Use el formato: V30429913 o E085658965'
                ], 400);
            }
            
            // SIRA tiene inconsistencias en el formato:
            // - Algunas cédulas tienen 9 dígitos: V30429913
            // - Otras tienen 10 dígitos con ceros: V000012345, V018765432
            // Estrategia: Buscar primero con el formato ingresado, luego con ceros
            
            $cedula = strtoupper(trim($cedula));
            $letra = substr($cedula, 0, 1);
            $numeros = substr($cedula, 1);
            
            // Intentar 3 variantes:
            $variantes = [
                $cedula,  // Original: V30429913
                $letra . str_pad($numeros, 9, '0', STR_PAD_LEFT),  // Con 9 dígitos: V030429913
                $letra . ltrim($numeros, '0'),  // Sin ceros: V30429913
            ];
            
            // Eliminar duplicados
            $variantes = array_unique($variantes);
            
            Log::info('Buscando ciudadano - Original: ' . $cedula . ' | Variantes: ' . implode(', ', $variantes));
            
            $ciudadano = null;
            $cedulaEncontrada = null;
            
            // Intentar cada variante hasta encontrar
            foreach ($variantes as $cedulaVariante) {
                $ciudadano = DB::connection('oracle')->selectOne("
                    SELECT 
                        ID_CIUDADANO,
                        PRIMER_NOMBRE,
                        SEGUNDO_NOMBRE,
                        PRIMER_APELLIDO,
                        SEGUNDO_APELLIDO,
                        SEXO,
                        FECHA_NACIMIENTO,
                        ID_NACIONALIDAD
                    FROM SIRA.CIUDADANO
                    WHERE ID_CIUDADANO = :cedula
                ", ['cedula' => $cedulaVariante]);
                
                if ($ciudadano) {
                    $cedulaEncontrada = $cedulaVariante;
                    break;
                }
            }
            
            Log::info('Resultado de búsqueda: ' . ($ciudadano ? "ENCONTRADO con $cedulaEncontrada" : 'NO ENCONTRADO'));
            if ($ciudadano) {
                Log::info('Datos: ' . json_encode($ciudadano));
            }

            if (!$ciudadano) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ciudadano no encontrado'
                ], 404);
            }

            // Formatear respuesta - Oracle devuelve en minúsculas
            $primerNombre = $ciudadano->primer_nombre ?? $ciudadano->PRIMER_NOMBRE ?? '';
            $segundoNombre = $ciudadano->segundo_nombre ?? $ciudadano->SEGUNDO_NOMBRE ?? '';
            $primerApellido = $ciudadano->primer_apellido ?? $ciudadano->PRIMER_APELLIDO ?? '';
            $segundoApellido = $ciudadano->segundo_apellido ?? $ciudadano->SEGUNDO_APELLIDO ?? '';
            
            $response = [
                'id_ciudadano' => $ciudadano->id_ciudadano ?? $ciudadano->ID_CIUDADANO,
                'cedula' => $ciudadano->id_ciudadano ?? $ciudadano->ID_CIUDADANO,
                'nombre' => trim($primerNombre . ' ' . $segundoNombre),
                'apellido' => trim($primerApellido . ' ' . $segundoApellido),
                'sexo' => $ciudadano->sexo ?? $ciudadano->SEXO ?? null,
                'fecha_nacimiento' => $ciudadano->fecha_nacimiento ?? $ciudadano->FECHA_NACIMIENTO ?? null,
                'nacionalidad' => $ciudadano->id_nacionalidad ?? $ciudadano->ID_NACIONALIDAD ?? null
            ];

            return response()->json([
                'success' => true,
                'data' => $response
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al buscar el ciudadano',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
