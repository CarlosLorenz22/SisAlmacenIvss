<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class SeedTiposProveedores extends Command
{
    protected $signature = 'seed:tipos-proveedores';
    protected $description = 'Seed tipos de proveedores';

    public function handle()
    {
        try {
            DB::statement("INSERT INTO ALMACEN.TIPOS_PROVEEDORES (ID_TIPO_PROVEEDOR, NOMBRE_PROVEEDOR, STATUS, FECHA_CREACION) VALUES (1, 'Nacional', 'A', SYSDATE)");
            DB::statement("INSERT INTO ALMACEN.TIPOS_PROVEEDORES (ID_TIPO_PROVEEDOR, NOMBRE_PROVEEDOR, STATUS, FECHA_CREACION) VALUES (2, 'Internacional', 'A', SYSDATE)");
            DB::statement("INSERT INTO ALMACEN.TIPOS_PROVEEDORES (ID_TIPO_PROVEEDOR, NOMBRE_PROVEEDOR, STATUS, FECHA_CREACION) VALUES (3, 'Local', 'A', SYSDATE)");
            DB::connection()->getPdo()->exec('COMMIT');
            
            $this->info('Tipos de proveedores insertados exitosamente');
        } catch (\Exception $e) {
            $this->error('Error: ' . $e->getMessage());
        }
    }
}
