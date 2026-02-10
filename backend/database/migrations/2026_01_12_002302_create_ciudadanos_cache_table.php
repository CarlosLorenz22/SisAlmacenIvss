<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ciudadanos_cache', function (Blueprint $table) {
            $table->id();
            $table->string('cedula', 20)->unique()->comment('Cédula del ciudadano (ej: V012345678)');
            $table->string('primer_nombre', 50);
            $table->string('segundo_nombre', 50)->nullable();
            $table->string('primer_apellido', 50);
            $table->string('segundo_apellido', 50)->nullable();
            $table->timestamp('ultima_consulta')->useCurrent()->comment('Última vez que se consultó este registro');
            $table->timestamps();
            
            // Índice para búsqueda rápida por cédula
            $table->index('cedula');
            $table->index('ultima_consulta');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ciudadanos_cache');
    }
};
