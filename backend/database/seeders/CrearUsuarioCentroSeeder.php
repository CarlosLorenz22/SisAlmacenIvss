<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class CrearUsuarioCentroSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Crear almacén para la institución ID 2
        DB::statement("
            INSERT INTO almacenes (
                id_almacen,
                nombre_almacen,
                status,
                fk_id_tipo,
                fk_id_institucion,
                fecha_creacion,
                fecha_modificacion
            ) VALUES (
                SEQ_ALMACENES.NEXTVAL,
                'Almacén Hospital Central',
                'A',
                2,
                2,
                SYSDATE,
                SYSDATE
            )
        ");

        // Obtener el ID del almacén creado
        $almacenId = DB::selectOne("SELECT SEQ_ALMACENES.CURRVAL as id FROM DUAL")->id;
        echo "Almacén creado con ID: $almacenId\n";

        // 2. Crear detalles del almacén
        DB::statement("
            INSERT INTO detalles_almacenes (
                id_detalles,
                fk_id_almacen,
                area_deposito,
                nivel_piso,
                rack,
                pasillo,
                fecha_creacion,
                fecha_modificacion
            ) VALUES (
                SEQ_DETALLES_ALMACENES.NEXTVAL,
                $almacenId,
                'Farmacia Principal',
                'Piso 1',
                'R-01',
                'P-A',
                SYSDATE,
                SYSDATE
            )
        ");

        $detalleId = DB::selectOne("SELECT SEQ_DETALLES_ALMACENES.CURRVAL as id FROM DUAL")->id;
        echo "Detalle almacén creado con ID: $detalleId\n";

        // 3. Crear usuario del centro
        DB::statement("
            INSERT INTO usuarios_almacen (
                id_usuario,
                fk_id_almacen,
                fk_id_rol,
                cedula,
                nombre_usuario,
                clave,
                status,
                fecha_creacion
            ) VALUES (
                SEQ_USUARIOS_ALMACEN.NEXTVAL,
                $almacenId,
                2,
                'V99999999',
                'centro_hospital',
                ?,
                'A',
                SYSDATE
            )
        ", [Hash::make('password')]);

        $usuarioId = DB::selectOne("SELECT SEQ_USUARIOS_ALMACEN.CURRVAL as id FROM DUAL")->id;
        echo "Usuario creado con ID: $usuarioId\n";

        // 4. Agregar algunos insumos al inventario del centro
        $insumosInventario = [
            ['id_insumo' => 20002, 'cantidad' => 100],
            ['id_insumo' => 20003, 'cantidad' => 50],
            ['id_insumo' => 20005, 'cantidad' => 200],
        ];

        foreach ($insumosInventario as $item) {
            DB::statement("
                INSERT INTO inventario (
                    fk_id_almacen,
                    fk_id_insumo,
                    fk_id_detalle_almacen,
                    cantidad,
                    fecha_creacion,
                    fecha_modificacion
                ) VALUES (?, ?, ?, ?, SYSDATE, SYSDATE)
            ", [$almacenId, $item['id_insumo'], $detalleId, $item['cantidad']]);
        }

        echo "Inventario inicial agregado\n";

        echo "\n===========================================\n";
        echo "USUARIO DEL CENTRO CREADO EXITOSAMENTE\n";
        echo "===========================================\n";
        echo "Usuario ID: $usuarioId\n";
        echo "Usuario: centro_hospital\n";
        echo "Cédula: V99999999\n";
        echo "Password: password\n";
        echo "Almacén ID: $almacenId\n";
        echo "Detalle Almacén ID: $detalleId\n";
        echo "Institución: Hospital Central (ID: 2)\n";
        echo "Rol: Encargado Almacén Principal (ID: 2)\n";
        echo "===========================================\n";
    }
}
