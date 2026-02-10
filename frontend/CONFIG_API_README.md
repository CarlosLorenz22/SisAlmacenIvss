# Configuración del API - README

## Configuración Centralizada de URL

La URL del API está configurada de manera centralizada en el archivo `src/config/api.ts`. Esto facilita el cambio de URL cuando se sube la aplicación a producción.

### Archivos de Configuración

1. **src/config/api.ts** - Configuración centralizada
2. **.env** - Variables de entorno para desarrollo (localhost)
3. **.env.production** - Variables de entorno para producción

### Uso en Desarrollo

```bash
# La aplicación usará automáticamente:
VITE_API_URL=http://localhost:8000/api
```

### Configuración para Producción

Para subir al servidor, solo necesitas editar el archivo `.env.production`:

```bash
# .env.production
VITE_API_URL=https://tuservidor.com/api
```

### Compilar para Producción

```bash
# Esto usará las variables del archivo .env.production
npm run build
```

### ¿Cómo Funciona?

Todos los archivos de API importan la configuración centralizada:

```typescript
import { API_BASE_URL, getAuthHeaders } from '../config/api';

const API_BASE = API_BASE_URL;
```

**Antes** (múltiples archivos con URL hardcodeada):
```typescript
// 10+ archivos con esta línea:
const API_BASE = 'http://localhost:8000/api';
```

**Ahora** (un solo lugar para cambiar):
```typescript
// Solo cambias .env.production y listo:
VITE_API_URL=https://produccion.com/api
```

### Ventajas

✅ **Un solo lugar** para cambiar la URL
✅ **Diferente URL** para desarrollo y producción
✅ **Sin errores** al subir al servidor
✅ **Headers de autenticación** centralizados

### Archivos Actualizados

Todos estos archivos ahora usan la configuración centralizada:

- `src/api/insumos.ts`
- `src/api/inventario.ts`
- `src/api/transferencias.ts`
- `src/api/services/usuariosInstitucion.ts`
- `src/api/services/auth.ts`
- `src/api/services/usuarios.ts`
- `src/api/services/dashboard.ts`
- `src/api/proveedores.ts`
- `src/api/detallesAlmacen.ts`
- `src/api/almacenes.ts`

### Nota Importante

⚠️ **Asegúrate de agregar `.env` y `.env.production` al `.gitignore`** para no subir credenciales al repositorio.
