<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class InstitucionesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $instituciones = [
            [
                'nombre_institucion' => 'Centro de Salud La Vega',
                'tipo_institucion' => 'Centro de Salud',
                'direccion' => 'Av. Principal, La Vega',
                'telefono' => '809-555-0001',
                'email' => 'lavega@salud.gob.do',
                'status' => 'ACTIVO'
            ],
            [
                'nombre_institucion' => 'Hospital Regional Dr. Antonio Musa',
                'tipo_institucion' => 'Hospital',
                'direccion' => 'San Pedro de Macorís',
                'telefono' => '809-555-0002',
                'email' => 'hmusa@salud.gob.do',
                'status' => 'ACTIVO'
            ],
            [
                'nombre_institucion' => 'Centro Comunitario Villa Mella',
                'tipo_institucion' => 'Centro Comunitario',
                'direccion' => 'Villa Mella, Santo Domingo Norte',
                'telefono' => '809-555-0003',
                'email' => 'villamella@salud.gob.do',
                'status' => 'ACTIVO'
            ],
            [
                'nombre_institucion' => 'Centro de Salud Los Mina',
                'tipo_institucion' => 'Centro de Salud',
                'direccion' => 'Los Mina, Santo Domingo Este',
                'telefono' => '809-555-0004',
                'email' => 'losmina@salud.gob.do',
                'status' => 'ACTIVO'
            ],
            [
                'nombre_institucion' => 'Hospital Municipal de Boca Chica',
                'tipo_institucion' => 'Hospital',
                'direccion' => 'Boca Chica',
                'telefono' => '809-555-0005',
                'email' => 'bocachica@salud.gob.do',
                'status' => 'ACTIVO'
            ]
        ];

        foreach ($instituciones as $institucion) {
            DB::statement("
                INSERT INTO instituciones (
                    nombre_institucion,
                    tipo_institucion,
                    direccion,
                    telefono,
                    email,
                    status,
                    fecha_creacion,
                    fecha_modificacion
                ) VALUES (?, ?, ?, ?, ?, ?, SYSDATE, SYSDATE)
            ", [
                $institucion['nombre_institucion'],
                $institucion['tipo_institucion'],
                $institucion['direccion'],
                $institucion['telefono'],
                $institucion['email'],
                $institucion['status']
            ]);
        }
    }
}
