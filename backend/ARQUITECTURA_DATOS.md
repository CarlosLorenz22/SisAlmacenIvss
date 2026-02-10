# Arquitectura de Datos - Tablas del Backend

## Esquema ALMACEN

1. ALMACEN.PROVEEDORES
   Función: Almacena información de proveedores de insumos.
   Campos clave: ID_PROVEEDOR (PK), NOMBRE_PROVEEDOR, TELEFONO, FK_ID_TIPO_PROVEEDOR.
   Relaciones: Se relaciona con TIPOS_PROVEEDORES para clasificar a los proveedores según su tipo, lo que permite filtrar y gestionar proveedores de acuerdo a categorías específicas.

2. ALMACEN.INSUMOS
   Función: Registra los insumos gestionados en el almacén.
   Campos clave: ID_INSUMO (PK), NOMBRE_INSUMO, STATUS, FECHA_VENCIMIENTO, FK_ID_TIPO_INSUMO, FK_ID_ALMACEN.
   Relaciones: Se relaciona con TIPOS_INSUMOS para clasificar los insumos, y con ALMACENES para saber en qué almacén está cada insumo, permitiendo trazabilidad y control de inventario.

3. ALMACEN.INVENTARIO
   Función: Controla el inventario de insumos, cantidades y lotes.
   Campos clave: ID_INVENTARIO (PK), CANTIDAD, LOTE, FK_ID_ALMACEN, FK_ID_DETALLE_ALMACEN, FK_ID_INSUMO, FK_ID_PROVEEDOR.
   Relaciones: Se relaciona con ALMACENES, DETALLES_ALMACENES, INSUMOS y PROVEEDORES para registrar de manera precisa la ubicación, cantidad, origen y tipo de insumo, facilitando auditoría y gestión de stock.

4. ALMACEN.ALMACENES
   Función: Almacenes físicos para almacenamiento de insumos.
   Campos clave: ID_ALMACEN (PK), NOMBRE_ALMACEN, STATUS, FK_ID_TIPO, FK_ID_INSTITUCION.
   Relaciones: Se relaciona con TIPOS_ALMACEN para definir la categoría del almacén y con INSTITUCIONES para vincular cada almacén a una institución, permitiendo segmentar inventarios por ubicación y tipo.

5. ALMACEN.DETALLES_ALMACENES
   Función: Detalla ubicaciones físicas dentro de un almacén (área, rack, pasillo).
   Campos clave: ID_DETALLES (PK), AREA_DEPOSITO, FK_ID_ALMACEN.
   Relaciones: Se relaciona con ALMACENES para especificar la ubicación exacta de los insumos dentro de cada almacén, lo que facilita la logística y el acceso rápido a productos.

6. ALMACEN.TIPOS_INSUMOS
   Función: Define los tipos de insumos.
   Campos clave: ID_TIPO_INSUMO (PK), NOMBRE_TIPO_INSUMO, DESCRIPCIÓN.
   Relaciones: Se relaciona con INSUMOS para clasificar los insumos según su tipo, lo que permite una gestión más eficiente y segmentada del inventario.

7. ALMACEN.VEHICULOS
   Función: Almacena información de vehículos.
   Campos clave: ID_VEHICULO (PK), NOMBRE_VEHICULO, PLACA, FK_ID_TIPO_VEHICULO.
   Relaciones: Se relaciona con TIPOS_VEHICULOS para clasificar los vehículos según su tipo, facilitando la gestión logística y asignación de tareas.

8. ALMACEN.FARMACIAS
   Función: Almacena información de farmacias.
   Campos clave: ID_FARMACIA (PK), NOMBRE_FARMACIA, DIRECCIÓN, FK_ID_TIPO.
   Relaciones: Se relaciona con TIPOS para categorizar farmacias y con INSTITUCIONES para vincularlas a una entidad superior, permitiendo la gestión centralizada.

9. ALMACEN.ALMACENES_FARMACIA
   Función: Relación entre almacenes y farmacias.
   Campos clave: ID_ALMACEN_FARMACIA (PK), FK_ID_ALMACEN, FK_ID_FARMACIA.
   Relaciones: Permite vincular almacenes específicos a farmacias, facilitando la trazabilidad de insumos y la gestión de inventarios por punto de atención.

10. ALMACEN.INSTITUCIONES
    Función: Almacena información de instituciones.
    Campos clave: ID_INSTITUCION (PK), NOMBRE_INSTITUCION, DIRECCIÓN, FK_ID_TIPO.
    Relaciones: Se relaciona con TIPOS para clasificar instituciones y con ALMACENES/FARMACIAS para vincular recursos a cada institución.

