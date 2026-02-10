<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Crea índices de rendimiento para optimizar consultas frecuentes
     */
    public function up(): void
    {
        // Función helper para crear índice solo si no existe
        $createIndexIfNotExists = function($indexName, $sql) {
            try {
                // Verificar si el índice ya existe
                $exists = DB::selectOne("
                    SELECT COUNT(*) as count 
                    FROM user_indexes 
                    WHERE index_name = ?
                ", [strtoupper($indexName)]);

                if ($exists->count == 0) {
                    DB::statement($sql);
                    echo "✓ Creado: {$indexName}\n";
                } else {
                    echo "⊘ Ya existe: {$indexName}\n";
                }
            } catch (\Exception $e) {
                // Si falla, registrar pero continuar
                echo "✗ Error en {$indexName}: " . $e->getMessage() . "\n";
            }
        };

        // Índices para RETIRO (consultas más frecuentes)
        $createIndexIfNotExists('IDX_RETIRO_FK_INSTITUCION', 
            'CREATE INDEX IDX_RETIRO_FK_INSTITUCION ON ALMACEN.RETIRO(FK_ID_INSTITUCION)');
        
        $createIndexIfNotExists('IDX_RETIRO_FK_INSUMO', 
            'CREATE INDEX IDX_RETIRO_FK_INSUMO ON ALMACEN.RETIRO(FK_ID_INSUMO)');
        
        $createIndexIfNotExists('IDX_RETIRO_FK_VEHICULO', 
            'CREATE INDEX IDX_RETIRO_FK_VEHICULO ON ALMACEN.RETIRO(FK_ID_VEHICULO)');
        
        $createIndexIfNotExists('IDX_RETIRO_FK_CHOFER', 
            'CREATE INDEX IDX_RETIRO_FK_CHOFER ON ALMACEN.RETIRO(FK_ID_CHOFER)');
        
        $createIndexIfNotExists('IDX_RETIRO_ESTADO_FECHA', 
            'CREATE INDEX IDX_RETIRO_ESTADO_FECHA ON ALMACEN.RETIRO(ESTADO, FECHA_CREACION)');

        // Índices para TRANSFERENCIAS_PENDIENTES (muy consultada)
        $createIndexIfNotExists('IDX_TRANS_FK_RETIRO', 
            'CREATE INDEX IDX_TRANS_FK_RETIRO ON ALMACEN.TRANSFERENCIAS_PENDIENTES(FK_ID_RETIRO)');
        
        $createIndexIfNotExists('IDX_TRANS_ALMACEN_DESTINO', 
            'CREATE INDEX IDX_TRANS_ALMACEN_DESTINO ON ALMACEN.TRANSFERENCIAS_PENDIENTES(FK_ALMACEN_DESTINO, ESTADO)');
        
        $createIndexIfNotExists('IDX_TRANS_ALMACEN_ORIGEN', 
            'CREATE INDEX IDX_TRANS_ALMACEN_ORIGEN ON ALMACEN.TRANSFERENCIAS_PENDIENTES(FK_ALMACEN_ORIGEN, ESTADO)');
        
        $createIndexIfNotExists('IDX_TRANS_ESTADO_FECHA', 
            'CREATE INDEX IDX_TRANS_ESTADO_FECHA ON ALMACEN.TRANSFERENCIAS_PENDIENTES(ESTADO, FECHA_CREACION)');

        // Índices para INVENTARIO_ALMACEN (acceso frecuente)
        $createIndexIfNotExists('IDX_INV_FK_ALMACEN', 
            'CREATE INDEX IDX_INV_FK_ALMACEN ON ALMACEN.INVENTARIO_ALMACEN(FK_ID_ALMACEN)');
        
        $createIndexIfNotExists('IDX_INV_FK_INSUMO', 
            'CREATE INDEX IDX_INV_FK_INSUMO ON ALMACEN.INVENTARIO_ALMACEN(FK_ID_INSUMO)');
        
        $createIndexIfNotExists('IDX_INV_ALMACEN_INSUMO', 
            'CREATE INDEX IDX_INV_ALMACEN_INSUMO ON ALMACEN.INVENTARIO_ALMACEN(FK_ID_ALMACEN, FK_ID_INSUMO)');

        // Índices para HISTORIAL_MOVIMIENTOS - Nota: índices base ya creados en la migración de la tabla
        // Solo agregar índices adicionales de rendimiento si se necesitan

        // Índices para ALMACENES
        $createIndexIfNotExists('IDX_ALMACEN_FK_INSTITUCION', 
            'CREATE INDEX IDX_ALMACEN_FK_INSTITUCION ON ALMACEN.ALMACENES(FK_ID_INSTITUCION)');

        // Índices para DETALLES_VEHICULOS
        $createIndexIfNotExists('IDX_DET_VEH_FK_MATRICULA', 
            'CREATE INDEX IDX_DET_VEH_FK_MATRICULA ON ALMACEN.DETALLES_VEHICULOS(FK_MATRICULA_VEHICULO)');

        // Índices para mejorar JOINs comunes
        $createIndexIfNotExists('IDX_INSUMOS_FK_TIPO', 
            'CREATE INDEX IDX_INSUMOS_FK_TIPO ON ALMACEN.INSUMOS(FK_ID_TIPO_INSUMO)');
    }

    /**
     * Reverse the migrations.
     * Elimina los índices si se hace rollback
     */
    public function down(): void
    {
        // Función helper para eliminar índice solo si existe
        $dropIndexIfExists = function($indexName) {
            try {
                $exists = DB::selectOne("
                    SELECT COUNT(*) as count 
                    FROM user_indexes 
                    WHERE index_name = ?
                ", [strtoupper($indexName)]);

                if ($exists->count > 0) {
                    DB::statement("DROP INDEX ALMACEN.{$indexName}");
                    echo "✓ Eliminado: {$indexName}\n";
                }
            } catch (\Exception $e) {
                echo "✗ Error al eliminar {$indexName}: " . $e->getMessage() . "\n";
            }
        };

        // Eliminar índices en orden inverso
        $dropIndexIfExists('IDX_INSUMOS_FK_TIPO');
        $dropIndexIfExists('IDX_DET_VEH_FK_MATRICULA');
        $dropIndexIfExists('IDX_ALMACEN_FK_INSTITUCION');
        // Índices de HISTORIAL_MOVIMIENTOS se eliminan con la tabla
        $dropIndexIfExists('IDX_INV_ALMACEN_INSUMO');
        $dropIndexIfExists('IDX_INV_FK_INSUMO');
        $dropIndexIfExists('IDX_INV_FK_ALMACEN');
        $dropIndexIfExists('IDX_TRANS_ESTADO_FECHA');
        $dropIndexIfExists('IDX_TRANS_ALMACEN_ORIGEN');
        $dropIndexIfExists('IDX_TRANS_ALMACEN_DESTINO');
        $dropIndexIfExists('IDX_TRANS_FK_RETIRO');
        $dropIndexIfExists('IDX_RETIRO_ESTADO_FECHA');
        $dropIndexIfExists('IDX_RETIRO_FK_CHOFER');
        $dropIndexIfExists('IDX_RETIRO_FK_VEHICULO');
        $dropIndexIfExists('IDX_RETIRO_FK_INSUMO');
        $dropIndexIfExists('IDX_RETIRO_FK_INSTITUCION');
    }
};
