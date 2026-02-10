<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

/**
 * Request base con sanitización automática para prevenir inyecciones
 */
class SecureRequest extends FormRequest
{
    /**
     * Preparar datos antes de la validación (sanitización)
     */
    protected function prepareForValidation()
    {
        $input = $this->all();
        $sanitized = $this->sanitizeInput($input);
        $this->replace($sanitized);
    }

    /**
     * Sanitizar recursivamente todos los inputs
     */
    protected function sanitizeInput(array $data): array
    {
        $sanitized = [];
        
        foreach ($data as $key => $value) {
            if (is_array($value)) {
                $sanitized[$key] = $this->sanitizeInput($value);
            } elseif (is_string($value)) {
                // Eliminar caracteres peligrosos para SQL injection
                $value = strip_tags($value); // Eliminar HTML/PHP tags
                $value = trim($value); // Eliminar espacios
                
                // Escapar caracteres especiales (adicional a prepared statements)
                $value = htmlspecialchars($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
                
                $sanitized[$key] = $value;
            } else {
                $sanitized[$key] = $value;
            }
        }
        
        return $sanitized;
    }

    /**
     * Manejar fallos de validación
     */
    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(
            response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422)
        );
    }
}
