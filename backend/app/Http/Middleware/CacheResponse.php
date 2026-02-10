<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class CacheResponse
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @param  int  $minutes
     * @return mixed
     */
    public function handle(Request $request, Closure $next, $minutes = 5)
    {
        // Solo cachear GET requests
        if ($request->method() !== 'GET') {
            return $next($request);
        }

        // Crear una clave única basada en la URL y parámetros
        $cacheKey = 'route_cache:' . md5($request->fullUrl() . serialize($request->user()));

        // Intentar obtener desde caché
        $cachedResponse = Cache::get($cacheKey);
        
        if ($cachedResponse !== null) {
            return response()->json($cachedResponse, 200, [
                'X-Cache-Hit' => 'true'
            ]);
        }

        // Ejecutar la petición
        $response = $next($request);

        // Solo cachear respuestas exitosas
        if ($response->status() === 200 && $response->headers->get('content-type') === 'application/json') {
            $data = json_decode($response->getContent(), true);
            Cache::put($cacheKey, $data, now()->addMinutes($minutes));
        }

        return $response;
    }
}
