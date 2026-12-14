import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarClock,
  CandlestickChart,
  ClipboardCheck,
  FileEdit,
  GraduationCap,
  Home,
  Library,
  Menu,
  NotebookPen,
  Palette,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AcademyRole, AppView } from '../types/zeela';

interface MobileBottomNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  activeRole: AcademyRole;
  onSwitchRole: (role: AcademyRole) => void;
  onResetAcademyDemo: () => void;
  appMode: 'demo' | 'pilot';
  onChangeAppMode: (mode: 'demo' | 'pilot') => void;
  pilotUserLabel?: string | null;
  onPilotLogout?: () => void;
}

const MOBILE_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'academy-home', label: 'Home', icon: Home },
  { id: 'lesson', label: 'Lesson', icon: BookOpen },
  { id: 'practice', label: 'Practice', icon: ClipboardCheck },
  { id: 'classroom', label: 'Class', icon: CalendarClock },
];

const MORE_ITEMS: Array<{
  id: AppView;
  label: string;
  group: 'Academy' | 'ZEELA';
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'courses', label: 'Course Library', group: 'Academy', icon: GraduationCap },
  { id: 'progress', label: 'Student Progress', group: 'Academy', icon: Award },
  { id: 'studio', label: 'Teacher Studio', group: 'Academy', icon: FileEdit },
  { id: 'admin', label: 'Admin & Readiness', group: 'Academy', icon: ShieldCheck },
  { id: 'workspace', label: 'Replay Workspace', group: 'ZEELA', icon: CandlestickChart },
  { id: 'library', label: 'Study Library', group: 'ZEELA', icon: Library },
  { id: 'rulebook', label: 'Sample Rulebook', group: 'ZEELA', icon: BookOpen },
  { id: 'journal', label: 'Journal', group: 'ZEELA', icon: NotebookPen },
  { id: 'design-system', label: 'Design Kit', group: 'ZEELA', icon: Palette },
  { id: 'settings', label: 'Preferences', group: 'ZEELA', icon: SlidersHorizontal },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onSelectView,
  activeRole,
  onSwitchRole,
  onResetAcademyDemo,
  appMode,
  onChangeAppMode,
  pilotUserLabel,
  onPilotLogout,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreActive = MORE_ITEMS.some((m) => m.id === activeView);

  return (
    <>
      {moreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More views and role controls"
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-[2px] md:hidden"
        >
          <div
            className="flex-1"
            onClick={() => setMoreOpen(false)}
            aria-hidden="true"
          />
          <div className="max-h-[82dvh] overflow-y-auto rounded-t-2xl border-t border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 pb-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--zeela-border)] pb-3">
              <div>
                <div className="font-editorial text-lg font-medium text-[var(--zeela-text)]">
                  All Views &amp; Demo Role
                </div>
                <div className="font-mono-tabular text-[11px] text-[var(--zeela-gold)]">
                  Demo · Sample data · Active role: {activeRole}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close mobile menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Demo vs Pilot Workspace Mode */}
            <div className="mt-3">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-text-muted)]">
                Workspace Mode
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeAppMode('demo')}
                  className={`rounded-lg border py-1.5 font-mono-tabular text-[11.5px] font-semibold ${
                    appMode === 'demo'
                      ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                      : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                  }`}
                >
                  Offline Demo
                </button>
                <button
                  type="button"
                  onClick={() => onChangeAppMode('pilot')}
                  className={`rounded-lg border py-1.5 font-mono-tabular text-[11.5px] font-semibold ${
                    appMode === 'pilot'
                      ? 'border-[var(--zeela-mint)] bg-[var(--zeela-mint)]/15 text-[var(--zeela-mint)]'
                      : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                  }`}
                >
                  Pilot (Server)
                </button>
              </div>
            </div>

            {appMode === 'demo' ? (
              <div className="mt-3">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-text-muted)]">
                  Demo Role Switch (UI Only)
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {(['student', 'teacher', 'admin'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onSwitchRole(r)}
                      className={`rounded-lg border py-1.5 font-mono-tabular text-[11.5px] font-semibold capitalize ${
                        activeRole === r
                          ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                          : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-3 py-2">
                <span className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-text)]">
                  {pilotUserLabel || 'Pilot: Signed out'}
                </span>
                {pilotUserLabel && onPilotLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      onPilotLogout();
                      setMoreOpen(false);
                    }}
                    className="rounded-lg border border-[var(--zeela-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--zeela-text-secondary)]"
                  >
                    Sign out
                  </button>
                )}
              </div>
            )}

            {/* Navigation Grid */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectView(item.id);
                      setMoreOpen(false);
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[12px] font-medium ${
                      active
                        ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] font-semibold'
                        : 'border-[var(--zeela-border)] text-[var(--zeela-text)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                onResetAcademyDemo();
                setMoreOpen(false);
              }}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--zeela-coral)]/45 py-2 text-[12px] font-semibold"
              style={{ color: 'var(--zeela-coral)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Academy Demo Data (Keep ZEELA Notes)</span>
            </button>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex min-h-[60px] items-center justify-around border-t border-[var(--zeela-border)] bg-[var(--zeela-surface)]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                active
                  ? 'text-[var(--zeela-accent)]'
                  : 'text-[var(--zeela-text-secondary)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          aria-expanded={moreOpen}
          className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
            isMoreActive
              ? 'text-[var(--zeela-accent)]'
              : 'text-[var(--zeela-text-secondary)]'
          }`}
        >
          <Menu className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
};
