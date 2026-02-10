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
        DB::connection('oracle')->statement("
            CREATE TABLE SECURITY.USUARIO_MFA (
                ID_MFA NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                FK_ID_USUARIO NUMBER NOT NULL,
                FK_ID_USUARIO_INSTITUCION NUMBER,
                FK_ID_USUARIO_FARMACIA NUMBER,
                TIPO_USUARIO VARCHAR2(20) NOT NULL CHECK (TIPO_USUARIO IN ('almacen', 'institucion', 'farmacia')),
                SECRET_KEY VARCHAR2(500) NOT NULL,
                MFA_HABILITADO CHAR(1) DEFAULT 'N' CHECK (MFA_HABILITADO IN ('S', 'N')),
                FECHA_ACTIVACION DATE,
                ULTIMO_CODIGO_USADO VARCHAR2(10),
                FECHA_ULTIMO_USO DATE,
                CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UPDATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT CHK_MFA_USER_TYPE CHECK (
                    (TIPO_USUARIO = 'almacen' AND FK_ID_USUARIO IS NOT NULL AND FK_ID_USUARIO_INSTITUCION IS NULL AND FK_ID_USUARIO_FARMACIA IS NULL) OR
                    (TIPO_USUARIO = 'institucion' AND FK_ID_USUARIO_INSTITUCION IS NOT NULL AND FK_ID_USUARIO IS NULL AND FK_ID_USUARIO_FARMACIA IS NULL) OR
                    (TIPO_USUARIO = 'farmacia' AND FK_ID_USUARIO_FARMACIA IS NOT NULL AND FK_ID_USUARIO IS NULL AND FK_ID_USUARIO_INSTITUCION IS NULL)
                )
            )
        ");

        // Crear índices para búsquedas rápidas
        DB::connection('oracle')->statement("
            CREATE INDEX IDX_MFA_USUARIO ON SECURITY.USUARIO_MFA (FK_ID_USUARIO)
        ");
        
        DB::connection('oracle')->statement("
            CREATE INDEX IDX_MFA_USUARIO_INST ON SECURITY.USUARIO_MFA (FK_ID_USUARIO_INSTITUCION)
        ");
        
        DB::connection('oracle')->statement("
            CREATE INDEX IDX_MFA_USUARIO_FARM ON SECURITY.USUARIO_MFA (FK_ID_USUARIO_FARMACIA)
        ");
        
        DB::connection('oracle')->statement("
            CREATE INDEX IDX_MFA_TIPO_USER ON SECURITY.USUARIO_MFA (TIPO_USUARIO)
        ");

        // Trigger para actualizar UPDATED_AT
        DB::connection('oracle')->statement("
            CREATE OR REPLACE TRIGGER SECURITY.TRG_MFA_UPDATED_AT
            BEFORE UPDATE ON SECURITY.USUARIO_MFA
            FOR EACH ROW
            BEGIN
                :NEW.UPDATED_AT := CURRENT_TIMESTAMP;
            END;
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::connection('oracle')->statement("DROP TRIGGER SECURITY.TRG_MFA_UPDATED_AT");
        DB::connection('oracle')->statement("DROP TABLE SECURITY.USUARIO_MFA CASCADE CONSTRAINTS");
    }
};

