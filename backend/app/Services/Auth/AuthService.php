<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Lcobucci\JWT\Configuration;
use Lcobucci\JWT\Signer\Hmac\Sha256;
use Lcobucci\JWT\Signer\Key\InMemory;
use Lcobucci\JWT\Validation\Constraint\SignedWith;
use Lcobucci\JWT\Validation\Constraint\ValidAt;
use Lcobucci\Clock\SystemClock;
use DateTimeZone;
use Illuminate\Support\Str;
use Carbon\Carbon;

class AuthService
{
    private Configuration $config;
    private int $tokenExpiration; // Se lee desde .env
    private int $renewalExpiration; // Se lee desde .env

    public function __construct()
    {
        // Leer tiempos desde configuración
        $this->tokenExpiration = (int) config('jwt.expiration_minutes', 10) * 60; // Convertir a segundos
        $this->renewalExpiration = (int) config('jwt.renewal_minutes', 10) * 60; // Convertir a segundos

        $appKey = config('app.key');
        if (Str::startsWith($appKey, 'base64:')) {
            $decoded = base64_decode(substr($appKey, 7));
        } else {
            $decoded = $appKey;
        }

        $key = InMemory::plainText($decoded);
        $this->config = Configuration::forSymmetricSigner(new Sha256(), $key);

        // Establecer validaciones por defecto: firma válida y tiempo válido
        $clock = new SystemClock(new DateTimeZone('UTC'));
        $this->config->setValidationConstraints(
            new SignedWith($this->config->signer(), $this->config->signingKey()),
            new ValidAt($clock)
        );
    }

