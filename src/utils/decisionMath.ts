import type {
  ComparisonCriterion,
  DecisionStatus,
  ImpactLevel,
  OptionProsCons,
  ProConItem,
  RawAnalysisPayload,
  SavedDecision,
  SwotItem,
  SwotSet,
} from '../types/decision';

export function impactToPoints(impact: ImpactLevel): number {
  switch (impact) {
    case 'high':
      return 3;
    case 'medium':
      return 2;
    case 'low':
    default:
      return 1;
  }
}

export function clampInteger(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function calculateProsConsBalance(items: OptionProsCons | undefined): {
  prosScore: number;
  consScore: number;
  netScore: number;
  prosCount: number;
  consCount: number;
  leanLabel: string;
} {
  const pros = items?.pros ?? [];
  const cons = items?.cons ?? [];
  const prosScore = pros.reduce((sum, item) => sum + impactToPoints(item.impact), 0);
  const consScore = cons.reduce((sum, item) => sum + impactToPoints(item.impact), 0);
  const netScore = prosScore - consScore;

  let leanLabel = 'Evenly balanced';
  if (netScore >= 4) {
    leanLabel = 'Strongly in favor';
  } else if (netScore > 0) {
    leanLabel = 'Moderately in favor';
  } else if (netScore <= -4) {
    leanLabel = 'Strongly against';
  } else if (netScore < 0) {
    leanLabel = 'Moderately against';
  }

  return {
    prosScore,
    consScore,
    netScore,
    prosCount: pros.length,
    consCount: cons.length,
    leanLabel,
  };
}

export interface OptionWeightedResult {
  option: string;
  weightedTotal: number;
  maxPossible: number;
  normalizedPercent: number;
  isLeader: boolean;
}

export function calculateWeightedTableTotals(
  options: string[],
  criteria: ComparisonCriterion[],
): {
  results: OptionWeightedResult[];
  totalWeight: number;
  maxPossible: number;
  leaders: string[];
  isTie: boolean;
} {
  const totalWeight = criteria.reduce(
    (sum, criterion) => sum + clampInteger(criterion.weight, 1, 5, 3),
    0,
  );
  const maxPossible = totalWeight * 5;

  const rawTotals = options.map((option) => {
    const weightedTotal = criteria.reduce((sum, criterion) => {
      const weight = clampInteger(criterion.weight, 1, 5, 3);
      const rawScore = criterion.scores?.[option]?.score ?? 3;
      return sum + weight * clampInteger(rawScore, 1, 5, 3);
    }, 0);

    const normalizedPercent = maxPossible > 0 ? Math.round((weightedTotal / maxPossible) * 100) : 0;
    return { option, weightedTotal, maxPossible, normalizedPercent };
  });

  const highest = rawTotals.length > 0 ? Math.max(...rawTotals.map((r) => r.weightedTotal)) : 0;
  const leaders =
    maxPossible > 0 ? rawTotals.filter((r) => r.weightedTotal === highest).map((r) => r.option) : [];
  const isTie = leaders.length > 1;

  const results: OptionWeightedResult[] = rawTotals.map((row) => ({
    ...row,
    isLeader: maxPossible > 0 && row.weightedTotal === highest,
  }));

  return { results, totalWeight, maxPossible, leaders, isTie };
}

export function filterDecisions(
  decisions: SavedDecision[],
  query: string,
  status: 'all' | DecisionStatus,
): SavedDecision[] {
  const normalizedQuery = query.trim().toLowerCase();
  return decisions.filter((decision) => {
    if (status !== 'all' && decision.status !== status) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      decision.title,
      decision.question,
      decision.category,
      decision.summary,
      decision.context,
      ...decision.options,
      decision.chosenOption ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

function normalizeImpact(raw: unknown): ImpactLevel {
  if (raw === 'high' || raw === 'medium' || raw === 'low') {
    return raw;
  }
  return 'medium';
}

function makeStableId(prefix: string, index: number): string {
  return `${prefix}-${index + 1}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeAnalysisPayload(
  raw: RawAnalysisPayload,
  fallbackQuestion: string,
  fallbackOptions: string[],
  fallbackContext: string,
  preferredView: SavedDecision['preferredView'],
): SavedDecision {
  const cleanOptions =
    Array.isArray(raw.options) && raw.options.filter((o) => o && o.trim()).length >= 2
      ? raw.options.map((o) => o.trim()).filter(Boolean)
      : fallbackOptions.length >= 2
        ? fallbackOptions
        : ['Proceed', 'Hold off'];

  const prosConsByOption: Record<string, OptionProsCons> = {};
  for (const option of cleanOptions) {
    const matched = raw.prosConsList?.find(
      (entry) => entry.optionName?.trim().toLowerCase() === option.toLowerCase(),
    );
    const pros: ProConItem[] = (matched?.pros ?? [])
      .filter((item) => item?.text?.trim())
      .map((item, idx) => ({
        id: makeStableId('pro', idx),
        text: item.text!.trim(),
        rationale: (item.rationale ?? '').trim(),
        impact: normalizeImpact(item.impact),
        source: 'ai',
      }));
    const cons: ProConItem[] = (matched?.cons ?? [])
      .filter((item) => item?.text?.trim())
      .map((item, idx) => ({
        id: makeStableId('con', idx),
        text: item.text!.trim(),
        rationale: (item.rationale ?? '').trim(),
        impact: normalizeImpact(item.impact),
        source: 'ai',
      }));
    prosConsByOption[option] = { pros, cons };
  }

  const comparison: ComparisonCriterion[] = (raw.comparisonCriteria ?? [])
    .filter((criterion) => criterion?.name?.trim())
    .map((criterion, idx) => {
      const scores: ComparisonCriterion['scores'] = {};
      for (const option of cleanOptions) {
        const scoreEntry = criterion.scores?.find(
          (entry) => entry.optionName?.trim().toLowerCase() === option.toLowerCase(),
        );
        scores[option] = {
          score: clampInteger(scoreEntry?.score, 1, 5, 3),
          note: (scoreEntry?.note ?? '').trim() || 'Not specified',
        };
      }
      return {
        id: makeStableId('crit', idx),
        name: criterion.name!.trim(),
        weight: clampInteger(criterion.weight, 1, 5, 3),
        scores,
      };
    });

  const swotByOption: Record<string, SwotSet> = {};
  const toSwotItems = (list: string[] | undefined, prefix: string): SwotItem[] =>
    (list ?? [])
      .map((text) => text.trim())
      .filter(Boolean)
      .map((text, idx) => ({
        id: makeStableId(prefix, idx),
        text,
        source: 'ai',
      }));

  for (const option of cleanOptions) {
    const matched = raw.swotList?.find(
      (entry) => entry.optionName?.trim().toLowerCase() === option.toLowerCase(),
    );
    swotByOption[option] = {
      strengths: toSwotItems(matched?.strengths, 'str'),
      weaknesses: toSwotItems(matched?.weaknesses, 'wk'),
      opportunities: toSwotItems(matched?.opportunities, 'opp'),
      threats: toSwotItems(matched?.threats, 'thr'),
    };
  }

  const rawRecommended = raw.verdict?.recommendedOption?.trim() ?? '';
  const recommendedOption =
    cleanOptions.find((o) => o.toLowerCase() === rawRecommended.toLowerCase()) ?? cleanOptions[0];

  const now = new Date().toISOString();
  return {
    id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: raw.title?.trim() || fallbackQuestion.slice(0, 80),
    question: fallbackQuestion.trim(),
    context: fallbackContext.trim(),
    summary: raw.summary?.trim() || '',
    category: raw.category?.trim() || 'General',
    options: cleanOptions,
    preferredView,
    prosConsByOption,
    comparison,
    swotByOption,
    verdict: {
      recommendedOption,
      headline: raw.verdict?.headline?.trim() || `Leaning toward ${recommendedOption}`,
      rationale: raw.verdict?.rationale?.trim() || '',
      biggestTradeoff: raw.verdict?.biggestTradeoff?.trim() || '',
      nextStep: raw.verdict?.nextStep?.trim() || '',
    },
    followUps: [],
    status: 'open',
    createdAt: now,
    updatedAt: now,
  };
}

export function exportDecisionAsMarkdown(decision: SavedDecision): string {
  const lines: string[] = [];
  lines.push(`# ${decision.title}`);
  lines.push('');
  lines.push(`**Decision:** ${decision.question}`);
  if (decision.context) {
    lines.push(`**Context & Priorities:** ${decision.context}`);
  }
  lines.push(`**Options:** ${decision.options.join(' vs. ')}`);
  lines.push(
    `**Status:** ${decision.status === 'decided' ? `Decided (${decision.chosenOption ?? 'Confirmed'})` : 'Open'}`,
  );
  lines.push('');

  if (decision.summary) {
    lines.push(decision.summary);
    lines.push('');
  }

  lines.push('## Pros & Cons');
  lines.push('');
  for (const option of decision.options) {
    const bucket = decision.prosConsByOption[option];
    const balance = calculateProsConsBalance(bucket);
    lines.push(`### ${option} (${balance.netScore >= 0 ? `+${balance.netScore}` : balance.netScore} · ${balance.leanLabel})`);
    lines.push('');
    lines.push('**Pros**');
    for (const pro of bucket?.pros ?? []) {
      lines.push(`- [${pro.impact}] ${pro.text}${pro.rationale ? ` — ${pro.rationale}` : ''}`);
    }
    lines.push('');
    lines.push('**Cons**');
    for (const con of bucket?.cons ?? []) {
      lines.push(`- [${con.impact}] ${con.text}${con.rationale ? ` — ${con.rationale}` : ''}`);
    }
    lines.push('');
  }

  if (decision.comparison.length > 0) {
    const totals = calculateWeightedTableTotals(decision.options, decision.comparison);
    lines.push('## Comparison Table');
    lines.push('');
    lines.push(`| Criterion | Weight | ${decision.options.join(' | ')} |`);
    lines.push(`| --- | --- | ${decision.options.map(() => '---').join(' | ')} |`);
    for (const row of decision.comparison) {
      const cells = decision.options.map((opt) => {
        const entry = row.scores[opt];
        return entry ? `${entry.score}/5 — ${entry.note}` : '—';
      });
      lines.push(`| ${row.name} | ${row.weight}/5 | ${cells.join(' | ')} |`);
    }
    const scoreCells = totals.results.map(
      (r) => `${r.weightedTotal}/${r.maxPossible} (${r.normalizedPercent}%)${r.isLeader ? ' ★' : ''}`,
    );
    lines.push(`| **Weighted Total** | — | ${scoreCells.join(' | ')} |`);
    lines.push('');
  }

  lines.push('## SWOT Analysis');
  lines.push('');
  for (const option of decision.options) {
    const swot = decision.swotByOption[option];
    if (!swot) continue;
    lines.push(`### ${option}`);
    lines.push(`- **Strengths:** ${swot.strengths.map((i) => i.text).join('; ') || 'None'}`);
    lines.push(`- **Weaknesses:** ${swot.weaknesses.map((i) => i.text).join('; ') || 'None'}`);
    lines.push(`- **Opportunities:** ${swot.opportunities.map((i) => i.text).join('; ') || 'None'}`);
    lines.push(`- **Threats:** ${swot.threats.map((i) => i.text).join('; ') || 'None'}`);
    lines.push('');
  }

  lines.push('## Verdict');
  lines.push('');
  lines.push(`**${decision.verdict.headline}**`);
  if (decision.verdict.rationale) {
    lines.push('');
    lines.push(decision.verdict.rationale);
  }
  if (decision.verdict.biggestTradeoff) {
    lines.push('');
    lines.push(`- **Biggest Trade-off:** ${decision.verdict.biggestTradeoff}`);
  }
  if (decision.verdict.nextStep) {
    lines.push(`- **Suggested Next Step:** ${decision.verdict.nextStep}`);
  }

  return lines.join('\n');
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
