# dsh-spc-gbt-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,438** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-spc-gbt-adapter); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-spc-gbt-adapter` is an offline, read-only DeepSeek Harness plugin for checking statistical process control (SPC) ledgers. Through the `spc_gbt_adapter` tool, it verifies control limits, center-line ordering, subgroup size coverage, and $C_p$/$C_{pk}$ formula arithmetic consistency against the conventional control-chart constant table in GB/T 17989.2—2020.

![dsh-spc-gbt-adapter tool card](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **Standards & Statistical Boundary Notice**: This plugin references GB/T 17989.2—2020 (which supersedes the withdrawn GB/T 4091—2001). Because ISO-adopted national standards are copyright-protected and verbatim clauses are not bundled, every rule's `excerpt` explicitly declares the gap and caps severity at `warn` or `info`. `SP-002` assumes X̄-R charts ($n=2..10$) by default; for X̄-s, I-MR, p, or c charts, disable `SP-002` or supply custom `coefficients`. $C_p$/$C_{pk}$ uses within-subgroup $\sigma$ whereas $P_p$/$P_{pk}$ uses overall $\sigma$; mixing the two triggers `SP-004`. This plugin never evaluates Western Electric/Nelson run rules and never certifies whether a process is in statistical control or capable.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/SP-001-unsafe.json`)*


2. Run the bundled minimal sample script from the repository root:

```bash
node samples/quickstart/run.mjs --check
```

3. Using `samples/quickstart/input/SP-001-unsafe.json`, the expected output reports 1 `warn` (`SP-001`) and 1 `skipped` (`SP-005`, because `threshold` defaults to `0`).

**First-run chat prompt:** *"Run `dsh-spc-gbt-adapter` on `samples/quickstart/input/SP-001-unsafe.json` to audit X̄-R control-limit math and Cp/Cpk capability indices."*

![Quickstart output](docs/assets/quickstart.png)

## Core Capabilities

- **Control-limit constant verification (`SP-002`, `SP-007`)**: Uses built-in X̄-R constants ($A_2$, $D_3$, $D_4$ for $n=2..10$) with a default `0.005` tolerance to verify control limits against the center line and average range, and checks that subgroup sizes fall within `2..10`.
- **Limit ordering & header completeness (`SP-001`, `SP-003`, `SP-006`)**: Validates product/process headers, characteristic names, chart types, and the monotonic relation `lcl <= centerLine <= ucl`.
- **Capability index arithmetic checks (`SP-004`, `SP-005`)**: Recomputes $C_p = (USL - LSL)/(6\sigma)$ and $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$ within a `0.02` tolerance, and supports an optional organization-specific $C_{pk}$ threshold via `SP-005`.

## How It Works

![dsh-spc-gbt-adapter workflow](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. Accepts a JSON ledger via `file` path or inline `material`, along with the default or custom YAML rule file.
2. Evaluates all 7 rules row by row, recording row locations, fields, numeric deltas, rule references, and `excerpt` gap notices.
3. Returns structured counts (`issueCount`, `summary`, `skippedCount`) and itemized findings.

## Commands, Tools & UI

This plugin registers one read-only tool in DeepSeek Harness and provides no CLI subcommands or web UI:

| Tool | Purpose | Key Parameters |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | Audits control-chart limits and $C_p$/$C_{pk}$ arithmetic against GB/T 17989.2—2020 constants | `file` or `material` (one required); optional `rulesFile`, `only` |

## Configuration

Customize rule paths, rule filters, skip notes, and timeouts via `plugin.config` using `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` (default `120000`).

See [Configuration & Rules Reference](docs/configuration.md) for the full option matrix and all 7 rule definitions.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`. All calculations run locally in memory without network access or file modifications.
- **Arithmetic & completeness only**: Does not detect out-of-control run patterns or certify process capability; all bundled rules cap at `warn` or `info`.
- **Chart-type & sigma boundaries**: `SP-002` targets X̄-R charts ($n=2..10$) out of the box; mixing within-subgroup $\sigma$ with overall $\sigma$ ($P_p$/$P_{pk}$) triggers `SP-004`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Enable a target $C_{pk}$ threshold**: Copy `rules/spc-gbt-adapter.yaml`, set `SP-005`'s `threshold` to your acceptance criterion (e.g., `1.33` or `1.67`), and pass the file via `rulesFile`.
- **Support other chart types**: For X̄-s or I-MR ledgers, add `"SP-002"` to `disabledRules` or supply a custom `coefficients` table in your rules YAML.

## FAQ

**Why is `SP-005` skipped by default?**
Acceptance thresholds for $C_{pk}$ (such as 1.00, 1.33, or 1.67) vary widely across industries and customers. Shipping `threshold: 0` avoids imposing an arbitrary pass/fail criterion until you configure your own target.

**Why did `SP-004` flag a ledger whose $C_{pk}$ was already calculated?**
The most common causes are using overall sample standard deviation ($P_{pk}$ formula) in the $C_{pk}$ column, or rounding differences exceeding the default `0.02` tolerance.

## Ecosystem & Interoperability

`dsh-spc-gbt-adapter` belongs to the PerryLink DeepSeek Harness plugin family and pairs with manufacturing quality plugins such as `dsh-ppap-check`, `dsh-fmea-table-check`, and `dsh-sop-sync-check`. See the full 99-plugin catalog in [Plugin Family Catalog](docs/family.md).

## Development & License

Run the full local verification suite (typecheck, tests, citation checks, README checks, self-contained check, and lockfile check):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
