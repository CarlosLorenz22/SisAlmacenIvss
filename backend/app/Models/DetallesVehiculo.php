<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo para la tabla DETALLES_VEHICULOS
 * 
 * Contiene información técnica detallada de los vehículos
 * como marca, modelo, año, motor, serial, chasis, etc.
 */
class DetallesVehiculo extends Model
{
    use HasFactory;

    protected $connection = 'oracle';
    protected $table = 'ALMACEN.DETALLES_VEHICULOS';
    protected $primaryKey = 'ID_DETALLE_VEHICULO';
    public $incrementing = false;
    
    const CREATED_AT = 'FECHA_CREACION';
    const UPDATED_AT = 'FECHA_ACTUALIZACION';

    protected $fillable = [
        'ID_DETALLE_VEHICULO',
        'FK_MATRICULA_VEHICULO',
        'MARCA',
        'MODELO',
        'ANIO',
        'COLOR',
        'NUMERO_MOTOR',
        'NUMERO_SERIAL',
        'NUMERO_CHASIS',
        'KILOMETRAJE',
        'COMBUSTIBLE',
        'NUMERO_PUERTAS',
        'NUMERO_ASIENTOS',
        'OBSERVACIONES',
        'STATUS'
    ];

    protected $casts = [
        'ANIO' => 'integer',
        'KILOMETRAJE' => 'decimal:2',
        'NUMERO_PUERTAS' => 'integer',
        'NUMERO_ASIENTOS' => 'integer',
    ];

    /**
     * Relación: Detalle pertenece a un Vehículo
     */
    public function vehiculo()
    {
        return $this->belongsTo(Vehiculos::class, 'FK_MATRICULA_VEHICULO', 'MATRICULA');
    }

    /**
     * Scope: Solo activos
     */
    public function scopeActivo($query)
    {
        return $query->where('STATUS', 'A');
    }

    /**
     * Scope: Por matrícula
     */
    public function scopeDeVehiculo($query, $matricula)
    {
        return $query->where('FK_MATRICULA_VEHICULO', $matricula);
    }

    /**
     * Scope: Por marca
     */
    public function scopeDeMarca($query, $marca)
    {
        return $query->where('MARCA', 'like', "%{$marca}%");
    }

    /**
     * Scope: Por año
     */
    public function scopeDeAnio($query, $anio)
    {
        return $query->where('ANIO', $anio);
    }
}
