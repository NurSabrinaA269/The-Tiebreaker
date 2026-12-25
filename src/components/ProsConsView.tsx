import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ImpactLevel, OptionProsCons, ProConItem, SavedDecision } from '../types/decision';
import { calculateProsConsBalance } from '../utils/decisionMath';

interface ProsConsViewProps {
  decision: SavedDecision;
  selectedOption: string;
  onSelectOption: (option: string) => void;
  onUpdateProsCons: (option: string, next: OptionProsCons) => void;
}

const IMPACT_OPTIONS: ImpactLevel[] = ['low', 'medium', 'high'];

export function ProsConsView({
  decision,
  selectedOption,
  onSelectOption,
  onUpdateProsCons,
}: ProsConsViewProps) {
  const [newProText, setNewProText] = useState('');
  const [newConText, setNewConText] = useState('');
  const [newProImpact, setNewProImpact] = useState<ImpactLevel>('medium');
  const [newConImpact, setNewConImpact] = useState<ImpactLevel>('medium');

  const bucket: OptionProsCons = decision.prosConsByOption[selectedOption] ?? {
    pros: [],
    cons: [],
  };
  const balance = calculateProsConsBalance(bucket);

  const totalScore = balance.prosScore + balance.consScore;
  const proPercent = totalScore > 0 ? Math.round((balance.prosScore / totalScore) * 100) : 50;

  const handleImpactChange = (side: 'pros' | 'cons', itemId: string, impact: ImpactLevel) => {
    const updatedList = bucket[side].map((item) =>
      item.id === itemId ? { ...item, impact } : item,
    );
    onUpdateProsCons(selectedOption, { ...bucket, [side]: updatedList });
  };

  const handleRemove = (side: 'pros' | 'cons', itemId: string) => {
    const updatedList = bucket[side].filter((item) => item.id !== itemId);
    onUpdateProsCons(selectedOption, { ...bucket, [side]: updatedList });
  };

  const handleAdd = (side: 'pros' | 'cons', event: FormEvent) => {
    event.preventDefault();
    const raw = side === 'pros' ? newProText : newConText;
    const text = raw.trim();
    if (!text) return;

    const newItem: ProConItem = {
      id: `${side}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      rationale: '',
      impact: side === 'pros' ? newProImpact : newConImpact,
      source: 'user',
    };
    onUpdateProsCons(selectedOption, {
      ...bucket,
      [side]: [...bucket[side], newItem],
    });
    if (side === 'pros') {
      setNewProText('');
    } else {
      setNewConText('');
    }
  };

  const renderColumn = (
    side: 'pros' | 'cons',
    title: string,
    score: number,
    items: ProConItem[],
    inputValue: string,
    setInputValue: (val: string) => void,
    inputImpact: ImpactLevel,
    setInputImpact: (val: ImpactLevel) => void,
    placeholder: string,
  ) => {
    const isPro = side === 'pros';
    return (
      <section className="flex flex-col h-full">
        <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-hairline-strong">
          <h3
            className={`font-display text-xl font-normal ${isPro ? 'text-forest' : 'text-crimson'}`}
          >
            {title}
          </h3>
          <span className="text-xs text-ink-faint font-mono tabular-nums">
            {items.length} {items.length === 1 ? 'point' : 'points'} · {score} pts
          </span>
        </div>

        <ul className="divide-y divide-hairline">
          {items.length === 0 ? (
            <li className="py-6 text-sm text-ink-faint">
              No {isPro ? 'arguments for' : 'arguments against'} yet. Add one below.
            </li>
          ) : (
            items.map((item) => (
              <li key={item.id} className="py-4 group">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="text-[15px] font-medium text-ink leading-snug">{item.text}</p>
                    {item.rationale && (
                      <p className="text-sm text-ink-muted leading-relaxed">{item.rationale}</p>
                    )}
                    {item.source === 'user' && (
                      <p className="text-xs text-ink-faint">Added by you</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemove(side, item.id)}
                    aria-label={`Remove "${item.text}"`}
                    className="p-1.5 text-ink-faint hover:text-crimson transition-colors shrink-0 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs text-ink-faint">Weight:</span>
                  <div
                    role="group"
                    aria-label={`Impact weight for ${item.text}`}
                    className="inline-flex items-center gap-1"
                  >
                    {IMPACT_OPTIONS.map((level) => {
                      const active = item.impact === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => handleImpactChange(side, item.id, level)}
                          aria-pressed={active}
                          className={`px-2 py-0.5 text-xs rounded-sm border transition-colors capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? isPro
                                ? 'bg-forest-tint border-forest/40 text-forest font-medium'
                                : 'bg-crimson-tint border-crimson/40 text-crimson font-medium'
                              : 'border-hairline text-ink-faint hover:text-ink hover:border-hairline-strong'
                          }`}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>

        <form onSubmit={(e) => handleAdd(side, e)} className="mt-auto pt-4 border-t border-hairline flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              aria-label={isPro ? `Add a pro for ${selectedOption}` : `Add a con for ${selectedOption}`}
              placeholder={placeholder}
              className="flex-1 min-w-0 rounded-md border border-hairline-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
            />
            <select
              value={inputImpact}
              onChange={(e) => setInputImpact(e.target.value as ImpactLevel)}
              aria-label={`Weight for new ${isPro ? 'pro' : 'con'}`}
              className="rounded-md border border-hairline-strong bg-surface px-2.5 py-2 text-xs text-ink focus:border-forest focus:outline-none cursor-pointer"
            >
              <option value="low">Low (1)</option>
              <option value="medium">Med (2)</option>
              <option value="high">High (3)</option>
            </select>
            <button
              type="submit"
              aria-label={isPro ? 'Add pro' : 'Add con'}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium rounded-md border border-hairline-strong bg-surface hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </form>
      </section>
    );
  };

  return (
    <div className="space-y-8">
      {/* Option Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-hairline">
        <div
          role="tablist"
          aria-label="Select option for pros and cons"
          className="flex flex-wrap items-center gap-1 p-1 bg-surface-subtle rounded-md border border-hairline w-fit"
        >
          {decision.options.map((option) => {
            const active = option === selectedOption;
            const optBalance = calculateProsConsBalance(decision.prosConsByOption[option]);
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
                {option}{' '}
                <span className="font-mono text-xs tabular-nums text-ink-faint ml-1">
                  {optBalance.netScore >= 0 ? `+${optBalance.netScore}` : optBalance.netScore}
                </span>
              </button>
            );
          })}
        </div>

        {/* Transparent Weighted Balance */}
        <div className="flex items-center gap-4 min-w-[240px]">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-ink">{balance.leanLabel}</span>
              <span className="font-mono tabular-nums text-ink-muted">
                Net {balance.netScore >= 0 ? `+${balance.netScore}` : balance.netScore}
              </span>
            </div>
            <div className="h-2 w-full bg-crimson-tint rounded-full overflow-hidden flex">
              <div
                className="h-full bg-forest transition-all duration-200"
                style={{ width: `${proPercent}%` }}
              />
              <div
                className="h-full bg-crimson/70 transition-all duration-200"
                style={{ width: `${100 - proPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-ink-faint mt-1">
              Calculated from Low (1), Medium (2), High (3) weights
            </p>
          </div>
        </div>
      </div>

      {/* Two open editorial columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
        {renderColumn(
          'pros',
          'Arguments For',
          balance.prosScore,
          bucket.pros,
          newProText,
          setNewProText,
          newProImpact,
          setNewProImpact,
          'Add your own argument for...',
        )}
        {renderColumn(
          'cons',
          'Arguments Against',
          balance.consScore,
          bucket.cons,
          newConText,
          setNewConText,
          newConImpact,
          setNewConImpact,
          'Add your own argument against...',
        )}
      </div>
    </div>
  );
}
