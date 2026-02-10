<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo Proveedores
 * 
 * Representa un proveedor de insumos del almacén.
 * 
 * @property int $ID_PROVEEDOR
 * @property string $NOMBRE_PROVEEDOR
 * @property string|null $TELEFONO
 * @property int $FK_ID_TIPO_PROVEEDOR
 */
class Proveedores extends Model
{
    use HasFactory;

    /**
     * Conexión a la base de datos
     */
    protected $connection = 'oracle';

    /**
     * Nombre de la tabla
     */
    protected $table = 'ALMACEN.PROVEEDORES';

    /**
     * Clave primaria
     */
    protected $primaryKey = 'ID_PROVEEDOR';

    /**
     * Desactivar timestamps automáticos
     */
    public $timestamps = false;

    /**
     * Campos asignables masivamente
     */
    protected $fillable = [
        'ID_PROVEEDOR',
        'NOMBRE_PROVEEDOR',
        'TELEFONO',
        'FK_ID_TIPO_PROVEEDOR',
        'FECHA_REGISTRO',
        'FECHA_MODIFICACION',
    ];

    /**
     * Conversiones de tipo
     */
    protected $casts = [
        'FECHA_REGISTRO' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

    /**
     * Relación con el tipo de proveedor
     */
    public function tipoProveedor()
    {
        return $this->belongsTo(TiposProveedores::class, 'FK_ID_TIPO_PROVEEDOR', 'ID_TIPO_PROVEEDOR');
    }
}
