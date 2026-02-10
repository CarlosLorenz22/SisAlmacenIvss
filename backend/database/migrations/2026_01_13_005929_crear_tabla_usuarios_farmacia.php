<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tabla USUARIOS_FARMACIA - Usuarios encargados de farmacias
     */
    public function up(): void
    {
        // Crear tabla USUARIOS_FARMACIA_ALMACEN
        DB::statement("
            CREATE TABLE SECURITY.USUARIOS_FARMACIA_ALMACEN (
                ID_USUARIO_FARMACIA NUMBER(19) PRIMARY KEY,
                CEDULA VARCHAR2(20) NOT NULL,
                NOMBRE_USUARIO VARCHAR2(60) NOT NULL UNIQUE,
                EMAIL VARCHAR2(120) NOT NULL UNIQUE,
                PASSWORD VARCHAR2(255) NOT NULL,
                STATUS CHAR(1) DEFAULT 'A',
                FECHA_CREACION DATE DEFAULT SYSDATE,
                FECHA_MODIFICACION DATE,
                FK_ID_ROL NUMBER(19) NOT NULL,
                FK_ID_FARMACIA NUMBER(19) NOT NULL
            )
        ");

        // Crear foreign keys DESPUÉS (requiere permisos cross-schema)
        try {
            DB::statement("
                ALTER TABLE SECURITY.USUARIOS_FARMACIA_ALMACEN
                ADD CONSTRAINT FK_USR_FARM_ALM_ROL FOREIGN KEY (FK_ID_ROL) 
                    REFERENCES SECURITY.USUARIO_ALMACEN_ROLES(ID_ROL)
            ");
            
            DB::statement("
                ALTER TABLE SECURITY.USUARIOS_FARMACIA_ALMACEN
                ADD CONSTRAINT FK_USR_FARM_ALM_FARMACIA FOREIGN KEY (FK_ID_FARMACIA) 
                    REFERENCES ALMACEN.FARMACIAS(ID_FARMACIA)
            ");
        } catch (\Exception $e) {
            // Si fallan los FKs por permisos, continuar - se agregarán manualmente después
        }

        // Crear secuencia para IDs
        DB::statement("
            CREATE SEQUENCE SECURITY.SEQ_USUARIOS_FARMACIA_ALM
            START WITH 1
            INCREMENT BY 1
            NOCACHE
            NOCYCLE
        ");

        // Crear índices
        DB::statement("CREATE INDEX IDX_USR_FARM_ALM_CEDULA ON SECURITY.USUARIOS_FARMACIA_ALMACEN(CEDULA)");
        DB::statement("CREATE INDEX IDX_USR_FARM_ALM_STATUS ON SECURITY.USUARIOS_FARMACIA_ALMACEN(STATUS)");
        DB::statement("CREATE INDEX IDX_USR_FARM_ALM_FARMACIA ON SECURITY.USUARIOS_FARMACIA_ALMACEN(FK_ID_FARMACIA)");
        DB::statement("CREATE INDEX IDX_USR_FARM_ALM_ROL ON SECURITY.USUARIOS_FARMACIA_ALMACEN(FK_ID_ROL)");
        
        // Comentarios de documentación
        DB::statement("COMMENT ON TABLE SECURITY.USUARIOS_FARMACIA_ALMACEN IS 'Usuarios encargados de farmacias del sistema Almacén (Rol 5: Encargado de Farmacia)'");
        DB::statement("COMMENT ON COLUMN SECURITY.USUARIOS_FARMACIA_ALMACEN.FK_ID_FARMACIA IS 'Farmacia a la que está asignado el usuario'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP SEQUENCE SECURITY.SEQ_USUARIOS_FARMACIA_ALM");
        DB::statement("DROP TABLE SECURITY.USUARIOS_FARMACIA_ALMACEN CASCADE CONSTRAINTS");
    }
};
