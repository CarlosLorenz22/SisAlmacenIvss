<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Crear secuencia para IDs
        DB::statement("
            CREATE SEQUENCE ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS 
            START WITH 1 
            INCREMENT BY 1 
            NOCACHE 
            NOCYCLE
        ");

        DB::statement("
            CREATE TABLE ALMACEN.HISTORIAL_MOVIMIENTOS (
                ID_HISTORIAL NUMBER(19) NOT NULL,
                FK_ID_TRANSFERENCIA NUMBER,
                FK_ID_RETIRO NUMBER,
                FK_ALMACEN_ORIGEN NUMBER NOT NULL,
                FK_ALMACEN_DESTINO NUMBER,
                FK_ID_INSUMO NUMBER NOT NULL,
                CANTIDAD NUMBER(10,2) NOT NULL,
                TIPO_MOVIMIENTO VARCHAR2(20) NOT NULL CHECK (TIPO_MOVIMIENTO IN ('ENVIADA', 'RECIBIDA')),
                ESTADO VARCHAR2(20) NOT NULL CHECK (ESTADO IN ('APROBADA', 'RECHAZADA')),
                FECHA_ENVIO TIMESTAMP,
                FECHA_RECEPCION TIMESTAMP,
                FECHA_APROBACION TIMESTAMP DEFAULT SYSTIMESTAMP,
                OBSERVACION_RECEPTOR CLOB,
                NOTA_ENTREGA CLOB,
                FECHA_CREACION TIMESTAMP DEFAULT SYSTIMESTAMP,
                FECHA_MODIFICACION TIMESTAMP,
                CONSTRAINT PK_HISTORIAL_MOVIMIENTOS PRIMARY KEY (ID_HISTORIAL),
                CONSTRAINT FK_HIST_RETIRO FOREIGN KEY (FK_ID_RETIRO) 
                    REFERENCES ALMACEN.RETIRO(ID_MOVIMIENTO_RETIRO) ON DELETE CASCADE,
                CONSTRAINT FK_HIST_ALMACEN_ORIGEN FOREIGN KEY (FK_ALMACEN_ORIGEN) 
                    REFERENCES ALMACEN.ALMACENES(ID_ALMACEN),
                CONSTRAINT FK_HIST_ALMACEN_DESTINO FOREIGN KEY (FK_ALMACEN_DESTINO) 
                    REFERENCES ALMACEN.ALMACENES(ID_ALMACEN),
                CONSTRAINT FK_HIST_INSUMO FOREIGN KEY (FK_ID_INSUMO) 
                    REFERENCES ALMACEN.INSUMOS(ID_INSUMO)
            )
        ");

        // Nota: FK_ID_TRANSFERENCIA no tiene constraint FK porque la transferencia
        // se elimina de PENDIENTES cuando se aprueba/rechaza. El ID se guarda solo como referencia.

        // Crear índices para mejorar rendimiento
        DB::statement('CREATE INDEX IDX_HIST_FK_ALMACEN_ORIGEN ON ALMACEN.HISTORIAL_MOVIMIENTOS(FK_ALMACEN_ORIGEN)');
        DB::statement('CREATE INDEX IDX_HIST_FK_ALMACEN_DESTINO ON ALMACEN.HISTORIAL_MOVIMIENTOS(FK_ALMACEN_DESTINO)');
        DB::statement('CREATE INDEX IDX_HIST_TIPO_FECHA ON ALMACEN.HISTORIAL_MOVIMIENTOS(TIPO_MOVIMIENTO, FECHA_APROBACION)');
        DB::statement('CREATE INDEX IDX_HIST_ESTADO ON ALMACEN.HISTORIAL_MOVIMIENTOS(ESTADO)');

        // Comentarios para documentar la tabla
        DB::statement("COMMENT ON TABLE ALMACEN.HISTORIAL_MOVIMIENTOS IS 'Historial permanente de movimientos aprobados o rechazados'");
        DB::statement("COMMENT ON COLUMN ALMACEN.HISTORIAL_MOVIMIENTOS.TIPO_MOVIMIENTO IS 'ENVIADA o RECIBIDA desde la perspectiva del almacén de origen'");
        DB::statement("COMMENT ON COLUMN ALMACEN.HISTORIAL_MOVIMIENTOS.FK_ID_TRANSFERENCIA IS 'ID de la transferencia original (sin FK constraint porque la transferencia se elimina de PENDIENTES)'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('DROP TABLE ALMACEN.HISTORIAL_MOVIMIENTOS CASCADE CONSTRAINTS');
        try {
            DB::statement('DROP SEQUENCE ALMACEN.SEQ_HISTORIAL_MOVIMIENTOS');
        } catch (\Exception $e) {}
    }
};
