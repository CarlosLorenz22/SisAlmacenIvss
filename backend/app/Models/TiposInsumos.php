<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo TiposInsumos
 * 
 * Representa las categorías o tipos de insumos.
 * 
 * @property int $ID_TIPO_INSUMO
 * @property string $DESCRIPCION_TIPO
 * @property string $ESTATUS
 */
class TiposInsumos extends Model
{
    use HasFactory;

    /**
     * Conexión a la base de datos
     */
    protected $connection = 'oracle';

    /**
     * Nombre de la tabla
     */
    protected $table = 'ALMACEN.TIPOS_INSUMOS';

    /**
     * Clave primaria (lowercase para Oracle)
     */
    protected $primaryKey = 'id_tipo_insumo';

    /**
     * Desactivar timestamps automáticos
     */
    public $timestamps = false;

    /**
     * Campos asignables masivamente
     */
    protected $fillable = [
        'ID_TIPO_INSUMO',
        'DESCRIPCION_TIPO',
        'ESTATUS',
        'FECHA_CREACION',
        'FECHA_MODIFICACION',
    ];

    /**
     * Conversiones de tipo
     */
    protected $casts = [
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

    /**
     * Relación: Insumos de este tipo
     */
    public function insumos()
    {
        return $this->hasMany(Insumos::class, 'FK_ID_TIPO_INSUMO', 'ID_TIPO_INSUMO');
    }

    /**
     * Scope: Solo tipos activos
     */
    public function scopeActivos($query)
    {
        return $query->where('ESTATUS', 'A');
    }
}
