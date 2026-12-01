import { getDbConfig, DbConfigError } from "./config.js";

// Parámetros del pool. La conexión real se abre solo cuando se usa el pool por primera vez.
const POOL_OPTIONS = {
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 5000, // ms; evita que /api/health/db quede colgado si el servidor no responde.
};

/**
 * Crea el pool real de mysql2 (API de promesas).
 * mysql2 se importa aquí, y no al inicio del módulo, para que importar este archivo
 * no tenga efectos (ni abra conexiones ni exija la dependencia) hasta que se necesite.
 */
async function createMysqlPool(options) {
    const mysql = await import("mysql2/promise");
    const createPool = mysql.createPool ?? mysql.default?.createPool;
    return createPool(options);
}

/**
 * Crea el acceso a la base de datos. No abre ninguna conexión al crearse.
 *
 * @param {object} [options]
 * @param {object} [options.env] Variables de entorno (por defecto process.env; se leen al primer uso).
 * @param {Function} [options.createPool] Fábrica del pool; las pruebas inyectan una simulada.
 */
export function createDatabase({ env = process.env, createPool = createMysqlPool } = {}) {
    let poolPromise = null;

    // El pool se crea una sola vez, incluso si varias peticiones lo piden a la vez.
    function getPool() {
        if (!poolPromise) {
            const attempt = (async () => {
                const config = getDbConfig(env);

                const retrievalOption =
                    env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL ?? "false";

                if (!["true", "false"].includes(retrievalOption)) {
                    throw new DbConfigError(
                        "DB_ALLOW_PUBLIC_KEY_RETRIEVAL debe ser true o false."
                    );
                }

                const allowRetrieval = retrievalOption === "true";

                if (
                    allowRetrieval &&
                    !["localhost", "127.0.0.1"].includes(config.host)
                ) {
                    throw new DbConfigError(
                        "DB_ALLOW_PUBLIC_KEY_RETRIEVAL solo se permite con MySQL local."
                    );
                }

                return createPool({
                    ...config,
                    ...POOL_OPTIONS,
                    ...(allowRetrieval
                        ? { allowPublicKeyRetrieval: true }
                        : {})
                });
            })();
            poolPromise = attempt;
            // Si falló (configuración inválida, mysql2 ausente...), el siguiente uso lo reintenta.
            attempt.catch(() => {
                if (poolPromise === attempt) {
                    poolPromise = null;
                }
            });
        }
        return poolPromise;
    }

    /** Ejecuta SELECT 1. Devuelve true si funciona; si no, lanza el error original. */
    async function checkConnection() {
        const pool = await getPool();
        await pool.query("SELECT 1");
        return true;
    }

    /** Cierra el pool si se llegó a crear. Es seguro llamarlo varias veces. */
    async function close() {
        const current = poolPromise;
        poolPromise = null;
        if (!current) {
            return;
        }

        let pool;
        try {
            pool = await current;
        } catch {
            return; // El pool nunca llegó a existir.
        }
        await pool.end();
    }

    return { getPool, checkConnection, close };
}
