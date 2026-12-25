import { ArrowRight } from 'lucide-react';
import type { DecisionTemplate } from '../types/decision';

interface TemplatesViewProps {
  templates: DecisionTemplate[];
  onUseTemplate: (template: DecisionTemplate) => void;
}

const VIEW_LABELS: Record<DecisionTemplate['preferredView'], string> = {
  'pros-cons': 'Pros & Cons',
  comparison: 'Comparison Table',
  swot: 'SWOT Analysis',
};

export function TemplatesView({ templates, onUseTemplate }: TemplatesViewProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      <div className="space-y-2 pb-6 border-b border-hairline max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-normal text-ink">
          Decision templates
        </h1>
        <p className="text-base text-ink-muted leading-relaxed">
          Start with a proven framing for common crossroads, then tailor the options and priorities
          to your exact situation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <article
            key={template.id}
            className="bg-surface border border-hairline rounded-lg p-6 flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <div className="text-xs text-ink-faint flex items-center gap-1.5">
                <span>{template.category}</span>
                <span aria-hidden="true">·</span>
                <span>Starts in {VIEW_LABELS[template.preferredView]}</span>
              </div>
              <h2 className="font-display text-xl font-normal text-ink leading-snug">
                {template.title}
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">{template.description}</p>
              <p className="text-xs text-ink-faint pt-1">
                Options: {template.options.join(' · ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onUseTemplate(template)}
              className="inline-flex items-center justify-center gap-1.5 w-full px-4 py-2 text-sm font-medium rounded-md border border-hairline-strong bg-canvas hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap cursor-pointer"
            >
              Use template
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
