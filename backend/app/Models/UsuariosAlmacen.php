<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\RolesUsuarios as Roles;
use App\Models\Almacen as Almacenes;

class UsuariosAlmacen extends Model
{
    use HasFactory;

    // Definir el nombre de la tabla asociada al modelo
    protected $connection = 'oracle';
    protected $table = 'SECURITY.USUARIOS_ALMACEN';
    protected $primaryKey = 'ID_USUARIO';
    public $timestamps = false;

    protected $fillable = [
        'ID_USUARIO',
        'CEDULA',
        'NOMBRE_USUARIO',
        'EMAIL',
        'CLAVE',
        'STATUS',
        'FK_ID_ROL',
        'FK_ID_ALMACEN',
        'FECHA_CREACION',
        'FECHA_MODIFICACION',
    ];

    protected $casts = [
        'FECHA_CREACION' => 'datetime',
        'FECHA_MODIFICACION' => 'datetime',
    ];

    // Ocultar la contraseña
    protected $hidden = [
        'CLAVE',
    ];

    // Agregar las relaciones al array de datos
    protected $appends = [];

    // Relaciones con otros modelos

    public function rol()
    {
        return $this->belongsTo(Roles::class, 'fk_id_rol', 'id_rol');
    }

    public function almacen()
    {
        return $this->belongsTo(Almacenes::class, 'fk_id_almacen', 'id_almacen');
    }

    // Serializar correctamente las relaciones
    public function toArray()
    {
        $array = parent::toArray();
        
        // Oracle devuelve las columnas en minúsculas cuando se usa con PDO
        // Mapear correctamente independientemente del case
        $idUsuario = $this->getAttribute('ID_USUARIO') ?? $this->getAttribute('id_usuario');
        $cedula = $this->getAttribute('CEDULA') ?? $this->getAttribute('cedula');
        $nombreUsuario = $this->getAttribute('NOMBRE_USUARIO') ?? $this->getAttribute('nombre_usuario');
        $email = $this->getAttribute('EMAIL') ?? $this->getAttribute('email');
        $status = $this->getAttribute('STATUS') ?? $this->getAttribute('status');
        $fkIdRol = $this->getAttribute('FK_ID_ROL') ?? $this->getAttribute('fk_id_rol');
        $fkIdAlmacen = $this->getAttribute('FK_ID_ALMACEN') ?? $this->getAttribute('fk_id_almacen');
        $fechaCreacion = $this->getAttribute('FECHA_CREACION') ?? $this->getAttribute('fecha_creacion');
        $fechaModificacion = $this->getAttribute('FECHA_MODIFICACION') ?? $this->getAttribute('fecha_modificacion');
        
        // Convertir columnas a snake_case para el frontend
        $mapped = [
            'id_usuario' => $idUsuario,
            'cedula' => $cedula,
            'nombre_usuario' => $nombreUsuario,
            'email' => $email,
            'status' => $status,
            'fk_id_rol' => $fkIdRol,
            'fk_id_almacen' => $fkIdAlmacen,
            'fecha_creacion' => $fechaCreacion,
            'fecha_modificacion' => $fechaModificacion,
        ];

        // Agregar relaciones si están cargadas
        if ($this->relationLoaded('rol') && $this->rol) {
            $rolIdRol = $this->rol->getAttribute('ID_ROL') ?? $this->rol->getAttribute('id_rol');
            $rolNombre = $this->rol->getAttribute('NOMBRE_ROL') ?? $this->rol->getAttribute('nombre_rol');
            $mapped['rol'] = [
                'id_rol' => $rolIdRol,
                'nombre_rol' => $rolNombre,
            ];
        }

        if ($this->relationLoaded('almacen') && $this->almacen) {
            $almacenId = $this->almacen->getAttribute('ID_ALMACEN') ?? $this->almacen->getAttribute('id_almacen');
            $almacenNombre = $this->almacen->getAttribute('NOMBRE_ALMACEN') ?? $this->almacen->getAttribute('nombre_almacen');
            $mapped['almacen'] = [
                'id_almacen' => $almacenId,
                'nombre_almacen' => $almacenNombre,
            ];
        }

        return $mapped;
    }
}
