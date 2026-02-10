<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalidaFarmacia extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'SALIDAS_FARMACIA';
    protected $primaryKey = 'id_salida_farmacia';
    public $timestamps = false;

    protected $fillable = [
        'cantidad',
        'fecha_salida',
        'observacion',
        'nota_entrega',
        'estado',
        'fecha_creacion',
        'fecha_modificacion',
        'fk_id_insumo',
        'fk_id_institucion',
        'fk_id_farmacia',
        'cedula_solicitante',
        'fk_id_usuario_farmacia',
        'lote',
        'fecha_vencimiento',
        'fk_id_inventario_origen',
    ];

    protected $casts = [
        'id_salida_farmacia' => 'integer',
        'cantidad' => 'float',
        'fk_id_insumo' => 'integer',
        'fk_id_institucion' => 'integer',
        'fk_id_farmacia' => 'integer',
        'fk_id_usuario_farmacia' => 'integer',
        'fk_id_inventario_origen' => 'integer',
        'fecha_salida' => 'datetime',
        'fecha_creacion' => 'datetime',
        'fecha_modificacion' => 'datetime',
        'fecha_vencimiento' => 'date',
    ];

    /**
     * Relación con insumo
     */
    public function insumo(): BelongsTo
    {
        return $this->belongsTo(Insumos::class, 'fk_id_insumo', 'id_insumo');
    }

    /**
     * Relación con institución (origen)
     */
    public function institucion(): BelongsTo
    {
        return $this->belongsTo(Instituciones::class, 'fk_id_institucion', 'id_institucion');
    }

    /**
     * Relación con farmacia (destino)
     */
    public function farmacia(): BelongsTo
    {
        return $this->belongsTo(Farmacia::class, 'fk_id_farmacia', 'id_farmacia');
    }

    /**
     * Relación con usuario de farmacia solicitante
     */
    public function usuarioSolicitante(): BelongsTo
    {
        return $this->belongsTo(UsuarioFarmacia::class, 'fk_id_usuario_farmacia', 'id_usuario_farmacia');
    }

    /**
     * Alias para usuarioSolicitante (compatibilidad con controller)
     */
    public function usuarioFarmacia(): BelongsTo
    {
        return $this->belongsTo(UsuarioFarmacia::class, 'fk_id_usuario_farmacia', 'id_usuario_farmacia');
    }
}
