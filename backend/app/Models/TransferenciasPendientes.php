<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo para la tabla TRANSFERENCIAS_PENDIENTES
 * 
 * Representa las transferencias de insumos entre almacenes
 * que están pendientes de aprobación/recepción.
 */
class TransferenciasPendientes extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'ALMACEN.TRANSFERENCIAS_PENDIENTES';
    protected $primaryKey = 'ID_TRANSFERENCIA';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'ID_TRANSFERENCIA',
        'FK_ID_RETIRO',
        'FK_ALMACEN_ORIGEN',
        'FK_ALMACEN_DESTINO',
        'FK_ID_INSUMO',
        'CANTIDAD',
        'LOTE',
        'FECHA_VENCIMIENTO',
        'ESTADO',
        'FECHA_ENVIO',
        'FECHA_RECEPCION',
        'OBSERVACION_RECEPTOR',
        'FECHA_CREACION',
        'FECHA_MODIFICACION',
    ];

    protected $casts = [
        'ID_TRANSFERENCIA' => 'integer',
        'FK_ID_RETIRO' => 'integer',
        'FK_ALMACEN_ORIGEN' => 'integer',
        'FK_ALMACEN_DESTINO' => 'integer',
        'FK_ID_INSUMO' => 'integer',
        'FECHA_VENCIMIENTO' => 'date',
        'FECHA_ENVIO' => 'datetime',
        'FECHA_RECEPCION' => 'datetime',
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

    /**
     * Relación: Pertenece a un Retiro
     */
    public function retiro()
    {
        return $this->belongsTo(Retiro::class, 'FK_ID_RETIRO', 'ID_MOVIMIENTO_RETIRO');
    }

    /**
     * Relación: Pertenece a un Almacén de Origen
     */
    public function almacenOrigen()
    {
        return $this->belongsTo(Almacen::class, 'FK_ALMACEN_ORIGEN', 'ID_ALMACEN');
    }

    /**
     * Relación: Pertenece a un Almacén de Destino
     */
    public function almacenDestino()
    {
        return $this->belongsTo(Almacen::class, 'FK_ALMACEN_DESTINO', 'ID_ALMACEN');
    }

    /**
     * Relación: Pertenece a un Insumo
     */
    public function insumo()
    {
        return $this->belongsTo(Insumos::class, 'FK_ID_INSUMO', 'ID_INSUMO');
    }

    /**
     * Scope: Por estado
     */
    public function scopeConEstado($query, $estado)
    {
        return $query->where('ESTADO', $estado);
    }

    /**
     * Scope: Pendientes
     */
    public function scopePendientes($query)
    {
        return $query->where('ESTADO', 'PENDIENTE');
    }

    /**
     * Scope: Por almacén origen
     */
    public function scopeDesde($query, $almacenId)
    {
        return $query->where('FK_ALMACEN_ORIGEN', $almacenId);
    }

    /**
     * Scope: Por almacén destino
     */
    public function scopeHacia($query, $almacenId)
    {
        return $query->where('FK_ALMACEN_DESTINO', $almacenId);
    }
}
