process.env.NODE_ENV = "test";

const { test } = require("node:test");
const assert = require("node:assert");

test("la aplicación carga aunque OPENROUTER_API_KEY no esté configurada", () => {
  delete process.env.OPENROUTER_API_KEY;
  assert.doesNotThrow(() => require("../src/app"));
});
