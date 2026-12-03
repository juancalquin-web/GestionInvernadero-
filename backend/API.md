# API – Gestión de invernadero

Base: `/api` (mismo origen que el frontend, p. ej. `fetch('/api/cultivos')`).
Cuerpo y respuestas en JSON. Todos los errores salen como `{ "error": "mensaje" }` con su código HTTP
(400 datos inválidos, 401 sin sesión, 403 sin permiso, 404 no existe, 409 duplicado).

## Sesión
Después del login se envía el token en **cada** petición protegida:

```js
fetch('/api/cultivos', { headers: { Authorization: 'Bearer ' + token } })
```

El token dura 8 h (configurable). Cerrar sesión = borrar el token en el frontend.

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| POST | `/auth/login` | público | Body `{ correo, clave }` → `{ token, usuario }`. `usuario.rol` es `"usuario"` o `"admin"` y sirve para redirigir al panel. |
| POST | `/auth/logout` | cualquiera | Responde `{ ok: true }` |
| GET | `/auth/me` | cualquiera | Datos de la cuenta con sesión |
| GET | `/resumen` | cualquiera | Usuario: `{ cultivos, sensores, lecturas, metricas[] }` (por sensor: promedio, minimo, maximo, ultimo, cantidad). Admin: `{ usuarios, invernaderos, cultivos, sensores, lecturas }` |

## Usuario (rol `usuario`)

Cultivo: `{ id, usuarioId, nombre, tipo, fecha: "AAAA-MM-DD", estacional }`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/cultivos?tipo=Flor&orden=asc` | Lista propia. `tipo` filtra, `orden` por fecha (`asc` / `desc`, por defecto `desc`) |
| GET | `/cultivos/tipos` | Tipos existentes (para llenar el filtro) |
| POST | `/cultivos` | Body `{ nombre, tipo, fecha, estacional }` (todos obligatorios) |
| GET / PUT / DELETE | `/cultivos/:id` | PUT acepta solo los campos a cambiar. DELETE → 204 |

Sensor: `{ id, usuarioId, nombre, descripcion, unidad, estado }` (`estado`: Activo, Desconectado o Mantenimiento; por defecto Activo). El `nombre` es único en todo el sistema (repetido → 409).

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/sensores` | Lista propia |
| POST | `/sensores` | Body `{ nombre, descripcion, unidad, estado? }` |
| GET / PUT / DELETE | `/sensores/:id` | DELETE borra también sus datos → 204 |
| GET | `/sensores/:id/lecturas?desde=&hasta=` | Datos ordenados por fecha para el gráfico: `[{ id, sensor: "<nombre>", sensorId, fecha: ISO, valor }]` |
| POST | `/sensores/:id/lecturas` | Body `{ valor, fecha? }` (sin fecha usa la hora actual) |

## Administrador (rol `admin`)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/admin/usuarios` | Todas las cuentas con `cantidadCultivos` y `cantidadSensores` |
| POST | `/admin/usuarios` | Body `{ nombre, correo, clave (mín. 6), rol? }`. Invernadero vacío |
| DELETE | `/admin/usuarios/:id` | Borra la cuenta + sus cultivos, sensores y datos → 204. No permite borrar admins |
| GET | `/admin/invernaderos?usuarioId=` | `[{ usuario, cultivos[], sensores[] }]`; con `usuarioId` filtra por uno |

Un usuario no puede usar rutas de admin ni al revés (403).

## Cuentas de prueba (datos iniciales)
`juan.calquin@mail.udp.cl` / `1234`, `paulina.gonzalez10@mail.udp.cl` / `1234`,
`diego.guzman@mail.udp.cl` / `1234`, `admin@mail.udp.cl` / `admin123`

## Nota para el service worker
`sw.js` guarda en caché todas las respuestas GET, incluidas las de `/api`. Hay que excluirlas
(`if (new URL(request.url).pathname.startsWith('/api/')) return;` al inicio del handler `fetch`),
si no, tras cerrar sesión se podrían ver datos de otro usuario sin conexión.