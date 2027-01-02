# dsh-spc-gbt-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-spc-gbt-adapter`는 통계적 공정 관리(SPC) 대장을 점검하는 오프라인 읽기 전용 DeepSeek Harness 플러그인입니다. `spc_gbt_adapter` 도구를 통해 GB/T 17989.2—2020 관리도 계수표를 기준으로 관리한계, 중심선 순서, 부분군 크기 범위, 그리고 $C_p$/$C_{pk}$ 수식의 산술 일관성을 검증합니다.

![dsh-spc-gbt-adapter 도구 카드](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **표준 및 통계 경계 안내**: 이 플러그인은 GB/T 17989.2—2020(폐지된 GB/T 4091—2001 대체)을 참조합니다. ISO 채택 국가표준은 저작권 보호 대상이어서 원문 조항을 번들하지 않으며, 모든 규칙의 `excerpt`에 누락 사실을 명시하고 심각도 상한을 `warn` 또는 `info`로 제한합니다. `SP-002`는 기본적으로 X̄-R 관리도($n=2..10$)를 가정하므로 X̄-s, I-MR, p, c 관리도에서는 `SP-002`를 비활성화하거나 사용자 지정 `coefficients`를 제공하세요. $C_p$/$C_{pk}$는 군내 $\sigma$를, $P_p$/$P_{pk}$는 전체 $\sigma$를 사용하며 혼용 시 `SP-004`가 경고를 발생시킵니다. 본 플러그인은 Western Electric/Nelson 이상 패턴 규칙을 평가하지 않으며 공정의 통계적 관리 상태나 공정 능력을 인증하지 않습니다.

## 빠른 시작

1. 플러그인을 설치합니다.

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### 설치 후 첫 질문 예시

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/SP-001-unsafe.json`)*

2. 저장소 루트에서 내장 최소 샘플 스크립트를 실행합니다.

```bash
node samples/quickstart/run.mjs --check
```

3. `samples/quickstart/input/SP-001-unsafe.json` 기준 예상 결과는 `warn` 1건(`SP-001`)과 `skipped` 1건(`SP-005`, `threshold` 기본값이 `0`이기 때문)입니다.

![빠른 시작 출력 예시](docs/assets/quickstart.png)

## 핵심 기능

- **관리한계 계수 검증(`SP-002`, `SP-007`)**: X̄-R 계수($n=2..10$의 $A_2$, $D_3$, $D_4$)를 내장하여 기본 허용오차 `0.005`로 중심선 및 평균 범위 대비 관리한계를 검산하고 부분군 크기가 `2..10` 범위인지 확인합니다.
- **한계 순서 및 헤더 완전성(`SP-001`, `SP-003`, `SP-006`)**: 제품/공정 헤더, 특성명, 관리도 유형과 `lcl <= centerLine <= ucl` 단조 관계를 점검합니다.
- **공정능력지수 산술 검산(`SP-004`, `SP-005`)**: 허용오차 `0.02` 내에서 $C_p = (USL - LSL)/(6\sigma)$ 및 $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$를 재계산하며, `SP-005`를 통해 조직별 $C_{pk}$ 기준값을 선택적으로 적용할 수 있습니다.

## 동작 방식

![dsh-spc-gbt-adapter 워크플로](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material`로 JSON 대장을 받고 기본 또는 사용자 지정 YAML 규칙 파일을 로드합니다.
2. 7개 규칙을 행 단위로 평가하여 행 위치, 필드, 수치 차이, 참조 규칙, `excerpt` 공백 안내를 기록합니다.
3. 구조화된 집계(`issueCount`, `summary`, `skippedCount`)와 항목별 결과를 반환합니다.

## 명령어, 도구 및 UI

이 플러그인은 DeepSeek Harness에 읽기 전용 도구 1개를 등록하며 별도의 CLI 하위 명령이나 웹 UI를 제공하지 않습니다.

| 도구 | 용도 | 주요 매개변수 |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | GB/T 17989.2—2020 계수표 기준으로 관리한계 및 $C_p$/$C_{pk}$ 산술 일관성 점검 | `file` 또는 `material`(택1 필수); 선택 `rulesFile`, `only` |

## 설정

`plugin.config`에서 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본값 `120000`)를 지정해 규칙 경로, 규칙 필터, 건너뛰기 메모, 시간 초과를 조정할 수 있습니다.

전체 옵션과 7개 규칙 정의는 [설정 및 규칙 참조](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []`. 모든 계산은 로컬 메모리에서 수행되며 네트워크 요청이나 파일 수정이 없습니다.
- **산술 및 완전성 점검 전용**: 이상 런 패턴 탐지나 공정 능력 인증을 수행하지 않으며 내장 규칙의 심각도는 `warn` 또는 `info`로 제한됩니다.
- **관리도 유형 및 표준편차 경계**: `SP-002`는 기본적으로 X̄-R 관리도($n=2..10$)를 대상으로 하며, 군내 $\sigma$와 전체 $\sigma$($P_p$/$P_{pk}$)를 혼용하면 `SP-004`가 경고를 표시합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`

## 확장 및 고급 사용법

- **사내 $C_{pk}$ 기준 활성화**: `rules/spc-gbt-adapter.yaml`을 복사해 `SP-005`의 `threshold`를 목표 기준(예: `1.33` 또는 `1.67`)으로 설정하고 `rulesFile`로 전달하세요.
- **다른 관리도 유형 지원**: X̄-s 또는 I-MR 대장의 경우 `disabledRules`에 `"SP-002"`를 추가하거나 사용자 지정 YAML에 `coefficients` 표를 입력하세요.

## FAQ

**`SP-005`가 기본적으로 건너뛰어지는 이유는 무엇인가요?**
$C_{pk}$ 합격 기준(1.00, 1.33, 1.67 등)은 산업과 고객마다 크게 다르므로 사용자가 직접 목표를 설정하기 전까지 임의의 기준을 강제하지 않도록 `threshold: 0`을 기본값으로 둡니다.

**이미 계산된 $C_{pk}$에 대해 `SP-004`가 경고를 띄우는 이유는 무엇인가요?**
$C_{pk}$ 열에 전체 표본 표준편차($P_{pk}$ 공식)를 사용했거나 반올림 오차가 기본 허용오차 `0.02`를 초과한 경우가 가장 흔합니다.

## 생태계 및 상호운용성

`dsh-spc-gbt-adapter`는 PerryLink DeepSeek Harness 플러그인 패밀리에 속하며 `dsh-ppap-check`, `dsh-fmea-table-check`, `dsh-sop-sync-check` 등 제조 품질 플러그인과 함께 사용할 수 있습니다. 전체 99개 플러그인 목록은 [플러그인 패밀리 카탈로그](docs/family.md)를 참고하세요.

## 개발 및 라이선스

전체 로컬 검증 스위트(타입 검사, 테스트, 인용 검사, README 동기화 검사, 자체 완결성 검사, lockfile 검사)를 실행합니다.

```bash
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
