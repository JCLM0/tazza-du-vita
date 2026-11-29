import { test, before, after } from "node:test";
import assert from "node:assert/strict";

import { createApp } from "../src/app.js";

let server;
let baseUrl;

before(async () => {
    // Puerto 0: el sistema asigna uno libre, así las pruebas no chocan con el servidor de desarrollo.
    await new Promise((resolve) => {
        server = createApp().listen(0, resolve);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve) => server.close(resolve));
});

test("GET /api/health responde 200 con JSON de estado", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /application\/json/);
    assert.equal(body.status, "ok");
    assert.equal(body.service, "tazza-du-vita-backend");
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
});

test("una ruta inexistente responde 404 con JSON", async () => {
    const response = await fetch(`${baseUrl}/api/ruta-que-no-existe`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.match(response.headers.get("content-type"), /application\/json/);
    assert.equal(body.error, "not_found");
});

test("un método no definido en una ruta existente también responde 404", async () => {
    const response = await fetch(`${baseUrl}/api/health`, { method: "POST" });

    assert.equal(response.status, 404);
});
