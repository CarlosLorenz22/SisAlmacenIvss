<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('SECURITY.USUARIOS_ALMACEN', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_USUARIO')->primary();
            $table->string('CEDULA', 10)->unique();
            $table->string('NOMBRE_USUARIO', 255)->nullable();
            $table->string('EMAIL', 255)->nullable();
            $table->string('CLAVE', 120)->nullable();
            $table->char('STATUS', 1)->default('A');
            $table->date('FECHA_CREACION')->nullable();
            $table->date('FECHA_MODIFICACION')->nullable();
            $table->unsignedBigInteger('FK_ID_ROL')->nullable();
            $table->unsignedBigInteger('FK_ID_ALMACEN')->nullable();

            $table->foreign('FK_ID_ROL')
                ->references('ID_ROL')
                ->on('SECURITY.USUARIO_ALMACEN_ROLES');
        });

        // Foreign key cross-schema (puede fallar si no hay permisos)
        try {
            DB::statement('
                ALTER TABLE SECURITY.USUARIOS_ALMACEN 
                ADD CONSTRAINT FK_USUARIOS_ALM_ALMACEN 
                FOREIGN KEY (FK_ID_ALMACEN) 
                REFERENCES ALMACEN.ALMACENES(ID_ALMACEN)
            ');
        } catch (\Exception $e) {
            // FK cross-schema puede fallar - continuar sin ella
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('SECURITY.USUARIOS_ALMACEN');
    }
};
