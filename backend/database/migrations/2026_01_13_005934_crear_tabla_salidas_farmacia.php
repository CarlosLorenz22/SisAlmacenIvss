<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tabla SALIDAS_FARMACIA - Registro de salida de insumos de institución a farmacia
     * Similar a RETIRO pero adaptado: sin chofer/vehículo, con validación de usuario_farmacia
     */
    public function up(): void
    {
        // Crear tabla SALIDAS_FARMACIA
        DB::statement("
            CREATE TABLE ALMACEN.SALIDAS_FARMACIA (
                ID_SALIDA_FARMACIA NUMBER(19) PRIMARY KEY,
                CANTIDAD NUMBER(18,2) NOT NULL,
                FECHA_SALIDA DATE DEFAULT SYSDATE,
                OBSERVACION VARCHAR2(500),
                NOTA_ENTREGA VARCHAR2(500),
                NOTA_RECEPCION VARCHAR2(500),
                LOTE VARCHAR2(100),
                FECHA_VENCIMIENTO DATE,
                FK_ID_INVENTARIO_ORIGEN NUMBER,
                ESTADO VARCHAR2(20) DEFAULT 'PENDIENTE',
                FECHA_CREACION DATE DEFAULT SYSDATE,
                FECHA_MODIFICACION DATE,
                FK_ID_INSUMO NUMBER(19) NOT NULL,
                FK_ID_INSTITUCION NUMBER(19) NOT NULL,
                FK_ID_FARMACIA NUMBER(19) NOT NULL,
                CEDULA_SOLICITANTE VARCHAR2(20) NOT NULL,
                FK_ID_USUARIO_FARMACIA NUMBER(19),
                CONSTRAINT CHK_ESTADO_SALIDA_FARM CHECK (ESTADO IN ('PENDIENTE', 'APROBADA', 'RECHAZADA', 'ENTREGADA'))
            )
        ");

        // Crear foreign keys DESPUÉS
        try {
            DB::statement("ALTER TABLE ALMACEN.SALIDAS_FARMACIA ADD CONSTRAINT FK_SALIDA_FARM_INSUMO FOREIGN KEY (FK_ID_INSUMO) REFERENCES ALMACEN.INSUMOS(ID_INSUMO)");
            DB::statement("ALTER TABLE ALMACEN.SALIDAS_FARMACIA ADD CONSTRAINT FK_SALIDA_FARM_INSTITUCION FOREIGN KEY (FK_ID_INSTITUCION) REFERENCES ALMACEN.INSTITUCIONES_ALMACEN(ID_INSTITUCION)");
            DB::statement("ALTER TABLE ALMACEN.SALIDAS_FARMACIA ADD CONSTRAINT FK_SALIDA_FARM_FARMACIA FOREIGN KEY (FK_ID_FARMACIA) REFERENCES ALMACEN.FARMACIAS(ID_FARMACIA)");
            DB::statement("ALTER TABLE ALMACEN.SALIDAS_FARMACIA ADD CONSTRAINT FK_SALIDA_FARM_USUARIO FOREIGN KEY (FK_ID_USUARIO_FARMACIA) REFERENCES SECURITY.USUARIOS_FARMACIA_ALMACEN(ID_USUARIO_FARMACIA)");
        } catch (\Exception $e) {
            // Si fallan por permisos, continuar
        }

        // Crear secuencia para IDs
        DB::statement("
            CREATE SEQUENCE ALMACEN.SEQ_SALIDAS_FARMACIA
            START WITH 1
            INCREMENT BY 1
            NOCACHE
            NOCYCLE
        ");

        // Crear índices
        DB::statement("CREATE INDEX IDX_SALIDA_FARM_ESTADO ON ALMACEN.SALIDAS_FARMACIA(ESTADO)");
        DB::statement("CREATE INDEX IDX_SALIDA_FARM_FECHA ON ALMACEN.SALIDAS_FARMACIA(FECHA_SALIDA)");
        DB::statement("CREATE INDEX IDX_SALIDA_FARM_INSUMO ON ALMACEN.SALIDAS_FARMACIA(FK_ID_INSUMO)");
        DB::statement("CREATE INDEX IDX_SALIDA_FARM_INSTITUCION ON ALMACEN.SALIDAS_FARMACIA(FK_ID_INSTITUCION)");
        DB::statement("CREATE INDEX IDX_SALIDA_FARM_FARMACIA ON ALMACEN.SALIDAS_FARMACIA(FK_ID_FARMACIA)");
        DB::statement("CREATE INDEX IDX_SALIDA_FARM_CEDULA ON ALMACEN.SALIDAS_FARMACIA(CEDULA_SOLICITANTE)");
        DB::statement("CREATE INDEX IDX_SALIDA_FARM_USUARIO ON ALMACEN.SALIDAS_FARMACIA(FK_ID_USUARIO_FARMACIA)");
        
        // Comentarios de documentación
        DB::statement("COMMENT ON TABLE ALMACEN.SALIDAS_FARMACIA IS 'Registro de salida de insumos de institución hacia farmacias'");
        DB::statement("COMMENT ON COLUMN ALMACEN.SALIDAS_FARMACIA.CEDULA_SOLICITANTE IS 'Cédula del usuario que solicita (debe ser un usuario_farmacia activo)'");
        DB::statement("COMMENT ON COLUMN ALMACEN.SALIDAS_FARMACIA.FK_ID_INSTITUCION IS 'Institución de origen de los insumos'");
        DB::statement("COMMENT ON COLUMN ALMACEN.SALIDAS_FARMACIA.FK_ID_FARMACIA IS 'Farmacia destino de los insumos'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP SEQUENCE ALMACEN.SEQ_SALIDAS_FARMACIA");
        DB::statement("DROP TABLE ALMACEN.SALIDAS_FARMACIA CASCADE CONSTRAINTS");
    }
};
