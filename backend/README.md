# Backend de Tazza Du Vita

Servidor HTTP con Node.js y Express (módulos ES). En esta etapa expone comprobaciones de estado (del servidor y de la conexión a MySQL); no incluye autenticación ni endpoints de negocio. El código de la aplicación todavía no usa tablas; el esquema de categorías y productos está definido en `db/migrations/` y se aplica de forma manual (ver [Esquema de base de datos](#esquema-de-base-de-datos-categories-y-products)).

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

La conexión de la aplicación solo ejecuta consultas y modificaciones de datos (DML), por lo que esta cuenta no necesita crear tablas. Las migraciones (DDL) se ejecutan con una cuenta administrativa aparte, nunca con `tazza_app` (ver [Esquema de base de datos](#esquema-de-base-de-datos-categories-y-products)).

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

## Esquema de base de datos (categories y products)

**Estado:** la migración `db/migrations/001-create-categories-and-products.sql` está escrita y revisada, pero no se aplica automáticamente ni el backend usa todavía estas tablas (no hay repositorio ni endpoints de productos). Es compatible con MySQL 8.0 (8.0.16 o superior) y 8.4 LTS; no con MariaDB. Tanto la migración como las pruebas de integración se escribieron sin ejecutarse contra un servidor real: la primera aplicación en `tazza_du_vita_test` es su verificación.

### Resumen del esquema

Motor InnoDB, `utf8mb4`, collation `utf8mb4_0900_ai_ci`. Nombres en inglés, `snake_case`, tablas en plural.

| Tabla | Columna | Tipo | Reglas |
|---|---|---|---|
| `categories` | `id` | `INT UNSIGNED AUTO_INCREMENT` | Clave primaria. |
| | `slug` | `VARCHAR(40)` | Obligatorio, único y no vacío ni solo espacios. |
| | `name` | `VARCHAR(60)` | Obligatorio; no vacío ni solo espacios. |
| `products` | `id` | `INT UNSIGNED AUTO_INCREMENT` | Clave primaria. |
| | `category_id` | `INT UNSIGNED` | Obligatorio; clave foránea a `categories.id` (`ON UPDATE RESTRICT`, `ON DELETE RESTRICT`) con índice `idx_products_category_id`. |
| | `name` | `VARCHAR(120)` | Obligatorio; no vacío ni solo espacios. |
| | `description` | `VARCHAR(1000)` | Obligatorio. La longitud mínima la valida la aplicación, no la base de datos. |
| | `price` | `DECIMAL(10,2)` | Obligatorio; estrictamente mayor que cero. |
| | `stock` | `INT` | Obligatorio; mayor o igual que cero. |
| | `image_reference` | `VARCHAR(255)` | Opcional (`NULL` por defecto). |
| | `publication_status` | `ENUM('published','unpublished')` | Obligatorio; `unpublished` por defecto. |
| | `created_at`, `updated_at` | `DATETIME` | Obligatorios; UTC (ver más abajo). |

No se insertan categorías ni productos: no hay datos semilla.

### Convención de fechas (UTC)

`DATETIME` no guarda zona horaria ni convierte valores: la convención es que siempre contenga UTC.

- **Valores predeterminados:** `created_at` y `updated_at` usan `DEFAULT (UTC_TIMESTAMP())`, que no depende de la zona horaria de la sesión ni del servidor. No se usa `CURRENT_TIMESTAMP`, que sí depende de la sesión.
- **Actualizaciones:** MySQL solo admite `ON UPDATE CURRENT_TIMESTAMP`, no `ON UPDATE UTC_TIMESTAMP()`. Por eso `updated_at` **no se actualiza solo**: toda sentencia `UPDATE` sobre `products` debe incluir `updated_at = UTC_TIMESTAMP()`. La base de datos no lo garantiza para otros escritores; esa responsabilidad es del futuro repositorio de productos. La alternativa de un trigger `BEFORE UPDATE` no se incluyó porque no está autorizada y requiere privilegios adicionales.
- **Lectura desde Node.js:** `mysql2` interpreta los `DATETIME` según su opción `timezone` (por defecto, la hora local del servidor Node). El futuro repositorio deberá configurarla para leer en UTC; está pendiente de verificar cuando exista ese código.

### Aplicar la migración (manual, cuenta administrativa)

1. Empieza siempre por la base de pruebas `tazza_du_vita_test`. La base `tazza_du_vita` no se toca hasta aprobar el resultado.
2. Con una **cuenta administrativa** (no `tazza_app`), comprueba el destino: `SELECT DATABASE();` debe devolver `tazza_du_vita_test`.
3. Ejecuta el archivo sobre esa base. Con el cliente `mysql` (pide la contraseña sin escribirla en el comando):

   ```bash
   mysql --user=<cuenta_administrativa> --password --database=tazza_du_vita_test < db/migrations/001-create-categories-and-products.sql
   ```

   En MySQL Workbench: selecciona `tazza_du_vita_test` como esquema predeterminado, abre el archivo y ejecútalo completo, sin activar opciones que continúen tras un error.
4. Comprueba el resultado con `SHOW CREATE TABLE categories;` y `SHOW CREATE TABLE products;`, y ejecuta las pruebas de integración (siguiente sección).

### Ejecución parcial o repetida, y recuperación

- El archivo no es transaccional: cada `CREATE TABLE` confirma por sí solo (commit implícito) y no se puede revertir como bloque. Crea `categories` primero y `products` después.
- **Repetida:** si las tablas ya existen, falla a propósito en la primera sentencia con el error 1050 (`ER_TABLE_EXISTS_ERROR`). No usa `IF NOT EXISTS` para no ocultar una estructura previa distinta de la esperada.
- **Parcial:** si falla la segunda sentencia, `categories` ya existe y `products` no.
- **Recuperación recomendada en `tazza_du_vita_test`:** (1) Lee el mensaje de error y corrige la causa. (2) Con la cuenta administrativa y confirmando antes `SELECT DATABASE();` = `tazza_du_vita_test`, revisa con `SHOW TABLES;` qué tablas quedaron. (3) Como esa base es desechable, elimina manualmente las tablas que quedaron, primero `products` y después `categories`, y vuelve a ejecutar el archivo completo. (4) Si falló por una diferencia con una estructura previa, no la sobrescribas sin revisarla. En una base con datos que importen no hay reversión automática: restaura desde una copia de seguridad hecha antes de migrar.

### Pruebas de integración del esquema

`tests/integration/product-schema.integration.js` comprueba contra un MySQL real las tablas, columnas, tipos, claves, restricciones, valores predeterminados, el comportamiento de `DECIMAL(10,2)`, `utf8mb4` y las fechas en UTC. **Escriben datos** (dentro de transacciones que siempre terminan en `ROLLBACK`), por eso no forman parte de `npm test`.

1. Aplica la migración en `tazza_du_vita_test` (sección anterior).
2. `cp .env.test.example .env.test` y completa `DB_PASSWORD` de `tazza_app` (en PowerShell: `Copy-Item .env.test.example .env.test`). `.env.test` está excluido de Git. La cuenta solo necesita `SELECT`, `INSERT`, `UPDATE` y `DELETE` sobre `tazza_du_vita_test`; no se amplían sus permisos.
En MySQL local con `caching_sha2_password` y sin TLS, puede ser necesario usar `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` en `.env.test` (solo para conexiones locales). La plantilla mantiene `false` como valor seguro.

3. Ejecuta:

   ```bash
   npm run test:integration:schema
   ```

   Requiere Node.js 20.6 o superior (usa `--env-file`).

**Protecciones.** Antes de escribir, las pruebas abortan si no se cumple alguna de estas condiciones: `DB_NAME` es exactamente `tazza_du_vita_test` (se lee de las variables de entorno efectivas, no solo del archivo: las variables ya definidas en el sistema tienen prioridad sobre `.env.test`); `SELECT DATABASE()` devuelve exactamente ese nombre; el modo SQL de la sesión es estricto; ambas tablas existen y utilizan InnoDB; y `FOREIGN_KEY_CHECKS` está habilitado en la sesión. No basta con que el nombre termine en `_test`. Las pruebas no ejecutan DDL, `TRUNCATE` ni `DROP`, y al terminar comprueban si quedaron registros asociados al prefijo de la ejecución. Si detectan residuos, informan los identificadores y fallan sin borrarlos; la recuperación corresponde al propietario.

**Comportamientos esperados, pendientes de verificación en MySQL real** (las pruebas buscan comprobarlos y el futuro servicio de productos debe validarlos antes de escribir):

- Un precio con más de dos decimales **no se rechaza: MySQL lo redondea** (por ejemplo, `10.005` se guarda como `10.01`) y solo emite una nota. La aplicación debe validar el máximo de dos decimales. Un valor positivo que se redondea a `0.00` sí falla por la restricción `price > 0`.
- La unicidad de `categories.slug` ignora mayúsculas y acentos (`cafe`, `CAFE` y `café` colisionan) por la collation `utf8mb4_0900_ai_ci`.
- Los límites de texto se cuentan en caracteres, no en bytes.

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
| `.env.test.example` | Plantilla de variables para las pruebas de integración del esquema (`.env.test`), sin credenciales. |
| `db/migrations/001-create-categories-and-products.sql` | Migración inicial: tablas `categories` y `products`. Se ejecuta manualmente. |
| `tests/app.test.js` | Pruebas de `GET /api/health` y de las rutas inexistentes. |
| `tests/health-db.test.js` | Pruebas de `GET /api/health/db` (200, 503 y sin filtrar información sensible). |
| `tests/config.test.js` | Pruebas de la lectura del puerto y de la configuración de MySQL. |
| `tests/db.test.js` | Pruebas del pool con simulaciones (creación diferida, reutilización, cierre). |
| `tests/integration/db.integration.js` | Prueba opcional contra MySQL real (`npm run test:integration`). |
| `tests/integration/product-schema.integration.js` | Pruebas del esquema con escritura, solo contra `tazza_du_vita_test` (`npm run test:integration:schema`). |
