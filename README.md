# dsh-spc-gbt-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,438**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-spc-gbt-adapter)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-spc-gbt-adapter` 是面向统计过程控制（SPC）台账的 DeepSeek Harness 纯离线核对插件，通过 `spc_gbt_adapter` 工具依据 GB/T 17989.2—2020 常规控制图常数表核对控制图台账的控制限、中心线顺序、子组大小及 $C_p$/$C_{pk}$ 定义式算术自洽性，并输出可定位的结构化差异清单。

![dsh-spc-gbt-adapter 工具卡片](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **标准口径与统计边界声明**：本插件参考 GB/T 17989.2—2020（已替代废止的 GB/T 4091—2001）。因采标 ISO 的国家标准受版权保护未取得逐字条文，每条规则的 `excerpt` 均如实声明缺口，严重度封顶为 `warn`/`info`。`SP-002` 默认假定 X̄-R 控制图（$n=2..10$），如用于 X̄-s、I-MR、p、c 图请停用该规则或替换 `coefficients`；$C_p$/$C_{pk}$ 应采用组内标准差 $\sigma$，若混用整体标准差（$P_p$/$P_{pk}$ 口径）将触发 `SP-004` 提示。插件不判读控制图判异模式，也不判断过程是否受控或能力是否充分。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/SP-001-unsafe.json`，零准备直接可测)*


2. 在仓库根目录运行自带的最小样例脚本：

```bash
node samples/quickstart/run.mjs --check
```

3. 默认样例读取 `samples/quickstart/input/SP-001-unsafe.json`，预期输出 1 条 `warn`（`SP-001`）与 1 条 `skipped`（`SP-005`，因出厂 `threshold: 0`）。

**首跑对话示例**：*「用 `dsh-spc-gbt-adapter` 核验 `samples/quickstart/input/SP-001-unsafe.json`，检查 X̄-R 控制限反算一致性与 Cp/Cpk 过程能力指数。」*

![快速上手运行效果](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **控制限常数反算核对（`SP-002`、`SP-007`）**：内置 $n=2..10$ 的 X̄-R 常数表（$A_2$、$D_3$、$D_4$），以默认容差 `0.005` 校验控制限与中心线、极差均值的算术一致性，并检查子组大小是否超出常数表范围。
- **控制限顺序与特性标识校验（`SP-001`、`SP-003`、`SP-006`）**：核对表头产品与工序声明、特性名称与控制图类型，以及 `lcl <= centerLine <= ucl` 单调关系。
- **过程能力指数自洽核对（`SP-004`、`SP-005`）**：按 $C_p = (USL - LSL)/(6\sigma)$ 与 $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$（容差 `0.02`）复核计算结果；支持通过 `SP-005` 配置企业自有 $C_{pk}$ 接收阈值。

## 工作原理

![dsh-spc-gbt-adapter 工作流程图](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. 接收 `file` 路径或内联 `material` JSON 台账，并加载默认或自定义 YAML 规则文件。
2. 逐条执行 7 项规则，记录行号、字段、偏差数值、规则依据与 `excerpt` 缺口声明。
3. 汇总 `issueCount`、`summary`（`error`/`warn`/`info`）及 `skippedCount` 返回调用方。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，无 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心参数 |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | 按 GB/T 17989.2—2020 常数表核对控制图与 $C_p$/$C_{pk}$ 自洽性 | `file` 或 `material`（二选一），可选 `rulesFile`、`only` |

## 配置

通过 `plugin.config` 可指定自定义规则文件、停用/筛选规则与超时时间。常用配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（默认 `120000`）。

完整配置项与全部 7 条规则参数见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **零外联与只读执行**：`network: false`、`writes: []`、`external: []`，全程在本地内存完成算术复核，不外传质量数据，不修改源台账。
- **仅做算术与完备性复核**：不识别 8 大判异准则，不判断制程是否处于统计受控状态；出厂规则封顶 `warn`/`info`。
- **控制图类型与口径边界**：`SP-002` 默认仅适用于 X̄-R 图且 $n=2..10$；$C_p$/$C_{pk}$ 与 $P_p$/$P_{pk}$ 混用 $\sigma$ 口径会触发 `SP-004`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **启用企业 $C_{pk}$ 接收阈值**：复制 `rules/spc-gbt-adapter.yaml`，将 `SP-005` 的 `threshold` 改为企业目标值（如 `1.33` 或 `1.67`），再通过 `rulesFile` 指向该文件。
- **适配其他控制图类型**：对 X̄-s 或 I-MR 台账，可在 `disabledRules` 中加入 `"SP-002"`，或在自定义规则中替换 `coefficients` 常数表。

## FAQ

**为什么出厂默认会跳过 `SP-005`？**
不同行业与客户对 $C_{pk}$ 的接收阈值（如 1.00、1.33、1.67）差异较大，插件出厂不预设行业门槛（`threshold: 0`），避免产生误导性合格判定；配置具体阈值后自动生效。

**为什么台账里明明算过 $C_{pk}$，却被 `SP-004` 提示差异？**
常见原因是台账用整体样本标准差 $s$ 计算了 $P_{pk}$ 却填入 $C_{pk}$ 栏，或四舍五入偏差超过默认 `0.02` 容差。

## 生态与互操作

`dsh-spc-gbt-adapter` 属于 PerryLink 维护的 DeepSeek Harness 行业核对插件家族，可与 `dsh-ppap-check`、`dsh-fmea-table-check`、`dsh-sop-sync-check` 组合用于汽车与离散制造质量核对。完整 99 个插件列表见 [插件家族目录](docs/family.md)。

## 开发与许可证

本地全量验证（类型检查、单元测试、引文校验、README 校验、自包含校验与锁文件校验）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
