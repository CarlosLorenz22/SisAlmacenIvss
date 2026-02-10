-- =============================================
-- TABLA: RECEPTORES
-- ESQUEMA: ALMACEN
-- DESCRIPCIÓN: Receptores de insumos
-- =============================================

CREATE TABLE ALMACEN.RECEPTORES (
    ID_RECEPTOR NUMBER(19) PRIMARY KEY,
    NOMBRE_RECEPTOR VARCHAR2(100),
    FECHA_CREACION DATE DEFAULT SYSDATE,
    STATUS CHAR(1) DEFAULT 'A'
);

-- Índices
CREATE INDEX IDX_RECEPTORES_STATUS ON ALMACEN.RECEPTORES(STATUS);

-- Comentarios
COMMENT ON TABLE ALMACEN.RECEPTORES IS 'Receptores autorizados para recibir insumos';
COMMENT ON COLUMN ALMACEN.RECEPTORES.STATUS IS 'A=Activo, I=Inactivo';
