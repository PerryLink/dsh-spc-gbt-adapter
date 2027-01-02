# SPC Constant Check (`dsh-spc-gbt-adapter`)

An offline, read-only DeepSeek Harness plugin for auditing statistical process control (SPC) ledgers against the conventional control-chart constants in GB/T 17989.2—2020. It checks control limits, center-line ordering, subgroup size coverage, and $C_p$ / $C_{pk}$ arithmetic consistency item by item.

![dsh-spc-gbt-adapter tool card](assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

## What It Checks

- **Control-Limit Constant Math (`SP-002`, `SP-007`)**: Built-in X̄-R constants ($A_2$, $D_3$, $D_4$ for $n=2..10$, `0.005` tolerance) verify control limits and subgroup size coverage.
- **Ordering & Header Metadata (`SP-001`, `SP-003`, `SP-006`)**: Validates product/process headers, characteristic names, chart types, and `lcl <= centerLine <= ucl`.
- **Capability Index Arithmetic (`SP-004`, `SP-005`)**: Recomputes $C_p$ / $C_{pk}$ within `0.02` tolerance and supports an optional organization-specific $C_{pk}$ threshold via `SP-005` (`threshold: 0`, skipped by default).

## Try This First

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/SP-001-unsafe.json`; expected output: 1 `warn` (`SP-001`) and 1 `skipped` (`SP-005`).)*

![Quickstart output](assets/quickstart.png)

## Security & Scope Boundaries

- **Offline & Read-Only**: `network: false`, `writes: []`, `external: []`—no network calls and no file edits.
- **Standards & Severity Cap**: References GB/T 17989.2—2020 (superseding GB/T 4091—2001) without bundling copyrighted verbatim clauses; all built-in rules cap at `warn` / `info`.
- **Chart-Type & Statistical Boundary**: `SP-002` targets X̄-R charts ($n=2..10$); mixing within-subgroup $\sigma$ with overall $\sigma$ ($P_p$/$P_{pk}$) triggers `SP-004`. Never evaluates run rules or certifies process capability.
