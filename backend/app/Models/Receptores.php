<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Receptores extends Model
{
    use HasFactory;
    protected $table = 'ALMACEN.RECEPTORES';
    protected $primaryKey = 'id_receptor';
    public $timestamps = false;

    protected $fillable = [
        'nombre_receptor',
        'status',
        'fecha_creacion',
    ];

    protected $casts = [
        'fecha_creacion' => 'datetime',
    ];

    
}