    /**
     * Autenticar usuario y generar token JWT
     */
    public function login(string $username, string $password): array
    {
        $userType = null;
        $user = null;

        // Buscar usuario primero en SECURITY.USUARIOS_ALMACEN
        $user = DB::connection('oracle')
            ->table(DB::raw('SECURITY.USUARIOS_ALMACEN'))
            ->select([
                'ID_USUARIO',
                'CEDULA',
                'NOMBRE_USUARIO',
                'CLAVE',
                'STATUS',
                'EMAIL',
                'FK_ID_ROL',
                'FK_ID_ALMACEN'
            ])
            ->where('NOMBRE_USUARIO', $username)
            ->where('STATUS', 'A')
            ->first();

        if ($user) {
            $userType = 'almacen';
        }

        // Si no se encuentra, buscar en SECURITY.USUARIOS_ALMACEN_INSTITUCION
        if (!$user) {
            $user = DB::connection('oracle')
                ->table(DB::raw('SECURITY.USUARIOS_ALMACEN_INSTITUCION'))
                ->select([
                    'ID_USUARIO_INSTITUCION as ID_USUARIO',
                    'CEDULA',
                    'NOMBRE_USUARIO',
                    'PASSWORD as CLAVE',
                    'STATUS',
                    'EMAIL',
                    'FK_ID_ROL',
                    'FK_ID_INSTITUCION'
                ])
                ->where('NOMBRE_USUARIO', $username)
                ->where('STATUS', 'A')
                ->first();

            if ($user) {
                $userType = 'institucion';
            }
        }

        // Si no se encuentra, buscar en SECURITY.USUARIOS_FARMACIA_ALMACEN
        if (!$user) {
            $user = DB::connection('oracle')
                ->table(DB::raw('SECURITY.USUARIOS_FARMACIA_ALMACEN'))
                ->select([
                    'ID_USUARIO_FARMACIA as ID_USUARIO',
                    'CEDULA',
                    'NOMBRE_USUARIO',
                    'PASSWORD as CLAVE',
                    'STATUS',
                    'EMAIL',
                    'FK_ID_ROL',
                    'FK_ID_FARMACIA'
                ])
                ->where('NOMBRE_USUARIO', $username)
                ->where('STATUS', 'A')
                ->first();

            if ($user) {
                $userType = 'farmacia';
            }
        }

        if (!$user) {
            throw new \Exception('Usuario no encontrado o inactivo');
        }

        // Verificar contraseña con bcrypt
        if (!Hash::check($password, $user->CLAVE ?? $user->clave)) {
            throw new \Exception('Contraseña incorrecta');
        }

        // Obtener información del rol
        $rol = DB::connection('oracle')
            ->table(DB::raw('SECURITY.USUARIO_ALMACEN_ROLES'))
            ->select(['ID_ROL', 'NOMBRE_ROL'])
            ->where('ID_ROL', $user->FK_ID_ROL ?? $user->fk_id_rol)
            ->first();

        // Obtener información del almacén o institución según el tipo de usuario
        $almacen = null;
        $institucion = null;
        $farmacia = null;
        
        // Si es usuario de almacén (tiene FK_ID_ALMACEN)
        if ($userType === 'almacen' && (isset($user->FK_ID_ALMACEN) || isset($user->fk_id_almacen))) {
            $almacenId = $user->FK_ID_ALMACEN ?? $user->fk_id_almacen;
            if ($almacenId) {
                $almacen = DB::connection('oracle')
                    ->table(DB::raw('ALMACEN.ALMACENES'))
                    ->select(['ID_ALMACEN', 'NOMBRE_ALMACEN'])
                    ->where('ID_ALMACEN', $almacenId)
                    ->first();
            }
        }
        
        // Si es usuario de institución (tiene FK_ID_INSTITUCION)
        if ($userType === 'institucion' && (isset($user->FK_ID_INSTITUCION) || isset($user->fk_id_institucion))) {
            $institucionId = $user->FK_ID_INSTITUCION ?? $user->fk_id_institucion;
            if ($institucionId) {
                $institucion = DB::connection('oracle')
                    ->table(DB::raw('ALMACEN.INSTITUCIONES_ALMACEN'))
                    ->select(['ID_INSTITUCION', 'NOMBRE_INSTITUCION'])
                    ->where('ID_INSTITUCION', $institucionId)
                    ->first();
                
                // Obtener el almacén asignado a esta institución
                if ($institucion) {
                    $almacen = DB::connection('oracle')
                        ->table(DB::raw('ALMACEN.ALMACENES'))
                        ->select(['ID_ALMACEN', 'NOMBRE_ALMACEN'])
                        ->where('FK_ID_INSTITUCION', $institucionId)
                        ->first();
                }
            }
        }

        // Si es usuario de farmacia (tiene FK_ID_FARMACIA)
        if ($userType === 'farmacia' && (isset($user->FK_ID_FARMACIA) || isset($user->fk_id_farmacia))) {
            $farmaciaId = $user->FK_ID_FARMACIA ?? $user->fk_id_farmacia;
            if ($farmaciaId) {
                $farmacia = DB::connection('oracle')
                    ->table(DB::raw('ALMACEN.FARMACIAS'))
                    ->select(['ID_FARMACIA', 'NOMBRE_FARMACIA', 'FK_ID_INSTITUCION'])
                    ->where('ID_FARMACIA', $farmaciaId)
                    ->first();
                
                // Obtener el almacén específico de la farmacia
                if ($farmacia) {
                    $almacen = DB::connection('oracle')
                        ->table(DB::raw('ALMACEN.ALMACENES_FARMACIA'))
                        ->select(['ID_ALMACEN_FARMACIA as ID_ALMACEN', 'NOMBRE_ALMACEN'])
                        ->where('FK_ID_FARMACIA', $farmaciaId)
                        ->where('STATUS', 'A')
                        ->first();
                    
                    // Si no existe almacén de farmacia, obtener el de la institución como fallback
                    if (!$almacen && $farmacia) {
                        $institucionId = $farmacia->FK_ID_INSTITUCION ?? $farmacia->fk_id_institucion;
                        if ($institucionId) {
                            $institucion = DB::connection('oracle')
                                ->table(DB::raw('ALMACEN.INSTITUCIONES_ALMACEN'))
                                ->select(['ID_INSTITUCION', 'NOMBRE_INSTITUCION'])
                                ->where('ID_INSTITUCION', $institucionId)
                                ->first();
                            
                            // Obtener el almacén asignado a esta institución
                            if ($institucion) {
                                $almacen = DB::connection('oracle')
                                    ->table(DB::raw('ALMACEN.ALMACENES'))
                                    ->select(['ID_ALMACEN', 'NOMBRE_ALMACEN'])
                                    ->where('FK_ID_INSTITUCION', $institucionId)
                                    ->first();
                            }
                        }
                    }
                }
            }
        }

        // Normalizar datos
        $userId = $user->ID_USUARIO ?? $user->id_usuario;
        $cedula = $user->CEDULA ?? $user->cedula;
        $nombreUsuario = $user->NOMBRE_USUARIO ?? $user->nombre_usuario;
        $email = $user->EMAIL ?? $user->email;
        $rolId = $user->FK_ID_ROL ?? $user->fk_id_rol;
        $rolNombre = $rol ? ($rol->NOMBRE_ROL ?? $rol->nombre_rol) : 'USUARIO';
        $almacenIdFinal = $almacen ? ($almacen->ID_ALMACEN ?? $almacen->id_almacen) : null;
        $almacenNombre = $almacen ? ($almacen->NOMBRE_ALMACEN ?? $almacen->nombre_almacen) : null;
        $institucionIdFinal = $institucion ? ($institucion->ID_INSTITUCION ?? $institucion->id_institucion) : null;
        $institucionNombre = $institucion ? ($institucion->NOMBRE_INSTITUCION ?? $institucion->nombre_institucion) : null;
        $farmaciaIdFinal = $farmacia ? ($farmacia->ID_FARMACIA ?? $farmacia->id_farmacia) : null;
        $farmaciaNombre = $farmacia ? ($farmacia->NOMBRE_FARMACIA ?? $farmacia->nombre_farmacia) : null;

        // Generar token JWT
        $token = $this->generateToken([
            'user_id' => $userId,
            'cedula' => $cedula,
            'username' => $nombreUsuario,
            'email' => $email,
            'rol_id' => $rolId,
            'rol_nombre' => $rolNombre,
            'almacen_id' => $almacenIdFinal,
            'almacen_nombre' => $almacenNombre,
            'institucion_id' => $institucionIdFinal,
            'institucion_nombre' => $institucionNombre,
            'farmacia_id' => $farmaciaIdFinal,
            'farmacia_nombre' => $farmaciaNombre,
            'user_type' => $userType,
            'can_renew' => true, // Permitir renovación una vez
        ]);

        return [
            'token' => $token,
            'expires_in' => $this->tokenExpiration,
            'user' => [
                'id' => $userId,
                'cedula' => $cedula,
                'username' => $nombreUsuario,
                'email' => $email,
                'rol' => [
                    'id' => $rolId,
                    'nombre' => $rolNombre,
                ],
                'almacen' => $almacenIdFinal ? [
                    'id' => $almacenIdFinal,
                    'nombre' => $almacenNombre,
                ] : null,
                'institucion' => $institucionIdFinal ? [
                    'id' => $institucionIdFinal,
                    'nombre' => $institucionNombre,
                ] : null,
                'farmacia' => $farmaciaIdFinal ? [
                    'id' => $farmaciaIdFinal,
                    'nombre' => $farmaciaNombre,
                ] : null,
                'fk_id_almacen' => $almacenIdFinal,
                'nombre_almacen' => $almacenNombre,
                'fk_id_institucion' => $institucionIdFinal,
                'nombre_institucion' => $institucionNombre,
                'fk_id_farmacia' => $farmaciaIdFinal,
                'nombre_farmacia' => $farmaciaNombre,
                'user_type' => $userType,
            ]
        ];
    }

