<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tabla FARMACIAS - Dependientes de instituciones
     */
    public function up(): void
    {
        // Crear tabla FARMACIAS
        DB::statement("
            CREATE TABLE ALMACEN.FARMACIAS (
                ID_FARMACIA NUMBER(19) PRIMARY KEY,
                NOMBRE_FARMACIA VARCHAR2(200) NOT NULL,
                CODIGO_FARMACIA VARCHAR2(50) UNIQUE,
                DIRECCION VARCHAR2(500),
                TELEFONO VARCHAR2(20),
                EMAIL VARCHAR2(100),
                RESPONSABLE VARCHAR2(100),
                STATUS CHAR(1) DEFAULT 'A',
                FECHA_CREACION DATE DEFAULT SYSDATE,
                FECHA_MODIFICACION DATE,
                FK_ID_INSTITUCION NUMBER(19) NOT NULL,
                CONSTRAINT FK_FARMACIA_INSTITUCION FOREIGN KEY (FK_ID_INSTITUCION) 
                    REFERENCES ALMACEN.INSTITUCIONES_ALMACEN(ID_INSTITUCION)
            )
        ");

        // Crear secuencia para IDs
        DB::statement("
            CREATE SEQUENCE ALMACEN.SEQ_FARMACIAS
            START WITH 1
            INCREMENT BY 1
            NOCACHE
            NOCYCLE
        ");

        // Crear índices (no crear índice en CODIGO_FARMACIA porque UNIQUE ya lo hace)
        DB::statement("CREATE INDEX IDX_FARMACIAS_STATUS ON ALMACEN.FARMACIAS(STATUS)");
        DB::statement("CREATE INDEX IDX_FARMACIAS_NOMBRE ON ALMACEN.FARMACIAS(NOMBRE_FARMACIA)");
        DB::statement("CREATE INDEX IDX_FARMACIAS_INSTITUCION ON ALMACEN.FARMACIAS(FK_ID_INSTITUCION)");
        
        // Comentarios de documentación
        DB::statement("COMMENT ON TABLE ALMACEN.FARMACIAS IS 'Farmacias dependientes de instituciones de salud'");
        DB::statement("COMMENT ON COLUMN ALMACEN.FARMACIAS.FK_ID_INSTITUCION IS 'Institución a la que pertenece la farmacia'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP SEQUENCE ALMACEN.SEQ_FARMACIAS");
        DB::statement("DROP TABLE ALMACEN.FARMACIAS CASCADE CONSTRAINTS");
    }
};
