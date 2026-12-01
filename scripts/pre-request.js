const totalEsperado = Number(
  insomnia.environment.get("runner_total_iteracoes") || 10
);

const reiniciar =
  String(
    insomnia.environment.get("runner_reiniciar") ?? "true"
  ).toLowerCase() === "true";

if (!Number.isInteger(totalEsperado) || totalEsperado <= 0) {
  throw new Error("runner_total_iteracoes deve ser um inteiro maior que zero.");
}

if (reiniciar) {
  insomnia.environment.set("runner_contador", 0);
  insomnia.environment.set("runner_resultados", "[]");
  insomnia.environment.set("runner_resumo", "");
  insomnia.environment.set(
    "runner_inicio_execucao",
    new Date().toISOString()
  );

  // Impede que as próximas iterações reiniciem a coleta.
  insomnia.environment.set("runner_reiniciar", false);
}

let contador = Number(
  insomnia.environment.get("runner_contador") || 0
);

if (contador >= totalEsperado) {
  throw new Error(
    `A execução já alcançou ${totalEsperado} requisições. ` +
    "Defina runner_reiniciar=true antes de executar novamente."
  );
}

contador += 1;

insomnia.environment.set("runner_contador", contador);
insomnia.environment.set("runner_indice_atual", contador);
insomnia.environment.set(
  "runner_request_iniciado_em",
  new Date().toISOString()
);

console.log(
  `[RUNNER] Enviando requisição ${contador} de ${totalEsperado}`
);

