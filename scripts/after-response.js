const totalEsperado = Number(
  insomnia.environment.get("runner_total_iteracoes") || 10
);

const indiceAtual = Number(
  insomnia.environment.get("runner_indice_atual") || 0
);

const codigoHttp = Number(insomnia.response.code);
const tempoRespostaMs = Number(
  insomnia.response.responseTime || 0
);

let corpoResposta = {};

try {
  corpoResposta = insomnia.response.json();
} catch (erro) {
  corpoResposta = {};
}

let referencia = null;

if (corpoResposta && typeof corpoResposta === "object") {
  referencia =
    corpoResposta.id ||
    corpoResposta.resource_id ||
    corpoResposta.uuid ||
    null;

  if (
    referencia === null &&
    corpoResposta.data &&
    typeof corpoResposta.data === "object"
  ) {
    referencia =
      corpoResposta.data.id ||
      corpoResposta.data.resource_id ||
      corpoResposta.data.uuid ||
      null;
  }
}

let resultados = [];

try {
  resultados = JSON.parse(
    insomnia.environment.get("runner_resultados") || "[]"
  );

  if (!Array.isArray(resultados)) {
    resultados = [];
  }
} catch (erro) {
  resultados = [];
}

resultados.push({
  indice: indiceAtual,
  codigoHttp,
  tempoRespostaMs,
  referencia,
  requisicaoIniciadaEm: insomnia.environment.get(
    "runner_request_iniciado_em"
  ),
  requisicaoFinalizadaEm: new Date().toISOString()
});

insomnia.environment.set(
  "runner_resultados",
  JSON.stringify(resultados)
);

const sucessos = resultados.filter(function (resultado) {
  return resultado.codigoHttp >= 200 && resultado.codigoHttp < 300;
}).length;

const falhas = resultados.length - sucessos;
const duracoes = resultados.map(function (resultado) {
  return Number(resultado.tempoRespostaMs || 0);
});

const somaDuracoes = duracoes.reduce(function (total, duracao) {
  return total + duracao;
}, 0);

const duracaoMedia =
  duracoes.length > 0
    ? Math.round(somaDuracoes / duracoes.length)
    : 0;

const duracaoMinima =
  duracoes.length > 0 ? Math.min.apply(null, duracoes) : 0;

const duracaoMaxima =
  duracoes.length > 0 ? Math.max.apply(null, duracoes) : 0;

const resumo = {
  inicioExecucao: insomnia.environment.get(
    "runner_inicio_execucao"
  ),
  fimExecucao: new Date().toISOString(),
  totalEsperado,
  totalExecutado: resultados.length,
  sucessos,
  falhas,
  duracaoMinimaMs: duracaoMinima,
  duracaoMediaMs: duracaoMedia,
  duracaoMaximaMs: duracaoMaxima
};

insomnia.environment.set(
  "runner_resumo",
  JSON.stringify(resumo)
);

insomnia.test(
  `Requisição ${indiceAtual} retornou HTTP 2xx`,
  function () {
    insomnia.expect(codigoHttp).to.be.at.least(200);
    insomnia.expect(codigoHttp).to.be.below(300);
  }
);

insomnia.test(
  "Tempo da requisição foi registrado",
  function () {
    insomnia.expect(tempoRespostaMs).to.be.at.least(0);
  }
);

if (indiceAtual === totalEsperado) {
  insomnia.test(
    "Quantidade esperada de requisições foi executada",
    function () {
      insomnia.expect(resultados.length).to.eql(totalEsperado);
    }
  );

  insomnia.test(
    "Todas as requisições retornaram HTTP 2xx",
    function () {
      insomnia.expect(sucessos).to.eql(totalEsperado);
      insomnia.expect(falhas).to.eql(0);
    }
  );

  console.log("[RUNNER] Execução finalizada:", resumo);
}

