<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Modelo para la tabla ALMACENES
 * 
 * Representa un almacén donde se almacenan insumos.
 */
class Almacen extends Model
{
    protected $connection = 'oracle';
    protected $table = 'ALMACEN.ALMACENES';
    protected $primaryKey = 'id_almacen';
    public $timestamps = false;
    public $incrementing = false;

    // DEFINIR COLUMNAS ASIGNABLES
    protected $fillable = [
        'ID_ALMACEN',
        'NOMBRE_ALMACEN',
        'STATUS',
        'FECHA_CREACION',
        'FECHA_MODIFICACION',
        'FK_ID_TIPO',
        'FK_ID_INSTITUCION'
    ];

    // DEFINIR TIPOS DE DATOS DE LAS COLUMNAS
    protected $casts = [
        'ID_ALMACEN' => 'integer',
        'id_almacen' => 'integer',
        'FK_ID_TIPO' => 'integer',
        'fk_id_tipo' => 'integer',
        'FK_ID_INSTITUCION' => 'integer',
        'fk_id_institucion' => 'integer',
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

    // Accessors para normalizar nombres de columnas
    public function getFkIdTipoAttribute()
    {
        return $this->attributes['fk_id_tipo'] ?? $this->attributes['FK_ID_TIPO'] ?? null;
    }

    public function getFkIdInstitucionAttribute()
    {
        return $this->attributes['fk_id_institucion'] ?? $this->attributes['FK_ID_INSTITUCION'] ?? null;
    }

    // VALORES POR DEFECTO
    protected $attributes = [
        'STATUS' => 'A',
    ];

    // RELACIÓN CON EL MODELO TIPOALMACEN
    public function tipoAlmacen()
    {
        return $this->belongsTo(TipoAlmacen::class, 'fk_id_tipo', 'id_tipo_almacen');
    }

    // RELACIÓN CON INSTITUCIONES
    public function institucion()
    {
        return $this->belongsTo(Instituciones::class, 'fk_id_institucion', 'id_institucion');
    }

    /**
     * Scope: Solo activos
     */
    public function scopeActivo($query)
    {
        return $query->where('STATUS', 'A');
    }
}
