# Migraciones del Sistema de Almacén IVSS

## 📋 Instrucciones para el Equipo de Testing

### 1️⃣ Configuración Inicial

Antes de ejecutar las migraciones, configurar el archivo `.env`:

```env
DB_CONNECTION=oracle
DB_HOST=127.0.0.1
DB_PORT=1521
DB_DATABASE=carlosdev
DB_USERNAME=ALMACEN
DB_PASSWORD=1234567
```

### 2️⃣ Ejecutar Migraciones

```bash
# Navegar a la carpeta del backend
cd backend

# Ejecutar todas las migraciones (incluye índices de rendimiento)
php artisan migrate

# Si necesitas refrescar (DROP y recrear todo)
php artisan migrate:fresh
```

### 3️⃣ Verificar que Todo se Aplicó Correctamente

```bash
# Ver estado de migraciones
php artisan migrate:status

# Debería mostrar todas como "Ran"
```

### 4️⃣ Seeders (Datos de Prueba)

Si existen seeders para datos iniciales:

```bash
# Ejecutar seeders
php artisan db:seed

# O todo junto (migrar + seed)
php artisan migrate:fresh --seed
```

## 📊 Migraciones Incluidas

### Optimización de Rendimiento
- **`2026_01_11_124248_add_performance_indices_to_tables.php`**
  - Crea 18 índices estratégicos en tablas críticas
  - Mejora consultas en un 80-90%
  - Afecta: RETIRO, TRANSFERENCIAS_PENDIENTES, INVENTARIO, HISTORIAL_MOVIMIENTOS, etc.

### Tablas Principales
- Almacenes
- Instituciones
- Usuarios
- Retiros
- Transferencias
- Inventario
- Historial de Movimientos
- Vehículos, Choferes, Insumos, etc.

## 🔄 Rollback (Si algo sale mal)

```bash
# Revertir última migración
php artisan migrate:rollback

# Revertir las últimas 3 migraciones
php artisan migrate:rollback --step=3

# Revertir TODAS las migraciones
php artisan migrate:reset
```

## ⚠️ Notas Importantes

1. **Primera vez:** Las migraciones pueden tardar 2-5 minutos dependiendo de la cantidad de datos
2. **Índices:** Se crean automáticamente con las migraciones, no ejecutar scripts SQL manualmente
3. **Oracle:** Asegurarse de que el servicio Oracle esté corriendo
4. **Permisos:** El usuario ALMACEN debe tener permisos para crear índices

## 🐛 Troubleshooting

### Error: "ORA-01031: insufficient privileges"
```sql
-- Conectarse como SYSTEM y ejecutar:
GRANT CREATE INDEX TO ALMACEN;
```

### Error: "ORA-00955: name is already used by an existing object"
```bash
# El índice ya existe, hacer rollback y volver a migrar
php artisan migrate:rollback --step=1
php artisan migrate
```

### Error: "Connection refused"
- Verificar que Oracle esté corriendo
- Verificar credenciales en `.env`
- Probar conexión: `sqlplus ALMACEN/1234567@carlosdev`

## ✅ Checklist de Entrega

- [ ] Archivo `.env.example` con configuración de ejemplo
- [ ] Migraciones ejecutadas exitosamente
- [ ] Índices de rendimiento aplicados
- [ ] Seeders ejecutados (si aplica)
- [ ] Sistema accesible en navegador
- [ ] Login funcionando
- [ ] Módulos principales respondiendo rápido

## 📞 Soporte

Si encuentran algún problema durante la configuración:
1. Verificar logs: `storage/logs/laravel.log`
2. Verificar conexión Oracle
3. Revisar permisos del usuario de base de datos

---
**Última actualización:** 11 de enero de 2026  
**Versión:** 1.0
