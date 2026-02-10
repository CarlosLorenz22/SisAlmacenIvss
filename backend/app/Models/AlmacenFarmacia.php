<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AlmacenFarmacia extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'ALMACENES_FARMACIA';
    protected $primaryKey = 'id_almacen_farmacia';
    public $timestamps = false;

    protected $fillable = [
        'nombre_almacen',
        'codigo_almacen',
        'descripcion',
        'capacidad',
        'status',
        'fecha_creacion',
        'fecha_modificacion',
        'fk_id_farmacia',
    ];

    protected $casts = [
        'id_almacen_farmacia' => 'integer',
        'fk_id_farmacia' => 'integer',
        'capacidad' => 'integer',
        'fecha_creacion' => 'datetime',
        'fecha_modificacion' => 'datetime',
    ];

    /**
     * Relación con farmacia
     */
    public function farmacia(): BelongsTo
    {
        return $this->belongsTo(Farmacia::class, 'fk_id_farmacia', 'id_farmacia');
    }
}
