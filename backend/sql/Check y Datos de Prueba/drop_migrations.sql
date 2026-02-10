-- Eliminar tabla de migraciones
DROP SEQUENCE ALMACEN.migrations_id_seq;
DROP TABLE ALMACEN.migrations CASCADE CONSTRAINTS;
