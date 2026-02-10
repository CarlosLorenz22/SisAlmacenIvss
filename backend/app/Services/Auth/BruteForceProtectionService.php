<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

/**
 * Servicio para protección contra ataques de fuerza bruta
 */
class BruteForceProtectionService
{
    private int $maxAttempts = 5; // Máximo de intentos fallidos
    private int $lockoutMinutes = 15; // Minutos de bloqueo

    /**
     * Registrar intento de login
     */
    public function logAttempt(
        string $username,
        string $ipAddress,
        bool $success,
        ?string $userAgent = null,
        ?string $errorMessage = null
    ): void {
        DB::connection('oracle')
            ->table(DB::raw('SECURITY.LOGIN_ATTEMPTS'))
            ->insert([
                'USERNAME' => $username,
                'IP_ADDRESS' => $ipAddress,
                'USER_AGENT' => $userAgent ? substr($userAgent, 0, 500) : null,
                'EXITO' => $success ? 'S' : 'N',
                'MENSAJE_ERROR' => $errorMessage ? substr($errorMessage, 0, 500) : null,
                'FECHA_INTENTO' => DB::raw('CURRENT_TIMESTAMP')
            ]);
    }

    /**
     * Verificar si un usuario/IP está bloqueado
     */
    public function isBlocked(string $username, string $ipAddress): bool
    {
        // Verificar bloqueo explícito
        $blocked = DB::connection('oracle')
            ->table(DB::raw('SECURITY.LOGIN_ATTEMPTS'))
            ->where('USERNAME', $username)
            ->where('IP_ADDRESS', $ipAddress)
            ->where('BLOQUEADO_HASTA', '>', DB::raw('CURRENT_TIMESTAMP'))
            ->exists();

        if ($blocked) {
            return true;
        }

        // Verificar intentos fallidos recientes
        $recentAttempts = $this->getRecentFailedAttempts($username, $ipAddress);
        
        if ($recentAttempts >= $this->maxAttempts) {
            $this->blockUser($username, $ipAddress);
            return true;
        }

        return false;
    }

    /**
     * Obtener número de intentos fallidos recientes
     */
    public function getRecentFailedAttempts(string $username, string $ipAddress): int
    {
        $minutesAgo = Carbon::now()->subMinutes($this->lockoutMinutes);

        $result = DB::connection('oracle')
            ->table(DB::raw('SECURITY.LOGIN_ATTEMPTS'))
            ->where('USERNAME', $username)
            ->where('IP_ADDRESS', $ipAddress)
            ->where('EXITO', 'N')
            ->where('FECHA_INTENTO', '>', $minutesAgo)
            ->count();

        return $result;
    }

    /**
     * Bloquear usuario/IP
     */
    public function blockUser(string $username, string $ipAddress): void
    {
        $bloqueadoHasta = Carbon::now()->addMinutes($this->lockoutMinutes);

        DB::connection('oracle')
            ->table(DB::raw('SECURITY.LOGIN_ATTEMPTS'))
            ->insert([
                'USERNAME' => $username,
                'IP_ADDRESS' => $ipAddress,
                'EXITO' => 'N',
                'MENSAJE_ERROR' => 'Cuenta bloqueada por múltiples intentos fallidos',
                'FECHA_INTENTO' => DB::raw('CURRENT_TIMESTAMP'),
                'BLOQUEADO_HASTA' => $bloqueadoHasta
            ]);
    }

    /**
     * Limpiar intentos después de login exitoso
     */
    public function clearAttempts(string $username, string $ipAddress): void
    {
        // No eliminamos, solo registramos el éxito
        // Los intentos antiguos se pueden limpiar con un job programado
        $this->logAttempt($username, $ipAddress, true);
    }

    /**
     * Obtener tiempo restante de bloqueo
     */
    public function getBlockTimeRemaining(string $username, string $ipAddress): ?int
    {
        $blocked = DB::connection('oracle')
            ->table(DB::raw('SECURITY.LOGIN_ATTEMPTS'))
            ->select(DB::raw('BLOQUEADO_HASTA'))
            ->where('USERNAME', $username)
            ->where('IP_ADDRESS', $ipAddress)
            ->where('BLOQUEADO_HASTA', '>', DB::raw('CURRENT_TIMESTAMP'))
            ->orderBy(DB::raw('BLOQUEADO_HASTA'), 'DESC')
            ->first();

        if (!$blocked) {
            return null;
        }

        $bloqueadoHasta = Carbon::parse($blocked->BLOQUEADO_HASTA ?? $blocked->bloqueado_hasta);
        return $bloqueadoHasta->diffInMinutes(Carbon::now());
    }
}
