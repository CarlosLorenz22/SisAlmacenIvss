<?php

namespace App\Http\Controllers\LoginAlmacen;

use App\Http\Controllers\Controller;
use App\Services\Auth\AuthService;
use App\Services\Auth\BruteForceProtectionService;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class LoginAlmacenController extends Controller
{
    public function __construct(
        private AuthService $authService,
        private BruteForceProtectionService $bruteForceProtection
    ) {
    }

    /**
     * Login de usuario con JWT en cookie HttpOnly y protección brute force
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $ipAddress = $request->ip();
        $userAgent = $request->userAgent();

        // Verificar si está bloqueado
        if ($this->bruteForceProtection->isBlocked($validated['username'], $ipAddress)) {
            $minutesRemaining = $this->bruteForceProtection->getBlockTimeRemaining($validated['username'], $ipAddress);
            return response()->json([
                'message' => "Cuenta bloqueada por múltiples intentos fallidos. Intenta nuevamente en {$minutesRemaining} minutos."
            ], 429); // Too Many Requests
        }

        try {
            $result = $this->authService->login(
                $validated['username'],
                $validated['password']
            );

            // Registrar intento exitoso
            $this->bruteForceProtection->clearAttempts($validated['username'], $ipAddress);

            // Crear cookie HttpOnly
            // SameSite=Lax funciona bien para mismo origen (localhost o 127.0.0.1)
            $cookie = cookie(
                'auth_token',
                $result['token'],
                config('jwt.cookie_lifetime', 120),
                '/',
                null, // domain null = usa el dominio de la petición
                false, // secure false en desarrollo
                true, // httpOnly
                false, // raw
                'lax' // sameSite lax funciona sin HTTPS
            );

            return response()->json([
                'message' => 'Login exitoso',
                'user' => $result['user'],
                'expires_in' => $result['expires_in']
            ], 200)->cookie($cookie);
        } catch (\Exception $e) {
            // Registrar intento fallido
            $this->bruteForceProtection->logAttempt(
                $validated['username'],
                $ipAddress,
                false,
                $userAgent,
                $e->getMessage()
            );

            return response()->json([
                'message' => $e->getMessage()
            ], 401);
        }
    }

    /**
     * Renovar token JWT (solo una vez por sesión) con cookie HttpOnly
     */
    public function renewToken(Request $request): JsonResponse
    {
        // Leer token desde cookie
        $token = $request->cookie('auth_token');

        if (!$token) {
            return response()->json([
                'message' => 'Token no proporcionado'
            ], 401);
        }

        try {
            $result = $this->authService->renewToken($token);
            
            // Crear nueva cookie HttpOnly
            $cookie = cookie(
                'auth_token',
                $result['token'],
                config('jwt.cookie_lifetime', 120),
                '/',
                null,
                false,
                true,
                false,
                'lax'
            );
            
            return response()->json([
                'message' => 'Token renovado',
                'expires_in' => $result['expires_in']
            ], 200)->cookie($cookie);
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage()
            ], 401);
        }
    }

    /**
     * Obtener información del usuario autenticado desde cookie
     */
    public function me(Request $request): JsonResponse
    {
        $token = $request->cookie('auth_token');

        if (!$token) {
            return response()->json([
                'message' => 'No autenticado'
            ], 401);
        }

        try {
            $user = $this->authService->getUserFromToken($token);
            return response()->json($user, 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Sesión inválida o expirada'
            ], 401);
        }
    }

    /**
     * Logout - eliminar cookie de autenticación
     */
    public function logout(): JsonResponse
    {
        // Crear cookie expirada para eliminarla
        $cookie = cookie(
            'auth_token',
            '',
            -1, // Expirar inmediatamente
            '/',
            null,
            true,
            true,
            false,
            'strict'
        );
        
        return response()->json([
            'message' => 'Sesión cerrada exitosamente'
        ], 200)->cookie($cookie);
    }
}

