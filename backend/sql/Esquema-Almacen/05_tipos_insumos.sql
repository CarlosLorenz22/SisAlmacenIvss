-- =============================================
-- TABLA: TIPOS_INSUMOS
-- ESQUEMA: ALMACEN
-- DESCRIPCIÓN: Tipos de insumos médicos
-- =============================================

CREATE TABLE ALMACEN.TIPOS_INSUMOS (
    ID_TIPO_INSUMO NUMBER(19) PRIMARY KEY,
    DESCRIPCION_TIPO VARCHAR2(150),
    ESTATUS CHAR(1) DEFAULT 'A',
    FECHA_CREACION DATE DEFAULT SYSDATE,
    FECHA_MODIFICACION DATE
);

-- Comentarios
COMMENT ON TABLE ALMACEN.TIPOS_INSUMOS IS 'Catálogo de tipos de insumos médicos';
COMMENT ON COLUMN ALMACEN.TIPOS_INSUMOS.ESTATUS IS 'A=Activo, I=Inactivo';
