<?php

namespace App\Services\Almacenes;

use App\Models\Almacen;
use App\Models\TipoAlmacen;
use Illuminate\Support\Facades\DB;

class AlmacenesServices
{
    /**
     * Obtener todos los almacenes con su tipo
     */
    public function getAll()
    {
        $almacenes = DB::table('ALMACEN.ALMACENES as a')
            ->leftJoin('ALMACEN.TIPOS_ALMACEN as t', 'a.fk_id_tipo', '=', 't.id_tipo_almacen')
            ->select(
                'a.id_almacen as id',
                'a.nombre_almacen as nombre',
                't.nombre_tipo as tipoAlmacen',
                'a.status as statusCode',
                DB::raw("CASE WHEN a.status = 'A' THEN 'Activo' ELSE 'Inactivo' END as status"),
                'a.fecha_creacion as fechaCreacion'
            )
            ->orderBy('a.fecha_creacion', 'desc')
            ->get()
            ->map(function ($almacen) {
                return [
                    'id' => (int)$almacen->id,
                    'nombre' => $almacen->nombre,
                    'tipoAlmacen' => $almacen->tipoalmacen ?? 'Sin tipo',
                    'status' => $almacen->status,
                    'statusCode' => $almacen->statuscode,
                    'fechaCreacion' => $almacen->fechacreacion,
                ];
            });

        return $almacenes;
    }

    /**
     * Obtener un almacén por ID
     */
    public function getById($id)
    {
        $almacen = Almacen::with('tipoAlmacen')->find($id);
        
        if (!$almacen) {
            return null;
        }

        return [
            'id' => $almacen->ID_ALMACEN,
            'nombre' => $almacen->NOMBRE_ALMACEN,
            'tipoAlmacen' => [
                'id' => $almacen->tipoAlmacen->ID_TIPO_ALMACEN ?? null,
                'nombre' => $almacen->tipoAlmacen->NOMBRE_TIPO ?? 'N/A',
            ],
            'tipoAlmacenNombre' => $almacen->tipoAlmacen->NOMBRE_TIPO ?? 'N/A',
            'status' => $almacen->STATUS === 'A' ? 'Activo' : 'Inactivo',
            'statusCode' => $almacen->STATUS,
            'fechaCreacion' => $almacen->FECHA_CREACION?->format('Y-m-d H:i:s'),
            'fechaModificacion' => $almacen->FECHA_MODIFICACION?->format('Y-m-d H:i:s'),
        ];
    }

    /**
     * Crear un nuevo almacén
     */
    public function create(array $data)
    {
        DB::beginTransaction();
        try {
            $almacen = Almacen::create([
                'NOMBRE_ALMACEN' => $data['nombre'],
                'FK_ID_TIPO' => $data['tipoId'],
                'STATUS' => $data['status'] ?? 'A',
                'FECHA_CREACION' => now(),
            ]);

            DB::commit();
            return $this->getById($almacen->ID_ALMACEN);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Actualizar un almacén
     */
    public function update($id, array $data)
    {
        DB::beginTransaction();
        try {
            $almacen = Almacen::find($id);
            
            if (!$almacen) {
                return null;
            }

            $almacen->update([
                'NOMBRE_ALMACEN' => $data['nombre'] ?? $almacen->NOMBRE_ALMACEN,
                'FK_ID_TIPO' => $data['tipoId'] ?? $almacen->FK_ID_TIPO,
                'STATUS' => $data['status'] ?? $almacen->STATUS,
                'FECHA_MODIFICACION' => now(),
            ]);

            DB::commit();
            return $this->getById($almacen->ID_ALMACEN);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Eliminar un almacén (soft delete cambiando status a 'I')
     */
    public function delete($id)
    {
        DB::beginTransaction();
        try {
            $almacen = Almacen::find($id);
            
            if (!$almacen) {
                return false;
            }

            $almacen->update([
                'STATUS' => 'I',
                'FECHA_MODIFICACION' => now(),
            ]);

            DB::commit();
            return true;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Obtener todos los tipos de almacén
     */
    public function getTiposAlmacen()
    {
        return TipoAlmacen::where('ESTATUS', 'A')
            ->orderBy('NOMBRE_TIPO')
            ->get()
            ->map(function ($tipo) {
                return [
                    'id' => $tipo->ID_TIPO_ALMACEN,
                    'nombre' => $tipo->NOMBRE_TIPO,
                    'descripcion' => $tipo->DESCRIPCION,
                ];
            });
    }
}
