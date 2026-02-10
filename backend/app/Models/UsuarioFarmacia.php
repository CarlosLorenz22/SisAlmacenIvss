<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UsuarioFarmacia extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'SECURITY.USUARIOS_FARMACIA_ALMACEN';
    protected $primaryKey = 'id_usuario_farmacia';
    public $timestamps = false;

    protected $fillable = [
        'cedula',
        'nombre_usuario',
        'email',
        'password',
        'status',
        'fecha_creacion',
        'fecha_modificacion',
        'fk_id_rol',
        'fk_id_farmacia',
    ];

    protected $hidden = [
        'password',
    ];

    protected $casts = [
        'id_usuario_farmacia' => 'integer',
        'fk_id_rol' => 'integer',
        'fk_id_farmacia' => 'integer',
        'fecha_creacion' => 'datetime',
        'fecha_modificacion' => 'datetime',
    ];

    /**
     * Relación con rol
     */
    public function rol(): BelongsTo
    {
        return $this->belongsTo(RolesUsuarios::class, 'fk_id_rol', 'id_rol');
    }

    /**
     * Relación con farmacia
     */
    public function farmacia(): BelongsTo
    {
        return $this->belongsTo(Farmacia::class, 'fk_id_farmacia', 'id_farmacia');
    }
}
