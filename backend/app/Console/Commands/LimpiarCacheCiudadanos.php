<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;

class LimpiarCacheCiudadanos extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'cache:limpiar-ciudadanos {--dias=90 : Días de antigüedad para eliminar}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Elimina registros antiguos de la caché de ciudadanos SIRA para liberar espacio';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $dias = $this->option('dias');
        
        $this->info("Limpiando registros de caché con más de {$dias} días de antigüedad...");
        
        // Eliminar registros antiguos de la tabla local
        $eliminados = DB::table('ciudadanos_cache')
            ->where('ultima_consulta', '<', now()->subDays($dias))
            ->delete();
            
        $this->info("✓ Eliminados {$eliminados} registros de la tabla ciudadanos_cache");
        
        // Limpiar caché en memoria (opcional)
        $this->info("✓ Limpiando caché en memoria...");
        Cache::flush();
        
        $this->info("✓ Caché de ciudadanos limpiada exitosamente");
        
        return Command::SUCCESS;
    }
}
