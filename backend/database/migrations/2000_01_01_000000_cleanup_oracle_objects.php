<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        // Solo ejecutar si es desarrollo
        // En producción, esta migración no hace nada
        // El cleanup se hace manualmente con SQL*Plus antes de migrar
    }

    public function down(): void
    {
        // No hay acción inversa
    }
};
