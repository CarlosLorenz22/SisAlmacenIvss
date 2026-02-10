<?php

namespace App\Helpers;

/**
 * Helper para normalizar datos de Oracle
 * 
 * Oracle puede devolver columnas en minúsculas o mayúsculas dependiendo del driver.
 * Este helper convierte todas las keys a MAYÚSCULAS para consistencia.
 */
class OracleHelper
{
    /**
     * Normaliza un array de objetos convirtiendo todas las keys a MAYÚSCULAS
     * 
     * @param array $data Array de objetos/arrays
     * @return array Array normalizado con keys en MAYÚSCULAS
     */
    public static function normalizeToUpperCase(array $data): array
    {
        return array_map(function($item) {
            $normalized = [];
            foreach ((array)$item as $key => $value) {
                $normalized[strtoupper($key)] = $value;
            }
            return $normalized;
        }, $data);
    }

    /**
     * Normaliza un único objeto convirtiendo sus keys a MAYÚSCULAS
     * 
     * @param mixed $item Objeto o array
     * @return array Array normalizado con keys en MAYÚSCULAS
     */
    public static function normalizeItemToUpperCase($item): array
    {
        $normalized = [];
        foreach ((array)$item as $key => $value) {
            $normalized[strtoupper($key)] = $value;
        }
        return $normalized;
    }
}
