#!/bin/sh
set -e

echo "🚀 Iniciando Backend Laravel..."

# Crear directorios necesarios
mkdir -p /var/log/supervisor
mkdir -p /var/log/php
mkdir -p /var/log/nginx

# Esperar a Oracle (si está en contenedor)
if [ "$DB_HOST" = "oracle" ]; then
    echo "⏳ Esperando a Oracle Database..."
    while ! nc -z oracle 1521 2>/dev/null; do
        sleep 2
    done
    echo "✅ Oracle Database está disponible"
elif [ "$DB_HOST" = "host.docker.internal" ]; then
    echo "📡 Conectando a Oracle en host local..."
    sleep 5
fi

# Configurar permisos
chown -R www-data:www-data /var/www/html/storage
chown -R www-data:www-data /var/www/html/bootstrap/cache
chmod -R 775 /var/www/html/storage
chmod -R 775 /var/www/html/bootstrap/cache

# Generar APP_KEY si no existe
if [ -z "$APP_KEY" ] || [ "$APP_KEY" = "base64:generated-key-here" ]; then
    echo "🔑 Generando APP_KEY..."
    php artisan key:generate --force
fi

# Cache de configuración
echo "📦 Optimizando Laravel..."
php artisan config:clear
php artisan route:clear
php artisan view:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Ejecutar migraciones (opcional, comenta si ya tienes data)
# echo "🗃️ Ejecutando migraciones..."
# php artisan migrate --force

echo "✅ Backend listo!"

# Ejecutar comando pasado
exec "$@"
