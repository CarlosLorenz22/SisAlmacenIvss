<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\DB;

echo "Limpiando base de datos Oracle...\n";

// Eliminar tablas
$tables = DB::select("SELECT table_name FROM user_tables");
foreach($tables as $t) {
    try {
        DB::statement('DROP TABLE ALMACEN.' . $t->table_name . ' CASCADE CONSTRAINTS');
        echo "✓ Tabla: " . $t->table_name . "\n";
    } catch(\Exception $e) {
        echo "✗ Tabla: " . $t->table_name . " - " . substr($e->getMessage(), 0, 50) . "\n";
    }
}

// Eliminar secuencias (excluyendo las del sistema ISEQ$$%)
$seqs = DB::select("SELECT sequence_name FROM user_sequences WHERE sequence_name NOT LIKE 'ISEQ$$%'");
foreach($seqs as $s) {
    try {
        DB::statement('DROP SEQUENCE ALMACEN.' . $s->sequence_name);
        echo "✓ Secuencia: " . $s->sequence_name . "\n";
    } catch(\Exception $e) {
        echo "✗ Secuencia: " . $s->sequence_name . "\n";
    }
}

echo "\n¡Limpieza completada!\n";
