# Backend de Tazza Du Vita

Servidor HTTP inicial con Node.js y Express (módulos ES). En esta etapa solo expone una comprobación de estado; no incluye base de datos, autenticación ni endpoints de negocio.

## Requisitos

- Node.js 20 o superior (verificado únicamente con Node.js 22).
- npm.

Express 5 requiere como mínimo Node.js 18; se fija `>=20` en `package.json` porque Node.js 18 ya no recibe soporte.

## Instalación

```bash
cd backend
npm install
```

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

Cualquier ruta no definida responde HTTP 404 con `{ "error": "not_found", "message": "Ruta no encontrada." }`.

## Pruebas

```bash
npm test
```

Usan el ejecutor nativo de Node.js (`node:test`); no requieren dependencias adicionales ni dejar el servidor iniciado.

## Estructura

| Archivo | Responsabilidad |
|---|---|
| `src/app.js` | Crea y configura la aplicación Express (rutas y manejo de 404). No abre ningún puerto. |
| `src/server.js` | Punto de entrada: lee la configuración e inicia el servidor. |
| `src/config.js` | Lectura de la configuración desde variables de entorno (puerto). |
| `tests/app.test.js` | Pruebas de `GET /api/health` y de las rutas inexistentes. |
| `tests/config.test.js` | Pruebas de la lectura del puerto. |
