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
            CREATE TABLE SECURITY.LOGIN_ATTEMPTS (
                ID_INTENTO NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                USERNAME VARCHAR2(100) NOT NULL,
                IP_ADDRESS VARCHAR2(45) NOT NULL,
                USER_AGENT VARCHAR2(500),
                EXITO CHAR(1) DEFAULT 'N' CHECK (EXITO IN ('S', 'N')),
                MENSAJE_ERROR VARCHAR2(500),
                FECHA_INTENTO TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                BLOQUEADO_HASTA TIMESTAMP
            )
        ");

        // Índices para búsquedas rápidas
        DB::connection('oracle')->statement("
            CREATE INDEX IDX_ATTEMPTS_USERNAME ON SECURITY.LOGIN_ATTEMPTS (USERNAME)
        ");
        
        DB::connection('oracle')->statement("
            CREATE INDEX IDX_ATTEMPTS_IP ON SECURITY.LOGIN_ATTEMPTS (IP_ADDRESS)
        ");
        
        DB::connection('oracle')->statement("
            CREATE INDEX IDX_ATTEMPTS_FECHA ON SECURITY.LOGIN_ATTEMPTS (FECHA_INTENTO)
        ");

        // Particionamiento por fecha (opcional - para mejor rendimiento)
        DB::connection('oracle')->statement("
            CREATE INDEX IDX_ATTEMPTS_USUARIO_FECHA ON SECURITY.LOGIN_ATTEMPTS (USERNAME, FECHA_INTENTO)
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::connection('oracle')->statement("DROP TABLE SECURITY.LOGIN_ATTEMPTS CASCADE CONSTRAINTS");
    }
};

