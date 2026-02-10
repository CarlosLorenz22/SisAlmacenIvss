-- Verificar indices creados
SET PAGESIZE 1000
SET LINESIZE 200
COLUMN index_name FORMAT A35
COLUMN table_name FORMAT A30
COLUMN column_name FORMAT A30

SELECT 
    index_name, 
    table_name, 
    column_name
FROM user_ind_columns 
WHERE index_name LIKE 'IDX_%'
ORDER BY index_name, column_position;

EXIT;
