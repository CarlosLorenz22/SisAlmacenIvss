-- ========================================
-- SCRIPT PARA ELIMINAR TODAS LAS TABLAS Y SECUENCIAS
-- Ejecutar ANTES de php artisan migrate
-- ========================================

-- Eliminar tablas del esquema ALMACEN
BEGIN
   FOR t IN (SELECT table_name FROM all_tables WHERE owner = 'ALMACEN' ORDER BY table_name) LOOP
      BEGIN
         EXECUTE IMMEDIATE 'DROP TABLE ALMACEN.' || t.table_name || ' CASCADE CONSTRAINTS';
      EXCEPTION
         WHEN OTHERS THEN NULL;
      END;
   END LOOP;
END;
/

-- Eliminar tablas del esquema SECURITY
BEGIN
   FOR t IN (SELECT table_name FROM all_tables WHERE owner = 'SECURITY' ORDER BY table_name) LOOP
      BEGIN
         EXECUTE IMMEDIATE 'DROP TABLE SECURITY.' || t.table_name || ' CASCADE CONSTRAINTS';
      EXCEPTION
         WHEN OTHERS THEN NULL;
      END;
   END LOOP;
END;
/

-- Eliminar secuencias del esquema ALMACEN
BEGIN
   FOR s IN (SELECT sequence_name FROM all_sequences WHERE sequence_owner = 'ALMACEN') LOOP
      BEGIN
         EXECUTE IMMEDIATE 'DROP SEQUENCE ALMACEN.' || s.sequence_name;
      EXCEPTION
         WHEN OTHERS THEN NULL;
      END;
   END LOOP;
END;
/

-- Eliminar secuencias del esquema SECURITY
BEGIN
   FOR s IN (SELECT sequence_name FROM all_sequences WHERE sequence_owner = 'SECURITY') LOOP
      BEGIN
         EXECUTE IMMEDIATE 'DROP SEQUENCE SECURITY.' || s.sequence_name;
      EXCEPTION
         WHEN OTHERS THEN NULL;
      END;
   END LOOP;
END;
/

COMMIT;

-- ========================================
-- FIN DEL SCRIPT DE LIMPIEZA
-- ========================================
