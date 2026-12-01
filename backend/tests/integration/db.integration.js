// Prueba de integración OPCIONAL contra un MySQL real. Solo ejecuta consultas de lectura (SELECT 1).
// No forma parte de "npm test". Para ejecutarla: configura backend/.env y usa "npm run test:integration".
// Se omite automáticamente si faltan DB_USER o DB_NAME.
import { test, after } from "node:test";
import assert from "node:assert/strict";

import { createApp } from "../../src/app.js";
import { createDatabase } from "../../src/db.js";

const configured = Boolean(process.env.DB_USER && process.env.DB_NAME);
const skip = configured ? false : "Falta DB_USER o DB_NAME: prueba de integración omitida.";

const db = createDatabase();

after(async () => {
    await db.close();
});

test("checkConnection se conecta a MySQL y ejecuta SELECT 1", { skip }, async () => {
    assert.equal(await db.checkConnection(), true);
});

test("GET /api/health/db responde 200 con MySQL real", { skip }, async () => {
    const server = await new Promise((resolve) => {
        const instance = createApp({ db }).listen(0, () => resolve(instance));
    });

    try {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/health/db`);
        assert.equal(response.status, 200);
        assert.equal((await response.json()).database, "up");
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});
