<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Services\Auth\AuthService;

class JwtMiddleware
{
    public function __construct(private AuthService $authService)
    {
    }

    public function handle(Request $request, Closure $next)
    {
        // Leer token desde cookie HttpOnly o desde Bearer (fallback para compatibilidad)
        $token = $request->cookie('auth_token') ?? $request->bearerToken();

        if (!$token) {
            return response()->json([
                'message' => 'Token no proporcionado'
            ], 401);
        }

        try {
            // Permitir tokens expirados en la ruta de renovación
            $allowExpired = $request->is('api/renew-token');
            $payload = $this->authService->validateToken($token, $allowExpired);
            $request->attributes->set('jwt_payload', $payload);
            $request->attributes->set('user_id', $payload['user_id']);
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage()
            ], 401);
        }

        return $next($request);
    }
}
