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
        Schema::create('ALMACEN.TRANSFERENCIAS_PENDIENTES', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_TRANSFERENCIA')->primary();
            $table->unsignedBigInteger('FK_ID_RETIRO');
            $table->unsignedBigInteger('FK_ALMACEN_ORIGEN');
            $table->unsignedBigInteger('FK_ALMACEN_DESTINO')->nullable();
            $table->unsignedBigInteger('FK_ID_INSUMO');
            $table->integer('CANTIDAD');
            $table->string('LOTE', 50)->nullable();
            $table->date('FECHA_VENCIMIENTO')->nullable();
            $table->string('ESTADO', 20)->default('PENDIENTE');
            $table->date('FECHA_ENVIO')->nullable();
            $table->date('FECHA_RECEPCION')->nullable();
            $table->string('OBSERVACION_RECEPTOR', 500)->nullable();
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->default(DB::raw('SYSDATE'));

            // Foreign keys
            $table->foreign('FK_ID_RETIRO')->references('ID_MOVIMIENTO_RETIRO')->on('ALMACEN.RETIRO')->onDelete('cascade');
            $table->foreign('FK_ALMACEN_ORIGEN')->references('ID_ALMACEN')->on('ALMACEN.ALMACENES')->onDelete('cascade');
            $table->foreign('FK_ALMACEN_DESTINO')->references('ID_ALMACEN')->on('ALMACEN.ALMACENES')->onDelete('cascade');
            $table->foreign('FK_ID_INSUMO')->references('ID_INSUMO')->on('ALMACEN.INSUMOS')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.TRANSFERENCIAS_PENDIENTES');
    }
};
