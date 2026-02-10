-- =============================================
-- ACTUALIZACIÓN DE ROLES - Migración a ALMACEN GENERAL
-- DESCRIPCIÓN: Renombra el rol de distribución a general y elimina el rol principal antiguo
-- EJECUTAR EN: Desarrollo
-- FECHA: 2026-02-10
-- =============================================

-- Paso 1: Renombrar el rol ID 3 de "ENCARGADO DE ALMACEN DISTRIBUCION" a "ENCARGADO DE ALMACEN GENERAL"
UPDATE SECURITY.USUARIO_ALMACEN_ROLES 
SET NOMBRE_ROL = 'ENCARGADO DE ALMACEN GENERAL',
    DESCRIPCION = 'Encargado de almacén general/principal'
WHERE ID_ROL = 3;

-- Paso 2: Verificar si hay usuarios con el rol 2 (ENCARGADO DE ALMACEN PRINCIPAL)
-- Si hay usuarios, migrarlos al rol 3 antes de eliminar
-- DESCOMENTA la siguiente línea si necesitas migrar usuarios del rol 2 al rol 3:
-- UPDATE SECURITY.USUARIOS_ALMACEN SET FK_ID_ROL = 3 WHERE FK_ID_ROL = 2;

-- Paso 3: Eliminar el rol ID 2 (ENCARGADO DE ALMACEN PRINCIPAL)
-- ⚠️ IMPORTANTE: Asegúrate de que NO hay usuarios con FK_ID_ROL = 2 antes de ejecutar esto
DELETE FROM SECURITY.USUARIO_ALMACEN_ROLES WHERE ID_ROL = 2;

-- Confirmar cambios
COMMIT;

-- Verificar resultado
SELECT ID_ROL, NOMBRE_ROL, DESCRIPCION FROM SECURITY.USUARIO_ALMACEN_ROLES ORDER BY ID_ROL;
