import { useState, type FormEvent } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import type { ComparisonCriterion, SavedDecision } from '../types/decision';
import { calculateWeightedTableTotals } from '../utils/decisionMath';

interface ComparisonTableViewProps {
  decision: SavedDecision;
  onUpdateCriteria: (next: ComparisonCriterion[]) => void;
}

export function ComparisonTableView({ decision, onUpdateCriteria }: ComparisonTableViewProps) {
  const [newCriterionName, setNewCriterionName] = useState('');
  const [newCriterionWeight, setNewCriterionWeight] = useState(3);

  const totals = calculateWeightedTableTotals(decision.options, decision.comparison);

  const handleWeightChange = (criterionId: string, weight: number) => {
    onUpdateCriteria(
      decision.comparison.map((row) => (row.id === criterionId ? { ...row, weight } : row)),
    );
  };

  const handleScoreChange = (criterionId: string, option: string, score: number) => {
    onUpdateCriteria(
      decision.comparison.map((row) => {
        if (row.id !== criterionId) return row;
        return {
          ...row,
          scores: {
            ...row.scores,
            [option]: {
              score,
              note: row.scores[option]?.note ?? 'Adjusted by you',
            },
          },
        };
      }),
    );
  };

  const handleDeleteCriterion = (criterionId: string) => {
    onUpdateCriteria(decision.comparison.filter((row) => row.id !== criterionId));
  };

  const handleAddCriterion = (event: FormEvent) => {
    event.preventDefault();
    const name = newCriterionName.trim();
    if (!name) return;

    const scores: ComparisonCriterion['scores'] = {};
    for (const option of decision.options) {
      scores[option] = { score: 3, note: 'Custom rating' };
    }

    const nextCriterion: ComparisonCriterion = {
      id: `crit-user-${Date.now()}`,
      name,
      weight: newCriterionWeight,
      scores,
    };
    onUpdateCriteria([...decision.comparison, nextCriterion]);
    setNewCriterionName('');
    setNewCriterionWeight(3);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <p className="text-sm text-ink-muted">
          Adjust importance weights and option scores (1–5) to reflect your real priorities. Totals
          recalculate immediately.
        </p>
        <p className="text-xs font-mono tabular-nums text-ink-faint shrink-0">
          Total weight: {totals.totalWeight}
        </p>
      </div>

      <div className="bg-surface border border-hairline rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-surface-subtle border-b border-hairline-strong">
              <th scope="col" className="py-3.5 pl-5 pr-4 text-xs font-semibold text-ink-muted w-[26%]">
                Criterion
              </th>
              <th scope="col" className="py-3.5 px-3 text-xs font-semibold text-ink-muted w-[12%]">
                Weight (1–5)
              </th>
              {decision.options.map((option) => {
                const summary = totals.results.find((r) => r.option === option);
                return (
                  <th
                    key={option}
                    scope="col"
                    className="py-3.5 px-4 text-xs font-semibold text-ink border-l border-hairline"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate">{option}</span>
                      {summary?.isLeader && totals.maxPossible > 0 && (
                        <span className="text-[11px] font-medium text-forest shrink-0">
                          {totals.isTie ? 'Tied' : 'Leading'}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              <th scope="col" className="py-3.5 pr-4 pl-2 w-10">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-hairline">
            {decision.comparison.length === 0 ? (
              <tr>
                <td
                  colSpan={decision.options.length + 3}
                  className="py-8 px-5 text-sm text-ink-faint text-center"
                >
                  No comparison criteria yet. Add your first dimension below.
                </td>
              </tr>
            ) : (
              decision.comparison.map((row) => (
                <tr key={row.id} className="hover:bg-canvas/70 transition-colors">
                  <td className="py-4 pl-5 pr-4 text-sm font-medium text-ink align-top">
                    {row.name}
                  </td>
                  <td className="py-3.5 px-3 align-top">
                    <div className="relative inline-flex items-center">
                      <select
                        value={row.weight}
                        onChange={(e) => handleWeightChange(row.id, Number(e.target.value))}
                        aria-label={`Importance weight for ${row.name}`}
                        className="appearance-none rounded-md border border-hairline-strong bg-canvas pl-2.5 pr-7 py-1.5 text-xs font-mono tabular-nums text-ink focus:border-forest focus:outline-none cursor-pointer"
                      >
                        {[1, 2, 3, 4, 5].map((w) => (
                          <option key={w} value={w}>
                            {w} / 5
                          </option>
                        ))}
                      </select>
                      <ChevronDown aria-hidden="true" className="w-3.5 h-3.5 text-ink-faint absolute right-2 pointer-events-none" />
                    </div>
                  </td>
                  {decision.options.map((option) => {
                    const cell = row.scores[option] ?? { score: 3, note: 'Not specified' };
                    return (
                      <td
                        key={option}
                        className="py-3.5 px-4 border-l border-hairline align-top"
                      >
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <div className="relative inline-flex items-center">
                              <select
                                value={cell.score}
                                onChange={(e) =>
                                  handleScoreChange(row.id, option, Number(e.target.value))
                                }
                                aria-label={`Score for ${option} on ${row.name}`}
                                className="appearance-none rounded-md border border-hairline bg-surface pl-2 pr-6 py-1 text-xs font-mono tabular-nums font-medium text-ink focus:border-forest focus:outline-none cursor-pointer"
                              >
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <option key={s} value={s}>
                                    {s} / 5
                                  </option>
                                ))}
                              </select>
                              <ChevronDown aria-hidden="true" className="w-3 h-3 text-ink-faint absolute right-1.5 pointer-events-none" />
                            </div>
                            <span className="text-[11px] font-mono tabular-nums text-ink-faint">
                              +{row.weight * cell.score} pts
                            </span>
                          </div>
                          <p className="text-xs text-ink-muted leading-snug">{cell.note}</p>
                        </div>
                      </td>
                    );
                  })}
                  <td className="py-3.5 pr-4 pl-2 align-top text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteCriterion(row.id)}
                      aria-label={`Delete criterion ${row.name}`}
                      className="p-1.5 text-ink-faint hover:text-crimson transition-colors cursor-pointer rounded-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>

          <tfoot>
            <tr className="bg-surface-subtle border-t border-hairline-strong">
              <td className="py-4 pl-5 pr-4 text-sm font-semibold text-ink">
                Weighted total
              </td>
              <td className="py-4 px-3 text-xs font-mono tabular-nums text-ink-faint">
                max {totals.maxPossible}
              </td>
              {totals.results.map((result) => (
                <td
                  key={result.option}
                  className={`py-4 px-4 border-l border-hairline ${
                    result.isLeader ? 'bg-forest-tint/70' : ''
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`font-mono text-lg font-medium tabular-nums ${
                        result.isLeader ? 'text-forest' : 'text-ink'
                      }`}
                    >
                      {result.weightedTotal}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-ink-muted">
                      {result.normalizedPercent}%
                    </span>
                  </div>
                </td>
              ))}
              <td className="pr-4" />
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="text-xs text-ink-faint">
        Weighted totals reflect your live table weights and scores; the written verdict below weighs your stated goals and constraints holistically.
      </p>

      {/* Add Criterion Form */}
      <form
        onSubmit={handleAddCriterion}
        className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1"
      >
        <input
          type="text"
          value={newCriterionName}
          onChange={(e) => setNewCriterionName(e.target.value)}
          aria-label="New criterion name"
          placeholder="Add a custom criterion (e.g., Proximity to family)"
          className="flex-1 rounded-md border border-hairline-strong bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
        />
        <div className="flex items-center gap-2">
          <div className="relative inline-flex items-center">
            <select
              value={newCriterionWeight}
              onChange={(e) => setNewCriterionWeight(Number(e.target.value))}
              aria-label="Weight for new criterion"
              className="appearance-none rounded-md border border-hairline-strong bg-surface pl-3 pr-8 py-2 text-sm font-mono tabular-nums text-ink focus:border-forest focus:outline-none cursor-pointer"
            >
              {[1, 2, 3, 4, 5].map((w) => (
                <option key={w} value={w}>
                  Weight {w}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="w-4 h-4 text-ink-faint absolute right-2.5 pointer-events-none" />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md border border-hairline-strong bg-surface hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add criterion
          </button>
        </div>
      </form>
    </div>
  );
}
