<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ALMACEN.CHOFERES', function (Blueprint $table) {
            $table->id('ID_CHOFER');
            $table->string('CEDULA', 10)->unique();
            $table->string('PRIMER_NOMBRE', 50)->nullable();
            $table->string('SEGUNDO_NOMBRE', 50)->nullable();
            $table->string('PRIMER_APELLIDO', 50)->nullable();
            $table->string('SEGUNDO_APELLIDO', 50)->nullable();
            $table->char('SEXO', 1)->nullable();
            $table->string('TIPO_LICENCIA', 20)->nullable();
            $table->char('STATUS', 1)->default('A', 'I');
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->default(DB::raw('SYSDATE'));
            $table->unsignedBigInteger('FK_ID_CIUDADANO')->nullable();
            $table->unsignedBigInteger('FK_TIPO_LICENCIA')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ALMACEN.CHOFERES');
    }
};
