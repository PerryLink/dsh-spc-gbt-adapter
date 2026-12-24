# dsh-spc-gbt-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,438** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-spc-gbt-adapter); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-spc-gbt-adapter` é um plugin offline e somente leitura para DeepSeek Harness voltado à verificação de registros de controle estatístico de processos (SPC). Por meio da ferramenta `spc_gbt_adapter`, confere limites de controle, ordenação da linha central, cobertura do tamanho de subgrupo e consistência aritmética de $C_p$/$C_{pk}$ frente à tabela convencional de constantes da GB/T 17989.2—2020.

![dsh-spc-gbt-adapter tool card](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **Aviso de normas e limites estatísticos**: Este plugin referencia a GB/T 17989.2—2020 (que substitui a retirada GB/T 4091—2001). Como cláusulas literais protegidas por direitos autorais não são distribuídas, o campo `excerpt` declara a lacuna e limita a severidade a `warn` ou `info`. `SP-002` assume cartas X̄-R ($n=2..10$) por padrão. $C_p$/$C_{pk}$ usa $\sigma$ dentro do subgrupo enquanto $P_p$/$P_{pk}$ usa $\sigma$ global; misturá-los aciona `SP-004`.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

2. Execute a amostra mínima a partir da raiz do repositório:

```bash
node samples/quickstart/run.mjs --check
```

3. Com `samples/quickstart/input/SP-001-unsafe.json`, a saída esperada reporta 1 `warn` (`SP-001`) e 1 `skipped` (`SP-005`, pois `threshold` tem padrão `0`).

![Quickstart output](docs/assets/quickstart.png)

## Recursos principais

- **Verificação de constantes de limites (`SP-002`, `SP-007`)**: Usa constantes X̄-R integradas ($A_2$, $D_3$, $D_4$ para $n=2..10$) com tolerância padrão `0.005` e verifica tamanhos de subgrupo em `2..10`.
- **Ordenação de limites e cabeçalho (`SP-001`, `SP-003`, `SP-006`)**: Valida cabeçalhos de produto/processo, nomes de características, tipos de carta e `lcl <= centerLine <= ucl`.
- **Verificação aritmética de capacidade (`SP-004`, `SP-005`)**: Recalcula $C_p = (USL - LSL)/(6\sigma)$ e $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$ com tolerância `0.02`, suportando limite opcional de $C_{pk}$ em `SP-005`.

## Como funciona

![dsh-spc-gbt-adapter workflow](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. Aceita registro JSON via `file` ou `material` embutido, junto ao arquivo YAML de regras.
2. Avalia as 7 regras linha por linha, registrando localizações, campos, deltas numéricos, referências e avisos em `excerpt`.
3. Retorna contagens estruturadas (`issueCount`, `summary`, `skippedCount`) e achados detalhados.

## Comandos, ferramentas e interface

Este plugin registra uma ferramenta somente leitura no DeepSeek Harness e não fornece subcomandos CLI ou interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | Audita limites de controle e aritmética $C_p$/$C_{pk}$ conforme constantes da GB/T 17989.2—2020 | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas de omissão e tempos limite via `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Configuration & Rules Reference](docs/configuration.md) para a matriz completa de opções e as 7 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Todo o cálculo ocorre localmente em memória sem rede ou alteração de arquivos.
- **Apenas aritmética e completude**: Não avalia regras de sequência Western Electric/Nelson nem certifica capacidade do processo; todas as regras limitam-se a `warn` ou `info`.
- **Limites de tipo de carta e sigma**: `SP-002` visa cartas X̄-R ($n=2..10$); misturar $\sigma$ intra-subgrupo com $\sigma$ global ($P_p$/$P_{pk}$) aciona `SP-004`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`

## Extensões e uso avançado

- **Ativar um limite alvo de $C_{pk}$**: Copie `rules/spc-gbt-adapter.yaml`, defina `threshold` em `SP-005` (ex. `1.33` ou `1.67`) e aponte via `rulesFile`.
- **Suportar outros tipos de carta**: Para registros X̄-s ou I-MR, adicione `"SP-002"` a `disabledRules` ou forneça uma tabela `coefficients` personalizada.

## Perguntas frequentes

**Por que `SP-005` é ignorado por padrão?**  
Os limites de aceitação de $C_{pk}$ (1.00, 1.33, 1.67) variam entre setores e clientes. Manter `threshold: 0` evita impor um critério arbitrário.

**Por que `SP-004` sinalizou um registro cujo $C_{pk}$ já estava calculado?**  
As causas mais comuns são usar desvio padrão global ($P_{pk}$) na coluna $C_{pk}$ ou diferenças de arredondamento acima da tolerância `0.02`.

## Ecossistema e interoperabilidade

`dsh-spc-gbt-adapter` pertence à família PerryLink e combina com `dsh-ppap-check`, `dsh-fmea-table-check` e `dsh-sop-sync-check`. Veja o catálogo de 99 plugins em [Plugin Family Catalog](docs/family.md).

## Desenvolvimento e licença

Execute a suíte local completa de verificação:

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
