<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.INVENTARIO_ALMACEN', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_INVENTARIO')->primary();
            $table->decimal('CANTIDAD', 18, 2)->nullable();
            $table->string('LOTE', 50)->nullable();
            $table->date('FECHA_VENCIMIENTO')->nullable();
            $table->char('STATUS', 1)->default('A');
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->default(DB::raw('SYSDATE'));
            $table->unsignedBigInteger('FK_ID_ALMACEN')->nullable();
            $table->unsignedBigInteger('FK_ID_DETALLE_ALMACEN')->nullable();
            $table->unsignedBigInteger('FK_ID_INSUMO')->nullable();
            $table->unsignedBigInteger('FK_ID_PROVEEDOR')->nullable();

            $table->foreign('FK_ID_ALMACEN')->references('ID_ALMACEN')->on('ALMACEN.ALMACENES');
            $table->foreign('FK_ID_DETALLE_ALMACEN')->references('ID_DETALLES')->on('ALMACEN.DETALLES_ALMACENES')->onDelete('set null');
            $table->foreign('FK_ID_INSUMO')->references('ID_INSUMO')->on('ALMACEN.INSUMOS');
            $table->foreign('FK_ID_PROVEEDOR')->references('ID_PROVEEDOR')->on('ALMACEN.PROVEEDORES');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.INVENTARIO_ALMACEN');
    }
};
