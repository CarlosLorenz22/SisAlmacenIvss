<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CrearRolCentroReceptorSeeder extends Seeder
{
    public function run(): void
    {
        // Verificar si ya existe el rol
        $existeRol = DB::selectOne("
            SELECT id_rol 
            FROM usuario_almacen_roles 
            WHERE nombre_rol = 'Centro Receptor'
        ");

        if (!$existeRol) {
            // Obtener el siguiente ID
            $nuevoId = DB::selectOne("SELECT NVL(MAX(id_rol), 0) + 1 as id FROM usuario_almacen_roles")->id;

            // Insertar el nuevo rol
            DB::statement("
                INSERT INTO usuario_almacen_roles (
                    id_rol,
                    nombre_rol,
                    descripcion,
                    estatus,
                    fecha_creacion,
                    fecha_modificacion
                ) VALUES (?, ?, ?, ?, SYSDATE, SYSDATE)
            ", [
                $nuevoId,
                'Centro Receptor',
                'Usuario de centro de salud para recibir y gestionar transferencias',
                'A'
            ]);

            $this->command->info("✓ Rol 'Centro Receptor' creado con ID: {$nuevoId}");
        } else {
            $this->command->info("✓ El rol 'Centro Receptor' ya existe con ID: {$existeRol->id_rol}");
        }

        // Mostrar todos los roles
        $roles = DB::select("SELECT id_rol, nombre_rol FROM usuario_almacen_roles ORDER BY id_rol");
        $this->command->info("\n=== ROLES DISPONIBLES ===");
        foreach ($roles as $rol) {
            $this->command->info("ID: {$rol->id_rol} - {$rol->nombre_rol}");
        }
    }
}
