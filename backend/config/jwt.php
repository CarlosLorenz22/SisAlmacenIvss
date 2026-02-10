<?php

return [
    /*
    |--------------------------------------------------------------------------
    | JWT Expiration Time
    |--------------------------------------------------------------------------
    |
    | Tiempo inicial de expiración del token JWT en minutos.
    | Ejemplo: 10 minutos
    |
    */
    'expiration_minutes' => env('JWT_EXPIRATION_MINUTES', 10),

    /*
    |--------------------------------------------------------------------------
    | JWT Renewal Time
    |--------------------------------------------------------------------------
    |
    | Tiempo adicional al renovar el token en minutos.
    | Ejemplo: 10 minutos adicionales
    | Total de sesión máxima: expiration_minutes + renewal_minutes = 20 minutos
    |
    */
    'renewal_minutes' => env('JWT_RENEWAL_MINUTES', 10),

    /*
    |--------------------------------------------------------------------------
    | Max Session Time
    |--------------------------------------------------------------------------
    |
    | Tiempo máximo total de sesión (inicial + renovación)
    |
    */
    'max_session_minutes' => env('JWT_MAX_SESSION_MINUTES', 20),

    /*
    |--------------------------------------------------------------------------
    | Cookie Lifetime
    |--------------------------------------------------------------------------
    |
    | Tiempo de vida de la cookie que contiene el JWT (en minutos).
    | Debe ser mayor que max_session_minutes para permitir persistencia.
    |
    */
    'cookie_lifetime' => env('COOKIE_LIFETIME_MINUTES', 120),

    /*
    |--------------------------------------------------------------------------
    | Cookie Domain
    |--------------------------------------------------------------------------
    |
    | Dominio para las cookies. Dejar vacío para usar el dominio actual.
    | En desarrollo con localhost/127.0.0.1 debe estar vacío.
    |
    */
    'cookie_domain' => env('COOKIE_DOMAIN', null),
];
