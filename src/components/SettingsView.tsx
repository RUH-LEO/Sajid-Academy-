import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  Layers,
  Play,
  RotateCcw,
} from 'lucide-react';
import { JournalEntry, ZeelaPreferences } from '../types/zeela';
import { BRAND_CONFIG, THEME_META_LIST } from '../styles/tokens';
import { ConfirmDialog } from './ui/Modal';

interface SettingsViewProps {
  preferences: ZeelaPreferences;
  onUpdatePreferences: (patch: Partial<ZeelaPreferences>) => void;
  onReplayIntro: () => void;
  onOpenDesignSystem: () => void;
  journalEntries: JournalEntry[];
  onResetAll: () => void;
  onResetAcademyDemo?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  onUpdatePreferences,
  onReplayIntro,
  onOpenDesignSystem,
  journalEntries,
  onResetAll,
  onResetAcademyDemo,
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [academyResetNotice, setAcademyResetNotice] = useState(false);

  const handleExportJournal = () => {
    const payload = JSON.stringify(journalEntries, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zeela-research-journal.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 sm:px-6 pt-8 pb-24 md:pb-12">
      <div className="border-b border-[var(--zeela-border)] pb-6">
        <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
          Workspace Calibration
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
          Preferences & Design Kit
        </h1>
        <p className="mt-1 text-[14px] text-[var(--zeela-text-secondary)]">
          Customize theme atmosphere, configurable brand wordmark, default chart grid layout, motion sensitivity, and browser-local storage.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-5">
        {/* 4-Theme Atmosphere */}
        <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Theme Atmosphere (4 Presets)
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {THEME_META_LIST.map((item) => {
              const active = preferences.theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ theme: item.id })}
                  aria-pressed={active}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)]'
                      : 'border-[var(--zeela-border)] hover:border-[var(--zeela-border-strong)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold text-[var(--zeela-text)]">
                        {item.name}
                      </span>
                      {active && (
                        <Check className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
                      )}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[var(--zeela-text-secondary)]">
                      {item.subtitle}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {item.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="h-6 w-3.5 rounded-sm border border-[var(--zeela-border-strong)]"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Brand & Reusable Shell Identity */}
        <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Reusable Brand Identity
          </h2>
          <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
            Preview this interface kit under different brand names before exporting components to external apps.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {BRAND_CONFIG.presets.map((preset) => {
              const selected = preferences.brandName === preset.name;
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onUpdatePreferences({ brandName: preset.name })}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3.5 py-2 text-left transition-colors ${
                    selected
                      ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                      : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)] hover:border-[var(--zeela-border-strong)] hover:text-[var(--zeela-text)]'
                  }`}
                >
                  <div className="font-mono-tabular text-[12.5px] font-semibold">
                    {preset.name}
                  </div>
                  <div className="text-[11px] opacity-80">{preset.tagline}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Chart & Replay Defaults */}
        <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Chart, Grid & Replay Behavior
          </h2>

          <div className="mt-4 divide-y divide-[var(--zeela-border)]">
            <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[var(--zeela-text)]">
                  Default Chart Layout
                </div>
                <div className="text-[12.5px] text-[var(--zeela-text-secondary)]">
                  Choose Single (1), Dual Split (2), or Four-Chart Grid (4)
                </div>
              </div>
              <div className="inline-flex rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] p-0.5">
                {(
                  [
                    { id: '1', label: 'Single (1)' },
                    { id: '2', label: 'Dual (2)' },
                    { id: '4', label: 'Quad (4)' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdatePreferences({ chartLayout: opt.id })}
                    className={`rounded-lg px-3 py-1 font-mono-tabular text-[12px] font-semibold ${
                      preferences.chartLayout === opt.id
                        ? 'bg-[var(--zeela-accent-solid)] text-white'
                        : 'text-[var(--zeela-text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[var(--zeela-text)]">
                  Default Timeframe
                </div>
                <div className="text-[12.5px] text-[var(--zeela-text-secondary)]">
                  Initial chart resolution for new sessions
                </div>
              </div>
              <div className="inline-flex rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] p-0.5">
                {(['H1', '15m'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => onUpdatePreferences({ defaultTimeframe: tf })}
                    className={`rounded-lg px-3 py-1 font-mono-tabular text-[12px] font-semibold ${
                      preferences.defaultTimeframe === tf
                        ? 'bg-[var(--zeela-accent-solid)] text-white'
                        : 'text-[var(--zeela-text-secondary)]'
                    }`}
                  >
                    {tf === 'H1' ? '1H' : '15m'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[var(--zeela-text)]">
                  Hypothetical Scenario Trajectory
                </div>
                <div className="text-[12.5px] text-[var(--zeela-text-secondary)]">
                  Display dashed visual-only scenario path ahead of current bar
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.showProjectedScenario}
                onClick={() =>
                  onUpdatePreferences({
                    showProjectedScenario: !preferences.showProjectedScenario,
                  })
                }
                className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold ${
                  preferences.showProjectedScenario
                    ? 'bg-[var(--zeela-accent-solid)] text-white'
                    : 'border border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                }`}
              >
                {preferences.showProjectedScenario ? 'Visible' : 'Off'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[var(--zeela-text)]">
                  Show Chart Gridlines
                </div>
                <div className="text-[12.5px] text-[var(--zeela-text-secondary)]">
                  Subtle price and Lisbon time coordinate lines
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.showGrid}
                onClick={() =>
                  onUpdatePreferences({ showGrid: !preferences.showGrid })
                }
                className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold ${
                  preferences.showGrid
                    ? 'bg-[var(--zeela-accent-solid)] text-white'
                    : 'border border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                }`}
              >
                {preferences.showGrid ? 'Enabled' : 'Hidden'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[var(--zeela-text)]">
                  Show Interactive Crosshair
                </div>
                <div className="text-[12.5px] text-[var(--zeela-text-secondary)]">
                  Track hovered candle OHLC and exact price coordinates
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.showCrosshair}
                onClick={() =>
                  onUpdatePreferences({ showCrosshair: !preferences.showCrosshair })
                }
                className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold ${
                  preferences.showCrosshair
                    ? 'bg-[var(--zeela-accent-solid)] text-white'
                    : 'border border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                }`}
              >
                {preferences.showCrosshair ? 'Enabled' : 'Hidden'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[var(--zeela-text)]">
                  Reduced Motion
                </div>
                <div className="text-[12.5px] text-[var(--zeela-text-secondary)]">
                  Minimize interface and intro transitions
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.reducedMotion}
                onClick={() =>
                  onUpdatePreferences({ reducedMotion: !preferences.reducedMotion })
                }
                className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold ${
                  preferences.reducedMotion
                    ? 'bg-[var(--zeela-accent-solid)] text-white'
                    : 'border border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                }`}
              >
                {preferences.reducedMotion ? 'Reduced' : 'Standard'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[var(--zeela-text)]">
                  Signature Launch Animation
                </div>
                <div className="text-[12.5px] text-[var(--zeela-text-secondary)]">
                  Preview the first-launch emblem sequence
                </div>
              </div>
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-border)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--zeela-text)] transition-colors hover:border-[var(--zeela-border-strong)]"
              >
                <Play className="h-3 w-3" />
                <span>Preview Intro</span>
              </button>
            </div>
          </div>
        </section>

        {/* Design System Reference */}
        <section className="flex flex-col gap-3 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] text-[var(--zeela-gold)]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                Design Kit & Reusable Primitives
              </h2>
              <p className="text-[13px] text-[var(--zeela-text-secondary)]">
                Inspect all 4 themes, interactive UI primitives, typography, and chart marking grammar.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenDesignSystem}
            className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)] px-4 py-2 text-[13px] font-semibold text-[var(--zeela-text)] transition-colors hover:border-[var(--zeela-accent)] whitespace-nowrap shrink-0"
          >
            <span>Open Design Kit</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>

        {/* Data & Export */}
        <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Local Archive &amp; Data (This Browser Only — Never Syncs Across Users)
          </h2>
          <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
            Journal notes, drawings, bookmarks, and Sajid Academy demo state stay inside your browser&apos;s localStorage. Export a JSON copy for backup.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleExportJournal}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-4 py-2 text-[13px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Journal JSON ({journalEntries.length} notes)</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {onResetAcademyDemo && (
                <button
                  type="button"
                  onClick={() => {
                    onResetAcademyDemo();
                    setAcademyResetNotice(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--zeela-gold)]/45 px-4 py-2 text-[13px] font-semibold text-[var(--zeela-gold)] hover:bg-[var(--zeela-gold-soft)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Academy Demo (Keep ZEELA Notes)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--zeela-coral)]/40 px-4 py-2 text-[13px] font-semibold hover:bg-[var(--zeela-coral)]/10"
                style={{ color: 'var(--zeela-coral)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Local Preferences &amp; Notes</span>
              </button>
            </div>
          </div>

          {academyResetNotice && (
            <p className="mt-3 text-[12px] font-medium text-[var(--zeela-mint)]">
              Sajid Academy demo state reset. Existing ZEELA journal notes and chart drawings were preserved.
            </p>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          onResetAll();
          setConfirmResetOpen(false);
        }}
        title="Reset all local workspace data?"
        message="This clears browser-saved theme preferences, chart drawings, bookmarks, and custom journal entries back to default demo presets."
        confirmLabel="Confirm Reset"
        destructive
      />
    </div>
  );
};
