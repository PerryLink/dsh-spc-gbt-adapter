# `dsh-spc-gbt-adapter` 截图分镜与资产清单

## 既有实拍与图示资产（均保留）

1. `docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png`：DSH 对话区 `spc_gbt_adapter` 工具结果卡片。
2. `docs/assets/quickstart.png`：随包样例 `samples/quickstart/input/SP-001-unsafe.json` 的快速上手运行输出。
3. `docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg`：GB/T 17989.2—2020 控制图常数核对流程图。
4. `docs/social-preview.png`：仓库社交预览图。

## 补拍建议（如需刷新 1440×900 市场三图）

- **Shot 1（首屏工具卡）**：运行 `samples/quickstart/input/SP-001-unsafe.json`，展示 `1 warn`（`SP-001`）与 `1 skipped`（`SP-005`）结果卡片。
- **Shot 2（自定义 `SP-005` 阈值）**：展示通过 `rulesFile` 设置 `threshold: 1.33` 后的 $C_{pk}$ 阈值核对结果。
- **Shot 3（市场详情页与脱敏检查）**：展示 `docs/MARKET-zh.md` 渲染效果，确认不含真实产线批次或企业专有规格参数。
