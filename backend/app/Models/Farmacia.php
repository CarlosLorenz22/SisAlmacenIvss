<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Farmacia extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'FARMACIAS';
    protected $primaryKey = 'id_farmacia';
    public $timestamps = false;

    protected $fillable = [
        'nombre_farmacia',
        'codigo_farmacia',
        'direccion',
        'telefono',
        'email',
        'responsable',
        'status',
        'fecha_creacion',
        'fecha_modificacion',
        'fk_id_institucion',
    ];

    protected $casts = [
        'id_farmacia' => 'integer',
        'fk_id_institucion' => 'integer',
        'fecha_creacion' => 'datetime',
        'fecha_modificacion' => 'datetime',
    ];

    /**
     * Relación con institución (una farmacia pertenece a una institución)
     */
    public function institucion(): BelongsTo
    {
        return $this->belongsTo(Instituciones::class, 'fk_id_institucion', 'id_institucion');
    }

    /**
     * Relación con almacenes de farmacia
     */
    public function almacenes(): HasMany
    {
        return $this->hasMany(AlmacenFarmacia::class, 'fk_id_farmacia', 'id_farmacia');
    }

    /**
     * Relación con usuarios de farmacia
     */
    public function usuarios(): HasMany
    {
        return $this->hasMany(UsuarioFarmacia::class, 'fk_id_farmacia', 'id_farmacia');
    }

    /**
     * Relación con salidas de farmacia
     */
    public function salidas(): HasMany
    {
        return $this->hasMany(SalidaFarmacia::class, 'fk_id_farmacia', 'id_farmacia');
    }
}
