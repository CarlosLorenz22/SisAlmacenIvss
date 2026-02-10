-- Insertar detalles de vehículos existentes

INSERT INTO DETALLES_VEHICULOS (
    ID_DETALLE_VEHICULO, 
    FK_MATRICULA_VEHICULO, 
    MARCA, 
    MODELO, 
    ANIO, 
    COLOR, 
    NUMERO_MOTOR, 
    NUMERO_SERIAL, 
    NUMERO_CHASIS, 
    KILOMETRAJE, 
    COMBUSTIBLE, 
    NUMERO_PUERTAS, 
    NUMERO_ASIENTOS, 
    OBSERVACIONES, 
    STATUS,
    FECHA_CREACION,
    FECHA_ACTUALIZACION
)
VALUES (
    1, 
    'ABC-123', 
    'Ford', 
    'F-150', 
    2020, 
    'Blanco', 
    'FD2020-12345', 
    'SN-ABC123-2020', 
    'CH-ABC123-FD2020', 
    45000.50, 
    'GASOLINA', 
    4, 
    5, 
    'Camión de carga pesada en buen estado', 
    'A',
    SYSDATE,
    SYSDATE
);

INSERT INTO DETALLES_VEHICULOS (
    ID_DETALLE_VEHICULO, 
    FK_MATRICULA_VEHICULO, 
    MARCA, 
    MODELO, 
    ANIO, 
    COLOR, 
    NUMERO_MOTOR, 
    NUMERO_SERIAL, 
    NUMERO_CHASIS, 
    KILOMETRAJE, 
    COMBUSTIBLE, 
    NUMERO_PUERTAS, 
    NUMERO_ASIENTOS, 
    OBSERVACIONES, 
    STATUS,
    FECHA_CREACION,
    FECHA_ACTUALIZACION
)
VALUES (
    2, 
    'XYZ-789', 
    'Toyota', 
    'Hilux', 
    2019, 
    'Gris', 
    'TY2019-67890', 
    'SN-XYZ789-2019', 
    'CH-XYZ789-TY2019', 
    78500.25, 
    'DIESEL', 
    4, 
    5, 
    'Pickup para distribución ligera, mantenimiento al día', 
    'A',
    SYSDATE,
    SYSDATE
);

COMMIT;
