const DEFAULT_PORT = 4000;
const MAX_PORT = 65535;

/**
 * Lee el puerto desde la variable de entorno PORT.
 * Solo acepta cadenas formadas únicamente por dígitos y con valor entre 1 y 65535.
 * Si PORT no está definido, está vacío o no es válido, usa DEFAULT_PORT.
 */
export function getPort(env = process.env) {
    const value = env.PORT ?? "";

    // Number.parseInt aceptaría "5050abc" o "4000.8"; aquí se exige que toda la cadena sean dígitos.
    if (!/^\d+$/.test(value)) {
        return DEFAULT_PORT;
    }

    const port = Number(value);
    return port >= 1 && port <= MAX_PORT ? port : DEFAULT_PORT;
}
