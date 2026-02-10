<?php

namespace App\Services\Usuarios;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class UsuariosInstitucionServices
{
    /**
     * Obtener todos los usuarios de institución con sus relaciones
     */
    public function obtenerUsuariosInstitucion(): array
    {
        try {
            $usuarios = DB::connection('oracle')->select("
                SELECT 
                    ui.ID_USUARIO_INSTITUCION,
                    ui.CEDULA,
                    ui.NOMBRE_USUARIO,
                    ui.EMAIL,
                    ui.STATUS,
                    ui.FECHA_CREACION,
                    ui.FECHA_MODIFICACION,
                    ui.FK_ID_ROL,
                    ui.FK_ID_INSTITUCION,
                    r.NOMBRE_ROL,
                    i.NOMBRE_INSTITUCION,
                    a.ID_ALMACEN,
                    a.NOMBRE_ALMACEN
                FROM SECURITY.USUARIOS_ALMACEN_INSTITUCION ui
                LEFT JOIN SECURITY.USUARIO_ALMACEN_ROLES r ON ui.FK_ID_ROL = r.ID_ROL
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN i ON ui.FK_ID_INSTITUCION = i.ID_INSTITUCION
                LEFT JOIN ALMACEN.ALMACENES a ON i.ID_INSTITUCION = a.FK_ID_INSTITUCION
                ORDER BY ui.ID_USUARIO_INSTITUCION DESC
            ");

            return array_map(function($usuario) {
                return [
                    'id_usuario' => $usuario->id_usuario_institucion ?? null,
                    'cedula' => $usuario->cedula ?? null,
                    'nombre_usuario' => $usuario->nombre_usuario ?? null,
                    'email' => $usuario->email ?? null,
                    'status' => $usuario->status ?? null,
                    'fecha_creacion' => $usuario->fecha_creacion ?? null,
                    'fecha_modificacion' => $usuario->fecha_modificacion ?? null,
                    'rol' => [
                        'id' => $usuario->fk_id_rol ?? null,
                        'nombre_rol' => $usuario->nombre_rol ?? 'Sin rol'
                    ],
                    'institucion' => [
                        'id' => $usuario->fk_id_institucion ?? null,
                        'nombre_institucion' => $usuario->nombre_institucion ?? 'Sin institución'
                    ],
                    'almacen' => $usuario->id_almacen ? [
                        'id' => $usuario->id_almacen,
                        'nombre_almacen' => $usuario->nombre_almacen ?? 'Sin nombre'
                    ] : null
                ];
            }, $usuarios);
        } catch (\Exception $e) {
            Log::error('Error obtenerUsuariosInstitucion: ' . $e->getMessage() . ' - ' . $e->getFile() . ':' . $e->getLine());
            return [];
        }
    }

    /**
     * Obtener usuarios de institución paginados
     */
    public function obtenerUsuariosInstitucionPaginado(int $page = 1, int $perPage = 10): array
    {
        try {
            // Contar total
            $totalResult = DB::connection('oracle')->select("
                SELECT COUNT(*) as total FROM SECURITY.USUARIOS_ALMACEN_INSTITUCION
            ");
            $total = $totalResult[0]->total ?? 0;
            
            $offset = ($page - 1) * $perPage;
            
            $usuarios = DB::connection('oracle')->select("
                SELECT * FROM (
                    SELECT a.*, ROWNUM rnum FROM (
                        SELECT 
                            ui.ID_USUARIO_INSTITUCION,
                            ui.CEDULA,
                            ui.NOMBRE_USUARIO,
                            ui.EMAIL,
                            ui.STATUS,
                            ui.FECHA_CREACION,
                            ui.FECHA_MODIFICACION,
                            ui.FK_ID_ROL,
                            ui.FK_ID_INSTITUCION,
                            r.NOMBRE_ROL,
                            i.NOMBRE_INSTITUCION,
                            a.ID_ALMACEN,
                            a.NOMBRE_ALMACEN
                        FROM SECURITY.USUARIOS_ALMACEN_INSTITUCION ui
                        LEFT JOIN SECURITY.USUARIO_ALMACEN_ROLES r ON ui.FK_ID_ROL = r.ID_ROL
                        LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN i ON ui.FK_ID_INSTITUCION = i.ID_INSTITUCION
                        LEFT JOIN ALMACEN.ALMACENES a ON i.ID_INSTITUCION = a.FK_ID_INSTITUCION
                        ORDER BY ui.ID_USUARIO_INSTITUCION DESC
                    ) a WHERE ROWNUM <= ?
                ) WHERE rnum > ?
            ", [$offset + $perPage, $offset]);

            $data = array_map(function($usuario) {
                return [
                    'id_usuario' => $usuario->id_usuario_institucion ?? null,
                    'cedula' => $usuario->cedula ?? null,
                    'nombre_usuario' => $usuario->nombre_usuario ?? null,
                    'email' => $usuario->email ?? null,
                    'status' => $usuario->status ?? null,
                    'fecha_creacion' => $usuario->fecha_creacion ?? null,
                    'fecha_modificacion' => $usuario->fecha_modificacion ?? null,
                    'rol' => [
                        'id' => $usuario->fk_id_rol ?? null,
                        'nombre_rol' => $usuario->nombre_rol ?? 'Sin rol'
                    ],
                    'institucion' => [
                        'id' => $usuario->fk_id_institucion ?? null,
                        'nombre_institucion' => $usuario->nombre_institucion ?? 'Sin institución'
                    ],
                    'almacen' => $usuario->id_almacen ? [
                        'id' => $usuario->id_almacen,
                        'nombre_almacen' => $usuario->nombre_almacen ?? 'Sin nombre'
                    ] : null
                ];
            }, $usuarios);

            return [
                'data' => $data,
                'pagination' => [
                    'current_page' => (int)$page,
                    'per_page' => $perPage,
                    'total' => $total,
                    'last_page' => ceil($total / $perPage)
                ]
            ];
        } catch (\Exception $e) {
            Log::error('Error obtenerUsuariosInstitucionPaginado: ' . $e->getMessage());
            return [
                'data' => [],
                'pagination' => [
                    'current_page' => 1,
                    'per_page' => $perPage,
                    'total' => 0,
                    'last_page' => 1
                ]
            ];
        }
    }

    /**
     * Obtener un usuario específico de institución
     */
    public function obtenerUsuarioInstitucion(int $id): array
    {
        try {
            $usuarios = DB::connection('oracle')->select("
                SELECT 
                    ui.ID_USUARIO_INSTITUCION,
                    ui.CEDULA,
                    ui.NOMBRE_USUARIO,
                    ui.EMAIL,
                    ui.STATUS,
                    ui.FECHA_CREACION,
                    ui.FECHA_MODIFICACION,
                    ui.FK_ID_ROL,
                    ui.FK_ID_INSTITUCION,
                    r.NOMBRE_ROL,
                    i.NOMBRE_INSTITUCION,
                    a.ID_ALMACEN,
                    a.NOMBRE_ALMACEN
                FROM SECURITY.USUARIOS_ALMACEN_INSTITUCION ui
                LEFT JOIN SECURITY.USUARIO_ALMACEN_ROLES r ON ui.FK_ID_ROL = r.ID_ROL
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN i ON ui.FK_ID_INSTITUCION = i.ID_INSTITUCION
                LEFT JOIN ALMACEN.ALMACENES a ON i.ID_INSTITUCION = a.FK_ID_INSTITUCION
                WHERE ui.ID_USUARIO_INSTITUCION = ?
            ", [$id]);

            if (empty($usuarios)) {
                throw new \Exception('Usuario no encontrado');
            }

            $usuario = $usuarios[0];

            return [
                'id_usuario' => $usuario->id_usuario_institucion ?? null,
                'cedula' => $usuario->cedula ?? null,
                'nombre_usuario' => $usuario->nombre_usuario ?? null,
                'email' => $usuario->email ?? null,
                'status' => $usuario->status ?? null,
                'fecha_creacion' => $usuario->fecha_creacion ?? null,
                'fecha_modificacion' => $usuario->fecha_modificacion ?? null,
                'rol' => [
                    'id' => $usuario->fk_id_rol ?? null,
                    'nombre_rol' => $usuario->nombre_rol ?? 'Sin rol'
                ],
                'institucion' => [
                    'id' => $usuario->fk_id_institucion ?? null,
                    'nombre_institucion' => $usuario->nombre_institucion ?? 'Sin institución'
                ],
                'almacen' => $usuario->id_almacen ? [
                    'id' => $usuario->id_almacen,
                    'nombre_almacen' => $usuario->nombre_almacen ?? 'Sin nombre'
                ] : null
            ];
        } catch (\Exception $e) {
            throw $e;
        }
    }

    /**
     * Crear usuario de institución con almacén automático
     */
    public function crearUsuarioInstitucion(array $payload): array
    {
        try {
            DB::connection('oracle')->beginTransaction();

            // Verificar si la cédula ya existe
            $existingUser = DB::connection('oracle')
                ->table(DB::raw('SECURITY.USUARIOS_ALMACEN_INSTITUCION'))
                ->where('CEDULA', $payload['cedula'])
                ->first();
            
            if ($existingUser) {
                throw new \Exception("El usuario con esta cédula ya existe en el sistema");
            }

            // Verificar si el email ya existe
            $existingEmail = DB::connection('oracle')
                ->table(DB::raw('SECURITY.USUARIOS_ALMACEN_INSTITUCION'))
                ->where('EMAIL', $payload['email'])
                ->first();
            
            if ($existingEmail) {
                throw new \Exception("El email ya está registrado en el sistema");
            }

            $now = Carbon::now();

            // Crear usuario usando DB::statement con secuencia
            DB::statement("
                INSERT INTO SECURITY.USUARIOS_ALMACEN_INSTITUCION (
                    ID_USUARIO_INSTITUCION,
                    CEDULA,
                    NOMBRE_USUARIO,
                    EMAIL,
                    PASSWORD,
                    STATUS,
                    FECHA_CREACION,
                    FECHA_MODIFICACION,
                    FK_ID_ROL,
                    FK_ID_INSTITUCION
                ) VALUES (
                    SECURITY.SEQ_USUARIOS_ALMACEN_INST.NEXTVAL,
                    ?,
                    ?,
                    ?,
                    ?,
                    'A',
                    ?,
                    ?,
                    ?,
                    ?
                )
            ", [
                $payload['cedula'],
                $payload['username'],
                $payload['email'],
                Hash::make($payload['password']),
                $now,
                $now,
                $payload['rolId'],
                $payload['institucionId']
            ]);

            // Commit explícito
            DB::connection('oracle')->getPdo()->exec('COMMIT');

            // Obtener el ID generado
            $idUsuario = DB::connection('oracle')
                ->selectOne('SELECT SECURITY.SEQ_USUARIOS_ALMACEN_INST.CURRVAL as id FROM DUAL');
            
            $idUsuarioFinal = $idUsuario->id ?? $idUsuario->ID;

            DB::connection('oracle')->commit();

            return [
                'ok' => true,
                'id' => (string)$idUsuarioFinal,
                'mensaje' => 'Usuario creado exitosamente'
            ];

        } catch (\Exception $e) {
            DB::connection('oracle')->rollBack();
            throw $e;
        }
    }

    /**
     * Crear almacén automáticamente para un centro receptor
     */
    private function crearAlmacenParaCentro(int $institucionId): int
    {
        // Obtener el nombre de la institución
        $institucion = DB::connection('oracle')
            ->table(DB::raw('ALMACEN.INSTITUCIONES_ALMACEN'))
            ->where('ID_INSTITUCION', $institucionId)
            ->first();

        if (!$institucion) {
            throw new \Exception("Institución no encontrada");
        }

        $nombreInstitucion = $institucion->NOMBRE_INSTITUCION ?? $institucion->nombre_institucion;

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
     * Actualizar usuario de institución
     */
    public function actualizarUsuarioInstitucion(int $id, array $payload): array
    {
        try {
            $now = Carbon::now();
            
            // Construir la query dinámica
            $updates = [];
            $params = [];

            $updates[] = "NOMBRE_USUARIO = ?";
            $params[] = $payload['username'];

            $updates[] = "EMAIL = ?";
            $params[] = $payload['email'];

            $updates[] = "FK_ID_ROL = ?";
            $params[] = $payload['rolId'];

            $updates[] = "FK_ID_INSTITUCION = ?";
            $params[] = $payload['institucionId'];

            // Solo actualizar password si se proporciona
            if (!empty($payload['password'])) {
                $updates[] = "PASSWORD = ?";
                $params[] = Hash::make($payload['password']);
            }

            $updates[] = "FECHA_MODIFICACION = ?";
            $params[] = $now;

            $params[] = $id;

            DB::statement("
                UPDATE SECURITY.USUARIOS_ALMACEN_INSTITUCION
                SET " . implode(", ", $updates) . "
                WHERE ID_USUARIO_INSTITUCION = ?
            ", $params);

            // Commit explícito
            DB::connection('oracle')->getPdo()->exec('COMMIT');

            return [
                'ok' => true,
                'mensaje' => 'Usuario actualizado exitosamente'
            ];

        } catch (\Exception $e) {
            throw $e;
        }
    }

    /**
     * Cambiar estado de usuario de institución
     */
    public function cambiarEstadoUsuarioInstitucion(int $id, string $status): array
    {
        try {
            DB::connection('oracle')
                ->table(DB::raw('SECURITY.USUARIOS_ALMACEN_INSTITUCION'))
                ->where('ID_USUARIO_INSTITUCION', $id)
                ->update([
                    'STATUS' => $status,
                    'FECHA_MODIFICACION' => Carbon::now()
                ]);

            return [
                'ok' => true,
                'mensaje' => 'Estado actualizado exitosamente'
            ];

        } catch (\Exception $e) {
            throw $e;
        }
    }

    /**
     * Eliminar usuario de institución (eliminación física)
     */
    public function eliminarUsuarioInstitucion(int $id): array
    {
        try {
            DB::statement("
                DELETE FROM SECURITY.USUARIOS_ALMACEN_INSTITUCION
                WHERE ID_USUARIO_INSTITUCION = ?
            ", [$id]);

            // Commit explícito
            DB::connection('oracle')->getPdo()->exec('COMMIT');

            return [
                'ok' => true,
                'mensaje' => 'Usuario eliminado exitosamente'
            ];

        } catch (\Exception $e) {
            throw $e;
        }
    }

    /**
     * Validar si una cédula está asociada a una institución específica
     * 
     * @param string $cedula Cédula del ciudadano
     * @param int $idInstitucion ID de la institución a validar
     * @return array Resultado de la validación
     */
    public function validarCedulaInstitucion(string $cedula, int $idInstitucion): array
    {
        try {
            // Limpiar la cédula de cualquier prefijo (V-, E-, etc.)
            $cedulaLimpia = preg_replace('/^[VE]-?/i', '', trim($cedula));
            
            Log::info('Validando cédula-institución', [
                'cedula_original' => $cedula,
                'cedula_limpia' => $cedulaLimpia,
                'institucion_id' => $idInstitucion
            ]);
            
            // Buscar si existe un usuario con esa cédula en USUARIOS_ALMACEN_INSTITUCION
            // Buscar tanto con prefijo V como sin él
            $usuario = DB::connection('oracle')->selectOne("
                SELECT 
                    ui.ID_USUARIO_INSTITUCION,
                    ui.CEDULA,
                    ui.NOMBRE_USUARIO,
                    ui.FK_ID_INSTITUCION,
                    i.NOMBRE_INSTITUCION
                FROM SECURITY.USUARIOS_ALMACEN_INSTITUCION ui
                LEFT JOIN ALMACEN.INSTITUCIONES_ALMACEN i ON ui.FK_ID_INSTITUCION = i.ID_INSTITUCION
                WHERE (ui.CEDULA = :cedula1 
                       OR ui.CEDULA = :cedula2 
                       OR ui.CEDULA = :cedula3
                       OR REGEXP_REPLACE(ui.CEDULA, '^[VE]-?', '') = :cedula4)
                AND ui.STATUS = 'A'
            ", [
                'cedula1' => $cedulaLimpia,
                'cedula2' => 'V' . $cedulaLimpia,
                'cedula3' => 'V-' . $cedulaLimpia,
                'cedula4' => $cedulaLimpia
            ]);

            if (!$usuario) {
                // Verificar si hay usuarios registrados para esta institución
                $existenUsuarios = DB::connection('oracle')->selectOne("
                    SELECT COUNT(*) as total 
                    FROM SECURITY.USUARIOS_ALMACEN_INSTITUCION 
                    WHERE FK_ID_INSTITUCION = :institucion_id AND STATUS = 'A'
                ", ['institucion_id' => $idInstitucion]);
                
                // Si no hay usuarios registrados para esta institución, permitir continuar
                if (!$existenUsuarios || (int)$existenUsuarios->total === 0) {
                    Log::info('No hay usuarios registrados para la institución, permitiendo continuar', [
                        'institucion_id' => $idInstitucion
                    ]);
                    return [
                        'valido' => true,
                        'codigo' => 'SIN_RESTRICCION',
                        'mensaje' => 'La institución no tiene usuarios registrados, se permite cualquier solicitante'
                    ];
                }
                
                return [
                    'valido' => false,
                    'codigo' => 'NO_USUARIO',
                    'mensaje' => 'El ciudadano con esta cédula no está registrado como usuario del sistema de almacén institucional'
                ];
            }

            // Verificar si el usuario pertenece a la institución seleccionada
            if ((int)$usuario->fk_id_institucion !== $idInstitucion) {
                // Obtener nombre de la institución del usuario
                $institucionUsuario = $usuario->nombre_institucion ?? 'otra institución';
                
                return [
                    'valido' => false,
                    'codigo' => 'INSTITUCION_DIFERENTE',
                    'mensaje' => "El solicitante está asignado a {$institucionUsuario}, no a la institución seleccionada. Debe seleccionar la institución correcta.",
                    'institucion_usuario' => [
                        'id' => $usuario->fk_id_institucion,
                        'nombre' => $institucionUsuario
                    ]
                ];
            }

            return [
                'valido' => true,
                'codigo' => 'OK',
                'mensaje' => 'El solicitante está correctamente asociado a la institución seleccionada',
                'usuario' => [
                    'id' => $usuario->id_usuario_institucion,
                    'cedula' => $usuario->cedula,
                    'nombre' => $usuario->nombre_usuario
                ]
            ];

        } catch (\Exception $e) {
            Log::error('Error al validar cédula-institución: ' . $e->getMessage());
            throw $e;
        }
    }
}