    /**
     * Generar token JWT único por sesión
     */
    private function generateToken(array $payload, bool $isRenewal = false): string
    {
        $now = Carbon::now();
        // Si es renovación, usar tiempo de renovación; si no, tiempo inicial
        $expirationSeconds = $isRenewal ? $this->renewalExpiration : $this->tokenExpiration;
        $expire = $now->copy()->addSeconds($expirationSeconds);

        // Generar JTI único (JWT ID) para cada token
        $jti = Str::uuid()->toString();

        $token = $this->config->builder()
            ->identifiedBy($jti) // Identificador único del token
            ->issuedBy(config('app.url'))
            ->issuedAt($now->toDateTimeImmutable())
            ->expiresAt($expire->toDateTimeImmutable())
            ->withClaim('user_id', $payload['user_id'])
            ->withClaim('cedula', $payload['cedula'])
            ->withClaim('username', $payload['username'])
            ->withClaim('email', $payload['email'])
            ->withClaim('rol_id', $payload['rol_id'])
            ->withClaim('rol_nombre', $payload['rol_nombre'])
            ->withClaim('almacen_id', $payload['almacen_id'] ?? null)
            ->withClaim('almacen_nombre', $payload['almacen_nombre'] ?? null)
            ->withClaim('institucion_id', $payload['institucion_id'] ?? null)
            ->withClaim('institucion_nombre', $payload['institucion_nombre'] ?? null)
            ->withClaim('farmacia_id', $payload['farmacia_id'] ?? null)
            ->withClaim('farmacia_nombre', $payload['farmacia_nombre'] ?? null)
            ->withClaim('user_type', $payload['user_type'] ?? 'almacen')
            ->withClaim('can_renew', $payload['can_renew'])
            ->getToken($this->config->signer(), $this->config->signingKey());

        return $token->toString();
    }

