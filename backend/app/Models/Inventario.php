<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Almacen;
use App\Models\DetallesAlmacen;
use App\Models\Insumos as Insumo;
use App\Models\Proveedores as Proveedor;

/**
 * Modelo para la tabla INVENTARIO
 * 
 * Gestiona el inventario de insumos en cada almacén,
 * incluyendo cantidades, lotes y fechas de vencimiento.
 */
class Inventario extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'ALMACEN.INVENTARIO_ALMACEN';
    protected $primaryKey = 'ID_INVENTARIO';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'ID_INVENTARIO',
        'CANTIDAD',
        'LOTE',
        'FECHA_VENCIMIENTO',
        'STATUS',
        'FK_ID_ALMACEN',
        'FK_ID_DETALLE_ALMACEN',
        'FK_ID_INSUMO',
        'FK_ID_PROVEEDOR',
        'FECHA_CREACION',
        'FECHA_MODIFICACION',
    ];

    protected $casts = [
        'FECHA_VENCIMIENTO' => 'date',
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

    /**
     * Relación: Inventario pertenece a un Almacén
     */
    public function almacen()
    {
        return $this->belongsTo(Almacen::class, 'FK_ID_ALMACEN', 'ID_ALMACEN');
    }

    /**
     * Relación: Inventario pertenece a un Detalle de Almacén
     */
    public function detalleAlmacen()
    {
        return $this->belongsTo(DetallesAlmacen::class, 'FK_ID_DETALLE_ALMACEN', 'ID_DETALLES');
    }

    /**
     * Relación: Inventario pertenece a un Insumo
     */
    public function insumo()
    {
        return $this->belongsTo(Insumo::class, 'FK_ID_INSUMO', 'ID_INSUMO');
    }

    /**
     * Relación: Inventario pertenece a un Proveedor
     */
    public function proveedor()
    {
        return $this->belongsTo(Proveedor::class, 'FK_ID_PROVEEDOR', 'ID_PROVEEDOR');
    }

    /**
     * Scope: Solo activos
     */
    public function scopeActivo($query)
    {
        return $query->where('STATUS', 'A');
    }

    /**
     * Scope: Por almacén
     */
    public function scopeDeAlmacen($query, $almacenId)
    {
        return $query->where('FK_ID_ALMACEN', $almacenId);
    }

    /**
     * Scope: Por insumo
     */
    public function scopeDeInsumo($query, $insumoId)
    {
        return $query->where('FK_ID_INSUMO', $insumoId);
    }

    /**
     * Scope: Próximos a vencer (30 días)
     */
    public function scopeProximosAVencer($query, $dias = 30)
    {
        return $query->where('FECHA_VENCIMIENTO', '<=', now()->addDays($dias))
                     ->where('FECHA_VENCIMIENTO', '>=', now());
    }
}
