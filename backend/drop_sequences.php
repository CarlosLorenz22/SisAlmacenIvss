<?php
/**
 * Script para eliminar secuencias del sistema Almacén
 * Ejecutar: php drop_sequences.php
 */

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\DB;

$sequences = [
    // ESQUEMA ALMACEN
    'ALMACEN.SEQ_INSTITUCIONES_ALMACEN',
    'ALMACEN.SEQ_INVENTARIO_ALMACEN',
    'ALMACEN.SEQ_TIPOS_ALMACEN',
    'ALMACEN.SEQ_TIPOS_INSUMOS',
    'ALMACEN.SEQ_ALMACENES',
    'ALMACEN.SEQ_PROVEEDORES',
    'ALMACEN.SEQ_INSUMOS',
    'ALMACEN.SEQ_RECEPTORES',
    'ALMACEN.SEQ_RECEPCION_INSUMOS',
    'ALMACEN.SEQ_VEHICULOS',
    'ALMACEN.SEQ_CHOFERES',
    'ALMACEN.SEQ_RETIRO',
    'ALMACEN.SEQ_DETALLES_ALMACENES',
    'ALMACEN.SEQ_DETALLES_ALMACEN',
    'ALMACEN.SEQ_TIPOS_PROVEEDORES',
    'ALMACEN.SEQ_TRANSFERENCIAS',
    'ALMACEN.SEQ_CIUDADANOS_CACHE',
    'ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS',
    'ALMACEN.SEQ_FARMACIAS',
    'ALMACEN.SEQ_ALMACENES_FARMACIA',
    'ALMACEN.SEQ_INVENTARIO_FARMACIA',
    'ALMACEN.SEQ_SALIDAS_FARMACIA',
    'ALMACEN.SEQ_DETALLES_ALM_FARMACIA',
    // ESQUEMA SECURITY (solo las de este sistema)
    'SECURITY.SEQ_USUARIO_ALMACEN_ROLES',
    'SECURITY.SEQ_USUARIOS_ALMACEN',
    'SECURITY.SEQ_USUARIOS_ALMACEN_INST',
    'SECURITY.SEQ_USUARIOS_FARMACIA_ALM',
    'SECURITY.SEQ_MFA',
    'SECURITY.SEQ_LOGIN_ATTEMPTS',
];

echo "=== Eliminando secuencias del sistema Almacén ===\n\n";

$eliminadas = 0;
$noExisten = 0;

foreach ($sequences as $seq) {
    try {
        DB::statement("DROP SEQUENCE {$seq}");
        echo "✓ Eliminada: {$seq}\n";
        $eliminadas++;
    } catch (\Exception $e) {
        if (strpos($e->getMessage(), 'ORA-02289') !== false) {
            echo "- No existe: {$seq}\n";
            $noExisten++;
        } else {
            echo "✗ Error en {$seq}: " . $e->getMessage() . "\n";
        }
    }
}

echo "\n=== Resumen ===\n";
echo "Eliminadas: {$eliminadas}\n";
echo "No existían: {$noExisten}\n";
echo "\nListo. Ahora puedes ejecutar: php artisan migrate\n";
