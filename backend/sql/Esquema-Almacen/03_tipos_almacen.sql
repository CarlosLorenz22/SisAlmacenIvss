-- =============================================
-- TABLA: TIPOS_ALMACEN
-- ESQUEMA: ALMACEN
-- DESCRIPCIÓN: Tipos de almacenes
-- =============================================

CREATE TABLE ALMACEN.TIPOS_ALMACEN (
    ID_TIPO_ALMACEN NUMBER(19) PRIMARY KEY,
    NOMBRE_TIPO VARCHAR2(100) NOT NULL,
    DESCRIPCION VARCHAR2(500),
    ESTATUS CHAR(1) DEFAULT 'A',
    FECHA_CREACION DATE DEFAULT SYSDATE,
    FECHA_MODIFICACION DATE
);

-- Comentarios
COMMENT ON TABLE ALMACEN.TIPOS_ALMACEN IS 'Catálogo de tipos de almacén (Admin, Principal, Secundario)';
COMMENT ON COLUMN ALMACEN.TIPOS_ALMACEN.ESTATUS IS 'A=Activo, I=Inactivo';
