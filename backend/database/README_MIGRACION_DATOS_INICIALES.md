# Migración de Datos Iniciales del Sistema

## Descripción

La migración `insertar_datos_iniciales_sistema` (2026_01_12_235718) inserta automáticamente los datos base necesarios para que el sistema funcione:

### Datos que se insertan:

1. **Roles de Usuarios** (4 roles):
   - `[ID: 1]` ADMIN - Administrador del sistema
   - `[ID: 3]` ENCARGADO DE ALMACEN GENERAL - Encargado de almacén general/principal
   - `[ID: 4]` ENCARGADO DE INSTITUCION
   - `[ID: 5]` ENCARGADO DE FARMACIA

2. **Tipos de Almacén** (3 tipos):
   - `[ID: 1]` Admin - Administrador
   - `[ID: 2]` Principal - Almacén principal
   - `[ID: 3]` Secundario - Almacén secundario

3. **Instituciones de Producción** (149 instituciones):
   - Hospitales, clínicas, centros ambulatorios, farmacias, etc.
   - Datos extraídos del CSV de producción SIRA
   - Caracteres especiales corregidos (ñ, á, é, í, ó, ú)

## Uso

### Aplicar la migración (insertar datos):

```bash
php artisan migrate
```

### Revertir la migración (eliminar solo instituciones):

```bash
php artisan migrate:rollback
```

**NOTA:** El rollback solo elimina las instituciones importadas (ID >= 13). Los roles y tipos de almacén NO se eliminan porque son esenciales para el funcionamiento del sistema.

## Características

### Verificación de duplicados:
- La migración verifica si ya existen datos antes de insertar
- No insertará roles/tipos si ya existen en la BD
- No insertará instituciones si ya hay registros con ID >= 13

### Encoding correcto:
- Todos los nombres tienen caracteres especiales correctos
- Ejemplos:
  - ✅ Hospital Miguel Perez Carreño
  - ✅ Hospital José Gregorio Hernandez
  - ✅ Clinica Popular Patrocinio Peñuela Ruiz

## Verificación después de aplicar

```bash
php test/verificar_migracion_datos_iniciales.php
```

Esto muestra:
- ✅ Roles insertados (4)
- ✅ Tipos de almacén (3)
- ✅ Instituciones (149+)
- ✅ Encoding correcto

## Notas Importantes

1. **Ejecución segura**: Puede ejecutarse múltiples veces sin duplicar datos
2. **Instituciones adicionales**: Si ya tienes instituciones en la BD con ID < 13, se mantendrán intactas
3. **Datos en producción**: La BD actual ya tiene 151 instituciones (3 originales + 151 importadas)
4. **Rollback selectivo**: Solo revierte instituciones, preserva roles y tipos de almacén

## Instituciones incluidas

Principales tipos:
- Hospitales (mayoría)
- Centros Ambulatorios
- Clínicas Populares  
- Centros de Especialidades Médicas
- Hospitales Militares
- Maternidades
- Farmacias de Alto Costo

Estados cubiertos:
- Distrito Capital
- Miranda
- Carabobo  
- Aragua
- Zulia
- Bolívar
- Anzoátegui
- Y más...

## Archivos relacionados

- **Migración**: `database/migrations/2026_01_12_235718_insertar_datos_iniciales_sistema.php`
- **Script verificación**: `test/verificar_migracion_datos_iniciales.php`
- **CSV original**: `C:\Users\carlo\Desktop\SIRA\CENTROS\CENTROS A CARGAR EN LA TABLA INSTITUCIONES.csv`
- **Script importación manual**: `test/importar_instituciones.php`

## Troubleshooting

### Si hay errores de encoding:
```bash
php test/verificar_encoding_real.php
```

### Si necesitas reimportar manualmente:
```bash
php test/importar_instituciones.php
```

### Ver datos actuales:
```bash
php test/ver_datos_iniciales.php
```

## Autor

Migración creada: 12 de enero de 2026  
Propósito: Automatizar inserción de datos base para nuevo deployment
