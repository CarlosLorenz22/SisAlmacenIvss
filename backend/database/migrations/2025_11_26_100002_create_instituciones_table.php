<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Crear tabla INSTITUCIONES_ALMACEN
        DB::statement("
            CREATE TABLE ALMACEN.INSTITUCIONES_ALMACEN (
                ID_INSTITUCION NUMBER(19) PRIMARY KEY,
                NOMBRE_INSTITUCION VARCHAR2(200) NOT NULL,
                TIPO_INSTITUCION VARCHAR2(100),
                DIRECCION VARCHAR2(500),
                TELEFONO VARCHAR2(20),
                EMAIL VARCHAR2(100),
                STATUS CHAR(1) DEFAULT 'A',
                FECHA_CREACION DATE DEFAULT SYSDATE,
                FECHA_MODIFICACION DATE
            )
        ");

        // Crear secuencia para IDs
        DB::statement("
            CREATE SEQUENCE ALMACEN.SEQ_INSTITUCIONES_ALMACEN
            START WITH 1
            INCREMENT BY 1
            NOCACHE
            NOCYCLE
        ");

        // Crear índices
        DB::statement("CREATE INDEX IDX_INSTITUCIONES_ALMACEN_STATUS ON ALMACEN.INSTITUCIONES_ALMACEN(STATUS)");
        DB::statement("CREATE INDEX IDX_INSTITUCIONES_ALMACEN_NOMBRE ON ALMACEN.INSTITUCIONES_ALMACEN(NOMBRE_INSTITUCION)");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP SEQUENCE ALMACEN.SEQ_INSTITUCIONES_ALMACEN");
        DB::statement("DROP TABLE ALMACEN.INSTITUCIONES_ALMACEN CASCADE CONSTRAINTS");
    }
};
