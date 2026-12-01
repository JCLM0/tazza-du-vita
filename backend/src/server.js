import { fileURLToPath } from "node:url";

import { createApp } from "./app.js";
import { getPort } from "./config.js";
import { createDatabase } from "./db.js";

const SHUTDOWN_TIMEOUT_MS = 10000;

// Carga backend/.env si existe. Las variables ya definidas en el entorno tienen prioridad.
// process.loadEnvFile es nativo (Node.js 20.12+ y 21.7+); sin él, se usan solo las variables del sistema.
function loadEnvFile() {
    if (typeof process.loadEnvFile !== "function") {
        console.warn("Esta versión de Node.js no puede cargar .env; se usarán solo las variables del sistema.");
        return;
    }

    try {
        process.loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.warn(`No se pudo leer .env (${error.code ?? error.name}).`);
        }
    }
}

loadEnvFile();

const port = getPort();
const db = createDatabase();
const app = createApp({ db });

// Express arranca aunque MySQL no esté disponible: /api/health/db informará 503 en ese caso.
const server = app.listen(port, () => {
    console.log(`Servidor de Tazza Du Vita escuchando en http://localhost:${port}`);
});

let shuttingDown = false;

// Cierre ordenado: deja de aceptar peticiones, espera las que están en curso y cierra el pool.
async function shutdown(signal) {
    if (shuttingDown) {
        return;
    }
    shuttingDown = true;
    console.log(`Recibida la señal ${signal}; cerrando el servidor...`);

    const forceTimer = setTimeout(() => {
        console.error("El cierre ordenado tardó demasiado; se fuerza la salida.");
        process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceTimer.unref();

    try {
        const closed = new Promise((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
        });
        server.closeIdleConnections();
        await closed;
        await db.close();
        console.log("Servidor y conexiones a la base de datos cerrados.");
    } catch (error) {
        console.error(`Error durante el cierre (${error.code ?? error.name}).`);
        process.exitCode = 1;
    }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
