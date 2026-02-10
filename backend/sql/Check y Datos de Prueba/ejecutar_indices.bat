@echo off
echo ================================================
echo Ejecutando indices de rendimiento en Oracle
echo ================================================
echo.
echo Conectando a Oracle...
echo Usuario: ALMACEN
echo Base de datos: carlosdev
echo.

REM Ejecutar los indices SQL
sqlplus -S ALMACEN/1234567@carlosdev @performance_indices.sql

echo.
echo ================================================
echo Verificando indices creados...
echo ================================================
echo.

REM Verificar que los indices se crearon
sqlplus -S ALMACEN/1234567@carlosdev @verificar_indices.sql

echo.
echo Proceso completado!
pause
