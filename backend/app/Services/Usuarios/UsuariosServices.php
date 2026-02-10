<?php

namespace App\Services\Usuarios;

use App\Helpers\CedulaHelper;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class UsuariosServices
{
    /**
     * Buscar ciudadano en esquema SIRA por cédula.
     * Retorna array con campos clave (nombres y apellidos) o null si no existe.
     */
    public function buscarCiudadanoPorCedula(string $cedula): ?array
    {
        $cedula = strtoupper(trim($cedula));
        
        // SIRA tiene formatos inconsistentes, probar múltiples variantes
        $letra = substr($cedula, 0, 1);
        $numeros = substr($cedula, 1);
        
        // Generar variantes
        $variantes = [
            $cedula,  // Original
            $letra . str_pad($numeros, 9, '0', STR_PAD_LEFT),  // Con 9 dígitos
            $letra . ltrim($numeros, '0'),  // Sin ceros
        ];
        
        // Eliminar duplicados
        $variantes = array_unique($variantes);
        
        Log::info("Buscando ciudadano en SIRA - Original: {$cedula} | Variantes: " . implode(', ', $variantes));
        
        // Intentar con cada variante
        foreach ($variantes as $cedulaVariante) {
            // 1. Intentar obtener desde caché en memoria (más rápido)
            $cacheKey = 'sira_ciudadano_' . $cedulaVariante;
            $cached = Cache::get($cacheKey);
            if ($cached) {
                Log::info("Ciudadano obtenido desde caché en memoria: {$cedulaVariante}");
                return $cached;
            }
            
            // 2. Intentar obtener desde tabla de caché local (evita consultar SIRA)
            $cacheLocal = DB::table('ciudadanos_cache')
                ->where('cedula', $cedulaVariante)
                ->where('ultima_consulta', '>=', now()->subDays(30)) // Caché válido por 30 días
                ->first();
                
            if ($cacheLocal) {
                Log::info("Ciudadano obtenido desde caché local: {$cedulaVariante}");
                
                // Actualizar timestamp de última consulta
                DB::table('ciudadanos_cache')
                    ->where('cedula', $cedulaVariante)
                    ->update(['ultima_consulta' => now()]);
                
                $resultado = [
                    'CEDULA' => $cacheLocal->cedula,
                    'PRIMER_NOMBRE' => $cacheLocal->primer_nombre,
                    'SEGUNDO_NOMBRE' => $cacheLocal->segundo_nombre,
                    'PRIMER_APELLIDO' => $cacheLocal->primer_apellido,
                    'SEGUNDO_APELLIDO' => $cacheLocal->segundo_apellido,
                ];
                
                // Guardar también en caché en memoria
                Cache::put($cacheKey, $resultado, now()->addHours(24));
                return $resultado;
            }
        }
        
        // 3. Consultar SIRA con cada variante (puede tardar debido a 30M+ registros)
        Log::info("Consultando SIRA para cédula: {$cedula} (sin caché disponible)");
        $startTime = microtime(true);
        
        $row = null;
        $cedulaEncontrada = null;
        
        foreach ($variantes as $cedulaVariante) {
            $row = DB::connection('oracle')
                ->table(DB::raw('SIRA.CIUDADANO'))
                ->select([
                    'ID_CIUDADANO',
                    DB::raw("NVL(PRIMER_NOMBRE, '') AS PRIMER_NOMBRE"),
                    DB::raw("NVL(SEGUNDO_NOMBRE, '') AS SEGUNDO_NOMBRE"),
                    DB::raw("NVL(PRIMER_APELLIDO, '') AS PRIMER_APELLIDO"),
                    DB::raw("NVL(SEGUNDO_APELLIDO, '') AS SEGUNDO_APELLIDO"),
                ])
                ->where('ID_CIUDADANO', $cedulaVariante)
                ->first();
                
            if ($row) {
                $cedulaEncontrada = $cedulaVariante;
                break;
            }
        }
            
        $elapsedTime = round((microtime(true) - $startTime) * 1000, 2);
        Log::info("Consulta SIRA completada en {$elapsedTime}ms" . ($cedulaEncontrada ? " - Encontrada con: {$cedulaEncontrada}" : " - No encontrada"));

        if (!$row) {
            return null;
        }

        $vars = get_object_vars($row);
        // Normalizar claves a minúsculas para evitar diferencias de case del driver
        $lower = [];
        foreach ($vars as $k => $v) {
            $lower[strtolower($k)] = $v;
        }

        $ident = $lower['id_ciudadano'] ?? $cedulaEncontrada;
        $primerNombre = $lower['primer_nombre'] ?? '';
        $segundoNombre = $lower['segundo_nombre'] ?? '';
        $primerApellido = $lower['primer_apellido'] ?? '';
        $segundoApellido = $lower['segundo_apellido'] ?? '';

        $resultado = [
            'CEDULA' => $ident,
            'PRIMER_NOMBRE' => $primerNombre,
            'SEGUNDO_NOMBRE' => $segundoNombre,
            'PRIMER_APELLIDO' => $primerApellido,
            'SEGUNDO_APELLIDO' => $segundoApellido,
        ];
        
        // Guardar en caché en memoria por 24 horas (usar la cédula encontrada)
        $cacheKey = 'sira_ciudadano_' . $cedulaEncontrada;
        Cache::put($cacheKey, $resultado, now()->addHours(24));
        
        // Guardar en tabla de caché local persistente
        try {
            DB::table('ciudadanos_cache')->updateOrInsert(
                ['cedula' => $cedulaEncontrada],
                [
                    'primer_nombre' => $primerNombre,
                    'segundo_nombre' => $segundoNombre,
                    'primer_apellido' => $primerApellido,
                    'segundo_apellido' => $segundoApellido,
                    'ultima_consulta' => now(),
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
            Log::info("Ciudadano guardado en caché local y memoria: {$cedulaEncontrada}");
        } catch (\Exception $e) {
            Log::warning("No se pudo guardar en caché local: " . $e->getMessage());
        }
        
        return $resultado;
    }

    /**
     * Crear usuario en la tabla local de Usuarios Almacén.
     * Si es rol 4 (Centro Receptor) y tiene institucionId, crea automáticamente el almacén.
     */
    public function crearUsuarioAlmacen(array $payload): array
    {
        DB::beginTransaction();
        try {
            $now = Carbon::now();

            // Encriptar la contraseña con bcrypt
            $passwordHash = bcrypt($payload['password'] ?? 'TEMP123');

            // Obtener el siguiente ID de la secuencia
            $nextId = DB::connection('oracle')
                ->selectOne('SELECT SECURITY.SEQ_USUARIOS_ALMACEN.NEXTVAL as next_id FROM DUAL');
            
            $idUsuario = $nextId->next_id ?? $nextId->NEXT_ID;

            $almacenId = $payload['almacenId'] ?? null;

            // Si es rol 4 (Centro Receptor) y tiene institucionId, crear almacén automáticamente
            if (($payload['rolId'] == 4) && !empty($payload['institucionId'])) {
                $almacenId = $this->crearAlmacenParaCentro($payload['institucionId']);
            }

            $insert = [
                'ID_USUARIO' => $idUsuario,
                'CEDULA' => strtoupper(trim($payload['cedula'])),
                'NOMBRE_USUARIO' => $payload['username'],
                'EMAIL' => $payload['email'] ?? null,
                'CLAVE' => $passwordHash,
                'STATUS' => 'A',
                'FECHA_CREACION' => $now,
                'FECHA_MODIFICACION' => $now,
                'FK_ID_ROL' => $payload['rolId'],
                'FK_ID_ALMACEN' => $almacenId,
            ];

            // Inserción directa en esquema SECURITY.USUARIOS_ALMACEN
            DB::connection('oracle')
                ->table(DB::raw('SECURITY.USUARIOS_ALMACEN'))
                ->insert($insert);

            DB::commit();
            return [ 
                'ok' => true, 
                'id' => $idUsuario,
                'almacen_id' => $almacenId,
                'mensaje' => $almacenId ? 'Usuario y almacén creados exitosamente' : 'Usuario creado exitosamente'
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Crear almacén automáticamente para un centro receptor
     */
    private function crearAlmacenParaCentro(int $institucionId): int
    {
        // Obtener nombre de la institución
        $institucion = DB::connection('oracle')
            ->table(DB::raw('ALMACEN.INSTITUCIONES_ALMACEN'))
            ->select([DB::raw('NOMBRE_INSTITUCION as nombre_institucion')])
            ->where('ID_INSTITUCION', $institucionId)
            ->first();

        if (!$institucion) {
            throw new \Exception("Institución no encontrada");
        }

        $vars = get_object_vars($institucion);
        $lower = [];
        foreach ($vars as $k => $v) {
            $lower[strtolower($k)] = $v;
        }
        $nombreInstitucion = $lower['nombre_institucion'] ?? 'Centro Receptor';

        // Obtener siguiente ID del almacén
        $nextAlmacenId = DB::connection('oracle')
            ->selectOne('SELECT ALMACEN.SEQ_ALMACENES.NEXTVAL as next_id FROM DUAL');
        
        $idAlmacen = $nextAlmacenId->next_id ?? $nextAlmacenId->NEXT_ID;

        $now = Carbon::now();

        // Crear el almacén con FK_ID_TIPO = 2 (tipo "Centro")
        DB::connection('oracle')
            ->table(DB::raw('ALMACEN.ALMACENES'))
            ->insert([
                'ID_ALMACEN' => $idAlmacen,
                'NOMBRE_ALMACEN' => "Almacén " . $nombreInstitucion,
                'STATUS' => 'A',
                'FECHA_CREACION' => $now,
                'FECHA_MODIFICACION' => $now,
                'FK_ID_TIPO' => 2,  // Tipo "Centro"
            ]);

        return $idAlmacen;
    }

    /**
     * Obtener todos los roles activos
     */
    public function obtenerRoles(): array
    {
        $roles = DB::connection('oracle')
            ->table(DB::raw('SECURITY.USUARIO_ALMACEN_ROLES'))
            ->select([
                DB::raw('ID_ROL as id_rol'),
                DB::raw('NOMBRE_ROL as nombre_rol'),
                DB::raw('DESCRIPCION as descripcion')
            ])
            ->where('ESTATUS', 'A')
            ->orderBy(DB::raw('ID_ROL'))
            ->get();

        return $roles->map(function($rol) {
            $vars = get_object_vars($rol);
            $lower = [];
            foreach ($vars as $k => $v) {
                $lower[strtolower($k)] = $v;
            }
            return [
                'id' => (int)($lower['id_rol'] ?? 0),
                'nombre' => trim($lower['nombre_rol'] ?? ''),
                'descripcion' => trim($lower['descripcion'] ?? ''),
            ];
        })->toArray();
    }

    /**
     * Obtener todos los almacenes activos
     */
    public function obtenerAlmacenes(): array
    {
        $almacenes = DB::connection('oracle')
            ->table(DB::raw('ALMACEN.ALMACENES'))
            ->select([
                DB::raw('ID_ALMACEN as id_almacen'),
                DB::raw('NOMBRE_ALMACEN as nombre_almacen'),
                DB::raw('FK_ID_TIPO as fk_id_tipo'),
                DB::raw('FK_ID_INSTITUCION as fk_id_institucion')
            ])
            ->where('STATUS', 'A')
            ->orderBy(DB::raw('ID_ALMACEN'))
            ->get();

        return $almacenes->map(function($almacen) {
            $vars = get_object_vars($almacen);
            $lower = [];
            foreach ($vars as $k => $v) {
                $lower[strtolower($k)] = $v;
            }
            return [
                'id' => (int)($lower['id_almacen'] ?? 0),
                'ID_ALMACEN' => (int)($lower['id_almacen'] ?? 0),
                'nombre' => trim($lower['nombre_almacen'] ?? ''),
                'NOMBRE_ALMACEN' => trim($lower['nombre_almacen'] ?? ''),
                'FK_ID_TIPO' => (int)($lower['fk_id_tipo'] ?? 0),
                'FK_ID_INSTITUCION' => (int)($lower['fk_id_institucion'] ?? 0)
            ];
        })->toArray();
    }
}
