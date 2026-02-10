<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\DB;

/**
 * Servicio para autenticación de dos factores (MFA)
 * Basado en TOTP (Time-based One-Time Password)
 * 
 * NOTA: Requiere instalar biblioteca de TOTP:
 * composer require pragmarx/google2fa
 */
class MfaService
{
    /**
     * Generar secret key para un usuario
     */
    public function generateSecretKey(int $userId, string $userType): array
    {
        // TODO: Implementar con Google2FA
        // $google2fa = new \PragmaRX\Google2FA\Google2FA();
        // $secretKey = $google2fa->generateSecretKey();
        
        // Por ahora retornamos estructura de ejemplo
        return [
            'secret_key' => 'PLACEHOLDER_SECRET_KEY',
            'qr_code_url' => 'https://placeholder.qr.code',
            'message' => 'MFA preparado pero no implementado aún. Instalar: composer require pragmarx/google2fa'
        ];
    }

    /**
     * Activar MFA para un usuario
     */
    public function activateMfa(int $userId, string $userType, string $secretKey): bool
    {
        $userIdField = $this->getUserIdField($userType);
        
        // Verificar si ya existe configuración MFA
        $existing = DB::connection('oracle')
            ->table(DB::raw('SECURITY.USUARIO_MFA'))
            ->where($userIdField, $userId)
            ->where('TIPO_USUARIO', $userType)
            ->first();

        if ($existing) {
            // Actualizar
            DB::connection('oracle')
                ->table(DB::raw('SECURITY.USUARIO_MFA'))
                ->where('ID_MFA', $existing->ID_MFA ?? $existing->id_mfa)
                ->update([
                    'SECRET_KEY' => $secretKey,
                    'MFA_HABILITADO' => 'S',
                    'FECHA_ACTIVACION' => DB::raw('CURRENT_TIMESTAMP')
                ]);
        } else {
            // Insertar nuevo
            $data = [
                $userIdField => $userId,
                'TIPO_USUARIO' => $userType,
                'SECRET_KEY' => $secretKey,
                'MFA_HABILITADO' => 'S',
                'FECHA_ACTIVACION' => DB::raw('CURRENT_TIMESTAMP')
            ];
            
            DB::connection('oracle')
                ->table(DB::raw('SECURITY.USUARIO_MFA'))
                ->insert($data);
        }

        return true;
    }

    /**
     * Validar código TOTP
     */
    public function validateCode(int $userId, string $userType, string $code): bool
    {
        // TODO: Implementar con Google2FA
        // $google2fa = new \PragmaRX\Google2FA\Google2FA();
        // $secretKey = $this->getSecretKey($userId, $userType);
        // $valid = $google2fa->verifyKey($secretKey, $code);
        
        return false; // Por defecto deshabilitado hasta instalar biblioteca
    }

    /**
     * Verificar si un usuario tiene MFA habilitado
     */
    public function hasMfaEnabled(int $userId, string $userType): bool
    {
        $userIdField = $this->getUserIdField($userType);
        
        $mfa = DB::connection('oracle')
            ->table(DB::raw('SECURITY.USUARIO_MFA'))
            ->where($userIdField, $userId)
            ->where('TIPO_USUARIO', $userType)
            ->where('MFA_HABILITADO', 'S')
            ->first();

        return $mfa !== null;
    }

    /**
     * Obtener el campo de ID según el tipo de usuario
     */
    private function getUserIdField(string $userType): string
    {
        return match ($userType) {
            'almacen' => 'FK_ID_USUARIO',
            'institucion' => 'FK_ID_USUARIO_INSTITUCION',
            'farmacia' => 'FK_ID_USUARIO_FARMACIA',
            default => throw new \Exception('Tipo de usuario inválido')
        };
    }
}
