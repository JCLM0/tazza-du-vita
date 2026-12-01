import { test } from "node:test";
import assert from "node:assert/strict";

import { DbConfigError } from "../src/config.js";
import { createDatabase } from "../src/db.js";

const env = { DB_HOST: "db.local", DB_PORT: "3307", DB_USER: "tazza_app", DB_PASSWORD: "clave-de-prueba", DB_NAME: "tazza_db" };

// Pool simulado: registra las llamadas y no toca ninguna base de datos.
function fakePoolFactory({ queryError } = {}) {
    const state = { created: [], queries: [], ended: 0 };
    const createPool = async (options) => {
        state.created.push(options);
        return {
            async query(sql) {
                state.queries.push(sql);
                if (queryError) {
                    throw queryError;
                }
                return [[{ 1: 1 }], []];
            },
            async end() {
                state.ended += 1;
            },
        };
    };
    return { state, createPool };
}

test("crear el acceso a la base de datos no crea el pool ni abre conexiones", () => {
    const { state, createPool } = fakePoolFactory();
    createDatabase({ env, createPool });

    assert.equal(state.created.length, 0);
});

test("checkConnection ejecuta SELECT 1 y devuelve true", async () => {
    const { state, createPool } = fakePoolFactory();
    const db = createDatabase({ env, createPool });

    assert.equal(await db.checkConnection(), true);
    assert.deepEqual(state.queries, ["SELECT 1"]);
});

test("el pool se crea con la configuración del entorno y límites razonables", async () => {
    const { state, createPool } = fakePoolFactory();
    await createDatabase({ env, createPool }).checkConnection();

    const options = state.created[0];
    assert.equal(options.host, "db.local");
    assert.equal(options.port, 3307);
    assert.equal(options.user, "tazza_app");
    assert.equal(options.password, "clave-de-prueba");
    assert.equal(options.database, "tazza_db");
    assert.equal(options.waitForConnections, true);
    assert.ok(options.connectionLimit > 0);
    assert.ok(options.connectTimeout > 0);
});

test("el pool se reutiliza entre llamadas, también si son simultáneas", async () => {
    const { state, createPool } = fakePoolFactory();
    const db = createDatabase({ env, createPool });

    await Promise.all([db.checkConnection(), db.checkConnection(), db.checkConnection()]);
    await db.checkConnection();

    assert.equal(state.created.length, 1);
    assert.equal(state.queries.length, 4);
});

test("checkConnection propaga el error cuando la consulta falla", async () => {
    const failure = Object.assign(new Error("fallo simulado"), { code: "ECONNREFUSED" });
    const { createPool } = fakePoolFactory({ queryError: failure });
    const db = createDatabase({ env, createPool });

    await assert.rejects(db.checkConnection(), (error) => error === failure);
});

test("con configuración inválida lanza DbConfigError y no crea el pool", async () => {
    const { state, createPool } = fakePoolFactory();
    const db = createDatabase({ env: {}, createPool });

    await assert.rejects(db.checkConnection(), DbConfigError);
    assert.equal(state.created.length, 0);
});

test("si la creación del pool falla, el siguiente intento vuelve a probar", async () => {
    let attempts = 0;
    const createPool = async () => {
        attempts += 1;
        if (attempts === 1) {
            throw new Error("fallo al crear");
        }
        return { query: async () => [], end: async () => {} };
    };
    const db = createDatabase({ env, createPool });

    await assert.rejects(db.checkConnection(), /fallo al crear/);
    assert.equal(await db.checkConnection(), true);
    assert.equal(attempts, 2);
});

test("close cierra el pool creado y es seguro llamarlo varias veces", async () => {
    const { state, createPool } = fakePoolFactory();
    const db = createDatabase({ env, createPool });
    await db.checkConnection();

    await db.close();
    await db.close();

    assert.equal(state.ended, 1);
});

test("close sin pool creado no hace nada", async () => {
    const { state, createPool } = fakePoolFactory();
    const db = createDatabase({ env, createPool });

    await db.close();

    assert.equal(state.created.length, 0);
    assert.equal(state.ended, 0);
});

test("después de close, un nuevo uso crea un pool nuevo", async () => {
    const { state, createPool } = fakePoolFactory();
    const db = createDatabase({ env, createPool });

    await db.checkConnection();
    await db.close();
    await db.checkConnection();

    assert.equal(state.created.length, 2);
});

// --- Seguridad: recuperación de clave pública ---

test("la recuperación de clave pública está desactivada por defecto", async () => {
    const { state, createPool } = fakePoolFactory();

    const db = createDatabase({ env, createPool });
    await db.checkConnection();

    assert.notEqual(
        state.created[0].allowPublicKeyRetrieval,
        true
    );
});

test("permite recuperar la clave pública en MySQL local", async () => {
    for (const host of ["localhost", "127.0.0.1"]) {
        const { state, createPool } = fakePoolFactory();

        const db = createDatabase({
            env: {
                ...env,
                DB_HOST: host,
                DB_ALLOW_PUBLIC_KEY_RETRIEVAL: "true"
            },
            createPool
        });

        await db.checkConnection();

        assert.equal(
            state.created[0].allowPublicKeyRetrieval,
            true
        );
    }
});

test("rechaza la recuperación de clave pública en hosts remotos", async () => {
    const { state, createPool } = fakePoolFactory();

    const db = createDatabase({
        env: {
            ...env,
            DB_HOST: "db.example.com",
            DB_ALLOW_PUBLIC_KEY_RETRIEVAL: "true"
        },
        createPool
    });

    await assert.rejects(
        db.checkConnection(),
        DbConfigError
    );

    assert.equal(state.created.length, 0);
});

test("rechaza valores inválidos de recuperación de clave pública", async () => {
    for (const value of ["yes", "1", "TRUE", "invalid", ""]) {
        const { state, createPool } = fakePoolFactory();

        const db = createDatabase({
            env: {
                ...env,
                DB_ALLOW_PUBLIC_KEY_RETRIEVAL: value
            },
            createPool
        });

        await assert.rejects(
            db.checkConnection(),
            DbConfigError
        );

        assert.equal(state.created.length, 0);
    }
});