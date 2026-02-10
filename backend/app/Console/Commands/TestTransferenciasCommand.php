<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Almacenes\TransferenciasPendientes\TransferenciasPendientesController;

class TestTransferenciasCommand extends Command
{
    protected $signature = 'test:transferencias {--run=all : run "rechazo", "aprobar" or "all" }';
    protected $description = 'Ejecuta pruebas de rechazo y aprobación para transferencias (invoca controladores directamente).';

    public function handle()
    {
        $which = $this->option('run');

        if ($which === 'rechazo' || $which === 'all') {
            $this->info('Running rejection test...');
            $this->runRejectionTest();
        }

        if ($which === 'aprobar' || $which === 'all') {
            $this->info('Running approval test...');
            $this->runApprovalTest();
        }

        return 0;
    }

    protected function runRejectionTest()
    {
        $almacen_origen = 100;
        $insumo_id = 10001;
        $cantidad = 100;

        $invAntes = DB::selectOne('SELECT cantidad FROM ALMACEN.INVENTARIO_ALMACEN WHERE fk_id_almacen = ? AND fk_id_insumo = ?', [$almacen_origen, $insumo_id]);
        $this->info('Inventario origen ANTES: ' . ($invAntes->cantidad ?? 'NULL'));

        $retiroId = DB::selectOne('SELECT ALMACEN.SEQ_RETIRO.NEXTVAL as id FROM dual')->id;
        DB::statement('INSERT INTO ALMACEN.retiro (id_movimiento_retiro, cantidad, fecha_movimiento, observacion, nota_entrega, estado, fk_id_insumo, fk_id_proveedor, fk_institucion, fecha_creacion, fecha_modificacion) VALUES (?, ?, SYSDATE, ?, ?, ?, ?, NULL, ?, SYSDATE, SYSDATE)', [$retiroId, $cantidad, 'Retiro prueba rechazo', 'Nota prueba', 'COMPLETADO', $insumo_id, 4]);

        $transferenciaId = DB::selectOne('SELECT ALMACEN.SEQ_TRANSFERENCIAS_PENDIENTES.NEXTVAL as id FROM dual')->id;
        DB::statement("INSERT INTO ALMACEN.transferencias_pendientes (id_transferencia, fk_id_retiro, fk_almacen_origen, fk_almacen_destino, fk_id_insumo, cantidad, estado, fecha_envio, fecha_creacion, fecha_modificacion) VALUES (?, ?, ?, ?, ?, ?, 'EN_TRANSITO', SYSDATE, SYSDATE, SYSDATE)", [$transferenciaId, $retiroId, $almacen_origen, $almacen_origen, $insumo_id, $cantidad]);

        DB::statement('UPDATE ALMACEN.INVENTARIO_ALMACEN SET cantidad = NVL(cantidad,0) - ? WHERE fk_id_almacen = ? AND fk_id_insumo = ?', [$cantidad, $almacen_origen, $insumo_id]);

        $controller = new TransferenciasPendientesController();
        $request = \Illuminate\Http\Request::create("/fake", 'POST', ['observacion' => 'Rechazo test artisan']);
        $resp = $controller->rechazar($request, $transferenciaId);
        $this->info('Rejection result: ' . (is_object($resp) && method_exists($resp, 'getContent') ? $resp->getContent() : json_encode($resp)));

        $invFinal = DB::selectOne('SELECT cantidad FROM ALMACEN.INVENTARIO_ALMACEN WHERE fk_id_almacen = ? AND fk_id_insumo = ?', [$almacen_origen, $insumo_id]);
        $this->info('Inventario origen FINAL: ' . ($invFinal->cantidad ?? 'NULL'));
    }

    protected function runApprovalTest()
    {
        $almacen_origen = 100;
        $almacen_destino = 100;
        $insumo_id = 10001;
        $cantidad = 50;

        $invAntesOrigen = DB::selectOne('SELECT cantidad FROM ALMACEN.INVENTARIO_ALMACEN WHERE fk_id_almacen = ? AND fk_id_insumo = ?', [$almacen_origen, $insumo_id]);
        $invAntesDestino = DB::selectOne('SELECT cantidad FROM ALMACEN.INVENTARIO_ALMACEN WHERE fk_id_almacen = ? AND fk_id_insumo = ?', [$almacen_destino, $insumo_id]);

        $this->info('Inventario origen ANTES: ' . ($invAntesOrigen->cantidad ?? 'NULL'));
        $this->info('Inventario destino ANTES: ' . ($invAntesDestino->cantidad ?? 'NULL'));

        $retiroId = DB::selectOne('SELECT ALMACEN.SEQ_RETIRO.NEXTVAL as id FROM dual')->id;
        DB::statement('INSERT INTO ALMACEN.retiro (id_movimiento_retiro, cantidad, fecha_movimiento, observacion, nota_entrega, estado, fk_id_insumo, fk_id_proveedor, fk_institucion, fecha_creacion, fecha_modificacion) VALUES (?, ?, SYSDATE, ?, ?, ?, ?, NULL, ?, SYSDATE, SYSDATE)', [$retiroId, $cantidad, 'Retiro prueba aprobar', 'Nota prueba', 'COMPLETADO', $insumo_id, 4]);

        $transferenciaId = DB::selectOne('SELECT ALMACEN.SEQ_TRANSFERENCIAS_PENDIENTES.NEXTVAL as id FROM dual')->id;
        DB::statement("INSERT INTO ALMACEN.transferencias_pendientes (id_transferencia, fk_id_retiro, fk_almacen_origen, fk_almacen_destino, fk_id_insumo, cantidad, estado, fecha_envio, fecha_creacion, fecha_modificacion) VALUES (?, ?, ?, ?, ?, ?, 'EN_TRANSITO', SYSDATE, SYSDATE, SYSDATE)", [$transferenciaId, $retiroId, $almacen_origen, $almacen_destino, $insumo_id, $cantidad]);

        DB::statement('UPDATE ALMACEN.INVENTARIO_ALMACEN SET cantidad = NVL(cantidad,0) - ? WHERE fk_id_almacen = ? AND fk_id_insumo = ?', [$cantidad, $almacen_origen, $insumo_id]);

        $controller = new TransferenciasPendientesController();
        $request = \Illuminate\Http\Request::create("/fake", 'POST', ['observacion' => 'Aprobar test artisan']);
        $resp = $controller->aprobar($request, $transferenciaId);
        $this->info('Approval result: ' . (is_object($resp) && method_exists($resp, 'getContent') ? $resp->getContent() : json_encode($resp)));

        $invFinalDestino = DB::selectOne('SELECT cantidad FROM ALMACEN.INVENTARIO_ALMACEN WHERE fk_id_almacen = ? AND fk_id_insumo = ?', [$almacen_destino, $insumo_id]);
        $this->info('Inventario destino FINAL: ' . ($invFinalDestino->cantidad ?? 'NULL'));
    }
}
