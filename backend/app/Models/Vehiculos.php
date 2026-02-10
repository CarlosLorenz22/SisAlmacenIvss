<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo Vehiculos
 * 
 * Representa un vehículo registrado para transporte de insumos.
 * 
 * @property int $ID_VEHICULO
 * @property string $MATRICULA
 * @property string $TIPO_VEHICULO
 * @property float $CAPACIDAD_CARGA
 * @property string $STATUS
 */
class Vehiculos extends Model
{
    use HasFactory;

    /**
     * Conexión a la base de datos
     */
    protected $connection = 'oracle';
    
    /**
     * Nombre de la tabla
     */
    protected $table = 'ALMACEN.VEHICULOS';
    
    /**
     * Clave primaria
     */
    protected $primaryKey = 'ID_VEHICULO';
    
    /**
     * Desactivar timestamps automáticos
     */
    public $timestamps = false;

    /**
     * Campos asignables masivamente
     */
    protected $fillable = [
        'ID_VEHICULO',
        'MATRICULA',
        'TIPO_VEHICULO',
        'CAPACIDAD_CARGA',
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
     * Relación con los detalles del vehículo
     */
    public function detalles()
    {
        return $this->hasOne(DetallesVehiculo::class, 'FK_MATRICULA_VEHICULO', 'MATRICULA');
    }

    /**
     * Scope: Solo vehículos activos
     */
    public function scopeActivos($query)
    {
        return $query->where('STATUS', 'A');
    }

    /**
     * Scope: Buscar por matrícula (case-insensitive)
     */
    public function scopeByMatricula($query, string $matricula)
    {
        return $query->whereRaw('UPPER(MATRICULA) = UPPER(?)', [$matricula]);
    }
}
