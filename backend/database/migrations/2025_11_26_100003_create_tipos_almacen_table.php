<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.TIPOS_ALMACEN', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_TIPO_ALMACEN')->primary();
            $table->string('NOMBRE_TIPO', 100);
            $table->string('DESCRIPCION', 500)->nullable();
            $table->char('ESTATUS', 1)->default('A');
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.TIPOS_ALMACEN');
    }
};
