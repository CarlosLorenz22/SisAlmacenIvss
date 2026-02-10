<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.INSUMOS', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_INSUMO')->primary();
            $table->string('NOMBRE_INSUMO', 100)->nullable();
            $table->char('STATUS', 1)->default('A');
            $table->date('FECHA_VENCIMIENTO')->nullable();
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->unsignedBigInteger('FK_ID_TIPO_INSUMO')->nullable();
            $table->unsignedBigInteger('FK_ID_ALMACEN')->nullable();

            $table->foreign('FK_ID_TIPO_INSUMO')
                ->references('ID_TIPO_INSUMO')
                ->on('ALMACEN.TIPOS_INSUMOS');
                
            $table->foreign('FK_ID_ALMACEN')
                ->references('ID_ALMACEN')
                ->on('ALMACEN.ALMACENES');
        });
        
        // Índice para mejorar rendimiento en filtros por almacén
        DB::statement('CREATE INDEX IDX_INSUMOS_ALMACEN ON ALMACEN.INSUMOS(FK_ID_ALMACEN)');
        
        // Comentario explicativo
        DB::statement("COMMENT ON COLUMN ALMACEN.INSUMOS.FK_ID_ALMACEN IS 'Almacén al que pertenece el insumo'");
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.INSUMOS');
    }
};
