<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('SECURITY.USUARIO_ALMACEN_ROLES', function (Blueprint $table) {
            $table->unsignedBigInteger('ID_ROL')->primary();
            $table->string('NOMBRE_ROL', 50);
            $table->string('DESCRIPCION', 200)->nullable();
            $table->char('ESTATUS', 1)->default('A');
            $table->date('FECHA_CREACION')->default(DB::raw('SYSDATE'));
            $table->date('FECHA_MODIFICACION')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('SECURITY.USUARIO_ALMACEN_ROLES');
    }
};
