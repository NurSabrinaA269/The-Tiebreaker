import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppRoute = 'workspace' | 'library' | 'templates';

interface HeaderProps {
  route: AppRoute;
  savedCount: number;
  onNavigate: (route: AppRoute) => void;
  onHome: () => void;
  onNewDecision: () => void;
}

export function Header({ route, savedCount, onNavigate, onHome, onNewDecision }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ id: AppRoute; label: string }> = [
    { id: 'workspace', label: 'Workspace' },
    { id: 'library', label: `Library (${savedCount})` },
    { id: 'templates', label: 'Templates' },
  ];

  const handleNav = (target: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onHome();
          }}
          className="font-display text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-sm"
        >
          The Tiebreaker
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-sm ${
                  active ? 'text-ink font-medium' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1.15rem] h-[2px] bg-forest"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNewDecision();
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-forest hover:bg-forest-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-forest"
          >
            New Decision
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-ink hover:bg-surface-subtle rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-hairline bg-surface px-4 py-3 flex flex-col gap-1"
        >
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-left px-3 py-2.5 text-sm rounded-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-surface-subtle text-ink font-medium'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-subtle/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
