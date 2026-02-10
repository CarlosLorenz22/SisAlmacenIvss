<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Primero agregar constraint UNIQUE a la columna MATRICULA en VEHICULOS
        DB::statement('ALTER TABLE ALMACEN.VEHICULOS ADD CONSTRAINT uk_vehiculo_matricula UNIQUE (MATRICULA)');
        
        // Crear tabla DETALLES_VEHICULOS
        Schema::create('ALMACEN.DETALLES_VEHICULOS', function (Blueprint $table) {
            $table->id('ID_DETALLE_VEHICULO');
            $table->string('MARCA', 50);
            $table->string('MODELO', 50);
            $table->integer('ANIO')->nullable();
            $table->string('COLOR', 30)->nullable();
            $table->string('NUMERO_MOTOR', 50)->nullable();
            $table->string('NUMERO_SERIAL', 50)->nullable();
            $table->string('NUMERO_CHASIS', 50)->nullable();
            $table->decimal('KILOMETRAJE', 10, 2)->nullable();
            $table->string('COMBUSTIBLE', 20)->nullable(); // GASOLINA, DIESEL, ELECTRICO, HIBRIDO
            $table->integer('NUMERO_PUERTAS')->nullable();
            $table->integer('NUMERO_ASIENTOS')->nullable();
            $table->text('OBSERVACIONES')->nullable();
            $table->char('STATUS', 1)->default('A'); // A=Activo, I=Inactivo
            $table->timestamp('FECHA_CREACION')->useCurrent();
            $table->timestamp('FECHA_ACTUALIZACION')->useCurrent()->useCurrentOnUpdate();
            
            // Relación con VEHICULOS - FK a MATRICULA (que ahora es UNIQUE)
            $table->string('FK_MATRICULA_VEHICULO', 15);
            $table->foreign('FK_MATRICULA_VEHICULO')
                  ->references('MATRICULA')
                  ->on('ALMACEN.VEHICULOS')
                  ->onDelete('cascade')
                  ->onUpdate('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.DETALLES_VEHICULOS');
        DB::statement('ALTER TABLE ALMACEN.VEHICULOS DROP CONSTRAINT uk_vehiculo_matricula');
    }
};
