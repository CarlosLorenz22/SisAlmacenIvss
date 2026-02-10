# ============================================
# Dockerfile para Laravel + Oracle OCI8
# Usando Debian para compatibilidad con Oracle
# ============================================

# Stage 1: Base con PHP y Oracle
FROM php:8.2-fpm AS base

# Evitar prompts interactivos
ENV DEBIAN_FRONTEND=noninteractive

# Instalar dependencias del sistema
RUN apt-get update && apt-get install -y \
    nginx \
    supervisor \
    curl \
    zip \
    unzip \
    git \
    libpng-dev \
    libjpeg-dev \
    libfreetype6-dev \
    libzip-dev \
    libonig-dev \
    libicu-dev \
    libxml2-dev \
    libaio1 \
    netcat-openbsd \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) \
        gd \
        pdo \
        pdo_mysql \
        mbstring \
        zip \
        bcmath \
        intl \
        opcache \
        pcntl \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# ============================================
# Instalar Oracle Instant Client + OCI8
# ============================================
ENV LD_LIBRARY_PATH=/opt/oracle/instantclient_21_1
ENV ORACLE_HOME=/opt/oracle/instantclient_21_1
ENV TNS_ADMIN=/opt/oracle/instantclient_21_1

# Descargar e instalar Oracle Instant Client (usando version para linux x64)
RUN mkdir -p /opt/oracle && cd /opt/oracle \
    && curl -o instantclient-basic.zip https://download.oracle.com/otn_software/linux/instantclient/2110000/instantclient-basic-linux.x64-21.10.0.0.0dbru.zip \
    && curl -o instantclient-sdk.zip https://download.oracle.com/otn_software/linux/instantclient/2110000/instantclient-sdk-linux.x64-21.10.0.0.0dbru.zip \
    && unzip instantclient-basic.zip \
    && unzip instantclient-sdk.zip \
    && rm -f instantclient-basic.zip instantclient-sdk.zip \
    && mv instantclient_21_10 instantclient_21_1 \
    && ln -sf /opt/oracle/instantclient_21_1/libclntsh.so.21.1 /opt/oracle/instantclient_21_1/libclntsh.so \
    && echo /opt/oracle/instantclient_21_1 > /etc/ld.so.conf.d/oracle-instantclient.conf \
    && ldconfig

# Instalar OCI8 via PECL
RUN echo 'instantclient,/opt/oracle/instantclient_21_1' | pecl install oci8-3.3.0 \
    && docker-php-ext-enable oci8

# ============================================
# Stage 2: Composer dependencies
# ============================================
FROM base AS composer

# Instalar Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Copiar solo archivos de dependencias primero (cache de Docker)
COPY composer.json composer.lock ./

# Instalar dependencias de producción
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist

# Copiar el resto del código
COPY . .

# Generar autoloader optimizado
RUN composer dump-autoload --optimize --no-dev

# ============================================
# Stage 3: Producción
# ============================================
FROM base AS production

WORKDIR /var/www/html

# Copiar aplicación desde stage de composer
COPY --from=composer /var/www/html /var/www/html

# Configurar permisos
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html/storage \
    && chmod -R 755 /var/www/html/bootstrap/cache

# ============================================
# Configuración de Nginx
# ============================================
COPY docker/nginx.conf /etc/nginx/sites-available/default

# ============================================
# Configuración de Supervisor
# ============================================
COPY docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# ============================================
# Configuración de PHP
# ============================================
COPY docker/php.ini /usr/local/etc/php/conf.d/custom.ini

# Script de entrada
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 80

ENTRYPOINT ["/entrypoint.sh"]
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
