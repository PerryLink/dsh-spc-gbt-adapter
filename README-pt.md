# dsh-spc-gbt-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-spc-gbt-adapter` é um plugin offline e somente leitura para o DeepSeek Harness destinado à auditoria de registros de controle estatístico de processo (SPC). Por meio da ferramenta `spc_gbt_adapter`, verifica limites de controle, ordenação da linha central, cobertura do tamanho de subgrupo e consistência aritmética das fórmulas $C_p$/$C_{pk}$ com base na tabela convencional de constantes da GB/T 17989.2—2020.

![Cartão da ferramenta dsh-spc-gbt-adapter](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **Aviso de normas e limites estatísticos**: Este plugin referencia a GB/T 17989.2—2020 (que substitui a revogada GB/T 4091—2001). Como normas nacionais baseadas em ISO são protegidas por direitos autorais e não incluem cláusulas literais, o campo `excerpt` de cada regra declara explicitamente essa lacuna e limita a severidade a `warn` ou `info`. `SP-002` assume cartas X̄-R ($n=2..10$) por padrão; para cartas X̄-s, I-MR, p ou c, desative `SP-002` ou informe `coefficients` personalizados. $C_p$/$C_{pk}$ utiliza $\sigma$ intrassubgrupo, enquanto $P_p$/$P_{pk}$ utiliza $\sigma$ global; misturá-los dispara `SP-004`. Este plugin não avalia regras de sequência Western Electric/Nelson nem certifica se o processo está sob controle estatístico ou é capaz.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### Experimente primeiro após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Amostra incluída: `samples/quickstart/input/SP-001-unsafe.json`)*

2. Execute o script mínimo de amostra na raiz do repositório:

```bash
node samples/quickstart/run.mjs --check
```

3. Com `samples/quickstart/input/SP-001-unsafe.json`, a saída esperada reporta 1 `warn` (`SP-001`) e 1 `skipped` (`SP-005`, pois `threshold` padrão é `0`).

![Saída de início rápido](docs/assets/quickstart.png)

## Capacidades principais

- **Verificação de constantes dos limites de controle (`SP-002`, `SP-007`)**: Usa constantes X̄-R embutidas ($A_2$, $D_3$, $D_4$ para $n=2..10$) com tolerância padrão de `0.005` para validar os limites frente à linha central e amplitude média, garantindo subgrupos em `2..10`.
- **Ordem dos limites e integridade de cabeçalhos (`SP-001`, `SP-003`, `SP-006`)**: Valida cabeçalhos de produto/processo, nomes de características, tipos de carta e a relação monotônica `lcl <= centerLine <= ucl`.
- **Conferência aritmética de capacidade (`SP-004`, `SP-005`)**: Recalcula $C_p = (USL - LSL)/(6\sigma)$ e $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$ com tolerância `0.02` e aceita limite organizacional opcional de $C_{pk}$ em `SP-005`.

## Como funciona

![Fluxo de trabalho do dsh-spc-gbt-adapter](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. Recebe um registro JSON via caminho `file` ou conteúdo `material`, junto com o arquivo YAML de regras padrão ou personalizado.
2. Avalia todas as 7 regras linha a linha, registrando posições, campos, desvios numéricos, referências e avisos de `excerpt`.
3. Retorna contagens estruturadas (`issueCount`, `summary`, `skippedCount`) e achados detalhados.

## Comandos, ferramentas e interface

Este plugin registra uma ferramenta somente leitura no DeepSeek Harness e não oferece subcomandos CLI nem interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | Audita limites de cartas de controle e aritmética $C_p$/$C_{pk}$ com constantes da GB/T 17989.2—2020 | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas de omissão e tempo limite via `plugin.config` com `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Referência de configuração e regras](docs/configuration.md) para a matriz completa de opções e as 7 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Todos os cálculos rodam em memória local sem acesso à rede nem alteração de arquivos.
- **Apenas aritmética e completude**: Não detecta padrões fora de controle nem certifica capacidade do processo; todas as regras embutidas têm teto `warn` ou `info`.
- **Limites de tipo de carta e sigma**: `SP-002` visa cartas X̄-R ($n=2..10$) por padrão; misturar $\sigma$ intrassubgrupo com $\sigma$ global ($P_p$/$P_{pk}$) aciona `SP-004`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`

## Extensões e uso avançado

- **Habilitar meta de $C_{pk}$**: Copie `rules/spc-gbt-adapter.yaml`, ajuste `threshold` em `SP-005` para o seu critério (ex.: `1.33` ou `1.67`) e informe o arquivo via `rulesFile`.
- **Suportar outros tipos de carta**: Para registros X̄-s ou I-MR, adicione `"SP-002"` a `disabledRules` ou forneça uma tabela `coefficients` personalizada no YAML.

## Perguntas frequentes

**Por que `SP-005` é ignorada por padrão?**
Os limites de aceitação de $C_{pk}$ (1.00, 1.33, 1.67 etc.) variam bastante entre setores e clientes. O padrão `threshold: 0` evita impor um critério arbitrário até você definir sua própria meta.

**Por que `SP-004` sinalizou um registro cujo $C_{pk}$ já estava calculado?**
As causas mais comuns são o uso do desvio-padrão amostral global (fórmula de $P_{pk}$) na coluna de $C_{pk}$ ou diferenças de arredondamento acima da tolerância padrão de `0.02`.

## Ecossistema e interoperabilidade

`dsh-spc-gbt-adapter` integra a família de plugins PerryLink para DeepSeek Harness e combina com plugins de qualidade industrial como `dsh-ppap-check`, `dsh-fmea-table-check` e `dsh-sop-sync-check`. Veja o catálogo de 99 plugins em [Catálogo da família de plugins](docs/family.md).

## Desenvolvimento e licença

Execute a suíte completa de verificação local (typecheck, testes, citações, sincronização de README, verificação autocontida e lockfile):

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
