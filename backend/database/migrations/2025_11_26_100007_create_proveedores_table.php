<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        // Limpieza defensiva: si existe un objeto con el nombre PROVEEDORES (tabla/vista/sinónimo), eliminarlo.
        // Nota: Esto es destructivo; pensado para entornos locales de desarrollo.
        Schema::dropIfExists('ALMACEN.PROVEEDORES');
        DB::unprepared("BEGIN EXECUTE IMMEDIATE 'DROP VIEW \"ALMACEN\".\"PROVEEDORES\"'; EXCEPTION WHEN OTHERS THEN NULL; END;");
        DB::unprepared("BEGIN EXECUTE IMMEDIATE 'DROP SYNONYM \"ALMACEN\".\"PROVEEDORES\"'; EXCEPTION WHEN OTHERS THEN NULL; END;");

        Schema::create('ALMACEN.PROVEEDORES', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_PROVEEDOR')->primary();
            $table->string('NOMBRE_PROVEEDOR', 100)->nullable();
            $table->string('TELEFONO', 20)->nullable();
            $table->date('FECHA_REGISTRO')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->nullable();
            $table->unsignedBigInteger('FK_ID_TIPO_PROVEEDOR')->nullable();

            $table->foreign('FK_ID_TIPO_PROVEEDOR')
                ->references('ID_TIPO_PROVEEDOR')
                ->on('ALMACEN.TIPOS_PROVEEDORES');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.PROVEEDORES');
    }
};
