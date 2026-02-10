<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Instituciones extends Model
{
    use HasFactory;
    
    protected $connection = 'oracle';
    protected $table = 'ALMACEN.INSTITUCIONES_ALMACEN';
    protected $primaryKey = 'id_institucion';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'ID_INSTITUCION',
        'NOMBRE_INSTITUCION',
        'TIPO_INSTITUCION',
        'DIRECCION',
        'TELEFONO',
        'EMAIL',
        'STATUS',
        'FECHA_CREACION',
        'FECHA_MODIFICACION',
    ];

    protected $casts = [
        'ID_INSTITUCION' => 'integer',
        'id_institucion' => 'integer',
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

    /**
     * Relación con almacenes
     */
    public function almacenes(): HasMany
    {
        return $this->hasMany(Almacen::class, 'FK_ID_INSTITUCION', 'ID_INSTITUCION');
    }

    /**
     * Relación con retiros
     */
    public function retiros(): HasMany
    {
        return $this->hasMany(Retiro::class, 'FK_ID_INSTITUCION', 'ID_INSTITUCION');
    }

    /**
     * Relación con usuarios de institución
     */
    public function usuarios(): HasMany
    {
        return $this->hasMany(UsuarioInstitucion::class, 'fk_id_institucion', 'id_institucion');
    }

    /**
     * Relación con farmacias
     */
    public function farmacias(): HasMany
    {
        return $this->hasMany(Farmacia::class, 'fk_id_institucion', 'id_institucion');
    }
}
