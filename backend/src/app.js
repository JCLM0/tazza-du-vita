import express from "express";

import { DbConfigError } from "./config.js";
import { createDatabase } from "./db.js";

/**
 * Crea y configura la aplicación Express sin iniciar el servidor,
 * de modo que las pruebas puedan usarla directamente.
 *
 * @param {object} [options]
 * @param {object} [options.db] Acceso a la base de datos ({ checkConnection }); por defecto, el real.
 * @param {object} [options.logger] Registro de errores; por defecto, console.
 */
export function createApp({ db = createDatabase(), logger = console } = {}) {
    const app = express();

    app.get("/api/health", (req, res) => {
        res.status(200).json({
            status: "ok",
            service: "tazza-du-vita-backend",
            timestamp: new Date().toISOString(),
        });
    });

    app.get("/api/health/db", async (req, res) => {
        try {
            await db.checkConnection();
            res.status(200).json({
                status: "ok",
                service: "tazza-du-vita-backend",
                database: "up",
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            // Solo se registra el código del error: el mensaje de mysql2 puede incluir usuario o host.
            // Los errores de configuración (DbConfigError) solo nombran variables, así que sí se registran.
            const detail = error instanceof DbConfigError ? error.message : (error?.code ?? error?.name ?? "desconocido");
            logger.error(`[db] Falló la comprobación de conectividad: ${detail}`);

            res.status(503).json({
                status: "error",
                error: "database_unavailable",
                message: "Base de datos no disponible.",
            });
        }
    });

    // Debe ir después de todas las rutas: atiende lo que no coincidió con ninguna.
    app.use((req, res) => {
        res.status(404).json({
            error: "not_found",
            message: "Ruta no encontrada.",
        });
    });

    return app;
}
