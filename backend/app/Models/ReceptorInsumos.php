<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Receptores;
use App\Models\Insumos;

class ReceptorInsumos extends Model
{
    use HasFactory;
    protected $table = 'ALMACEN.RECEPCION_INSUMOS';
    protected $primaryKey = 'id_recepcion';
    public $timestamps = false;

    protected $fillable = [
        'cantidad',
        'lote',
        'estado',
        'fk_id_receptor',
        'fk_id_insumo',
        'fecha_recepcion',
    ];

    protected $casts = [
        'fecha_recepcion' => 'datetime',
    ];

    public function receptor()
    {
        return $this->belongsTo(Receptores::class, 'fk_id_receptor', 'id_receptor');
    }

    public function insumo()
    {
        return $this->belongsTo(Insumos::class, 'fk_id_insumo', 'id_insumo');
    }

}
