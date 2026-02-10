<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo Insumos
 * 
 * Representa un insumo médico o material del almacén.
 * 
 * @property int $ID_INSUMO
 * @property string $NOMBRE_INSUMO
 * @property string $STATUS
 * @property string|null $FECHA_VENCIMIENTO
 * @property int $FK_ID_TIPO_INSUMO
 * @property int|null $FK_ID_ALMACEN Almacén al que pertenece (NULL = global)
 */
class Insumos extends Model
{
    use HasFactory;

    /**
     * Conexión a la base de datos
     */
    protected $connection = 'oracle';

    /**
     * Nombre de la tabla
     */
    protected $table = 'ALMACEN.INSUMOS';

    /**
     * Clave primaria (lowercase para Oracle)
     */
    protected $primaryKey = 'id_insumo';

    /**
     * Desactivar timestamps automáticos
     */
    public $timestamps = false;

    /**
     * Campos asignables masivamente
     */
    protected $fillable = [
        'ID_INSUMO',
        'NOMBRE_INSUMO',
        'STATUS',
        'FECHA_VENCIMIENTO',
        'FK_ID_TIPO_INSUMO',
        'FK_ID_ALMACEN',
        'FECHA_CREACION',
    ];

    /**
     * Conversiones de tipo
     */
    protected $casts = [
        'FECHA_VENCIMIENTO' => 'datetime',
        'FECHA_CREACION' => 'datetime',
    ];

    /**
     * Relación con el tipo de insumo
     */
    public function tipoInsumo()
    {
        return $this->belongsTo(TiposInsumos::class, 'fk_id_tipo_insumo', 'id_tipo_insumo');
    }

    /**
     * Scope: Solo insumos activos
     */
    public function scopeActivos($query)
    {
        return $query->where('STATUS', 'A');
    }
}
