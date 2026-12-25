import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProsConsBalance,
  calculateWeightedTableTotals,
  exportDecisionAsMarkdown,
  filterDecisions,
  impactToPoints,
  normalizeAnalysisPayload,
} from './decisionMath';
import type { ComparisonCriterion, SavedDecision } from '../types/decision';

test('impactToPoints maps low/medium/high accurately', () => {
  assert.equal(impactToPoints('low'), 1);
  assert.equal(impactToPoints('medium'), 2);
  assert.equal(impactToPoints('high'), 3);
});

test('calculateProsConsBalance computes weighted net score and lean label', () => {
  const balanced = calculateProsConsBalance({
    pros: [
      { id: '1', text: 'Pro A', rationale: '', impact: 'high', source: 'ai' },
      { id: '2', text: 'Pro B', rationale: '', impact: 'medium', source: 'user' },
    ],
    cons: [{ id: '3', text: 'Con A', rationale: '', impact: 'low', source: 'ai' }],
  });

  assert.equal(balanced.prosScore, 5);
  assert.equal(balanced.consScore, 1);
  assert.equal(balanced.netScore, 4);
  assert.equal(balanced.leanLabel, 'Strongly in favor');

  const neutral = calculateProsConsBalance({ pros: [], cons: [] });
  assert.equal(neutral.netScore, 0);
  assert.equal(neutral.leanLabel, 'Evenly balanced');
});

test('calculateWeightedTableTotals computes weighted totals and detects ties', () => {
  const criteria: ComparisonCriterion[] = [
    {
      id: 'c1',
      name: 'Cost',
      weight: 5,
      scores: {
        'Option A': { score: 4, note: 'Affordable' },
        'Option B': { score: 2, note: 'Expensive' },
      },
    },
    {
      id: 'c2',
      name: 'Speed',
      weight: 5,
      scores: {
        'Option A': { score: 2, note: 'Slower' },
        'Option B': { score: 4, note: 'Fast' },
      },
    },
  ];

  const tied = calculateWeightedTableTotals(['Option A', 'Option B'], criteria);
  assert.equal(tied.totalWeight, 10);
  assert.equal(tied.maxPossible, 50);
  assert.equal(tied.isTie, true);
  assert.deepEqual(tied.leaders, ['Option A', 'Option B']);
  assert.equal(tied.results[0].weightedTotal, 30);
  assert.equal(tied.results[0].normalizedPercent, 60);

  const weighted = calculateWeightedTableTotals(['Option A', 'Option B'], [
    { ...criteria[0], weight: 5 },
    { ...criteria[1], weight: 2 },
  ]);
  assert.equal(weighted.isTie, false);
  assert.deepEqual(weighted.leaders, ['Option A']);
  assert.equal(weighted.results[0].weightedTotal, 24);
  assert.equal(weighted.results[1].weightedTotal, 18);
});

test('normalizeAnalysisPayload safely maps raw arrays and clamps numeric ranges', () => {
  const normalized = normalizeAnalysisPayload(
    {
      title: 'Pick a City',
      options: ['Chicago', 'Denver'],
      prosConsList: [
        {
          optionName: 'Chicago',
          pros: [{ text: 'Transit', rationale: 'Strong rail', impact: 'high' }],
          cons: [{ text: 'Winter', rationale: 'Cold winds', impact: 'medium' }],
        },
      ],
      comparisonCriteria: [
        {
          name: 'Rent',
          weight: 9,
          scores: [
            { optionName: 'Chicago', score: 0, note: 'Varied' },
            { optionName: 'Denver', score: 4, note: 'Competitive' },
          ],
        },
      ],
      verdict: {
        recommendedOption: 'Unknown Option',
        headline: 'Lean Denver',
        rationale: 'Balances outdoor access.',
        biggestTradeoff: 'Car reliance.',
        nextStep: 'Visit both neighborhoods.',
      },
    },
    'Should I move to Chicago or Denver?',
    ['Chicago', 'Denver'],
    'Prefer transit.',
    'comparison',
  );

  assert.equal(normalized.comparison[0].weight, 5);
  assert.equal(normalized.comparison[0].scores.Chicago.score, 1);
  assert.equal(normalized.comparison[0].scores.Denver.score, 4);
  assert.equal(normalized.verdict.recommendedOption, 'Chicago');
  assert.equal(normalized.prosConsByOption.Chicago.pros.length, 1);
  assert.equal(normalized.prosConsByOption.Denver.pros.length, 0);
});

test('filterDecisions filters by status and search text', () => {
  const base: SavedDecision = {
    id: '1',
    title: 'Rent vs Buy',
    question: 'Should we rent or buy a condo?',
    context: '5-year horizon',
    summary: '',
    category: 'Housing',
    options: ['Rent', 'Buy'],
    preferredView: 'pros-cons',
    prosConsByOption: {},
    comparison: [],
    swotByOption: {},
    verdict: {
      recommendedOption: 'Rent',
      headline: 'Keep renting',
      rationale: '',
      biggestTradeoff: '',
      nextStep: '',
    },
    followUps: [],
    status: 'open',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
  const decided: SavedDecision = {
    ...base,
    id: '2',
    title: 'Accept Startup Offer',
    question: 'Join early-stage startup or stay?',
    category: 'Career',
    options: ['Join Startup', 'Stay'],
    status: 'decided',
    chosenOption: 'Join Startup',
  };

  assert.equal(filterDecisions([base, decided], '', 'all').length, 2);
  assert.equal(filterDecisions([base, decided], '', 'open').length, 1);
  assert.equal(filterDecisions([base, decided], 'condo', 'all').length, 1);
  assert.equal(filterDecisions([base, decided], 'startup', 'decided').length, 1);
  assert.equal(filterDecisions([base, decided], 'startup', 'open').length, 0);

  const md = exportDecisionAsMarkdown(decided);
  assert.match(md, /# Accept Startup Offer/);
  assert.match(md, /Join Startup/);
});
