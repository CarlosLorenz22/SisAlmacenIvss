<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.DETALLES_ALMACENES', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_DETALLES')->primary();
            $table->string('AREA_DEPOSITO', 50)->nullable();
            $table->string('NIVEL_PISO', 20)->nullable();
            $table->string('RACK', 20)->nullable();
            $table->string('PASILLO', 20)->nullable();
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->nullable();
            $table->unsignedBigInteger('FK_ID_ALMACEN')->nullable();
            // FK para relacionar con almacenes de farmacia (unificado de fix_detalles_almacen_farmacia)
            $table->unsignedBigInteger('FK_ID_ALMACEN_FARMACIA')->nullable();

            $table->foreign('FK_ID_ALMACEN')->references('ID_ALMACEN')->on('ALMACEN.ALMACENES');
            $table->foreign('FK_ID_ALMACEN_FARMACIA')->references('ID_ALMACEN_FARMACIA')->on('ALMACEN.ALMACENES_FARMACIA');
        });

        // Crear secuencia para IDs
        DB::statement("
            CREATE SEQUENCE ALMACEN.SEQ_DETALLES_ALMACEN 
            START WITH 1 
            INCREMENT BY 1 
            NOCACHE 
            NOCYCLE
        ");
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.DETALLES_ALMACENES');
        try {
            DB::statement("DROP SEQUENCE ALMACEN.SEQ_DETALLES_ALMACEN");
        } catch (\Exception $e) {}
    }
};
