# 🐳 Deploy con Docker - Sistema Almacén IVSS

## Requisitos Previos

1. **Docker Desktop** instalado y corriendo
2. **Al menos 8GB de RAM** disponible para Docker
3. **20GB de espacio en disco** (Oracle XE usa bastante)

## 🚀 Deploy Rápido (Windows)

### Opción 1: Script Automático
```batch
cd C:\laragon\www\Almacen
deploy-docker.bat
```

### Opción 2: Manual
```powershell
cd C:\laragon\www\Almacen

# Copiar configuración
copy backend\.env.docker backend\.env

# Construir imágenes (toma tiempo la primera vez)
docker-compose build

# Iniciar servicios
docker-compose up -d

# Ver logs (esperar a que Oracle inicie - 2-3 minutos)
docker-compose logs -f
```

## 📋 Servicios

| Servicio | Puerto | URL |
|----------|--------|-----|
| Frontend (React) | 80 | http://localhost |
| Backend API (Laravel) | 8000 | http://localhost:8000/api |
| Oracle Database | 1521 | localhost:1521/XEPDB1 |

## 🔧 Comandos Útiles

```powershell
# Ver estado de contenedores
docker-compose ps

# Ver logs en tiempo real
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f oracle

# Reiniciar un servicio
docker-compose restart backend

# Detener todo
docker-compose down

# Detener y eliminar volúmenes (⚠️ borra la DB)
docker-compose down -v

# Reconstruir y reiniciar
docker-compose up -d --build
```

## 🗃️ Migraciones

Las migraciones se ejecutan automáticamente al iniciar. Si necesitas ejecutarlas manualmente:

```powershell
# Entrar al contenedor del backend
docker-compose exec backend bash

# Ejecutar migraciones
php artisan migrate --force

# Ejecutar seeders
php artisan db:seed --force
```

## 🌐 Acceso Remoto

Para que otra persona acceda desde su computadora:

1. **Obtén tu IP local:**
   ```powershell
   ipconfig
   # Busca "IPv4 Address" - ej: 192.168.1.100
   ```

2. **Modifica docker-compose.yml** y archivos de configuración:
   - Cambia `localhost` por tu IP (ej: `192.168.1.100`)

3. **Abre puertos en Firewall de Windows:**
   ```powershell
   # Ejecutar como Administrador
   netsh advfirewall firewall add rule name="Docker HTTP" dir=in action=allow protocol=tcp localport=80
   netsh advfirewall firewall add rule name="Docker API" dir=in action=allow protocol=tcp localport=8000
   ```

4. **La otra persona accede a:** `http://TU-IP:80`

## 🔐 Credenciales por Defecto

### Oracle Database
- **Usuario:** almacen_user
- **Password:** AlmacenPass123
- **SID:** XEPDB1

### Sistema (si tienes seeders)
- Depende de tus seeders de Laravel

## ⚠️ Solución de Problemas

### Oracle no inicia
Oracle XE necesita tiempo para inicializar (2-5 minutos). Verifica:
```powershell
docker-compose logs oracle
```

### Error de memoria
Aumenta la memoria de Docker Desktop:
- Settings → Resources → Memory → 8GB mínimo

### Backend no conecta a Oracle
Espera a que Oracle esté healthy:
```powershell
docker-compose ps
# oracle debe mostrar (healthy)
```

### Frontend no carga
Verifica que el build fue exitoso:
```powershell
docker-compose logs frontend
```

## 📁 Estructura de Archivos Docker

```
Almacen/
├── docker-compose.yml          # Orquestación de servicios
├── deploy-docker.bat           # Script de deploy (Windows)
├── backend/
│   ├── Dockerfile              # Build del backend
│   ├── .env.docker             # Variables de entorno
│   └── docker/
│       ├── nginx.conf          # Config Nginx backend
│       ├── php.ini             # Config PHP
│       ├── supervisord.conf    # Supervisor (php-fpm + nginx)
│       └── entrypoint.sh       # Script de inicio
└── frontend/
    ├── Dockerfile              # Build del frontend
    ├── .env.production         # Variables de producción
    └── docker/
        └── nginx.conf          # Config Nginx frontend (SPA)
```