11. ALMACEN.TIPOS_PROVEEDORES
    Función: Define los tipos de proveedores.
    Campos clave: ID_TIPO_PROVEEDOR (PK), NOMBRE_TIPO_PROVEEDOR, DESCRIPCIÓN.
    Relaciones: Se relaciona con PROVEEDORES para clasificar proveedores según su tipo, lo que permite segmentar y filtrar proveedores.

12. ALMACEN.TIPOS_ALMACEN
    Función: Define los tipos de almacenes.
    Campos clave: ID_TIPO_ALMACEN (PK), NOMBRE_TIPO_ALMACEN, DESCRIPCIÓN.
    Relaciones: Se relaciona con ALMACENES para clasificar almacenes según su función o características.

13. ALMACEN.DETALLES_ALMACEN_FARMACIA
    Función: Detalla la relación entre almacenes y farmacias.
    Campos clave: ID_DETALLES_ALMACEN_FARMACIA (PK), FK_ID_ALMACEN, FK_ID_FARMACIA.
    Relaciones: Permite especificar ubicaciones físicas dentro de farmacias, facilitando la logística y el acceso a insumos.

14. ALMACEN.INVENTARIO_FARMACIA
    Función: Controla el inventario de insumos en farmacias.
    Campos clave: ID_INVENTARIO_FARMACIA (PK), CANTIDAD, LOTE, FK_ID_ALMACEN, FK_ID_DETALLE_ALMACEN, FK_ID_INSUMO, FK_ID_PROVEEDOR.
    Relaciones: Permite registrar la cantidad y ubicación de insumos en farmacias, facilitando la gestión y auditoría.

15. ALMACEN.RECEPCION_INSUMOS
    Función: Registra la recepción de insumos.
    Campos clave: ID_RECEPCION_INSUMO (PK), FK_ID_ALMACEN, FK_ID_INSUMO, FK_ID_PROVEEDOR, FECHA_RECEPCION.
    Relaciones: Permite rastrear el origen y destino de insumos, asegurando la trazabilidad y control de calidad.

16. ALMACEN.RECEPTORES
    Función: Almacena información de receptores.
    Campos clave: ID_RECEPTOR (PK), NOMBRE_RECEPTOR, TELEFONO, FK_ID_TIPO_RECEPTOR.
    Relaciones: Se relaciona con TIPOS_RECEPTORES para clasificar receptores según su función, facilitando la gestión de entregas.

17. ALMACEN.RETIRO
    Función: Registra el retiro de insumos.
    Campos clave: ID_RETIRO (PK), FK_ID_ALMACEN, FK_ID_INSUMO, FK_ID_PROVEEDOR, FECHA_RETIRO.
    Relaciones: Permite registrar quién, cuándo y qué insumo se retira, asegurando control y trazabilidad.

18. ALMACEN.SALIDAS_FARMACIA
    Función: Controla las salidas de insumos de farmacias.
    Campos clave: ID_SALIDA_FARMACIA (PK), FK_ID_ALMACEN, FK_ID_INSUMO, FK_ID_PROVEEDOR, FECHA_SALIDA.
    Relaciones: Permite auditar y controlar la distribución de insumos desde farmacias hacia los usuarios finales.

19. ALMACEN.TRANSFERENCIAS_PENDIENTES
    Función: Registra las transferencias pendientes.
    Campos clave: ID_TRANSFERENCIA_PENDIENTE (PK), FK_ID_ALMACEN_ORIGEN, FK_ID_ALMACEN_DESTINO, FK_ID_INSUMO, CANTIDAD, FECHA_TRANSFERENCIA.
    Relaciones: Permite gestionar y auditar movimientos entre almacenes, asegurando que los insumos lleguen a su destino correcto.

20. ALMACEN.HISTORIAL_MOVIMIENTOS
    Función: Controla el historial de movimientos.
    Campos clave: ID_HISTORIAL_MOVIMIENTO (PK), FK_ID_ALMACEN, FK_ID_INSUMO, FK_ID_PROVEEDOR, FECHA_MOVIMIENTO, TIPO_MOVIMIENTO.
    Relaciones: Permite auditar todos los movimientos realizados, facilitando la trazabilidad y la detección de errores o pérdidas.

21. ALMACEN.DETALLES_VEHICULOS
    Función: Detalla la ubicación de vehículos.
    Campos clave: ID_DETALLES_VEHICULOS (PK), FK_ID_VEHICULO, FK_ID_ALMACEN.
    Relaciones: Permite vincular vehículos a almacenes, facilitando la logística y el control de recursos móviles.