    /**
     * Obtener un claim del token compatible con distintas versiones de Lcobucci
     */
    private function getClaim($parsedToken, string $name)
    {
        if (method_exists($parsedToken, 'claims')) {
            // Lcobucci v4+
            return $parsedToken->claims()->get($name);
        }
        // Lcobucci v3
        return $parsedToken->getClaim($name);
    }

    /**
     * Validar y decodificar token JWT
     */
    public function validateToken(string $token, bool $allowExpired = false): array
    {
        try {
            $parsedToken = $this->config->parser()->parse($token);
            
            // Si no permitimos expirados, validar todas las constraints incluyendo expiración
            if (!$allowExpired) {
                $constraints = $this->config->validationConstraints();
                if (!$this->config->validator()->validate($parsedToken, ...$constraints)) {
                    throw new \Exception('Token inválido o expirado');
                }
            } else {
                // Solo validar firma, no expiración
                $signedWith = new SignedWith(
                    $this->config->signer(),
                    $this->config->signingKey()
                );
                if (!$this->config->validator()->validate($parsedToken, $signedWith)) {
                    throw new \Exception('Token inválido (firma incorrecta)');
                }
            }
            
            return [
                'user_id' => $this->getClaim($parsedToken, 'user_id'),
                'cedula' => $this->getClaim($parsedToken, 'cedula'),
                'username' => $this->getClaim($parsedToken, 'username'),
                'email' => $this->getClaim($parsedToken, 'email'),
                'rol_id' => $this->getClaim($parsedToken, 'rol_id'),
                'rol_nombre' => $this->getClaim($parsedToken, 'rol_nombre'),
                'almacen_id' => $this->getClaim($parsedToken, 'almacen_id'),
                'almacen_nombre' => $this->getClaim($parsedToken, 'almacen_nombre'),
                'institucion_id' => $this->getClaim($parsedToken, 'institucion_id'),
                'institucion_nombre' => $this->getClaim($parsedToken, 'institucion_nombre'),
                'farmacia_id' => $this->getClaim($parsedToken, 'farmacia_id'),
                'farmacia_nombre' => $this->getClaim($parsedToken, 'farmacia_nombre'),
                'user_type' => $this->getClaim($parsedToken, 'user_type'),
                'can_renew' => $this->getClaim($parsedToken, 'can_renew'),
            ];
        } catch (\Exception $e) {
            throw new \Exception('Token inválido: ' . $e->getMessage());
        }
    }

