<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Insumos;
use App\Models\Proveedores;
use App\Models\Instituciones;
use App\Models\Vehiculos;
use App\Models\Ciudadano;
use App\Models\Choferes;

/**
 * Modelo para la tabla RETIRO
 * 
 * Representa un movimiento de retiro de insumos del almacén.
 */
class Retiro extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'ALMACEN.RETIRO';
    protected $primaryKey = 'id_movimiento_retiro';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'ID_MOVIMIENTO_RETIRO',
        'CANTIDAD',
        'FECHA_MOVIMIENTO',
        'OBSERVACION',
        'NOTA_ENTREGA',
        'ESTADO',
        'FK_ID_INSUMO',
        'FK_ID_PROVEEDOR',
        'FK_ID_CIUDADANO',
        'FK_ID_INSTITUCION',
        'VA_A_CENTRO',
        'FK_ID_CHOFER',
        'FK_ID_VEHICULO',
        'FECHA_CREACION',
        'FECHA_MODIFICACION',
    ];

    protected $casts = [
        'ID_MOVIMIENTO_RETIRO' => 'integer',
        'FK_ID_INSUMO' => 'integer',
        'FK_ID_PROVEEDOR' => 'integer',
        'FK_ID_INSTITUCION' => 'integer',
        'FK_ID_CHOFER' => 'integer',
        'FK_ID_VEHICULO' => 'integer',
        'FECHA_MOVIMIENTO' => 'datetime',
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
        'VA_A_CENTRO' => 'boolean',
    ];

    /**
     * Relación: Pertenece a un Insumo
     */
    public function insumo()
    {
        return $this->belongsTo(Insumos::class, 'fk_id_insumo', 'id_insumo');
    }

    /**
     * Relación: Pertenece a un Proveedor
     */
    public function proveedor()
    {
        return $this->belongsTo(Proveedores::class, 'fk_id_proveedor', 'id_proveedor');
    }

    /**
     * Relación: Pertenece a un Ciudadano
     */
    public function ciudadano()
    {
        return $this->belongsTo(Ciudadano::class, 'fk_id_ciudadano', 'id_ciudadano');
    }

    /**
     * Relación: Pertenece a una Institución
     */
    public function institucion()
    {
        return $this->belongsTo(Instituciones::class, 'fk_id_institucion', 'id_institucion');
    }

    /**
     * Relación: Pertenece a un Chofer
     */
    public function chofer()
    {
        return $this->belongsTo(Choferes::class, 'fk_id_chofer', 'id_chofer');
    }

    /**
     * Relación: Pertenece a un Vehículo
     */
    public function vehiculo()
    {
        return $this->belongsTo(Vehiculos::class, 'fk_id_vehiculo', 'id_vehiculo');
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
}
