<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.RETIRO', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_MOVIMIENTO_RETIRO')->primary();
            $table->decimal('CANTIDAD', 18, 2)->nullable();
            $table->date('FECHA_MOVIMIENTO')->nullable();
            $table->string('OBSERVACION', 200)->nullable();
            $table->string('NOTA_ENTREGA', 500)->nullable();
            $table->string('ESTADO', 20)->default('PENDIENTE');
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->default(DB::raw('SYSDATE'));
            $table->unsignedBigInteger('FK_ID_INSUMO')->nullable();
            $table->unsignedBigInteger('FK_ID_PROVEEDOR')->nullable();
            $table->string('FK_ID_CIUDADANO', 15)->nullable();
            $table->unsignedBigInteger('FK_ID_INSTITUCION')->nullable();
            $table->boolean('VA_A_CENTRO')->default(false);
            $table->unsignedBigInteger('FK_ID_CHOFER')->nullable();
            $table->unsignedBigInteger('FK_ID_VEHICULO')->nullable();

            $table->foreign('FK_ID_INSUMO')->references('ID_INSUMO')->on('ALMACEN.INSUMOS');
            $table->foreign('FK_ID_PROVEEDOR')->references('ID_PROVEEDOR')->on('ALMACEN.PROVEEDORES');
            $table->foreign('FK_ID_INSTITUCION')->references('ID_INSTITUCION')->on('ALMACEN.INSTITUCIONES_ALMACEN')->onDelete('set null');
            $table->foreign('FK_ID_CHOFER')->references('ID_CHOFER')->on('ALMACEN.CHOFERES')->onDelete('set null');
            $table->foreign('FK_ID_VEHICULO')->references('ID_VEHICULO')->on('ALMACEN.VEHICULOS');
            
            $table->index('FK_ID_CIUDADANO');
            $table->index('FK_ID_CHOFER');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.RETIRO');
    }
};
