<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.ALMACENES', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_ALMACEN')->primary();
            $table->string('NOMBRE_ALMACEN', 80)->nullable();
            $table->char('STATUS', 1)->default('A');
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->nullable();
            $table->unsignedBigInteger('FK_ID_TIPO')->nullable();
            $table->unsignedBigInteger('FK_ID_INSTITUCION')->nullable();

            $table->foreign('FK_ID_TIPO')
                ->references('ID_TIPO_ALMACEN')
                ->on('ALMACEN.TIPOS_ALMACEN');
            $table->foreign('FK_ID_INSTITUCION')
                ->references('ID_INSTITUCION')
                ->on('ALMACEN.INSTITUCIONES_ALMACEN')
                ->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.ALMACENES');
    }
};