    /**
     * Renovar token (solo si can_renew es true)
     */
    public function renewToken(string $token): array
    {
        // Permitir tokens expirados para renovación
        try {
            $parsedToken = $this->config->parser()->parse($token);
            
            // Solo validar firma, no expiración
            $signedWith = new \Lcobucci\JWT\Validation\Constraint\SignedWith(
                $this->config->signer(),
                $this->config->signingKey()
            );
            
            if (!$this->config->validator()->validate($parsedToken, $signedWith)) {
                throw new \Exception('Token inválido (firma incorrecta)');
            }
            
            // Extraer payload
            $payload = [
                'user_id' => $this->getClaim($parsedToken, 'user_id'),
                'cedula' => $this->getClaim($parsedToken, 'cedula'),
                'username' => $this->getClaim($parsedToken, 'username'),
                'email' => $this->getClaim($parsedToken, 'email'),
                'rol_id' => $this->getClaim($parsedToken, 'rol_id'),
                'rol_nombre' => $this->getClaim($parsedToken, 'rol_nombre'),
                'almacen_id' => $this->getClaim($parsedToken, 'almacen_id'),
                'almacen_nombre' => $this->getClaim($parsedToken, 'almacen_nombre'),
                'institucion_id' => $this->getClaim($parsedToken, 'institucion_id'),
                'institucion_nombre' => $this->getClaim($parsedToken, 'institucion_nombre'),
                'farmacia_id' => $this->getClaim($parsedToken, 'farmacia_id'),
                'farmacia_nombre' => $this->getClaim($parsedToken, 'farmacia_nombre'),
                'user_type' => $this->getClaim($parsedToken, 'user_type'),
                'can_renew' => $this->getClaim($parsedToken, 'can_renew'),
            ];
            
        } catch (\Exception $e) {
            throw new \Exception('Token inválido: ' . $e->getMessage());
        }

        if (!($payload['can_renew'] ?? false)) {
            throw new \Exception('No se puede renovar el token más de una vez');
        }

        // Generar nuevo token sin permiso de renovación
        $newPayload = [
            'user_id' => $payload['user_id'],
            'cedula' => $payload['cedula'],
            'username' => $payload['username'],
            'email' => $payload['email'],
            'rol_id' => $payload['rol_id'],
            'rol_nombre' => $payload['rol_nombre'],
            'almacen_id' => $payload['almacen_id'] ?? null,
            'almacen_nombre' => $payload['almacen_nombre'] ?? null,
            'institucion_id' => $payload['institucion_id'] ?? null,
            'institucion_nombre' => $payload['institucion_nombre'] ?? null,
            'farmacia_id' => $payload['farmacia_id'] ?? null,
            'farmacia_nombre' => $payload['farmacia_nombre'] ?? null,
            'user_type' => $payload['user_type'] ?? 'almacen',
            'can_renew' => false, // Ya no se puede renovar más
        ];

        $newToken = $this->generateToken($newPayload, true); // true = es renovación

        return [
            'token' => $newToken,
            'expires_in' => $this->renewalExpiration, // Usar tiempo de renovación
        ];
    }

    /**
     * Obtener información del usuario desde el token
     */
    public function getUserFromToken(string $token): array
    {
        $payload = $this->validateToken($token);

        return [
            'id' => $payload['user_id'],
            'cedula' => $payload['cedula'],
            'username' => $payload['username'],
            'email' => $payload['email'],
            'rol' => [
                'id' => $payload['rol_id'],
                'nombre' => $payload['rol_nombre'],
            ],
            'almacen' => ($payload['almacen_id'] ?? null) ? [
                'id' => $payload['almacen_id'],
                'nombre' => $payload['almacen_nombre'],
            ] : null,
            'institucion' => ($payload['institucion_id'] ?? null) ? [
                'id' => $payload['institucion_id'],
                'nombre' => $payload['institucion_nombre'],
            ] : null,
            'farmacia' => ($payload['farmacia_id'] ?? null) ? [
                'id' => $payload['farmacia_id'],
                'nombre' => $payload['farmacia_nombre'],
            ] : null,
            'fk_id_almacen' => $payload['almacen_id'] ?? null,
            'nombre_almacen' => $payload['almacen_nombre'] ?? null,
            'fk_id_institucion' => $payload['institucion_id'] ?? null,
            'nombre_institucion' => $payload['institucion_nombre'] ?? null,
            'fk_id_farmacia' => $payload['farmacia_id'] ?? null,
            'nombre_farmacia' => $payload['farmacia_nombre'] ?? null,
            'user_type' => $payload['user_type'] ?? 'almacen',
            'can_renew' => $payload['can_renew'] ?? false,
        ];
    }
}
