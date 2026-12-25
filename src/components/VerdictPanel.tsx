import { useState, type FormEvent } from 'react';
import { AlertCircle, Check, Send } from 'lucide-react';
import type { SavedDecision } from '../types/decision';

interface VerdictPanelProps {
  decision: SavedDecision;
  isSubmittingFollowUp: boolean;
  followUpError: string | null;
  onMarkDecided: (chosenOption: string) => void;
  onReopenDecision: () => void;
  onAskFollowUp: (question: string) => Promise<boolean>;
}

export function VerdictPanel({
  decision,
  isSubmittingFollowUp,
  followUpError,
  onMarkDecided,
  onReopenDecision,
  onAskFollowUp,
}: VerdictPanelProps) {
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string>(
    decision.chosenOption ?? decision.verdict.recommendedOption ?? decision.options[0],
  );

  const handleFollowUpSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = followUpQuestion.trim();
    if (trimmed.length < 3) return;
    const ok = await onAskFollowUp(trimmed);
    if (ok) {
      setFollowUpQuestion('');
    }
  };

  return (
    <section
      aria-labelledby="verdict-heading"
      className="mt-14 pt-10 border-t border-hairline-strong space-y-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Main Editorial Verdict */}
        <div className="lg:col-span-8 space-y-4">
          <div className="text-xs text-ink-faint flex items-center gap-1.5">
            <span>The Tiebreaker Verdict</span>
            <span aria-hidden="true">·</span>
            <span>Recommended: {decision.verdict.recommendedOption}</span>
          </div>

          <h2
            id="verdict-heading"
            className="font-display text-3xl sm:text-[2rem] leading-tight font-normal text-ink"
          >
            {decision.verdict.headline}
          </h2>

          {decision.verdict.rationale && (
            <p className="text-base leading-relaxed text-ink-muted max-w-2xl">
              {decision.verdict.rationale}
            </p>
          )}

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-hairline max-w-2xl">
            {decision.verdict.biggestTradeoff && (
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-ink">Biggest trade-off</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {decision.verdict.biggestTradeoff}
                </p>
              </div>
            )}
            {decision.verdict.nextStep && (
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-ink">Next step (48 hours)</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {decision.verdict.nextStep}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Record Final Decision */}
        <div className="lg:col-span-4">
          <div className="bg-surface border border-hairline rounded-lg p-5 space-y-4">
            <div>
              <h3 className="font-display text-lg font-normal text-ink">Record your call</h3>
              <p className="text-xs text-ink-muted mt-1">
                Lock in your final choice to track it in your library.
              </p>
            </div>

            {decision.status === 'decided' ? (
              <div className="space-y-3">
                <div className="p-3 rounded-md bg-forest-tint border border-forest/20 text-sm text-forest flex items-start gap-2">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Decided</p>
                    <p className="text-ink mt-0.5">{decision.chosenOption}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onReopenDecision}
                  className="text-xs font-medium text-ink-muted hover:text-ink underline underline-offset-2 cursor-pointer"
                >
                  Reopen decision
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <label htmlFor="final-choice-select" className="block text-xs font-medium text-ink">
                  Selected option
                </label>
                <select
                  id="final-choice-select"
                  value={selectedChoice}
                  onChange={(e) => setSelectedChoice(e.target.value)}
                  className="w-full rounded-md border border-hairline-strong bg-canvas px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none cursor-pointer"
                >
                  {decision.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => onMarkDecided(selectedChoice)}
                  className="w-full px-4 py-2 text-sm font-medium text-white bg-forest hover:bg-forest-hover rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  Mark as decided
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Follow-up Stress Test */}
      <div className="pt-8 border-t border-hairline space-y-5 max-w-3xl">
        <div>
          <h3 className="font-display text-xl font-normal text-ink">Stress-test this verdict</h3>
          <p className="text-sm text-ink-muted mt-1">
            Ask a follow-up question—like &ldquo;What if my timeline shrinks by half?&rdquo;—to test
            how resilient the recommendation is.
          </p>
        </div>

        {decision.followUps.length > 0 && (
          <div className="space-y-4">
            {decision.followUps.map((note) => (
              <article
                key={note.id}
                className="bg-surface border border-hairline rounded-lg p-5 space-y-2"
              >
                <p className="text-sm font-medium text-ink">{note.question}</p>
                <p className="text-sm leading-relaxed text-ink-muted">{note.answer}</p>
                {note.implication && (
                  <p className="text-xs text-forest pt-1 font-medium">
                    Takeaway: {note.implication}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {followUpError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-md bg-crimson-tint border border-crimson/20 text-sm text-crimson"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{followUpError}</span>
          </div>
        )}

        <form onSubmit={handleFollowUpSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={followUpQuestion}
            onChange={(e) => setFollowUpQuestion(e.target.value)}
            aria-label="Ask a follow-up question about this decision"
            placeholder="Challenge an assumption or test a new constraint..."
            disabled={isSubmittingFollowUp}
            className="flex-1 rounded-md border border-hairline-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
          />
          <button
            type="submit"
            disabled={isSubmittingFollowUp || followUpQuestion.trim().length < 3}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-hairline-strong bg-surface hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {isSubmittingFollowUp ? (
              <>
                <span
                  aria-hidden="true"
                  className="w-3.5 h-3.5 border-2 border-ink/30 border-t-ink rounded-full animate-spin"
                />
                Thinking...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                Ask follow-up
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
