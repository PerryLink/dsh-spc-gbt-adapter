# dsh-spc-gbt-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-spc-gbt-adapter` 是一款離線、唯讀的 DeepSeek Harness 統計製程管制（SPC）台帳核對外掛。透過 `spc_gbt_adapter` 工具，依 GB/T 17989.2—2020 常規管制圖係數表，核對管制界限、中心線單調關係、子組大小覆蓋範圍以及 $C_p$/$C_{pk}$ 計算公式的算術一致性。

![dsh-spc-gbt-adapter 工具卡片](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **標準與統計邊界說明**：本外掛參照 GB/T 17989.2—2020（替代已廢止的 GB/T 4091—2001）。由於採用 ISO 標準的國家標準受著作權保護且未隨附條文原文，每條規則的 `excerpt` 均已明示缺口並將嚴重等級上限限定為 `warn` 或 `info`。`SP-002` 預設針對 X̄-R 圖（$n=2..10$）；若為 X̄-s、I-MR、p 或 c 圖，請停用 `SP-002` 或提供自訂 `coefficients`。$C_p$/$C_{pk}$ 採用組內 $\sigma$，而 $P_p$/$P_{pk}$ 採用總體 $\sigma$，混用將觸發 `SP-004`。本外掛不執行 Western Electric/Nelson 判異準則，也不對製程是否受控或具備能力作出認證結論。

## 快速上手

1. 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### 裝完後第一句試試

> 用自帶樣例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*（內建樣例：`samples/quickstart/input/SP-001-unsafe.json`）*

2. 在專案根目錄執行內建最小樣例腳本：

```bash
node samples/quickstart/run.mjs --check
```

3. 使用 `samples/quickstart/input/SP-001-unsafe.json` 時，預期回報 1 筆 `warn`（`SP-001`）與 1 筆 `skipped`（`SP-005`，因 `threshold` 預設為 `0`）。

![快速上手輸出範例](docs/assets/quickstart.png)

## 核心能力

- **管制界限係數驗算（`SP-002`、`SP-007`）**：內建 X̄-R 圖係數表（$n=2..10$ 的 $A_2$、$D_3$、$D_4$），以預設 `0.005` 容差核對上下管制界限與中心線、平均全距的算術關係，並檢查子組大小是否位於 `2..10`。
- **界限序位與表頭完整性（`SP-001`、`SP-003`、`SP-006`）**：檢查產品/製程表頭、特性名稱、圖表類型，以及 `lcl <= centerLine <= ucl` 的單調關係。
- **製程能力指數驗算（`SP-004`、`SP-005`）**：在預設 `0.02` 容差內重算 $C_p = (USL - LSL)/(6\sigma)$ 與 $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$，並可透過 `SP-005` 啟用企業自訂 $C_{pk}$ 門檻。

## 工作原理

![dsh-spc-gbt-adapter 工作流程圖](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. 透過 `file` 路徑或內嵌 `material` 接收 JSON 台帳，並載入預設或自訂 YAML 規則檔。
2. 逐列執行 7 條規則，記錄列位置、欄位、數值偏差、規則參考與 `excerpt` 缺口說明。
3. 回傳結構化統計（`issueCount`、`summary`、`skippedCount`）與逐筆檢查發現。

## 命令、工具與介面

本外掛在 DeepSeek Harness 中註冊 1 個唯讀工具，不提供 CLI 子命令或 Web UI：

| 工具 | 用途 | 主要參數 |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | 依 GB/T 17989.2—2020 係數表核對管制圖界限與 $C_p$/$C_{pk}$ 算術一致性 | `file` 或 `material`（二選一必填）；選填 `rulesFile`、`only` |

## 配置

可透過 `plugin.config` 設定 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 與 `timeoutMs`（預設 `120000`），自訂規則路徑、啟停規則、略過說明與逾時時間。

完整選項與 7 條規則定義請參閱 [配置與規則參考](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **離線且唯讀**：`network: false`、`writes: []`、`external: []`，所有計算均於本機記憶體完成，不連網也不修改檔案。
- **僅做算術與完整性核對**：不判定失控模式，也不替代正式製程能力認證；所有內建規則最高級別均為 `warn` 或 `info`。
- **圖表類型與標準差邊界**：`SP-002` 預設針對 X̄-R 圖（$n=2..10$）；若將總體 $\sigma$（$P_p$/$P_{pk}$）混用於組內 $\sigma$ 欄位，將觸發 `SP-004`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`

## 擴充與進階用法

- **啟用企業 $C_{pk}$ 門檻**：複製 `rules/spc-gbt-adapter.yaml`，將 `SP-005` 的 `threshold` 設為驗收目標（如 `1.33` 或 `1.67`），再透過 `rulesFile` 傳入。
- **適配其他管制圖類型**：遇到 X̄-s 或 I-MR 台帳時，可將 `"SP-002"` 加入 `disabledRules`，或在自訂 YAML 規則中提供 `coefficients` 係數表。

## FAQ

**為什麼 `SP-005` 預設會被略過？**
不同產業與客戶對 $C_{pk}$ 的允收門檻（如 1.00、1.33、1.67）差異很大。預設 `threshold: 0` 可避免在您指定門檻前套用任意合格線。

**為什麼台帳已填好 $C_{pk}$，`SP-004` 仍發出警示？**
常見原因包括在 $C_{pk}$ 欄位中使用了總體樣本標準差（$P_{pk}$ 公式），或四捨五入誤差超出預設 `0.02` 容差。

## 生態與互操作

`dsh-spc-gbt-adapter` 屬於 PerryLink DeepSeek Harness 外掛家族，可與 `dsh-ppap-check`、`dsh-fmea-table-check`、`dsh-sop-sync-check` 等製造品質外掛搭配使用。完整 99 款外掛目錄請見 [外掛家族目錄](docs/family.md)。

## 開發與授權

執行完整本機驗證套件（型別檢查、單元測試、引用核對、README 同步檢查、自包含檢查與 lockfile 檢查）：

```bash
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款。

<!-- automd:footer -->
<!-- /automd:footer -->
