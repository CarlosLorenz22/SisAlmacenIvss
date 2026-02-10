@echo off
REM ============================================
REM Script de Deploy para Docker - Windows
REM ============================================

echo ========================================
echo    Sistema Almacen IVSS - Docker Deploy
echo ========================================
echo.

REM Verificar que Docker Desktop esté corriendo
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Desktop no esta corriendo.
    echo Por favor inicia Docker Desktop y vuelve a intentar.
    pause
    exit /b 1
)

echo [OK] Docker Desktop detectado
echo.

REM Copiar .env si no existe
if not exist "backend\.env" (
    echo [INFO] Copiando .env.docker a .env...
    copy "backend\.env.docker" "backend\.env"
)

REM Generar APP_KEY si está vacío
echo [INFO] Verificando APP_KEY...
cd backend
php artisan key:generate --show > temp_key.txt 2>nul
set /p APP_KEY=<temp_key.txt
del temp_key.txt
cd ..

REM Build de las imágenes
echo.
echo [1/3] Construyendo imagenes Docker...
echo Esto puede tomar varios minutos la primera vez...
echo.

docker-compose build --no-cache

if errorlevel 1 (
    echo [ERROR] Error al construir las imagenes
    pause
    exit /b 1
)

echo.
echo [2/3] Iniciando contenedores...
docker-compose up -d

if errorlevel 1 (
    echo [ERROR] Error al iniciar contenedores
    pause
    exit /b 1
)

echo.
echo [3/3] Esperando a que Oracle inicie (puede tomar 2-3 minutos)...
timeout /t 60 /nobreak

echo.
echo ========================================
echo    Deploy completado!
echo ========================================
echo.
echo Frontend: http://localhost
echo Backend API: http://localhost:8000/api
echo.
echo Para ver logs: docker-compose logs -f
echo Para detener: docker-compose down
echo.
pause
