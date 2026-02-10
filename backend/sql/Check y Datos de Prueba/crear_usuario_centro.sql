-- ============================================
-- SCRIPT PARA CREAR USUARIO DE CENTRO RECEPTOR
-- ============================================

-- 1. Verificar instituciones disponibles
SELECT id_institucion, nombre_institucion 
FROM instituciones_almacen 
WHERE ROWNUM <= 5;

-- 2. Crear almacén para la institución (usar institución ID 2 por ejemplo)
INSERT INTO almacenes (
    id_almacen,
    nombre_almacen,
    status,
    fk_id_tipo,
    fk_id_institucion,
    fecha_creacion,
    fecha_modificacion
) VALUES (
    SEQ_ALMACEN.NEXTVAL,
    'Almacén Hospital Central',
    'A',
    2, -- Tipo de almacén (verificar tabla tipos_almacenes)
    2, -- ID de la institución destino
    SYSDATE,
    SYSDATE
);

-- Obtener el ID del almacén creado
SELECT SEQ_ALMACEN.CURRVAL as ultimo_almacen FROM DUAL;

-- 3. Crear detalles del almacén (usar el ID obtenido arriba, ejemplo: 105)
INSERT INTO detalles_almacenes (
    id_detalle_almacen,
    fk_id_almacen,
    area,
    nivel_piso,
    rack,
    pasillo,
    fecha_creacion,
    fecha_modificacion
) VALUES (
    SEQ_DETALLE_ALMACEN.NEXTVAL,
    105, -- Reemplazar con el ID del almacén creado
    'Farmacia Principal',
    'Piso 1',
    'R-01',
    'P-A',
    SYSDATE,
    SYSDATE
);

-- 4. Verificar roles disponibles
SELECT id_rol, nombre_rol 
FROM roles_usuarios 
ORDER BY id_rol;

-- 5. Crear usuario del centro
-- Primero verificar si existe en la tabla ciudadano
SELECT * FROM SIRA.CIUDADANO WHERE CEDULA = 'V12345678';

-- Si existe, crear el usuario
INSERT INTO usuarios_almacen (
    id_usuario,
    fk_id_almacen,
    fk_id_rol,
    usuario,
    password,
    email,
    status,
    fecha_creacion,
    fecha_modificacion
) VALUES (
    SEQ_USUARIO.NEXTVAL,
    105, -- ID del almacén del centro
    4, -- Rol de Usuario Centro Receptor (crear si no existe)
    'centro_hospital',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: password
    'centro@hospital.com',
    'A',
    SYSDATE,
    SYSDATE
);

-- 6. Crear algunos insumos de prueba si no existen
INSERT INTO insumos (
    id_insumo,
    nombre_insumo,
    tipo_insumo,
    unidad_medida,
    status,
    fecha_creacion,
    fecha_modificacion
) VALUES (
    SEQ_INSUMO.NEXTVAL,
    'Guantes Quirúrgicos',
    'Material Médico',
    'Caja',
    'A',
    SYSDATE,
    SYSDATE
);

-- 7. Verificar que todo se creó correctamente
SELECT 
    u.id_usuario,
    u.usuario,
    u.email,
    a.nombre_almacen,
    a.fk_id_institucion,
    i.nombre_institucion,
    r.nombre_rol
FROM usuarios_almacen u
INNER JOIN almacenes a ON u.fk_id_almacen = a.id_almacen
LEFT JOIN instituciones_almacen i ON a.fk_id_institucion = i.id_institucion
INNER JOIN roles_usuarios r ON u.fk_id_rol = r.id_rol
WHERE u.usuario = 'centro_hospital';

-- 8. Ver detalles del almacén creado
SELECT 
    d.id_detalle_almacen,
    d.area,
    d.nivel_piso,
    d.rack,
    d.pasillo,
    a.nombre_almacen
FROM detalles_almacenes d
INNER JOIN almacenes a ON d.fk_id_almacen = a.id_almacen
WHERE a.fk_id_institucion = 2;

-- ============================================
-- CREDENCIALES DEL USUARIO CREADO:
-- Usuario: centro_hospital
-- Password: password
-- Email: centro@hospital.com
-- Rol: Usuario Centro Receptor (ID 4)
-- ============================================
