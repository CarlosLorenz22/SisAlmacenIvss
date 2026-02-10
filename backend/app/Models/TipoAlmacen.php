<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TipoAlmacen extends Model
{
    protected $connection = 'oracle';
    protected $table = 'ALMACEN.TIPOS_ALMACEN';
    protected $primaryKey = 'id_tipo_almacen';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'ID_TIPO_ALMACEN',
        'NOMBRE_TIPO',
        'DESCRIPCION',
        'ESTATUS',
        'FECHA_CREACION',
        'FECHA_MODIFICACION'
    ];

    protected $casts = [
        'ID_TIPO_ALMACEN' => 'integer',
        'id_tipo_almacen' => 'integer',
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

    public function almacenes()
    {
        return $this->hasMany(Almacen::class, 'FK_ID_TIPO', 'ID_TIPO_ALMACEN');
    }
}
