export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface SpcGbtPayload {
  characteristicName?: string;
  subgroupSize?: number;
  lcl?: number;
  cl?: number;
  ucl?: number;
  points?: readonly number[];
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-spc-gbt-adapter';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const SPC_GBT_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'SPC-001',
    title: '控制图子组容量与控制限单调性（LCL < CL < UCL）校验',
    severity: 'error',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
  {
    ruleId: 'SPC-002',
    title: 'GB/T 17989.2-2020（替代已废止 GB/T 4091） 判异准则一（单点超出 3σ 控制限）检测',
    severity: 'error',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateSpcGbtAdapter(
  payload: SpcGbtPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if ((payload.subgroupSize ?? 0) < 2) {
    findings.push({
      ruleId: 'SPC-001',
      title: '控制图子组容量与控制限单调性（LCL < CL < UCL）校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'subgroupSize',
      message: '计量型均值-极差/标准差控制图子组容量至少为 2。',
    });
  }

  const hasLimits =
    payload.lcl !== undefined && payload.cl !== undefined && payload.ucl !== undefined;
  if (!hasLimits || !(payload.lcl! < payload.cl! && payload.cl! < payload.ucl!)) {
    findings.push({
      ruleId: 'SPC-001',
      title: '控制图子组容量与控制限单调性（LCL < CL < UCL）校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'controlLimits',
      message: '控制限缺失或未满足 LCL < CL < UCL 约束。',
    });
  } else if (payload.points && payload.points.length > 0) {
    const outIndices: number[] = [];
    for (let i = 0; i < payload.points.length; i += 1) {
      const val = payload.points[i];
      if (val !== undefined && (val > payload.ucl! || val < payload.lcl!)) {
        outIndices.push(i + 1);
      }
    }
    if (outIndices.length > 0) {
      findings.push({
        ruleId: 'SPC-002',
        title: 'GB/T 17989.2-2020（替代已废止 GB/T 4091） 判异准则一（单点超出 3σ 控制限）检测',
        severity: 'error',
        source: 'deterministic_rule',
        field: 'points',
        message: `检测到第 ${outIndices.join('、')} 点超出控制限（[${payload.lcl}, ${payload.ucl}]），过程存在异常波动。`,
      });
    }
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-spc-gbt-adapter',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(SPC_GBT_RULES, now),
    findings,
    disclaimer: '本结果仅为 GB/T 4091 常规控制图统计判异预检参考，过程放行须由质量工程师结合现场工艺确认。',
  };
}
