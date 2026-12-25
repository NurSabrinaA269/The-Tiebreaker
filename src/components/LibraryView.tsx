import { useState } from 'react';
import { ArrowRight, Search, Trash2 } from 'lucide-react';
import type { DecisionStatus, SavedDecision } from '../types/decision';
import { filterDecisions, formatShortDate } from '../utils/decisionMath';

interface LibraryViewProps {
  decisions: SavedDecision[];
  onOpenDecision: (decision: SavedDecision) => void;
  onDeleteDecision: (id: string) => void;
  onNewDecision: () => void;
}

export function LibraryView({
  decisions,
  onOpenDecision,
  onDeleteDecision,
  onNewDecision,
}: LibraryViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DecisionStatus>('all');

  const filtered = filterDecisions(decisions, query, statusFilter);
  const openCount = decisions.filter((d) => d.status === 'open').length;
  const decidedCount = decisions.filter((d) => d.status === 'decided').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-ink">
            Decision library
          </h1>
          <p className="text-sm text-ink-muted">
            {decisions.length} saved · {openCount} open · {decidedCount} decided
          </p>
        </div>

        <button
          type="button"
          onClick={onNewDecision}
          className="px-4 py-2 text-sm font-medium text-white bg-forest hover:bg-forest-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer w-fit"
        >
          Start a decision
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter decisions by status"
          className="inline-flex items-center gap-1 p-1 bg-surface-subtle rounded-md border border-hairline w-fit"
        >
          {(
            [
              { id: 'all', label: `All (${decisions.length})` },
              { id: 'open', label: `Open (${openCount})` },
              { id: 'decided', label: `Decided (${decidedCount})` },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search saved decisions"
            placeholder="Search title, category, or option..."
            className="w-full rounded-md border border-hairline-strong bg-surface pl-9 pr-3.5 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
          />
        </div>
      </div>

      {/* Decision List */}
      {filtered.length === 0 ? (
        <div className="bg-surface border border-hairline rounded-lg p-12 text-center space-y-3">
          <h2 className="font-display text-2xl font-normal text-ink">No matching decisions</h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            {decisions.length === 0
              ? 'Frame your first decision to build a searchable archive of trade-offs and outcomes.'
              : 'Try clearing your search or switching status filters.'}
          </p>
          {(query || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
              }}
              className="mt-2 px-4 py-2 text-xs font-medium rounded-md border border-hairline-strong bg-canvas hover:bg-surface-subtle text-ink transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="bg-surface border border-hairline rounded-lg divide-y divide-hairline overflow-hidden">
          {filtered.map((decision) => (
            <article
              key={decision.id}
              className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-canvas/60 transition-colors"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="text-xs text-ink-faint flex flex-wrap items-center gap-1.5">
                  <span>{decision.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{decision.options.join(' vs. ')}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      decision.status === 'decided' ? 'text-forest font-medium' : 'text-ink-muted'
                    }
                  >
                    {decision.status === 'decided'
                      ? `Decided: ${decision.chosenOption}`
                      : 'Open'}
                  </span>
                </div>

                <h2 className="font-display text-xl font-normal text-ink leading-snug">
                  <button
                    type="button"
                    onClick={() => onOpenDecision(decision)}
                    className="text-left hover:text-forest transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-sm"
                  >
                    {decision.title}
                  </button>
                </h2>

                <p className="text-xs text-ink-faint">
                  Updated {formatShortDate(decision.updatedAt)}
                  {decision.isSample ? ' · Example analysis' : ''}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenDecision(decision)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-hairline-strong bg-surface hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteDecision(decision.id)}
                  aria-label={`Delete "${decision.title}"`}
                  className="p-2 text-ink-faint hover:text-crimson transition-colors cursor-pointer rounded-md"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
