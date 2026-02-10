<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.TIPOS_INSUMOS', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_TIPO_INSUMO')->primary();
            $table->string('DESCRIPCION_TIPO', 150)->nullable();
            $table->char('ESTATUS', 1)->default('A');
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.TIPOS_INSUMOS');
    }
};
