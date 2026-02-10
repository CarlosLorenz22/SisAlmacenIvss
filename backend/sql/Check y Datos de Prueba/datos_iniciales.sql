-- ========================================
-- DATOS INICIALES PARA PRIMER ARRANQUE DEL SISTEMA
-- Ejecutar después de php artisan migrate
-- ========================================

-- Rol administrador para crear el primer usuario desde el frontend
INSERT INTO SECURITY.USUARIO_ALMACEN_ROLES (ID_ROL, NOMBRE_ROL, DESCRIPCION, ESTATUS, FECHA_CREACION)
VALUES (1, 'ADMIN', 'Administrador del sistema', 'A', SYSDATE);

-- Tipo de almacén administrador
INSERT INTO ALMACEN.TIPOS_ALMACEN (ID_TIPO_ALMACEN, NOMBRE_TIPO, DESCRIPCION, ESTATUS, FECHA_CREACION)
VALUES (1, 'Admin', 'Administrador', 'A', SYSDATE);

-- Almacén que se asigna al administrador (SIN INSTITUCIÓN)
INSERT INTO ALMACEN.ALMACENES (ID_ALMACEN, NOMBRE_ALMACEN, STATUS, FECHA_CREACION, FK_ID_TIPO)
VALUES (100, 'Almacén Central Hospital', 'A', SYSDATE, 1);

COMMIT;

-- ========================================
-- FIN DE DATOS INICIALES
-- ========================================
