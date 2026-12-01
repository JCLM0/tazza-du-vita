import { test } from "node:test";
import assert from "node:assert/strict";

import { DbConfigError, getDbConfig, getPort } from "../src/config.js";

test("getPort usa el valor de PORT cuando es válido", () => {
    assert.equal(getPort({ PORT: "5050" }), 5050);
});

test("getPort acepta los límites del rango (1 y 65535)", () => {
    assert.equal(getPort({ PORT: "1" }), 1);
    assert.equal(getPort({ PORT: "65535" }), 65535);
});

test("getPort usa el puerto predeterminado cuando PORT no está definido", () => {
    assert.equal(getPort({}), 4000);
});

test("getPort usa el puerto predeterminado cuando PORT está vacío", () => {
    assert.equal(getPort({ PORT: "" }), 4000);
});

test("getPort rechaza valores fuera del rango", () => {
    assert.equal(getPort({ PORT: "0" }), 4000);
    assert.equal(getPort({ PORT: "65536" }), 4000);
    assert.equal(getPort({ PORT: "70000" }), 4000);
    assert.equal(getPort({ PORT: "99999999999999999999" }), 4000);
});

test("getPort rechaza cadenas con letras o caracteres adicionales", () => {
    assert.equal(getPort({ PORT: "abc" }), 4000);
    assert.equal(getPort({ PORT: "5050abc" }), 4000);
    assert.equal(getPort({ PORT: "abc5050" }), 4000);
    assert.equal(getPort({ PORT: "50 50" }), 4000);
    assert.equal(getPort({ PORT: " 5050" }), 4000);
    assert.equal(getPort({ PORT: "5050 " }), 4000);
    assert.equal(getPort({ PORT: "5050\n" }), 4000);
});

test("getPort rechaza decimales, signos y notación exponencial", () => {
    assert.equal(getPort({ PORT: "5050.8" }), 4000);
    assert.equal(getPort({ PORT: "5050.0" }), 4000);
    assert.equal(getPort({ PORT: "-5050" }), 4000);
    assert.equal(getPort({ PORT: "+5050" }), 4000);
    assert.equal(getPort({ PORT: "1e3" }), 4000);
    assert.equal(getPort({ PORT: "0x1F90" }), 4000);
});

// --- Configuración de la base de datos ---

const validDbEnv = { DB_USER: "tazza_app", DB_PASSWORD: "clave-de-prueba", DB_NAME: "tazza_db" };

test("getDbConfig usa localhost y 3306 por defecto", () => {
    assert.deepEqual(getDbConfig(validDbEnv), {
        host: "localhost",
        port: 3306,
        user: "tazza_app",
        password: "clave-de-prueba",
        database: "tazza_db",
    });
});

test("getDbConfig respeta DB_HOST y DB_PORT cuando se definen", () => {
    const config = getDbConfig({ ...validDbEnv, DB_HOST: "db.local", DB_PORT: "3307" });

    assert.equal(config.host, "db.local");
    assert.equal(config.port, 3307);
});

test("getDbConfig acepta DB_PASSWORD vacía o ausente", () => {
    assert.equal(getDbConfig({ DB_USER: "u", DB_NAME: "d" }).password, "");
    assert.equal(getDbConfig({ DB_USER: "u", DB_NAME: "d", DB_PASSWORD: "" }).password, "");
});

test("getDbConfig exige DB_USER y DB_NAME", () => {
    assert.throws(() => getDbConfig({}), (error) => {
        assert.ok(error instanceof DbConfigError);
        assert.match(error.message, /DB_USER/);
        assert.match(error.message, /DB_NAME/);
        return true;
    });
    assert.throws(() => getDbConfig({ DB_USER: "u" }), /DB_NAME/);
    assert.throws(() => getDbConfig({ DB_NAME: "d" }), /DB_USER/);
});

test("getDbConfig rechaza un DB_PORT inválido", () => {
    for (const DB_PORT of ["abc", "0", "65536", "3306.5", "-1", "33 06"]) {
        assert.throws(() => getDbConfig({ ...validDbEnv, DB_PORT }), /DB_PORT/, DB_PORT);
    }
});

test("el error de configuración no revela valores, solo nombres de variables", () => {
    assert.throws(
        () => getDbConfig({ DB_PASSWORD: "clave-secreta-123", DB_HOST: "host-secreto", DB_PORT: "xyz" }),
        (error) => !error.message.includes("clave-secreta-123") && !error.message.includes("host-secreto"),
    );
});
