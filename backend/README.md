# Backend de Tazza Du Vita

Servidor HTTP con Node.js y Express (módulos ES). En esta etapa expone comprobaciones de estado (del servidor y de la conexión a MySQL); no incluye autenticación ni endpoints de negocio, y todavía no crea ni usa tablas.

## Requisitos

- Node.js 20 o superior (verificado únicamente con Node.js 22).
- npm.
- MySQL Server 8.0 accesible (solo necesario para `/api/health/db`; el servidor arranca sin él).

La carga automática de `backend/.env` usa `process.loadEnvFile`, disponible desde Node.js 20.12 (y 21.7). En versiones anteriores, define las variables en el sistema. Express 5 requiere como mínimo Node.js 18; se fija `>=20` en `package.json` porque Node.js 18 ya no recibe soporte.

## Instalación

```bash
cd backend
npm install
```

## Configuración

Las variables de entorno se leen de `backend/.env` (si existe) al iniciar con `npm start` o `npm run dev`. Las variables ya definidas en el sistema tienen prioridad sobre el archivo.

```bash
cp .env.example .env     # en Windows (PowerShell): Copy-Item .env.example .env
```

| Variable | Obligatoria | Predeterminado | Descripción |
|---|---|---|---|
| `PORT` | No | `4000` | Puerto HTTP. |
| `DB_HOST` | No | `localhost` | Servidor MySQL. |
| `DB_PORT` | No | `3306` | Puerto de MySQL. |
| `DB_USER` | Sí | — | Usuario de la aplicación. No uses `root`. |
| `DB_PASSWORD` | No | vacía | Contraseña del usuario. |
| `DB_NAME` | Sí | — | Base de datos a la que se conecta. |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | No | `false` | Permite recuperar la clave pública RSA exclusivamente para MySQL local. |

`.env` está excluido de Git: nunca subas credenciales reales. `.env.example` solo contiene nombres y valores no sensibles.

### Autenticación con MySQL local

MySQL 8 utiliza habitualmente `caching_sha2_password`.

Si una conexión de desarrollo local presenta el error
`PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`, puede configurarse:

DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true

Esta opción solamente está permitida cuando DB_HOST es
localhost o 127.0.0.1.

Para conexiones remotas se debe utilizar TLS con verificación
de certificados o una clave pública del servidor previamente
confiable.

No habilitar esta opción indiscriminadamente en producción.

### Cuenta de MySQL para la aplicación

Crea (una sola vez, desde MySQL Workbench) una base de datos vacía y un usuario propio para la aplicación, en lugar de usar `root`. Ejemplo; cambia la contraseña por una propia y no la guardes en el repositorio:

```sql
CREATE DATABASE tazza_du_vita CHARACTER SET utf8mb4;
CREATE USER 'tazza_app'@'localhost' IDENTIFIED BY 'CAMBIA_ESTA_CLAVE';
GRANT SELECT, INSERT, UPDATE, DELETE ON tazza_du_vita.* TO 'tazza_app'@'localhost';
```

Esta etapa solo ejecuta `SELECT 1`, así que no necesita crear tablas. Los privilegios definitivos (por ejemplo, los de migraciones) se definirán con el esquema.

## Iniciar el servidor

```bash
npm start
```

El puerto se toma de la variable de entorno `PORT`. Si no se define, se usa `4000`.

```bash
PORT=5000 npm start
```

Para reiniciar automáticamente al guardar cambios durante el desarrollo:

```bash
npm run dev
```

## Comprobar que funciona

```bash
curl -i http://localhost:4000/api/health
```

Respuesta esperada: HTTP 200 con un JSON similar a:

```json
{ "status": "ok", "service": "tazza-du-vita-backend", "timestamp": "2026-11-29T20:00:00.000Z" }
```

### Comprobar la conexión con MySQL

```bash
curl -i http://localhost:4000/api/health/db
```

- Conexión correcta: HTTP 200 con `{ "status": "ok", "service": "tazza-du-vita-backend", "database": "up", "timestamp": "..." }`.
- Fallo (MySQL apagado, credenciales incorrectas, variables sin definir...): HTTP 503 con `{ "status": "error", "error": "database_unavailable", "message": "Base de datos no disponible." }`. La respuesta no incluye detalles; el motivo (código del error de MySQL o nombres de variables faltantes) aparece en la consola del servidor, sin contraseñas.

`GET /api/health` no consulta la base de datos y no cambia. El servidor arranca aunque MySQL no esté disponible.

Cualquier ruta no definida responde HTTP 404 con `{ "error": "not_found", "message": "Ruta no encontrada." }`.

## Pruebas

```bash
npm test
```

Usan el ejecutor nativo de Node.js (`node:test`); no requieren dejar el servidor iniciado ni una base de datos real (la conexión se simula).

### Prueba de integración opcional con MySQL real

No forma parte de `npm test`. Con `backend/.env` configurado y MySQL en ejecución:

```bash
npm run test:integration
```

Solo ejecuta `SELECT 1` (lectura). Si falta `DB_USER` o `DB_NAME`, las pruebas se omiten. Requiere que exista `backend/.env` (usa `--env-file`).

## Conexión a MySQL

`src/db.js` usa `mysql2` (API de promesas) con un pool de conexiones. El pool no se crea al importar el módulo: se crea la primera vez que se usa y se reutiliza después. `mysql2` también se importa en ese momento. Los errores del pool se reportan como 503 en `/api/health/db` y no impiden que el servidor atienda otras rutas.

Al recibir `SIGINT` o `SIGTERM` (Ctrl+C), el servidor deja de aceptar peticiones, espera las que están en curso y cierra el pool (máximo 10 s).

## Estructura

| Archivo | Responsabilidad |
|---|---|
| `src/app.js` | Crea y configura la aplicación Express (rutas y manejo de 404). No abre ningún puerto. |
| `src/server.js` | Punto de entrada: carga `.env`, inicia el servidor y gestiona el cierre ordenado. |
| `src/config.js` | Lectura de la configuración desde variables de entorno (puerto y base de datos). |
| `src/db.js` | Pool de conexiones MySQL (creación diferida), comprobación `SELECT 1` y cierre. |
| `.env.example` | Plantilla de variables de entorno, sin credenciales. |
| `tests/app.test.js` | Pruebas de `GET /api/health` y de las rutas inexistentes. |
| `tests/health-db.test.js` | Pruebas de `GET /api/health/db` (200, 503 y sin filtrar información sensible). |
| `tests/config.test.js` | Pruebas de la lectura del puerto y de la configuración de MySQL. |
| `tests/db.test.js` | Pruebas del pool con simulaciones (creación diferida, reutilización, cierre). |
| `tests/integration/db.integration.js` | Prueba opcional contra MySQL real (`npm run test:integration`). |
