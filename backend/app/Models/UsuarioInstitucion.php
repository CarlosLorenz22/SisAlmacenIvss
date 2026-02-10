<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UsuarioInstitucion extends Model
{
    protected $connection = 'oracle';
    protected $table = 'SECURITY.USUARIOS_ALMACEN_INSTITUCION';
    protected $primaryKey = 'ID_USUARIO_INSTITUCION';
    public $timestamps = false;

    protected $fillable = [
        'CEDULA',
        'NOMBRE_USUARIO',
        'EMAIL',
        'PASSWORD',
        'STATUS',
        'FECHA_CREACION',
        'FECHA_MODIFICACION',
        'FK_ID_ROL',
        'FK_ID_INSTITUCION'
    ];

    protected $hidden = [
        'PASSWORD'
    ];

    protected $casts = [
        'ID_USUARIO_INSTITUCION' => 'integer',
        'FK_ID_ROL' => 'integer',
        'FK_ID_INSTITUCION' => 'integer',
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime'
    ];

    /**
     * Relación con roles
     */
    public function rol(): BelongsTo
    {
        return $this->belongsTo(
            RolesUsuarios::class,
            'FK_ID_ROL',
            'ID_ROL'
        );
    }

    /**
     * Relación con instituciones
     */
    public function institucion(): BelongsTo
    {
        return $this->belongsTo(
            Instituciones::class,
            'FK_ID_INSTITUCION',
            'ID_INSTITUCION'
        );
    }
}
