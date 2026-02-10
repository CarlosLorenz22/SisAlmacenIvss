<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo para la tabla HISTORIAL_MOVIMIENTOS
 * 
 * Registra el historial permanente de todas las transferencias
 * de insumos entre almacenes que han sido completadas.
 */
class HistorialMovimiento extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'ALMACEN.HISTORIAL_MOVIMIENTOS';
    protected $primaryKey = 'id_historial';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'ID_HISTORIAL',
        'FK_ID_TRANSFERENCIA',
        'FK_ID_RETIRO',
        'FK_ALMACEN_ORIGEN',
        'FK_ALMACEN_DESTINO',
        'FK_ID_INSUMO',
        'CANTIDAD',
        'ESTADO',
        'FECHA_ENVIO',
        'FECHA_RECEPCION',
        'FECHA_APROBACION',
        'OBSERVACION_RECEPTOR',
        'NOTA_ENTREGA',
        'FECHA_CREACION',
    ];

    protected $casts = [
        'FECHA_ENVIO' => 'datetime',
        'FECHA_RECEPCION' => 'datetime',
        'FECHA_APROBACION' => 'datetime',
        'FECHA_CREACION' => 'datetime',
    ];

    /**
     * Relación: Historial pertenece a un Almacén de Origen
     */
    public function almacenOrigen()
    {
        return $this->belongsTo(Almacen::class, 'fk_almacen_origen', 'id_almacen');
    }

    /**
     * Relación: Historial pertenece a un Almacén de Destino
     */
    public function almacenDestino()
    {
        return $this->belongsTo(Almacen::class, 'fk_almacen_destino', 'id_almacen');
    }

    /**
     * Relación: Historial pertenece a un Insumo
     */
    public function insumo()
    {
        return $this->belongsTo(Insumos::class, 'fk_id_insumo', 'id_insumo');
    }

    /**
     * Relación: Historial pertenece a un Retiro
     */
    public function retiro()
    {
        return $this->belongsTo(Retiro::class, 'fk_id_retiro', 'id_movimiento_retiro');
    }

    /**
     * Scope: Por almacén (origen o destino)
     */
    public function scopeDeAlmacen($query, $almacenId)
    {
        return $query->where('FK_ALMACEN_ORIGEN', $almacenId)
                     ->orWhere('FK_ALMACEN_DESTINO', $almacenId);
    }

    /**
     * Scope: Enviadas desde un almacén
     */
    public function scopeEnviadasDesde($query, $almacenId)
    {
        return $query->where('FK_ALMACEN_ORIGEN', $almacenId);
    }

    /**
     * Scope: Recibidas en un almacén
     */
    public function scopeRecibidasEn($query, $almacenId)
    {
        return $query->where('FK_ALMACEN_DESTINO', $almacenId);
    }

    /**
     * Scope: Por estado
     */
    public function scopeConEstado($query, $estado)
    {
        return $query->where('ESTADO', $estado);
    }
}
