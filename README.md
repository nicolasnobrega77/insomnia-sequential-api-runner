# Insomnia Sequential API Runner

Laboratório sanitizado que demonstra uma automação no **Insomnia Collection
Runner** para repetir uma requisição de API sequencialmente, registrar os
status HTTP e consolidar as durações observadas.

O exemplo usa 100 execuções, mas o total é configurável por ambiente.

## O que a automação registra

- índice de cada execução;
- status HTTP;
- duração individual em milissegundos;
- referência devolvida pela API, quando disponível;
- horário de início e término de cada chamada;
- quantidade de sucessos e falhas;
- durações mínima, média e máxima;
- asserções individuais e consolidadas.

## Escopo correto

As requisições são realizadas **uma após a outra**, conforme o comportamento e
o intervalo configurado no Collection Runner. O objetivo é observar repetição,
estabilidade funcional e variação básica do tempo de resposta.

Este projeto **não é um teste de carga ou concorrência**. Para usuários
virtuais, taxa de chegada, thresholds, percentis e pressão controlada sobre o
sistema, utilize uma ferramenta como k6.

## Arquivos

```text
scripts/
├── pre-request.js       # inicializa e controla o contador
└── after-response.js    # registra resultados, métricas e testes
examples/
└── environment.json     # ambiente sintético de referência
tests/
└── simulation.mjs       # simula e valida 100 execuções localmente
```

## Configuração no Insomnia

1. Crie ou selecione um ambiente controlado.
2. Adicione as variáveis presentes em `examples/environment.json`.
3. Insira `scripts/pre-request.js` na etapa **Pre-request**.
4. Insira `scripts/after-response.js` na etapa **After-response**.
5. No Collection Runner, execute a requisição pelo total e intervalo desejados.
6. Antes de uma nova rodada, defina `runner_reiniciar` como `true`.
7. Ao final, consulte `runner_resultados` e `runner_resumo` no ambiente.

> Anexe os scripts à requisição que será repetida. Se uma coleção contiver
> várias requisições, o contador representa chamadas executadas, não
> necessariamente iterações completas da coleção.

## Correção de estado aplicada

Depois de limpar o estado no primeiro envio, o script define
`runner_reiniciar=false`. Isso evita que os resultados sejam apagados novamente
em todas as iterações seguintes.

## Validação local

O simulador usa apenas módulos nativos do Node.js e não realiza chamadas de
rede:

```bash
npm test
```

Ele valida 100 respostas sintéticas HTTP 201, os identificadores coletados e o
resumo final.

## Segurança e uso responsável

- execute apenas em sistemas próprios ou formalmente autorizados;
- use um ambiente de homologação ou uma API mock sempre que possível;
- não publique URLs internas, tokens, cookies, payloads, IDs ou respostas reais;
- não use a repetição sequencial para contornar controles ou indisponibilizar
  serviços;
- alinhe quantidade e intervalo com os responsáveis pelo ambiente.

Este repositório contém somente dados e identificadores sintéticos.

