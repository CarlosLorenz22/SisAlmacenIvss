SET LINESIZE 200
SET PAGESIZE 100
SELECT column_name, data_type, nullable
FROM all_tab_columns
WHERE table_name = 'RETIRO' 
AND owner = 'ALMACEN'
ORDER BY column_id;
EXIT;
