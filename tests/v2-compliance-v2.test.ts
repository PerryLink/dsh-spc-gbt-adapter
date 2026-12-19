import { describe, it, expect } from 'vitest';
import {
  evaluateSpcGbtAdapter,
  checkRuleFreshness,
  SPC_GBT_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-spc-gbt-adapter v2 compliance module', () => {
  it('passes in-control SPC points within valid limits', () => {
    const res = evaluateSpcGbtAdapter(
      {
        characteristicName: '轴径尺寸(mm)',
        subgroupSize: 5,
        lcl: 9.85,
        cl: 10.0,
        ucl: 10.15,
        points: [9.98, 10.02, 10.05, 9.95, 10.01],
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags out-of-control point and invalid subgroup size', () => {
    const res = evaluateSpcGbtAdapter(
      {
        characteristicName: '轴径尺寸(mm)',
        subgroupSize: 1,
        lcl: 9.85,
        cl: 10.0,
        ucl: 10.15,
        points: [10.01, 10.22, 9.99],
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.ruleId === 'SPC-001')).toBe(true);
    expect(res.findings.some((f) => f.ruleId === 'SPC-002')).toBe(true);
  });

  it('flags stale low-volatility SPC rules beyond 365 days', () => {
    const warnings = checkRuleFreshness(SPC_GBT_RULES, new Date('2028-01-10T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('365');
  });
});
