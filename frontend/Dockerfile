# ============================================
# Dockerfile para React + Vite + Nginx
# Multi-stage build optimizado
# ============================================

# Stage 1: Build de la aplicación
FROM node:20-alpine AS builder

WORKDIR /app

# Argumento para la URL del API
ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=$VITE_API_URL

# Copiar archivos de dependencias primero (cache de Docker)
COPY package.json package-lock.json* ./

# Instalar dependencias
RUN npm ci --silent

# Copiar el resto del código fuente
COPY . .

# Build de producción
RUN npm run build

# ============================================
# Stage 2: Servidor Nginx para producción
# ============================================
FROM nginx:alpine AS production

# Copiar build de React
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuración de Nginx para SPA
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Exponer puerto 80
EXPOSE 80

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
