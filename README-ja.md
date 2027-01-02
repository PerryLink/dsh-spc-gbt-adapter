# dsh-spc-gbt-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-spc-gbt-adapter` は、統計的工程管理（SPC）台帳を検証するためのオフライン・読み取り専用の DeepSeek Harness プラグインです。`spc_gbt_adapter` ツールを通じて、GB/T 17989.2—2020 の管理図係数表に基づき、管理限界、中心線の順序関係、部分群サイズの適用範囲、および $C_p$/$C_{pk}$ の算術整合性を点検します。

![dsh-spc-gbt-adapter ツールカード](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **規格・統計境界に関する注意**: 本プラグインは GB/T 17989.2—2020（廃止された GB/T 4091—2001 の後継）を参照します。ISO 採用の国家規格は著作権で保護されており条文原文を同梱できないため、各ルールの `excerpt` に欠落を明示し、重要度上限を `warn` または `info` に抑えています。`SP-002` はデフォルトで X̄-R 管理図（$n=2..10$）を前提とします。X̄-s、I-MR、p、c 管理図では `SP-002` を無効化するか独自の `coefficients` を指定してください。$C_p$/$C_{pk}$ は群内 $\sigma$ を用い、$P_p$/$P_{pk}$ は全体 $\sigma$ を用いるため、混用すると `SP-004` が検出します。本プラグインは Western Electric/Nelson の異常判定ルールを評価せず、工程が統計的管理状態にあることや工程能力を認証しません。

## クイックスタート

1. プラグインをインストールします。

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### インストール後の最初のプロンプト例

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*（同梱サンプル：`samples/quickstart/input/SP-001-unsafe.json`）*

2. リポジトリルートから同梱の最小サンプルスクリプトを実行します。

```bash
node samples/quickstart/run.mjs --check
```

3. `samples/quickstart/input/SP-001-unsafe.json` では、`warn` が 1 件（`SP-001`）、`skipped` が 1 件（`SP-005`、`threshold` のデフォルトが `0` のため）報告されます。

![クイックスタート出力例](docs/assets/quickstart.png)

## 主な機能

- **管理限界係数の検算（`SP-002`、`SP-007`）**: X̄-R 管理図係数表（$n=2..10$ の $A_2$、$D_3$、$D_4$）を内蔵し、デフォルト許容差 `0.005` で中心線・平均範囲から管理限界を再計算するとともに、部分群サイズが `2..10` の範囲内かを点検します。
- **限界順序とヘッダー完全性（`SP-001`、`SP-003`、`SP-006`）**: 製品・工程ヘッダー、特性名、管理図種別、および `lcl <= centerLine <= ucl` の単調性を確認します。
- **工程能力指数の算術検証（`SP-004`、`SP-005`）**: 許容差 `0.02` で $C_p = (USL - LSL)/(6\sigma)$ と $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$ を再計算し、`SP-005` で任意の社内 $C_{pk}$ しきい値にも対応します。

## 動作の仕組み

![dsh-spc-gbt-adapter ワークフロー](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. `file` パスまたはインラインの `material` で JSON 台帳を受け取り、デフォルトまたはカスタム YAML ルールを読み込みます。
2. 7 つのルールを行単位で評価し、行位置、項目、数値差、参照規格、`excerpt` 欠落注記を記録します。
3. 構造化集計（`issueCount`、`summary`、`skippedCount`）と項目別の指摘一覧を返します。

## コマンド・ツール・UI

本プラグインは DeepSeek Harness に読み取り専用ツールを 1 つ登録します。CLI サブコマンドや Web UI は提供しません。

| ツール | 用途 | 主なパラメータ |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | GB/T 17989.2—2020 係数表に基づき管理図限界と $C_p$/$C_{pk}$ の算術整合性を点検 | `file` または `material`（いずれか必須）；任意の `rulesFile`、`only` |

## 設定

`plugin.config` で `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（デフォルト `120000`）を設定し、ルールファイルパス、有効・無効ルール、スキップ注記、タイムアウトを調整できます。

全オプションと 7 ルールの定義は [設定・ルールリファレンス](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **オフライン・読み取り専用**: `network: false`、`writes: []`、`external: []`。すべての計算はローカルメモリ内で完結し、通信やファイル変更を行いません。
- **算術と完全性の点検のみ**: 異常連パターン判定や工程能力認証は行わず、同梱ルールの重要度は `warn` または `info` が上限です。
- **管理図種別と標準偏差の境界**: `SP-002` はデフォルトで X̄-R 図（$n=2..10$）を対象とし、全体 $\sigma$（$P_p$/$P_{pk}$）を群内 $\sigma$ と混用すると `SP-004` が警告を出します。

## 互換性

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**: `^24.22.3 || >=26.13.1`
- **パッケージマネージャ**: `pnpm@11.28.5`

## 拡張と高度な使い方

- **自社 $C_{pk}$ しきい値の有効化**: `rules/spc-gbt-adapter.yaml` を複製して `SP-005` の `threshold` を社内基準（例：`1.33` や `1.67`）に変更し、`rulesFile` で指定します。
- **他種別の管理図への対応**: X̄-s や I-MR 台帳では `"SP-002"` を `disabledRules` に追加するか、カスタム YAML に独自の `coefficients` 表を定義します。

## FAQ

**なぜ `SP-005` はデフォルトでスキップされるのですか？**
$C_{pk}$ の合格基準（1.00、1.33、1.67 など）は業界や顧客ごとに異なるため、任意の基準を押し付けないよう `threshold: 0` を初期値としています。

**すでに計算済みの $C_{pk}$ に `SP-004` が警告を出すのはなぜですか？**
主に $C_{pk}$ 列に全体標準偏差（$P_{pk}$ の式）を用いている場合や、丸め誤差がデフォルト許容差 `0.02` を超えている場合です。

## エコシステムと相互運用性

`dsh-spc-gbt-adapter` は PerryLink DeepSeek Harness プラグイン群の一員であり、`dsh-ppap-check`、`dsh-fmea-table-check`、`dsh-sop-sync-check` などの製造品質プラグインと組み合わせて利用できます。全 99 プラグインの一覧は [プラグインファミリーカタログ](docs/family.md) をご覧ください。

## 開発とライセンス

ローカル検証スイート一式（型チェック、テスト、引用チェック、README 同期チェック、自己完結チェック、lockfile チェック）を実行します。

```bash
pnpm run check
```

ライセンスは [Apache-2.0](LICENSE) です。

<!-- automd:footer -->
<!-- /automd:footer -->
