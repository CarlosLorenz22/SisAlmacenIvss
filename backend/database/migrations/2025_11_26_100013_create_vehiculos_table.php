<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.VEHICULOS', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_VEHICULO')->primary();
            $table->string('MATRICULA', 20)->nullable();
            $table->string('TIPO_VEHICULO', 50)->nullable();
            $table->decimal('CAPACIDAD_CARGA', 18, 2)->nullable();
            $table->char('STATUS', 1)->default('A');
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->default(DB::raw('SYSDATE'));
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.VEHICULOS');
    }
};
