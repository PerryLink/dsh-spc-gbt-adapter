/**
 * Regression: SP-002 must choose its formula from the row's chart type.
 *
 * An X̄-R constant table carries A₂, D₃ and D₄ for every subgroup size, so the
 * old "does this tier have an a2" switch always took the X̄ branch and reported
 * a compliant R-chart row as `[0.2115, 0.7885]` instead of `[0, 1.057]`.
 */

import { describe, expect, it } from 'vitest'
import { parseMaterial, runCheck } from '../src/model.ts'
import { loadRulesetFile } from '../src/shared/memo.ts'
import { resolvePackageFile } from '../src/index.ts'

const RULESET_PATH = resolvePackageFile('rules/spc-gbt-adapter.yaml')

interface Row {
  [column: string]: string
}

async function checkSp002(rows: Row[]) {
  const ruleset = await loadRulesetFile(RULESET_PATH)
  const material = JSON.stringify({
    productNo: 'P-2026-001',
    processName: '精车外圆',
    rows,
  })
  return runCheck(parseMaterial(material, '(测试材料)'), ruleset, {
    plugin: 'dsh-spc-gbt-adapter',
    checkedAt: '2026-12-12T00:00:00.000Z',
    disabledRules: [],
    onlyRules: ['SP-002'],
    skipNotes: undefined,
  })
}

/** n=5: A₂=0.577, D₄=2.114, D₃=0; R̄=0.5 → X̄ limits 10 ± 0.2885, R limits 0…1.057. */
const XBAR_ROW: Row = {
  控制图编号: 'Xbar-R-001',
  特性名称: '外径',
  控制图类型: 'Xbar-R',
  子组大小: '5',
  中心线: '10',
  极差: '0.5',
  上控制限: '10.2885',
  下控制限: '9.7115',
}

const R_ROW: Row = {
  控制图编号: 'R-001',
  特性名称: '外径',
  控制图类型: 'R',
  子组大小: '5',
  中心线: '0.5',
  极差: '0.5',
  上控制限: '1.057',
  下控制限: '0',
}

describe('SP-002 控制限按控制图类型选择公式', () => {
  it('合规的 R 图行按 D₄/D₃ 核对，不产生差异', async () => {
    const report = await checkSp002([R_ROW])
    expect(report.issues).toEqual([])
  })

  it('R 图行若按 X̄ 公式填报，报出 D₄ 应有的控制限', async () => {
    const report = await checkSp002([
      { ...R_ROW, 上控制限: '0.7885', 下控制限: '0.2115' },
    ])
    expect(report.issues).toHaveLength(1)
    expect(report.issues[0]?.ruleId).toBe('SP-002')
    expect(report.issues[0]?.locator.column).toBe('ucl')
    expect(report.issues[0]?.found).toContain('1.057')
    expect(report.issues[0]?.expected).toContain('D₄')
  })

  it('X̄ 行仍按 A₂ 核对（旧行为不回退）', async () => {
    const report = await checkSp002([XBAR_ROW])
    expect(report.issues).toEqual([])
  })

  it('Xbar-R 成对台账：X̄ 行与 R 行同表时不误报', async () => {
    const report = await checkSp002([XBAR_ROW, R_ROW])
    expect(report.issues).toEqual([])
  })

  it('R 图类型的常见写法都能识别', async () => {
    const report = await checkSp002([
      { ...R_ROW, 控制图编号: 'R-002', 控制图类型: 'R图' },
      { ...R_ROW, 控制图编号: 'R-003', 控制图类型: 'R chart' },
      { ...R_ROW, 控制图编号: 'R-004', 控制图类型: '极差图' },
    ])
    expect(report.issues).toEqual([])
  })

  it('R 图行缺少中心线也能核对（极差图只看极差）', async () => {
    const withoutCentre: Row = { ...R_ROW }
    delete withoutCentre['中心线']
    const report = await checkSp002([withoutCentre])
    expect(report.issues).toEqual([])
  })
})
