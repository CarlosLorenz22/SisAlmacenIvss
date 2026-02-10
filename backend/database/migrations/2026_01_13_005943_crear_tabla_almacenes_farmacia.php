<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tabla ALMACENES_FARMACIA - Almacenes asignados a farmacias
     */
    public function up(): void
    {
        // Crear tabla ALMACENES_FARMACIA
        DB::statement("
            CREATE TABLE ALMACEN.ALMACENES_FARMACIA (
                ID_ALMACEN_FARMACIA NUMBER(19) PRIMARY KEY,
                NOMBRE_ALMACEN VARCHAR2(200) NOT NULL,
                CODIGO_ALMACEN VARCHAR2(50) UNIQUE,
                DESCRIPCION VARCHAR2(500),
                CAPACIDAD NUMBER(10),
                STATUS CHAR(1) DEFAULT 'A',
                FECHA_CREACION DATE DEFAULT SYSDATE,
                FECHA_MODIFICACION DATE,
                FK_ID_FARMACIA NUMBER(19) NOT NULL,
                CONSTRAINT FK_ALM_FARM_FARMACIA FOREIGN KEY (FK_ID_FARMACIA) 
                    REFERENCES ALMACEN.FARMACIAS(ID_FARMACIA)
            )
        ");

        // Crear secuencia para IDs
        DB::statement("
            CREATE SEQUENCE ALMACEN.SEQ_ALMACENES_FARMACIA
            START WITH 1
            INCREMENT BY 1
            NOCACHE
            NOCYCLE
        ");

        // Crear índices (no crear en CODIGO_ALMACEN porque UNIQUE ya crea índice)
        DB::statement("CREATE INDEX IDX_ALM_FARM_STATUS ON ALMACEN.ALMACENES_FARMACIA(STATUS)");
        DB::statement("CREATE INDEX IDX_ALM_FARM_FARMACIA ON ALMACEN.ALMACENES_FARMACIA(FK_ID_FARMACIA)");
        DB::statement("CREATE INDEX IDX_ALM_FARM_NOMBRE ON ALMACEN.ALMACENES_FARMACIA(NOMBRE_ALMACEN)");
        
        // Comentarios de documentación
        DB::statement("COMMENT ON TABLE ALMACEN.ALMACENES_FARMACIA IS 'Almacenes pertenecientes a farmacias'");
        DB::statement("COMMENT ON COLUMN ALMACEN.ALMACENES_FARMACIA.FK_ID_FARMACIA IS 'Farmacia a la que pertenece el almacén'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP SEQUENCE ALMACEN.SEQ_ALMACENES_FARMACIA");
        DB::statement("DROP TABLE ALMACEN.ALMACENES_FARMACIA CASCADE CONSTRAINTS");
    }
};
