<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.RECEPCION_INSUMOS', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_RECEPCION')->primary();
            $table->unsignedBigInteger('FK_ID_RECEPTOR')->nullable();
            $table->unsignedBigInteger('FK_ID_INSUMO')->nullable();
            $table->date('FECHA_RECEPCION')->nullable();
            $table->decimal('CANTIDAD', 18, 2)->nullable();
            $table->string('LOTE', 50)->nullable();
            $table->string('ESTADO', 50)->default('PENDIENTE');

            $table->foreign('FK_ID_RECEPTOR')->references('ID_RECEPTOR')->on('ALMACEN.RECEPTORES');
            $table->foreign('FK_ID_INSUMO')->references('ID_INSUMO')->on('ALMACEN.INSUMOS');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.RECEPCION_INSUMOS');
    }
};