22. ALMACEN.CHOFERES
    Función: Almacena información de choferes.
    Campos clave: ID_CHOFER (PK), NOMBRE_CHOFER, TELEFONO, FK_ID_TIPO_CHOFER.
    Relaciones: Se relaciona con TIPOS_CHOFERES para clasificar choferes según su función, facilitando la asignación de tareas.

23. ALMACEN.CIUDADANOS_CACHE
    Función: Almacena información de ciudadanos.
    Campos clave: ID_CIUDADANO (PK), NOMBRE_CIUDADANO, TELEFONO, FK_ID_TIPO.
    Relaciones: Permite agilizar consultas y validaciones de identidad en procesos de entrega o retiro de insumos.

24. ALMACEN.USUARIOS_FARMACIA
    Función: Almacena información de usuarios de farmacias.
    Campos clave: ID_USUARIO_FARMACIA (PK), NOMBRE_USUARIO, TELEFONO, FK_ID_TIPO.
    Relaciones: Permite gestionar el acceso y roles de usuarios en farmacias, asegurando la seguridad y el control de operaciones.

## Esquema SECURITY

1. SECURITY.USUARIO_ALMACEN_ROLES
   Función: Almacena los roles de usuarios en el almacén.
   Campos clave: ID_USUARIO_ALMACEN_ROLES (PK), FK_ID_USUARIO, FK_ID_ROL.
   Relaciones: Permite definir permisos y niveles de acceso, asegurando que cada usuario tenga las funciones adecuadas según su rol.

2. SECURITY.USUARIOS_ALMACEN
   Función: Almacena información de usuarios del almacén.
   Campos clave: ID_USUARIO_ALMACEN (PK), NOMBRE_USUARIO, TELEFONO, FK_ID_TIPO.
   Relaciones: Permite gestionar usuarios y su vinculación a roles, asegurando la seguridad y el control de operaciones.

3. SECURITY.USUARIOS_INSTITUCION
   Función: Almacena información de usuarios de instituciones.
   Campos clave: ID_USUARIO_INSTITUCION (PK), NOMBRE_USUARIO, TELEFONO, FK_ID_TIPO.
   Relaciones: Permite gestionar usuarios de instituciones, facilitando la administración y el acceso a recursos.

4. SECURITY.USUARIOS_FARMACIA
   Función: Almacena información de usuarios de farmacias.
   Campos clave: ID_USUARIO_FARMACIA (PK), NOMBRE_USUARIO, TELEFONO, FK_ID_TIPO.
   Relaciones: Permite gestionar usuarios de farmacias, asegurando la correcta administración y control de insumos.

5. SECURITY.USUARIO_MFA
   Función: Almacena información de usuarios de MFA.
   Campos clave: ID_USUARIO_MFA (PK), NOMBRE_USUARIO, TELEFONO, FK_ID_TIPO.
   Relaciones: Permite implementar autenticación multifactor, aumentando la seguridad del sistema.

6. SECURITY.LOGIN_ATTEMPTS
   Función: Almacena intentos de login.
   Campos clave: ID_LOGIN_ATTEMPTS (PK), FK_ID_USUARIO, FECHA_LOGIN, IP.
   Relaciones: Permite auditar intentos de acceso, detectar posibles ataques y mejorar la seguridad.

7. SECURITY.users
   Función: Almacena información de usuarios.
   Campos clave: ID_USER (PK), NOMBRE_USER, EMAIL, FK_ID_TIPO.
   Relaciones: Permite gestionar usuarios generales del sistema, facilitando la administración y el acceso.

8. SECURITY.failed_jobs
   Función: Almacena información de trabajos fallidos.
   Campos clave: ID_FAILED_JOBS (PK), FK_ID_JOB, FK_ID_RETRY, FECHA_FALLIDO.
   Relaciones: Permite auditar procesos fallidos, facilitando la detección y corrección de errores.

9. SECURITY.personal_access_tokens
   Función: Almacena tokens de acceso personal.
   Campos clave: ID_PERSONAL_ACCESS_TOKENS (PK), FK_ID_USUARIO, FK_ID_TOKEN.
   Relaciones: Permite gestionar el acceso seguro a la API y recursos del sistema.

10. SECURITY.password_reset_tokens
    Función: Almacena tokens de restablecimiento de contraseña.
    Campos clave: ID_PASSWORD_RESET_TOKENS (PK), FK_ID_USUARIO, FK_ID_TOKEN.
    Relaciones: Permite gestionar la recuperación de cuentas, asegurando la seguridad y el acceso controlado.

---

Este listado incluye todas las tablas del backend, agrupadas por esquema, con función, campos clave y relaciones explicadas para que se entienda su importancia en la lógica del negocio. Si necesitas la descripción de alguna tabla específica, indícalo.