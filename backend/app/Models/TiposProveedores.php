<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo TiposProveedores
 * 
 * Representa los diferentes tipos/categorías de proveedores.
 * 
 * @property int $ID_TIPO_PROVEEDOR
 * @property string $NOMBRE_PROVEEDOR
 * @property string $STATUS
 */
class TiposProveedores extends Model
{
    use HasFactory;

    /**
     * Conexión a la base de datos
     */
    protected $connection = 'oracle';

    /**
     * Nombre de la tabla
     */
    protected $table = 'ALMACEN.TIPOS_PROVEEDORES';

    /**
     * Clave primaria
     */
    protected $primaryKey = 'ID_TIPO_PROVEEDOR';

    /**
     * Desactivar timestamps automáticos
     */
    public $timestamps = false;

    /**
     * Campos asignables masivamente
     */
    protected $fillable = [
        'ID_TIPO_PROVEEDOR',
        'NOMBRE_PROVEEDOR',
        'STATUS',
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
     * Relación: Proveedores de este tipo
     */
    public function proveedores()
    {
        return $this->hasMany(Proveedores::class, 'FK_ID_TIPO_PROVEEDOR', 'ID_TIPO_PROVEEDOR');
    }
}
