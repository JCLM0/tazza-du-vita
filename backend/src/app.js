import express from "express";

/**
 * Crea y configura la aplicación Express sin iniciar el servidor,
 * de modo que las pruebas puedan usarla directamente.
 */
export function createApp() {
    const app = express();

    app.get("/api/health", (req, res) => {
        res.status(200).json({
            status: "ok",
            service: "tazza-du-vita-backend",
            timestamp: new Date().toISOString(),
        });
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
