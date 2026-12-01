import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const preRequest = fs.readFileSync(
  new URL("../scripts/pre-request.js", import.meta.url),
  "utf8"
);
const afterResponse = fs.readFileSync(
  new URL("../scripts/after-response.js", import.meta.url),
  "utf8"
);

const values = new Map([
  ["runner_total_iteracoes", 100],
  ["runner_reiniciar", true]
]);
const testResults = [];

const chain = (value) => ({
  to: {
    be: {
      at: {
        least(expected) {
          assert.ok(value >= expected);
        }
      },
      below(expected) {
        assert.ok(value < expected);
      }
    },
    eql(expected) {
      assert.deepEqual(value, expected);
    }
  }
});

const insomnia = {
  environment: {
    get: (key) => values.get(key),
    set: (key, value) => values.set(key, value)
  },
  response: {},
  expect: chain,
  test(name, callback) {
    callback();
    testResults.push(name);
  }
};

for (let index = 1; index <= 100; index += 1) {
  vm.runInNewContext(preRequest, { insomnia, console, Date });

  insomnia.response = {
    code: 201,
    responseTime: 40 + (index % 21),
    json: () => ({ id: `RESOURCE-${index}` })
  };

  vm.runInNewContext(afterResponse, { insomnia, console, Date });
}

const resultados = JSON.parse(values.get("runner_resultados"));
const resumo = JSON.parse(values.get("runner_resumo"));

assert.equal(values.get("runner_reiniciar"), false);
assert.equal(values.get("runner_contador"), 100);
assert.equal(resultados.length, 100);
assert.equal(resumo.totalEsperado, 100);
assert.equal(resumo.totalExecutado, 100);
assert.equal(resumo.sucessos, 100);
assert.equal(resumo.falhas, 0);
assert.equal(resultados[0].referencia, "RESOURCE-1");
assert.equal(resultados[99].referencia, "RESOURCE-100");

console.log(
  `Simulação aprovada: ${resultados.length} requisições e ` +
  `${testResults.length} asserções executadas.`
);

