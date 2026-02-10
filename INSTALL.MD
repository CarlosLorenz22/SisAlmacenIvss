# Manual de Instalación - Sistema de Almacén IVSS

## Índice
1. [Requisitos del Sistema](#requisitos-del-sistema)
2. [Instalación del Backend (Laravel)](#instalación-del-backend-laravel)
3. [Instalación del Frontend (React)](#instalación-del-frontend-react)
4. [Configuración de Base de Datos Oracle](#configuración-de-base-de-datos-oracle)
5. [Configuración de CORS y Cookies](#configuración-de-cors-y-cookies)
6. [Ejecución del Sistema](#ejecución-del-sistema)
7. [Despliegue en Producción](#despliegue-en-producción)
8. [Solución de Problemas Comunes](#solución-de-problemas-comunes)

---

## Requisitos del Sistema

### Backend
- **PHP** >= 8.1
- **Composer** >= 2.0
- **Oracle Client** (Oracle Instant Client)
- **Extensión OCI8** para PHP
- **Laravel** 10.x

### Extensiones PHP Requeridas (php.ini)

Las siguientes extensiones deben estar **descomentadas/habilitadas** en el archivo `php.ini`:

```ini
; Extensiones esenciales para Laravel
extension=curl
extension=fileinfo
extension=mbstring
extension=openssl
extension=pdo_mysql          ; Opcional si solo usas Oracle
extension=tokenizer          ; Incluida por defecto en PHP 8+

; Extensiones para Oracle Database
extension=oci8_19            ; Para Oracle Client 19c (o oci8_12c, oci8 según versión)
extension=pdo_oci            ; PDO para Oracle

; Extensiones adicionales recomendadas
extension=gd                 ; Para procesamiento de imágenes
extension=zip                ; Para manejo de archivos comprimidos
extension=bcmath             ; Para cálculos de precisión arbitraria
extension=ctype              ; Para verificación de caracteres
extension=xml                ; Para procesamiento XML
extension=sodium             ; Para encriptación (requerido por Laravel)
```

> **Nota para Windows (Laragon):** 
> - El archivo `php.ini` se encuentra en `C:\laragon\bin\php\php-8.x.x\php.ini`
> - Las extensiones en Windows usan el prefijo `php_`, ejemplo: `extension=php_oci8_19.dll`
> - Reinicia Laragon después de modificar el `php.ini`

> **Verificar extensiones activas:**
> ```bash
> php -m | findstr oci8
> php -m | findstr curl
> ```

### Frontend
- **Node.js** >= 18.x
- **npm** >= 9.x o **yarn** >= 1.22

### Base de Datos
- **Oracle Database** 11g o superior
- Esquemas: `ALMACEN` y `SECURITY`

---

## Instalación del Backend (Laravel)

### 1. Clonar el repositorio y acceder a la carpeta backend

```bash
cd backend
```

### 2. Instalar dependencias de PHP

```bash
composer install
```

### 3. Copiar archivo de configuración

```bash
cp .env.example .env
```

### 4. Generar clave de aplicación

```bash
php artisan key:generate
```

### 5. Generar clave JWT

```bash
php artisan jwt:secret
```

### 6. Configurar el archivo `.env`

Edita el archivo `.env` con los siguientes parámetros:

```dotenv
APP_NAME="Sistema Almacén IVSS"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

# Configuración Oracle
DB_CONNECTION=oracle
DB_HOST=10.11.9.70
DB_PORT=1521
DB_DATABASE=astromelia
DB_USERNAME=tu_usuario
DB_PASSWORD=tu_password
DB_CHARSET=AL32UTF8

# Configuración JWT
JWT_SECRET=tu_clave_jwt_generada
JWT_TTL=10
JWT_REFRESH_TTL=20
JWT_BLACKLIST_ENABLED=true
JWT_BLACKLIST_GRACE_PERIOD=30

# Configuración de Sesión y Cookies
SESSION_DRIVER=cookie
SESSION_LIFETIME=120
SESSION_DOMAIN=127.0.0.1
SANCTUM_STATEFUL_DOMAINS=127.0.0.1:5173,localhost:5173

# CORS - Importante para cookies HttpOnly
CORS_ALLOWED_ORIGINS=http://127.0.0.1:5173,http://localhost:5173
```

### 7. Limpiar cachés

```bash
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
```

---

## Instalación del Frontend (React)

### 1. Acceder a la carpeta frontend

```bash
cd frontend
```

### 2. Instalar dependencias de Node.js

```bash
npm install
```

### 3. Configurar la URL del API

Edita el archivo `src/config/api.config.ts`:

```typescript
// URL base del backend - CAMBIAR AQUÍ para producción
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
```

O crea un archivo `.env` en la raíz del frontend:

```dotenv
VITE_API_URL=http://127.0.0.1:8000
```

---

## Configuración de Base de Datos Oracle

### 1. Ejecutar scripts SQL

Los scripts están en la carpeta `backend/sql/` y deben ejecutarse en el siguiente orden:

#### Esquema ALMACEN (ejecutar primero)
```
sql/Esquema-Almacen/01_tipos_insumos.sql
sql/Esquema-Almacen/02_almacenes.sql
sql/Esquema-Almacen/03_insumos.sql
sql/Esquema-Almacen/04_instituciones.sql
... (continuar en orden numérico)
```

#### Esquema SECURITY
```
sql/Esquema-Security/01_roles.sql
sql/Esquema-Security/02_usuarios_almacen.sql
sql/Esquema-Security/03_usuarios_institucion.sql
sql/Esquema-Security/04_usuarios_farmacia.sql
```

#### Datos iniciales y Foreign Keys
```
sql/98_datos_iniciales.sql
sql/99_foreign_keys_cross_schema.sql
```

### 2. Ejecutar Seeders (datos iniciales)

```bash
cd backend
php artisan db:seed --class=DatosInicialesSistemaSeeder
```

---

## Configuración de CORS y Cookies

El sistema usa **cookies HttpOnly** para autenticación segura. Es importante configurar correctamente:

### Backend - `config/cors.php`

```php
return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => [
        'http://127.0.0.1:5173',
        'http://localhost:5173',
        // Agregar dominios de producción
    ],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true, // IMPORTANTE
];
```

### Backend - `config/session.php`

```php
'driver' => env('SESSION_DRIVER', 'cookie'),
'lifetime' => env('SESSION_LIFETIME', 120),
'expire_on_close' => false,
'encrypt' => false,
'domain' => env('SESSION_DOMAIN', null),
'secure' => env('SESSION_SECURE_COOKIE', false), // true en producción con HTTPS
'http_only' => true,
'same_site' => 'lax',
```

---

## Ejecución del Sistema

### Desarrollo Local

#### Terminal 1 - Backend (Laravel)
```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

#### Terminal 2 - Frontend (React)
```bash
cd frontend
npm run dev
```

### Acceder al Sistema
- **Frontend:** http://127.0.0.1:5173
- **API Backend:** http://127.0.0.1:8000/api

### Usuarios por Defecto (después de seeders)

| Usuario | Contraseña | Rol |
|---------|------------|-----|
| admin | password | Administrador Master |

---

## Despliegue en Producción

### Backend (Laravel)

1. **Optimizar para producción:**
```bash
composer install --optimize-autoloader --no-dev
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

2. **Configurar `.env` para producción:**
```dotenv
APP_ENV=production
APP_DEBUG=false
APP_URL=https://tu-dominio.com

SESSION_SECURE_COOKIE=true
SESSION_DOMAIN=tu-dominio.com
SANCTUM_STATEFUL_DOMAINS=tu-dominio.com
CORS_ALLOWED_ORIGINS=https://tu-dominio.com
```

### Frontend (React)

1. **Configurar URL de producción:**

Crea archivo `.env.production`:
```dotenv
VITE_API_URL=https://api.tu-dominio.com
```

2. **Compilar para producción:**
```bash
npm run build
```

3. **Los archivos compilados estarán en `dist/`**

### Configuración de Servidor Web (Nginx)

```nginx
# Backend Laravel
server {
    listen 80;
    server_name api.tu-dominio.com;
    root /var/www/almacen/backend/public;

    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }
}

# Frontend React
server {
    listen 80;
    server_name tu-dominio.com;
    root /var/www/almacen/frontend/dist;

    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## Solución de Problemas Comunes

### Error: "CORS policy blocked"
- Verificar que `supports_credentials` esté en `true` en `config/cors.php`
- Asegurarse de que la URL del frontend esté en `allowed_origins`
- Limpiar caché: `php artisan config:clear`

### Error: "ORA-12154: TNS could not resolve"
- Verificar que Oracle Instant Client esté instalado
- Configurar correctamente `TNS_ADMIN` y `LD_LIBRARY_PATH`
- Verificar conectividad al servidor Oracle

### Error: "Token no válido" o "Sesión expirada"
- Verificar que las cookies se envíen correctamente (credenciales: include)
- Comprobar configuración de `SESSION_DOMAIN` en `.env`
- Verificar que frontend y backend usen el mismo dominio/puerto

### Error: "Class not found" en Laravel
```bash
composer dump-autoload
php artisan clear-compiled
```

### Cards del Dashboard no cargan
- Verificar que las rutas existan: `php artisan route:list --path=count`
- Revisar logs: `storage/logs/laravel.log`
- Verificar JWT payload tiene almacen_id e institucion_id

### Frontend no compila
```bash
rm -rf node_modules
rm package-lock.json
npm install
```

---

## Estructura de Roles

| ID | Nombre | Descripción |
|----|--------|-------------|
| 1 | ADMIN | Administrador del sistema completo |
| 3 | ENCARGADO DE ALMACEN GENERAL | Gestiona almacenes y distribución |
| 4 | ENCARGADO DE INSTITUCION | Gestiona institución y farmacias |
| 5 | ENCARGADO DE FARMACIA | Gestiona inventario de farmacia |

---

## Contacto y Soporte

Para soporte técnico o consultas sobre el sistema, contactar al equipo de desarrollo.

---

**Versión del documento:** 1.0  
**Última actualización:** Febrero 2026
