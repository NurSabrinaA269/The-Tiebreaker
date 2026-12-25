import { useState, useEffect, type FormEvent } from 'react';
import { ArrowRight, Plus, Scale, Trash2, AlertCircle } from 'lucide-react';
import type { AnalysisView, SavedDecision } from '../types/decision';

export interface ComposerDraft {
  question: string;
  options: string[];
  context: string;
  preferredView: AnalysisView;
}

interface DecisionComposerProps {
  initialDraft: ComposerDraft | null;
  sampleDecisions: SavedDecision[];
  isLoading: boolean;
  errorMessage: string | null;
  onSubmit: (draft: ComposerDraft) => void;
  onOpenSample: (decision: SavedDecision) => void;
  onClearError: () => void;
}

const VIEW_CHOICES: Array<{ id: AnalysisView; label: string }> = [
  { id: 'pros-cons', label: 'Pros & Cons' },
  { id: 'comparison', label: 'Comparison Table' },
  { id: 'swot', label: 'SWOT Analysis' },
];

const HERO_IMAGE = '/src/assets/images/editorial_balance_desk_1798183897567.jpg';

export function DecisionComposer({
  initialDraft,
  sampleDecisions,
  isLoading,
  errorMessage,
  onSubmit,
  onOpenSample,
  onClearError,
}: DecisionComposerProps) {
  const [question, setQuestion] = useState(initialDraft?.question ?? '');
  const [options, setOptions] = useState<string[]>(
    initialDraft?.options?.length ? initialDraft.options : ['', ''],
  );
  const [context, setContext] = useState(initialDraft?.context ?? '');
  const [preferredView, setPreferredView] = useState<AnalysisView>(
    initialDraft?.preferredView ?? 'pros-cons',
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (initialDraft) {
      setQuestion(initialDraft.question);
      setOptions(initialDraft.options.length >= 2 ? initialDraft.options : ['', '']);
      setContext(initialDraft.context);
      setPreferredView(initialDraft.preferredView);
      setValidationError(null);
    }
  }, [initialDraft]);

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) => prev.map((item, i) => (i === index ? value : item)));
    if (validationError) setValidationError(null);
  };

  const handleAddOption = () => {
    if (options.length >= 4) return;
    setOptions((prev) => [...prev, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (trimmedQuestion.length < 5) {
      setValidationError('Describe the decision you are facing (at least a few words).');
      return;
    }

    const cleanedOptions = options.map((opt) => opt.trim()).filter(Boolean);
    const nonEmptyUnique = Array.from(new Set(cleanedOptions.map((o) => o.toLowerCase())));
    if (cleanedOptions.length >= 2 && nonEmptyUnique.length < cleanedOptions.length) {
      setValidationError('Please give each option a distinct name.');
      return;
    }

    setValidationError(null);
    onSubmit({
      question: trimmedQuestion,
      options: cleanedOptions,
      context: context.trim(),
      preferredView,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <h1 className="font-display text-4xl sm:text-[2.75rem] leading-[1.08] font-normal tracking-tight text-ink">
              Weigh every trade-off before you commit.
            </h1>
            <p className="text-base leading-relaxed text-ink-muted max-w-md">
              Describe a dilemma and get a structured breakdown across pros and cons, a weighted
              comparison table, and a SWOT analysis. Adjust weights directly to see what actually
              tips the scale.
            </p>
          </div>

          <figure className="mt-auto">
            <div className="relative w-full aspect-[4/3] overflow-hidden rounded-lg border border-hairline bg-surface-subtle">
              {!imageFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Brushed steel and dark walnut balance scale beside an open linen notebook on a limestone desk"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-ink-faint p-6 text-center">
                  <Scale className="w-9 h-9 stroke-[1.5]" />
                  <p className="text-sm font-display italic text-ink-muted">
                    Calm analysis for high-stakes choices.
                  </p>
                </div>
              )}
            </div>
            <figcaption className="mt-2.5 text-xs text-ink-faint">
              Fig. 1 · Structured comparisons separate signal from hesitation.
            </figcaption>
          </figure>
        </div>

        {/* Right Composer Card */}
        <div className="lg:col-span-7 flex">
          <form
            onSubmit={handleFormSubmit}
            noValidate
            className="w-full bg-surface border border-hairline rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-normal text-ink">
                  Frame your decision
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  All three frameworks are generated together so you can switch views anytime.
                </p>
              </div>

              {(validationError || errorMessage) && (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-3.5 rounded-md bg-crimson-tint border border-crimson/20 text-sm text-crimson"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p>{validationError ?? errorMessage}</p>
                    {errorMessage && !validationError && (
                      <button
                        type="button"
                        onClick={onClearError}
                        className="mt-1 text-xs underline underline-offset-2 font-medium cursor-pointer"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label
                  htmlFor="decision-question"
                  className="block text-sm font-medium text-ink"
                >
                  What decision do you need to make?
                </label>
                <textarea
                  id="decision-question"
                  rows={3}
                  value={question}
                  onChange={(e) => {
                    setQuestion(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g., Should I accept the senior role at a smaller startup or stay on my current team through the next promotion cycle?"
                  className="w-full rounded-md border border-hairline-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15 transition-colors resize-none"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink">
                    Options to compare{' '}
                    <span className="font-normal text-ink-faint">(optional)</span>
                  </span>
                  {options.length < 4 && (
                    <button
                      type="button"
                      onClick={handleAddOption}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:text-forest-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add option
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {options.map((value, index) => (
                    <div key={index} className="relative flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Option ${index + 1}`}
                        value={value}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder={
                          index === 0
                            ? 'Option A (e.g., Join Startup)'
                            : index === 1
                              ? 'Option B (e.g., Stay Put)'
                              : `Option ${index + 1}`
                        }
                        disabled={isLoading}
                        className="w-full rounded-md border border-hairline-strong bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15 transition-colors"
                      />
                      {options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(index)}
                          aria-label={`Remove option ${index + 1}`}
                          disabled={isLoading}
                          className="p-2 text-ink-faint hover:text-crimson transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-ink-faint">
                  Leave blank for a yes/no choice—we will compare Proceed against Hold off.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="decision-context"
                  className="block text-sm font-medium text-ink"
                >
                  Context & priorities{' '}
                  <span className="font-normal text-ink-faint">(optional)</span>
                </label>
                <input
                  id="decision-context"
                  type="text"
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Budget, timeline, risk tolerance, or what matters most"
                  disabled={isLoading}
                  className="w-full rounded-md border border-hairline-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15 transition-colors"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-ink">Starting lens</span>
                <div
                  role="group"
                  aria-label="Starting analysis framework"
                  className="inline-flex flex-wrap items-center gap-1 p-1 bg-surface-subtle rounded-md border border-hairline"
                >
                  {VIEW_CHOICES.map((choice) => {
                    const active = preferredView === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => setPreferredView(choice.id)}
                        disabled={isLoading}
                        aria-pressed={active}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-surface text-ink shadow-xs'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {choice.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-ink-faint">
                {isLoading
                  ? 'Drafting pros & cons, comparison matrix, and SWOT...'
                  : 'Saves locally in your library for follow-up edits.'}
              </p>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-forest hover:bg-forest-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-65 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-forest"
              >
                {isLoading ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-spin"
                    />
                    Analyzing decision...
                  </>
                ) : (
                  <>
                    Analyze decision
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Curated Sample Decisions Row */}
      {sampleDecisions.length > 0 && (
        <section aria-labelledby="sample-decisions-heading" className="mt-14 pt-10 border-t border-hairline">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h2 id="sample-decisions-heading" className="font-display text-2xl font-normal text-ink">
                Explore example analyses
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                Open a worked example to inspect all three lenses and test interactive weighting.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sampleDecisions.slice(0, 3).map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onOpenSample(sample)}
                className="group text-left bg-surface border border-hairline hover:border-hairline-strong rounded-lg p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
              >
                <div className="space-y-2">
                  <div className="text-xs text-ink-faint flex items-center gap-1.5">
                    <span>{sample.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sample.options.length} options</span>
                  </div>
                  <h3 className="font-display text-lg leading-snug text-ink group-hover:text-forest transition-colors">
                    {sample.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed line-clamp-2">
                    {sample.summary}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-forest">
                  Open breakdown
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
