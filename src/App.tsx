import { useEffect, useState } from 'react';
import { DECISION_TEMPLATES, SEED_DECISIONS } from './data/seedData';
import type {
  AnalysisView,
  DecisionTemplate,
  FollowUpNote,
  RawAnalysisPayload,
  SavedDecision,
} from './types/decision';
import { normalizeAnalysisPayload } from './utils/decisionMath';
import { Header, type AppRoute } from './components/Header';
import { DecisionComposer, type ComposerDraft } from './components/DecisionComposer';
import { AnalysisWorkspace } from './components/AnalysisWorkspace';
import { LibraryView } from './components/LibraryView';
import { TemplatesView } from './components/TemplatesView';

const STORAGE_KEY = 'the-tiebreaker-decisions-v1';

function loadInitialDecisions(): SavedDecision[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return SEED_DECISIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return SEED_DECISIONS;
  } catch {
    return SEED_DECISIONS;
  }
}

export default function App() {
  const [decisions, setDecisions] = useState<SavedDecision[]>(loadInitialDecisions);
  const [route, setRoute] = useState<AppRoute>('workspace');
  const [activeDecisionId, setActiveDecisionId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<AnalysisView>('pros-cons');
  const [composerDraft, setComposerDraft] = useState<ComposerDraft | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [isSubmittingFollowUp, setIsSubmittingFollowUp] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
    } catch {
      // Ignore quota errors in restricted browsing contexts.
    }
  }, [decisions]);

  const activeDecision = activeDecisionId
    ? decisions.find((item) => item.id === activeDecisionId) ?? null
    : null;

  const sampleDecisions = decisions.filter((item) => item.isSample);
  const featuredSamples = sampleDecisions.length > 0 ? sampleDecisions : SEED_DECISIONS;

  const handleOpenDecision = (decision: SavedDecision) => {
    setActiveDecisionId(decision.id);
    setActiveView(decision.preferredView);
    setFollowUpError(null);
    setAnalyzeError(null);
    setRoute('workspace');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleNewDecision = () => {
    setActiveDecisionId(null);
    setComposerDraft({
      question: '',
      options: ['', ''],
      context: '',
      preferredView: 'pros-cons',
    });
    setAnalyzeError(null);
    setFollowUpError(null);
    setRoute('workspace');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleReanalyzeInComposer = (decision: SavedDecision) => {
    setActiveDecisionId(null);
    setComposerDraft({
      question: decision.question,
      options: decision.options.length >= 2 ? decision.options : ['', ''],
      context: decision.context,
      preferredView: activeView,
    });
    setAnalyzeError(null);
    setRoute('workspace');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleUseTemplate = (template: DecisionTemplate) => {
    setActiveDecisionId(null);
    setComposerDraft({
      question: template.question,
      options: template.options,
      context: template.context,
      preferredView: template.preferredView,
    });
    setAnalyzeError(null);
    setRoute('workspace');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAnalyzeSubmit = async (draft: ComposerDraft) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    try {
      const response = await fetch('/api/decisions/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          typeof payload.error === 'string'
            ? payload.error
            : 'Unable to analyze this decision right now.',
        );
      }

      const rawAnalysis = payload.analysis as RawAnalysisPayload;
      const resolvedOptions = Array.isArray(payload.options)
        ? (payload.options as string[])
        : draft.options;

      const normalized = normalizeAnalysisPayload(
        rawAnalysis,
        draft.question,
        resolvedOptions,
        draft.context,
        draft.preferredView,
      );

      setDecisions((prev) => [normalized, ...prev]);
      setActiveDecisionId(normalized.id);
      setActiveView(draft.preferredView);
      setFollowUpError(null);
      setRoute('workspace');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      setAnalyzeError(
        err instanceof Error ? err.message : 'Something went wrong while analyzing your decision.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateActiveDecision = (updater: (prev: SavedDecision) => SavedDecision) => {
    if (!activeDecisionId) return;
    setDecisions((prev) =>
      prev.map((item) => (item.id === activeDecisionId ? updater(item) : item)),
    );
  };

  const handleDeleteDecision = (id: string) => {
    setDecisions((prev) => prev.filter((item) => item.id !== id));
    if (activeDecisionId === id) {
      setActiveDecisionId(null);
    }
  };

  const handleAskFollowUp = async (question: string): Promise<boolean> => {
    if (!activeDecision) return false;
    setIsSubmittingFollowUp(true);
    setFollowUpError(null);

    try {
      const response = await fetch('/api/decisions/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          decision: {
            title: activeDecision.title,
            question: activeDecision.question,
            options: activeDecision.options,
            context: activeDecision.context,
            verdict: activeDecision.verdict,
          },
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          typeof payload.error === 'string'
            ? payload.error
            : 'Unable to answer that follow-up right now.',
        );
      }

      const note: FollowUpNote = {
        id: `fu-${Date.now()}`,
        question,
        answer: typeof payload.answer === 'string' ? payload.answer : '',
        implication: typeof payload.implication === 'string' ? payload.implication : '',
        createdAt: new Date().toISOString(),
      };

      handleUpdateActiveDecision((prev) => ({
        ...prev,
        followUps: [...prev.followUps, note],
        updatedAt: new Date().toISOString(),
      }));
      return true;
    } catch (err) {
      setFollowUpError(
        err instanceof Error ? err.message : 'Unable to send follow-up question right now.',
      );
      return false;
    } finally {
      setIsSubmittingFollowUp(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        route={route}
        savedCount={decisions.length}
        onNavigate={(nextRoute) => {
          setRoute(nextRoute);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onHome={() => {
          setActiveDecisionId(null);
          setAnalyzeError(null);
          setFollowUpError(null);
          setRoute('workspace');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onNewDecision={handleNewDecision}
      />

      <main className="flex-1">
        {route === 'workspace' &&
          (activeDecision ? (
            <AnalysisWorkspace
              decision={activeDecision}
              activeView={activeView}
              isSubmittingFollowUp={isSubmittingFollowUp}
              followUpError={followUpError}
              onChangeView={setActiveView}
              onUpdateDecision={handleUpdateActiveDecision}
              onBackToLibrary={() => {
                setRoute('library');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              onReanalyzeInComposer={handleReanalyzeInComposer}
              onAskFollowUp={handleAskFollowUp}
            />
          ) : (
            <DecisionComposer
              initialDraft={composerDraft}
              sampleDecisions={featuredSamples}
              isLoading={isAnalyzing}
              errorMessage={analyzeError}
              onSubmit={handleAnalyzeSubmit}
              onOpenSample={handleOpenDecision}
              onClearError={() => setAnalyzeError(null)}
            />
          ))}

        {route === 'library' && (
          <LibraryView
            decisions={decisions}
            onOpenDecision={handleOpenDecision}
            onDeleteDecision={handleDeleteDecision}
            onNewDecision={handleNewDecision}
          />
        )}

        {route === 'templates' && (
          <TemplatesView
            templates={DECISION_TEMPLATES}
            onUseTemplate={handleUseTemplate}
          />
        )}
      </main>

      <footer className="border-t border-hairline bg-canvas mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-ink-faint">
          <span>The Tiebreaker</span>
          <span>Pros &amp; Cons · Weighted Comparison · SWOT Analysis</span>
        </div>
      </footer>
    </div>
  );
}
