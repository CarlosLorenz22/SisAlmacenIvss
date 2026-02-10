<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Almacen AS Almacenes;

class DetallesAlmacen extends Model
{
    use HasFactory;
    protected $table = 'ALMACEN.DETALLES_ALMACENES';
    protected $primaryKey = 'id_detalles';
    public $timestamps = false;

    protected $fillable = [
        'area_deposito',
        'nivel_piso',  
        'rack',
        'pasillo',  
        'fk_id_almacen',
        'fecha_creacion',
        'fecha_modificacion',
    ];

    protected $casts = [
        'fecha_creacion' => 'datetime',
        'fecha_modificacion' => 'datetime',
    ];

    public function almacen()
    {
        return $this->belongsTo(Almacenes::class, 'fk_id_almacen', 'id_almacen');
    }

}
