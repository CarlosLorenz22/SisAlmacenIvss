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
        // Crear tabla USUARIOS_ALMACEN_INSTITUCION
        DB::statement("
            CREATE TABLE SECURITY.USUARIOS_ALMACEN_INSTITUCION (
                ID_USUARIO_INSTITUCION NUMBER(19) PRIMARY KEY,
                CEDULA VARCHAR2(20) NOT NULL,
                NOMBRE_USUARIO VARCHAR2(60) NOT NULL UNIQUE,
                EMAIL VARCHAR2(120) NOT NULL UNIQUE,
                PASSWORD VARCHAR2(255) NOT NULL,
                STATUS CHAR(1) DEFAULT 'A',
                FECHA_CREACION DATE DEFAULT SYSDATE,
                FECHA_MODIFICACION DATE,
                FK_ID_ROL NUMBER(19) NOT NULL,
                FK_ID_INSTITUCION NUMBER(19) NOT NULL,
                CONSTRAINT FK_USR_ALM_INST_ROL FOREIGN KEY (FK_ID_ROL) 
                    REFERENCES SECURITY.USUARIO_ALMACEN_ROLES(ID_ROL)
            )
        ");

        // FK cross-schema (puede fallar si no hay permisos)
        try {
            DB::statement("
                ALTER TABLE SECURITY.USUARIOS_ALMACEN_INSTITUCION
                ADD CONSTRAINT FK_USR_ALM_INST_INSTITUCION 
                FOREIGN KEY (FK_ID_INSTITUCION) 
                REFERENCES ALMACEN.INSTITUCIONES_ALMACEN(ID_INSTITUCION)
            ");
        } catch (\Exception $e) {
            // Continuar sin FK cross-schema
        }

        // Crear secuencia para IDs
        DB::statement("
            CREATE SEQUENCE SECURITY.SEQ_USUARIOS_ALMACEN_INST
            START WITH 1
            INCREMENT BY 1
            NOCACHE
            NOCYCLE
        ");

        // Crear índices
        DB::statement("CREATE INDEX IDX_USR_ALM_INST_CEDULA ON SECURITY.USUARIOS_ALMACEN_INSTITUCION(CEDULA)");
        DB::statement("CREATE INDEX IDX_USR_ALM_INST_STATUS ON SECURITY.USUARIOS_ALMACEN_INSTITUCION(STATUS)");
        DB::statement("CREATE INDEX IDX_USR_ALM_INST_INSTITUCION ON SECURITY.USUARIOS_ALMACEN_INSTITUCION(FK_ID_INSTITUCION)");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP SEQUENCE SECURITY.SEQ_USUARIOS_ALMACEN_INST");
        DB::statement("DROP TABLE SECURITY.USUARIOS_ALMACEN_INSTITUCION CASCADE CONSTRAINTS");
    }
};
