-- Script de datos iniciales para empezar a probar el sistema
-- Ejecutar como SYSDBA

-- ========================================
-- TIPOS_ALMACEN
-- ========================================
INSERT INTO ALMACEN.TIPOS_ALMACEN (ID_TIPO_ALMACEN, NOMBRE_TIPO, DESCRIPCION, ESTATUS, FECHA_CREACION)
VALUES (1, 'Central', 'Almacén principal', 'A', SYSDATE);

INSERT INTO ALMACEN.TIPOS_ALMACEN (ID_TIPO_ALMACEN, NOMBRE_TIPO, DESCRIPCION, ESTATUS, FECHA_CREACION)
VALUES (2, 'Secundario', 'Almacén secundario', 'A', SYSDATE);

-- ========================================
-- INSTITUCIONES
-- ========================================
INSERT INTO ALMACEN.INSTITUCIONES_ALMACEN (ID_INSTITUCION, NOMBRE_INSTITUCION, DIRECCION, TELEFONO, EMAIL, STATUS, FECHA_CREACION)
VALUES (1, 'Hospital Central', 'Av. Principal, Caracas', '0212-1234567', 'contacto@hospitalcentral.gob.ve', 'A', SYSDATE);

INSERT INTO ALMACEN.INSTITUCIONES_ALMACEN (ID_INSTITUCION, NOMBRE_INSTITUCION, DIRECCION, TELEFONO, EMAIL, STATUS, FECHA_CREACION)
VALUES (2, 'Centro de Salud Los Caobos', 'Los Caobos, Caracas', '0212-7654321', 'contacto@loscaobos.gob.ve', 'A', SYSDATE);

INSERT INTO ALMACEN.INSTITUCIONES_ALMACEN (ID_INSTITUCION, NOMBRE_INSTITUCION, DIRECCION, TELEFONO, EMAIL, STATUS, FECHA_CREACION)
VALUES (3, 'Instituto Nacional de Nutrición', 'Chacao, Caracas', '0212-9876543', 'info@inn.gob.ve', 'A', SYSDATE);

-- ========================================
-- ALMACENES
-- ========================================
INSERT INTO ALMACEN.ALMACENES (ID_ALMACEN, NOMBRE_ALMACEN, STATUS, FECHA_CREACION, FK_ID_TIPO, FK_ID_INSTITUCION)
VALUES (100, 'Almacén Central Hospital', 'A', SYSDATE, 1, 1);

INSERT INTO ALMACEN.ALMACENES (ID_ALMACEN, NOMBRE_ALMACEN, STATUS, FECHA_CREACION, FK_ID_TIPO, FK_ID_INSTITUCION)
VALUES (200, 'Almacén Centro de Salud', 'A', SYSDATE, 2, 2);

INSERT INTO ALMACEN.ALMACENES (ID_ALMACEN, NOMBRE_ALMACEN, STATUS, FECHA_CREACION, FK_ID_TIPO, FK_ID_INSTITUCION)
VALUES (300, 'Almacén INN', 'A', SYSDATE, 1, 3);

COMMIT;

SELECT 'Datos insertados correctamente!' AS RESULTADO FROM DUAL;
