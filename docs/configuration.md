# dsh-spc-gbt-adapter 配置与规则参考

本文件收录 `dsh-spc-gbt-adapter` 的完整配置项、工具输入参数与出厂规则清单（`rules/spc-gbt-adapter.yaml`）。

## 插件配置（`plugin.config`）

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `rulesFile` | `string` | `rules/spc-gbt-adapter.yaml` | 自定义规则文件（YAML）的相对或绝对路径，用于覆盖控制图常数表、容差或接收准则阈值。 |
| `disabledRules` | `string[]` | `[]` | 按规则 ID 停用指定出厂规则（例如非 X̄-R 控制图可停用 `["SP-002"]`）。 |
| `onlyRules` | `string[]` | `[]` | 仅运行列表内的规则 ID；为空数组时运行全部未停用规则。 |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过或停用的规则附加人工说明，原样透传到结构化报告中。 |
| `timeoutMs` | `number` | `120000` | 单次工具调用的超时上限（毫秒）。 |

## 工具参数（`spc_gbt_adapter`）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `file` | `string` | 与 `material` 二选一 | 待核对的控制图台账 JSON 文件路径。 |
| `material` | `object \| string` | 与 `file` 二选一 | 直接内联传入的台账 JSON 对象或 JSON 字符串。 |
| `rulesFile` | `string` | 否 | 单次调用临时指定的规则文件路径，优先级高于 `plugin.config.rulesFile`。 |
| `only` | `string[]` | 否 | 单次调用仅执行的规则 ID 子集。 |

## 出厂规则清单（`rules/spc-gbt-adapter.yaml`）

依据 GB/T 17989.2—2020（替代已废止的 GB/T 4091—2001）。因采标 ISO 的国标受版权限制未取得逐字条文，每条规则的 `excerpt` 均如实声明缺口，严重度封顶 `warn` 或 `info`。

| 规则 ID | 级别 | 规则类型 | 核对要点与关键参数 |
| :--- | :--- | :--- | :--- |
| `SP-001` | `warn` | `derived-from-principle` | 核对每条记录是否填写特性名称与控制图类型。 |
| `SP-002` | `warn` | `derived-from-principle` | 按 X̄-R 常规控制图常数表（$A_2$、$D_3$、$D_4$，覆盖 $n=2..10$）由中心线与极差均值反算控制限并核对自洽性；默认容差 `0.005`，支持覆盖 `coefficients`。 |
| `SP-003` | `warn` | `derived-from-principle` | 核对控制限顺序满足 `lcl <= centerLine <= ucl`。 |
| `SP-004` | `warn` | `derived-from-principle` | 按定义式 $C_p = (USL - LSL) / (6\sigma)$ 与 $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL) / (3\sigma)$ 核对算术自洽性；默认容差 `0.02`。 |
| `SP-005` | `info` | `local` | 核对 $C_{pk}$ 是否达到本机构配置的接收准则阈值；出厂 `threshold: 0`，默认进入 `skipped`。 |
| `SP-006` | `warn` | `derived-from-principle` | 核对台账表头是否写明产品与工序信息。 |
| `SP-007` | `warn` | `derived-from-principle` | 核对子组大小 $n$ 是否落在出厂常数表覆盖范围（`2..10`）内。 |
