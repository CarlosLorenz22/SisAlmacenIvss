# Ajuste en `AlmacenController@store`

## Contexto
- Se reportaba error 500 al crear un almacén: `Undefined property: stdClass::$NEXT_ID`.
- En el log también aparecían errores relacionados con transacciones/salvavidas (`savepoint`) por el driver Oracle (`yajra/oci8`).
- Se había solicitado eliminar cualquier uso de transacciones en el controlador.

## Causa raíz
- El método `store()` calculaba el siguiente ID con un `SELECT` de Oracle:
  - `Select NVL(Max(ID_ALMACEN),0)+1 as NEXT_ID from ALMACENES`
- La respuesta se leía como `DB::selectOne(...)` y se accedía con `$nextId->NEXT_ID`.
- En el entorno actual, el objeto retornado no exponía la propiedad `NEXT_ID` (mismatch de alias/case), generando el 500.

## Solución aplicada
- Reemplazado el cálculo del próximo ID por una operación Eloquent/Query Builder estándar:
  - `$maxId = DB::table('ALMACENES')->max('ID_ALMACEN');`
  - `$nextId = ($maxId ?? 0) + 1;`
- Se usa directamente `$nextId` al crear el registro:
  - `'ID_ALMACEN' => $nextId`
- No se usan transacciones en `store`, `update` ni `destroy`.
- Se mantiene la validación requerida de `FK_ID_TIPO` y la verificación de existencia en `TIPOS_ALMACEN`.

## Archivo modificado
- `app/Http/Controllers/Almacenes/AlmacenController.php`
  - Bloque del método `store()` (cálculo del ID y creación).

## Resultado de las pruebas
- `POST /api/almacenes` con cuerpo JSON válido y encabezado `Accept: application/json` devuelve:
  - `{"success":true,"message":"Almacén creado exitosamente.","data":{"STATUS":"A","NOMBRE_ALMACEN":"Almacen Nuevo","FK_ID_TIPO":1,"ID_ALMACEN":5}}`
- Estado CRUD:
  - GET lista: OK
  - GET por ID: OK
  - PUT actualizar: OK
  - DELETE eliminar: OK
  - POST crear: OK tras el ajuste

## Notas
- La ruta `Route::get('/almacenes', [UsuarioController::class, 'getAlmacenes'])` coexiste con `route::resource('almacenes', ...)` bajo `api.php`. Para evitar ambigüedad en pruebas de GET, considerar comentar la ruta duplicada o renombrarla.
- Si en el futuro se desea delegar la generación de `ID_ALMACEN` a la base de datos (secuencia/trigger), se puede omitir el cálculo y no enviar `ID_ALMACEN` en el `create()`.

## Uso desde frontend React

### Con `fetch`
```javascript
// Crear almacén
async function crearAlmacen() {
  const resp = await fetch('http://127.0.0.1:8000/api/almacenes', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      NOMBRE_ALMACEN: 'Almacen Nuevo',
      STATUS: 'A',
      FK_ID_TIPO: 1,
    }),
  });
  const data = await resp.json();
  console.log(data);
}

// Listar almacenes
async function listarAlmacenes() {
  const resp = await fetch('http://127.0.0.1:8000/api/almacenes', {
    headers: { 'Accept': 'application/json' },
  });
  const data = await resp.json();
  console.log(data);
}

// Actualizar almacén
async function actualizarAlmacen(id) {
  const resp = await fetch(`http://127.0.0.1:8000/api/almacenes/${id}`, {
    method: 'PUT',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ NOMBRE_ALMACEN: 'Nombre Actualizado' }),
  });
  const data = await resp.json();
  console.log(data);
}

// Eliminar almacén
async function eliminarAlmacen(id) {
  const resp = await fetch(`http://127.0.0.1:8000/api/almacenes/${id}`, {
    method: 'DELETE',
    headers: { 'Accept': 'application/json' },
  });
  const data = await resp.json();
  console.log(data);
}
```

### Con `axios`
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json' },
});

export async function crearAlmacenAxios() {
  const { data } = await api.post('/almacenes', {
    NOMBRE_ALMACEN: 'Almacen Nuevo',
    STATUS: 'A',
    FK_ID_TIPO: 1,
  });
  console.log(data);
}

export async function listarAlmacenesAxios() {
  const { data } = await api.get('/almacenes');
  console.log(data);
}

export async function actualizarAlmacenAxios(id) {
  const { data } = await api.put(`/almacenes/${id}`, {
    NOMBRE_ALMACEN: 'Nombre Actualizado',
  });
  console.log(data);
}

export async function eliminarAlmacenAxios(id) {
  const { data } = await api.delete(`/almacenes/${id}`);
  console.log(data);
}
```

### Consideraciones
- Incluir `Accept: application/json` asegura que Laravel devuelva JSON y no la página HTML por defecto.
- Si activas autenticación (JWT/Sanctum), añade el token en el encabezado `Authorization: Bearer <token>`.
- Verifica que no haya rutas duplicadas que entren en conflicto con `api/almacenes`.
