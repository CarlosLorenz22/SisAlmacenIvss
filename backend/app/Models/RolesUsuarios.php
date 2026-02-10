<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RolesUsuarios extends Model
{
    use HasFactory;
    
    protected $connection = 'oracle';
    protected $table = 'SECURITY.USUARIO_ALMACEN_ROLES';
    protected $primaryKey = 'id_rol';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'ID_ROL',
        'NOMBRE_ROL',
        'DESCRIPCION',
        'ESTATUS',
        'FECHA_CREACION',
        'FECHA_MODIFICACION'
    ];

    protected $casts = [
        'id_rol' => 'integer',
        'ID_ROL' => 'integer',
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

}
