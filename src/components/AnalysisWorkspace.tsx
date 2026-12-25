import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Download, RotateCcw } from 'lucide-react';
import type {
  AnalysisView,
  ComparisonCriterion,
  OptionProsCons,
  SavedDecision,
  SwotSet,
} from '../types/decision';
import { exportDecisionAsMarkdown, formatShortDate } from '../utils/decisionMath';
import { ProsConsView } from './ProsConsView';
import { ComparisonTableView } from './ComparisonTableView';
import { SwotAnalysisView } from './SwotAnalysisView';
import { VerdictPanel } from './VerdictPanel';

interface AnalysisWorkspaceProps {
  decision: SavedDecision;
  activeView: AnalysisView;
  isSubmittingFollowUp: boolean;
  followUpError: string | null;
  onChangeView: (view: AnalysisView) => void;
  onUpdateDecision: (updater: (prev: SavedDecision) => SavedDecision) => void;
  onBackToLibrary: () => void;
  onReanalyzeInComposer: (decision: SavedDecision) => void;
  onAskFollowUp: (question: string) => Promise<boolean>;
}

const VIEW_TABS: Array<{ id: AnalysisView; label: string }> = [
  { id: 'pros-cons', label: 'Pros & Cons' },
  { id: 'comparison', label: 'Comparison Table' },
  { id: 'swot', label: 'SWOT Analysis' },
];

export function AnalysisWorkspace({
  decision,
  activeView,
  isSubmittingFollowUp,
  followUpError,
  onChangeView,
  onUpdateDecision,
  onBackToLibrary,
  onReanalyzeInComposer,
  onAskFollowUp,
}: AnalysisWorkspaceProps) {
  const [selectedOption, setSelectedOption] = useState<string>(decision.options[0] ?? '');
  const [exported, setExported] = useState(false);

  useEffect(() => {
    if (!decision.options.includes(selectedOption)) {
      setSelectedOption(decision.options[0] ?? '');
    }
  }, [decision.id, decision.options, selectedOption]);

  const handleUpdateProsCons = (option: string, next: OptionProsCons) => {
    onUpdateDecision((prev) => ({
      ...prev,
      prosConsByOption: {
        ...prev.prosConsByOption,
        [option]: next,
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateCriteria = (next: ComparisonCriterion[]) => {
    onUpdateDecision((prev) => ({
      ...prev,
      comparison: next,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateSwot = (option: string, next: SwotSet) => {
    onUpdateDecision((prev) => ({
      ...prev,
      swotByOption: {
        ...prev.swotByOption,
        [option]: next,
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleMarkDecided = (chosenOption: string) => {
    onUpdateDecision((prev) => ({
      ...prev,
      status: 'decided',
      chosenOption,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleReopenDecision = () => {
    onUpdateDecision((prev) => ({
      ...prev,
      status: 'open',
      chosenOption: undefined,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleExportMarkdown = () => {
    const markdown = exportDecisionAsMarkdown(decision);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const slug = decision.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);
    link.download = `${slug || 'decision'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2400);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Decision Heading */}
      <div className="space-y-4 pb-8 border-b border-hairline">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToLibrary}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All decisions
          </button>

          <div className="text-xs text-ink-faint flex flex-wrap items-center gap-1.5">
            <span>{decision.category}</span>
            <span aria-hidden="true">·</span>
            <span>{decision.options.length} options</span>
            <span aria-hidden="true">·</span>
            <span>
              {decision.status === 'decided'
                ? `Decided: ${decision.chosenOption}`
                : 'Open'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Updated {formatShortDate(decision.updatedAt)}</span>
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl leading-tight font-normal text-ink max-w-4xl">
          {decision.title}
        </h1>

        <p className="text-[15px] leading-relaxed text-ink-muted max-w-3xl">
          {decision.question}
        </p>

        {decision.context && (
          <p className="text-xs text-ink-faint max-w-3xl">
            Priorities: {decision.context}
          </p>
        )}
      </div>

      {/* Lens Switcher Toolbar */}
      <div className="mt-6 border-b border-hairline flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 md:pb-0">
        <div
          role="tablist"
          aria-label="Decision analysis framework"
          className="flex flex-wrap items-center gap-6"
        >
          {VIEW_TABS.map((tab) => {
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeView(tab.id)}
                className={`relative pb-3 text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-sm ${
                  active
                    ? 'text-ink font-semibold'
                    : 'text-ink-muted hover:text-ink font-medium'
                }`}
              >
                {tab.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-forest"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 md:pb-2.5">
          <button
            type="button"
            onClick={() => onReanalyzeInComposer(decision)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md border border-hairline-strong bg-surface hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Revise &amp; re-analyze
          </button>

          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md border border-hairline-strong bg-surface hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {exported ? <Check className="w-3.5 h-3.5 text-forest" /> : <Download className="w-3.5 h-3.5" />}
            {exported ? 'Exported' : 'Export Markdown'}
          </button>
        </div>
      </div>

      {/* Active Lens */}
      <div className="pt-7">
        {activeView === 'pros-cons' && (
          <ProsConsView
            decision={decision}
            selectedOption={selectedOption}
            onSelectOption={setSelectedOption}
            onUpdateProsCons={handleUpdateProsCons}
          />
        )}
        {activeView === 'comparison' && (
          <ComparisonTableView
            decision={decision}
            onUpdateCriteria={handleUpdateCriteria}
          />
        )}
        {activeView === 'swot' && (
          <SwotAnalysisView
            decision={decision}
            selectedOption={selectedOption}
            onSelectOption={setSelectedOption}
            onUpdateSwot={handleUpdateSwot}
          />
        )}
      </div>

      {/* Editorial Verdict & Follow-up */}
      <VerdictPanel
        decision={decision}
        isSubmittingFollowUp={isSubmittingFollowUp}
        followUpError={followUpError}
        onMarkDecided={handleMarkDecided}
        onReopenDecision={handleReopenDecision}
        onAskFollowUp={onAskFollowUp}
      />
    </div>
  );
}
