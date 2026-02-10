<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo Choferes
 * 
 * Representa un chofer que puede realizar retiros de insumos.
 * 
 * @property int $ID_CHOFER
 * @property string $CEDULA
 * @property string $PRIMER_NOMBRE
 * @property string|null $SEGUNDO_NOMBRE
 * @property string $PRIMER_APELLIDO
 * @property string|null $SEGUNDO_APELLIDO
 * @property string $SEXO
 * @property string $TIPO_LICENCIA
 * @property string $STATUS
 */
class Choferes extends Model
{
    use HasFactory;

    /**
     * Conexión a la base de datos
     */
    protected $connection = 'oracle';
    
    /**
     * Nombre de la tabla
     */
    protected $table = 'ALMACEN.CHOFERES';
    
    /**
     * Clave primaria
     */
    protected $primaryKey = 'ID_CHOFER';
    
    /**
     * Desactivar timestamps automáticos
     */
    public $timestamps = false;
    public $incrementing = false;

    /**
     * Campos asignables masivamente
     */
    protected $fillable = [
        'ID_CHOFER',
        'CEDULA',
        'PRIMER_NOMBRE',
        'SEGUNDO_NOMBRE',
        'PRIMER_APELLIDO',
        'SEGUNDO_APELLIDO',
        'SEXO',
        'TIPO_LICENCIA',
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
     * Scope: Solo choferes activos
     */
    public function scopeActivos($query)
    {
        return $query->where('STATUS', 'A');
    }

    /**
     * Scope: Buscar por cédula
     */
    public function scopeByCedula($query, string $cedula)
    {
        return $query->where('CEDULA', $cedula);
    }

    /**
     * Obtener nombre completo
     */
    public function getNombreCompletoAttribute(): string
    {
        return trim("{$this->PRIMER_NOMBRE} {$this->SEGUNDO_NOMBRE} {$this->PRIMER_APELLIDO} {$this->SEGUNDO_APELLIDO}");
    }
}
