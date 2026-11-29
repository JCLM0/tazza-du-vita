import { test } from "node:test";
import assert from "node:assert/strict";

import { getPort } from "../src/config.js";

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
