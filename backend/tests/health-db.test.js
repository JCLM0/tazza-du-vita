import { test, before, after } from "node:test";
import assert from "node:assert/strict";

import { DbConfigError } from "../src/config.js";
import { createApp } from "../src/app.js";

let server;
let baseUrl;
let db;
let logged;

const logger = { error: (message) => logged.push(message) };

before(async () => {
    // Base de datos simulada: cada prueba decide si responde o falla.
    db = { calls: 0, checkConnection: async () => { db.calls += 1; return true; } };
    await new Promise((resolve) => {
        server = createApp({ db, logger }).listen(0, resolve);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve) => server.close(resolve));
});

test("GET /api/health/db responde 200 cuando la conexión funciona", async () => {
    logged = [];
    db.checkConnection = async () => true;

    const response = await fetch(`${baseUrl}/api/health/db`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /application\/json/);
    assert.equal(body.status, "ok");
    assert.equal(body.database, "up");
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
});

test("GET /api/health/db responde 503 sin revelar información sensible cuando la conexión falla", async () => {
    logged = [];
    db.checkConnection = async () => {
        throw Object.assign(new Error("Access denied for user 'tazza_app'@'10.0.0.5' (password: YES)"), { code: "ER_ACCESS_DENIED_ERROR" });
    };

    const response = await fetch(`${baseUrl}/api/health/db`);
    const text = await response.text();
    const body = JSON.parse(text);

    assert.equal(response.status, 503);
    assert.equal(body.status, "error");
    assert.equal(body.error, "database_unavailable");
    assert.ok(!text.includes("tazza_app"));
    assert.ok(!text.includes("10.0.0.5"));
    // El registro conserva el código del error, pero no el mensaje original.
    assert.equal(logged.length, 1);
    assert.match(logged[0], /ER_ACCESS_DENIED_ERROR/);
    assert.ok(!logged[0].includes("tazza_app"));
    assert.ok(!logged[0].includes("10.0.0.5"));
});

test("GET /api/health/db responde 503 cuando falta la configuración", async () => {
    logged = [];
    db.checkConnection = async () => {
        throw new DbConfigError("Configuración de base de datos incompleta o inválida: DB_USER (obligatoria).");
    };

    const response = await fetch(`${baseUrl}/api/health/db`);
    const text = await response.text();

    assert.equal(response.status, 503);
    assert.ok(!text.includes("DB_USER"));
    assert.match(logged[0], /DB_USER/);
});

test("GET /api/health no cambia y no consulta la base de datos", async () => {
    db.calls = 0;
    db.checkConnection = async () => { db.calls += 1; throw new Error("no debería llamarse"); };

    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(Object.keys(body).sort(), ["service", "status", "timestamp"]);
    assert.equal(body.status, "ok");
    assert.equal(db.calls, 0);
});
