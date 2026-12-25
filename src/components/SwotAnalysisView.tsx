import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { SavedDecision, SwotItem, SwotSet } from '../types/decision';

interface SwotAnalysisViewProps {
  decision: SavedDecision;
  selectedOption: string;
  onSelectOption: (option: string) => void;
  onUpdateSwot: (option: string, next: SwotSet) => void;
}

type QuadrantKey = keyof SwotSet;

const QUADRANTS: Array<{
  key: QuadrantKey;
  title: string;
  subtitle: string;
  headingColor: string;
  placeholder: string;
}> = [
  {
    key: 'strengths',
    title: 'Strengths',
    subtitle: 'Internal · Helpful',
    headingColor: 'text-forest',
    placeholder: 'Add a strength...',
  },
  {
    key: 'weaknesses',
    title: 'Weaknesses',
    subtitle: 'Internal · Limiting',
    headingColor: 'text-bronze',
    placeholder: 'Add a weakness...',
  },
  {
    key: 'opportunities',
    title: 'Opportunities',
    subtitle: 'External · Upside',
    headingColor: 'text-lapis',
    placeholder: 'Add an opportunity...',
  },
  {
    key: 'threats',
    title: 'Threats',
    subtitle: 'External · Risk',
    headingColor: 'text-crimson',
    placeholder: 'Add a threat...',
  },
];

export function SwotAnalysisView({
  decision,
  selectedOption,
  onSelectOption,
  onUpdateSwot,
}: SwotAnalysisViewProps) {
  const [drafts, setDrafts] = useState<Record<QuadrantKey, string>>({
    strengths: '',
    weaknesses: '',
    opportunities: '',
    threats: '',
  });

  const swot: SwotSet = decision.swotByOption[selectedOption] ?? {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
  };

  const handleAdd = (key: QuadrantKey, event: FormEvent) => {
    event.preventDefault();
    const text = drafts[key].trim();
    if (!text) return;

    const item: SwotItem = {
      id: `${key}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      source: 'user',
    };
    onUpdateSwot(selectedOption, {
      ...swot,
      [key]: [...swot[key], item],
    });
    setDrafts((prev) => ({ ...prev, [key]: '' }));
  };

  const handleRemove = (key: QuadrantKey, itemId: string) => {
    onUpdateSwot(selectedOption, {
      ...swot,
      [key]: swot[key].filter((item) => item.id !== itemId),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Select option for SWOT analysis"
          className="flex flex-wrap items-center gap-1 p-1 bg-surface-subtle rounded-md border border-hairline w-fit"
        >
          {decision.options.map((option) => {
            const active = option === selectedOption;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectOption(option)}
                className={`px-3.5 py-1.5 text-sm rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-surface text-ink font-medium shadow-xs' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-ink-faint">
          Internal factors sit on the top row; external forces sit below.
        </p>
      </div>

      {/* Architectural 2x2 hairline matrix */}
      <div className="bg-surface border border-hairline rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {QUADRANTS.map((quadrant, idx) => {
          const items = swot[quadrant.key];
          const borderClasses = [
            idx >= 2 ? 'border-t border-hairline' : '',
            idx === 1 ? 'md:border-l border-t md:border-t-0 border-hairline' : '',
            idx === 3 ? 'md:border-l border-hairline' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <section
              key={quadrant.key}
              className={`p-6 flex flex-col justify-between gap-5 ${borderClasses}`}
            >
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-hairline">
                  <h3 className={`font-display text-xl font-normal ${quadrant.headingColor}`}>
                    {quadrant.title}
                  </h3>
                  <span className="text-xs text-ink-faint">{quadrant.subtitle}</span>
                </div>

                <ul className="space-y-3">
                  {items.length === 0 ? (
                    <li className="text-sm text-ink-faint italic">No items recorded yet.</li>
                  ) : (
                    items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-3 text-sm leading-relaxed text-ink"
                      >
                        <span className="flex-1">
                          {item.text}
                          {item.source === 'user' && (
                            <span className="ml-2 text-xs text-ink-faint">(you)</span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemove(quadrant.key, item.id)}
                          aria-label={`Remove "${item.text}" from ${quadrant.title}`}
                          className="p-1 text-ink-faint hover:text-crimson transition-colors shrink-0 cursor-pointer rounded-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <form onSubmit={(e) => handleAdd(quadrant.key, e)} className="flex gap-2">
                <input
                  type="text"
                  value={drafts[quadrant.key]}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [quadrant.key]: e.target.value }))
                  }
                  aria-label={`Add item to ${quadrant.title} for ${selectedOption}`}
                  placeholder={quadrant.placeholder}
                  className="flex-1 min-w-0 rounded-md border border-hairline bg-canvas px-3 py-1.5 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:bg-surface focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label={`Add to ${quadrant.title}`}
                  className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium rounded-md border border-hairline-strong bg-surface hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </section>
          );
        })}
      </div>
    </div>
  );
}
