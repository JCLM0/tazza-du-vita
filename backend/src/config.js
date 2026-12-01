const DEFAULT_PORT = 4000;
const MAX_PORT = 65535;
const DEFAULT_DB_HOST = "localhost";
const DEFAULT_DB_PORT = 3306;

/**
 * Convierte una cadena en un número de puerto.
 * Solo acepta cadenas formadas únicamente por dígitos y con valor entre 1 y 65535.
 * Devuelve null si no es válida.
 */
function parsePort(value) {
    // Number.parseInt aceptaría "5050abc" o "4000.8"; aquí se exige que toda la cadena sean dígitos.
    if (!/^\d+$/.test(value)) {
        return null;
    }

    const port = Number(value);
    return port >= 1 && port <= MAX_PORT ? port : null;
}

/**
 * Lee el puerto desde la variable de entorno PORT.
 * Si PORT no está definido, está vacío o no es válido, usa DEFAULT_PORT.
 */
export function getPort(env = process.env) {
    return parsePort(env.PORT ?? "") ?? DEFAULT_PORT;
}

/**
 * Error de configuración de la base de datos.
 * Su mensaje solo menciona nombres de variables, nunca sus valores,
 * de modo que puede registrarse sin exponer credenciales.
 */
export class DbConfigError extends Error {
    constructor(message) {
        super(message);
        this.name = "DbConfigError";
        this.code = "DB_CONFIG_INVALID";
    }
}

/**
 * Lee la configuración de MySQL desde las variables DB_HOST, DB_PORT, DB_USER,
 * DB_PASSWORD y DB_NAME.
 * - DB_HOST y DB_PORT tienen valores predeterminados (localhost y 3306).
 * - DB_USER y DB_NAME son obligatorias.
 * - DB_PASSWORD puede estar vacía (p. ej. un MySQL local de desarrollo sin contraseña).
 * Lanza DbConfigError si falta algo obligatorio o DB_PORT no es válido.
 */
export function getDbConfig(env = process.env) {
    const problems = [];

    let port = DEFAULT_DB_PORT;
    if (env.DB_PORT) {
        const parsed = parsePort(env.DB_PORT);
        if (parsed === null) {
            problems.push("DB_PORT (debe ser un entero entre 1 y 65535)");
        } else {
            port = parsed;
        }
    }

    if (!env.DB_USER) {
        problems.push("DB_USER (obligatoria)");
    }
    if (!env.DB_NAME) {
        problems.push("DB_NAME (obligatoria)");
    }

    if (problems.length > 0) {
        throw new DbConfigError(
            `Configuración de base de datos incompleta o inválida: ${problems.join("; ")}.`,
        );
    }

    return {
        host: env.DB_HOST || DEFAULT_DB_HOST,
        port,
        user: env.DB_USER,
        password: env.DB_PASSWORD ?? "",
        database: env.DB_NAME,
    };
}
