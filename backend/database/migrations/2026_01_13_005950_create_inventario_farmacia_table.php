<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Migración para crear la tabla INVENTARIO_FARMACIA
 * Almacena el inventario de insumos de cada farmacia
 */
return new class extends Migration
{
    /**
     * Ejecutar la migración.
     */
    public function up(): void
    {
        // Verificar si la tabla ya existe
        $tableExists = DB::select("
            SELECT COUNT(*) as cnt 
            FROM all_tables 
            WHERE table_name = 'INVENTARIO_FARMACIA' 
            AND owner = 'ALMACEN'
        ");

        if ($tableExists[0]->cnt == 0) {
            // Crear tabla INVENTARIO_FARMACIA
            DB::statement("
                CREATE TABLE ALMACEN.INVENTARIO_FARMACIA (
                    ID_INVENTARIO_FARMACIA NUMBER(10) NOT NULL,
                    CANTIDAD_TOTAL NUMBER(10) DEFAULT 0 NOT NULL,
                    LOTE VARCHAR2(100),
                    FECHA_VENCIMIENTO DATE,
                    FK_ID_INSUMO NUMBER(10) NOT NULL,
                    FK_ID_ALMACEN_FARMACIA NUMBER(10) NOT NULL,
                    FK_ID_DETALLE_ALMACEN NUMBER(10),
                    FECHA_CREACION DATE DEFAULT SYSDATE,
                    FECHA_MODIFICACION DATE,
                    STATUS CHAR(1) DEFAULT 'A',
                    CONSTRAINT PK_INVENTARIO_FARMACIA PRIMARY KEY (ID_INVENTARIO_FARMACIA),
                    CONSTRAINT FK_INV_FARM_INSUMO FOREIGN KEY (FK_ID_INSUMO) REFERENCES ALMACEN.INSUMOS(ID_INSUMO),
                    CONSTRAINT FK_INV_FARM_ALMACEN FOREIGN KEY (FK_ID_ALMACEN_FARMACIA) REFERENCES ALMACEN.ALMACENES_FARMACIA(ID_ALMACEN_FARMACIA),
                    CONSTRAINT FK_INV_FARM_DETALLE FOREIGN KEY (FK_ID_DETALLE_ALMACEN) REFERENCES ALMACEN.DETALLES_ALMACENES(ID_DETALLES)
                )
            ");

            // Crear índices para optimizar búsquedas
            DB::statement("CREATE INDEX ALMACEN.IDX_INV_FARM_INSUMO ON ALMACEN.INVENTARIO_FARMACIA(FK_ID_INSUMO)");
            DB::statement("CREATE INDEX ALMACEN.IDX_INV_FARM_ALMACEN ON ALMACEN.INVENTARIO_FARMACIA(FK_ID_ALMACEN_FARMACIA)");
            
            // Índice único compuesto para evitar duplicados
            DB::statement("CREATE UNIQUE INDEX ALMACEN.IDX_INV_FARM_UNIQUE ON ALMACEN.INVENTARIO_FARMACIA(FK_ID_INSUMO, FK_ID_ALMACEN_FARMACIA, LOTE)");

            echo "Tabla INVENTARIO_FARMACIA creada exitosamente.\n";
        } else {
            echo "Tabla INVENTARIO_FARMACIA ya existe.\n";
        }

        // Verificar si la secuencia ya existe
        $seqExists = DB::select("
            SELECT COUNT(*) as cnt 
            FROM all_sequences 
            WHERE sequence_name = 'SEQ_INVENTARIO_FARMACIA' 
            AND sequence_owner = 'ALMACEN'
        ");

        if ($seqExists[0]->cnt == 0) {
            DB::statement("
                CREATE SEQUENCE ALMACEN.SEQ_INVENTARIO_FARMACIA 
                START WITH 1 
                INCREMENT BY 1 
                NOCACHE 
                NOCYCLE
            ");
            echo "Secuencia SEQ_INVENTARIO_FARMACIA creada.\n";
        } else {
            echo "Secuencia SEQ_INVENTARIO_FARMACIA ya existe.\n";
        }
    }

    /**
     * Revertir la migración.
     */
    public function down(): void
    {
        // Eliminar índices
        try {
            DB::statement("DROP INDEX ALMACEN.IDX_INV_FARM_UNIQUE");
        } catch (\Exception $e) {}
        
        try {
            DB::statement("DROP INDEX ALMACEN.IDX_INV_FARM_ALMACEN");
        } catch (\Exception $e) {}
        
        try {
            DB::statement("DROP INDEX ALMACEN.IDX_INV_FARM_INSUMO");
        } catch (\Exception $e) {}

        // Eliminar tabla
        DB::statement("DROP TABLE ALMACEN.INVENTARIO_FARMACIA CASCADE CONSTRAINTS");
        
        // Eliminar secuencia
        try {
            DB::statement("DROP SEQUENCE ALMACEN.SEQ_INVENTARIO_FARMACIA");
        } catch (\Exception $e) {}
    }
};
