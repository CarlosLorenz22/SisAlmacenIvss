<?php

namespace App\Helpers;

class CedulaHelper
{
    /**
     * Formatea una cédula venezolana para consultas en SIRA
     * 
     * IMPORTANTE: SIRA NO siempre usa 10 caracteres. Ejemplos reales:
     * - V000012345 (10 caracteres)
     * - V018765432 (10 caracteres)
     * - V30429913 (9 caracteres) <- SIN CERO ADICIONAL
     * 
     * Estrategia: Solo agregar ceros si la cédula tiene MENOS de 8 dígitos
     * - V12345 (5 dígitos) -> V000012345 (9 dígitos con ceros)
     * - V30429913 (8 dígitos) -> V30429913 (mantener como está)
     * - V018765432 (9 dígitos) -> V018765432 (mantener como está)
     * 
     * @param string $cedula Cédula ingresada por el usuario (ej: V30429913, V12345)
     * @return string Cédula formateada para SIRA
     */
    public static function formatearParaSIRA(string $cedula): string
    {
        // Limpiar espacios y convertir a mayúsculas
        $cedula = strtoupper(trim($cedula));
        
        // Extraer la letra (V, E, J, G, P)
        $letra = substr($cedula, 0, 1);
        
        // Extraer los números
        $numeros = substr($cedula, 1);
        
        // Si tiene 8 o más dígitos, no agregar ceros
        if (strlen($numeros) >= 8) {
            return $cedula;
        }
        
        // Si tiene menos de 8 dígitos, rellenar con ceros hasta 9 dígitos
        $numerosFormateados = str_pad($numeros, 9, '0', STR_PAD_LEFT);
        
        // Retornar letra + números formateados
        return $letra . $numerosFormateados;
    }
    
    /**
     * Valida si una cédula tiene el formato correcto para procesar
     * 
     * @param string|null $cedula
     * @return bool
     */
    public static function validarFormato(?string $cedula): bool
    {
        if (empty($cedula)) {
            return false;
        }
        
        // Debe empezar con V, E, J, G o P
        if (!preg_match('/^[VEJGP]/i', $cedula)) {
            return false;
        }
        
        // Debe tener al menos 2 caracteres (letra + al menos 1 dígito)
        if (strlen($cedula) < 2) {
            return false;
        }
        
        // Validar que después de la letra solo haya números
        $numeros = substr($cedula, 1);
        if (!ctype_digit($numeros)) {
            return false;
        }
        
        return true;
    }
    
    /**
     * Limpia una cédula para mostrarla al usuario (sin ceros a la izquierda)
     * 
     * Ejemplos:
     * - V030429913 -> V30429913
     * - V000117354 -> V117354
     * 
     * @param string $cedula Cédula desde SIRA (ej: V030429913)
     * @return string Cédula limpia para mostrar (ej: V30429913)
     */
    public static function limpiarParaMostrar(string $cedula): string
    {
        // Extraer la letra
        $letra = substr($cedula, 0, 1);
        
        // Extraer los números y quitar ceros a la izquierda
        $numeros = ltrim(substr($cedula, 1), '0');
        
        // Si quedó vacío (caso raro: V000000000), mantener al menos un 0
        if (empty($numeros)) {
            $numeros = '0';
        }
        
        return $letra . $numeros;
    }
}
