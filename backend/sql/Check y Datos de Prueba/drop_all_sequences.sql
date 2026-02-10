-- Eliminar todas las secuencias de SECURITY y ALMACEN
BEGIN
   FOR s IN (SELECT sequence_name FROM all_sequences WHERE sequence_owner = 'SECURITY') LOOP
      EXECUTE IMMEDIATE 'DROP SEQUENCE SECURITY.' || s.sequence_name;
   END LOOP;
END;
/

BEGIN
   FOR s IN (SELECT sequence_name FROM all_sequences WHERE sequence_owner = 'ALMACEN') LOOP
      EXECUTE IMMEDIATE 'DROP SEQUENCE ALMACEN.' || s.sequence_name;
   END LOOP;
END;
/

COMMIT;
