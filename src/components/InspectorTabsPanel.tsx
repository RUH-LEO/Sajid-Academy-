import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Lock,
  PanelRightClose,
  X,
} from 'lucide-react';
import {
  ArchivedStudy,
  InspectorTab,
  Timeframe,
} from '../types/zeela';
import { VisibleStudyState } from '../utils/replayEngine';
import { WATCHLIST_DEMO_INSTRUMENTS } from '../utils/layoutHelpers';
import { AnalysisPanel } from './AnalysisPanel';

interface InspectorTabsPanelProps {
  activeTab: InspectorTab;
  onSelectTab: (tab: InspectorTab) => void;
  studies: ArchivedStudy[];
  activeStudy: ArchivedStudy;
  studyCursors: Record<string, number>;
  bookmarks: string[];
  onToggleBookmark: (studyId: string) => void;
  onSelectStudy: (studyId: string) => void;
  visibleState: VisibleStudyState;
  timeframe: Timeframe;
  selectedPointId: 'P1' | 'P2' | 'P3' | null;
  onSelectPoint: (id: 'P1' | 'P2' | 'P3') => void;
  onJumpToCandle: (idx: number) => void;
  onOpenRulebook: () => void;
  onCreateJournalAtCurrent: () => void;
  onCollapse: () => void;
  isMobileSheet?: boolean;
}

export const InspectorTabsPanel: React.FC<InspectorTabsPanelProps> = ({
  activeTab,
  onSelectTab,
  studies,
  activeStudy,
  studyCursors,
  bookmarks,
  onToggleBookmark,
  onSelectStudy,
  visibleState,
  timeframe,
  selectedPointId,
  onSelectPoint,
  onJumpToCandle,
  onOpenRulebook,
  onCreateJournalAtCurrent,
  onCollapse,
  isMobileSheet = false,
}) => {
  const [selectedDemoSymbol, setSelectedDemoSymbol] = useState<string | null>(null);

  return (
    <div
      className={`flex h-full min-h-0 flex-col bg-[var(--zeela-surface)] ${
        isMobileSheet
          ? ''
          : 'overflow-hidden rounded-2xl border border-[var(--zeela-border)] shadow-[var(--zeela-shadow)]'
      }`}
    >
      {/* Top Tab Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--zeela-border)] px-3 py-2">
        <div role="tablist" aria-label="Inspector Tabs" className="flex items-center gap-1">
          {(
            [
              { id: 'structure', label: 'Structure' },
              { id: 'watchlist', label: 'Watchlist' },
              { id: 'overview', label: 'Overview' },
            ] as const
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectTab(t.id)}
                className={`rounded-lg px-2.5 py-1 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  active
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] font-semibold'
                    : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onCollapse}
          aria-label={isMobileSheet ? 'Close inspector drawer' : 'Collapse inspector panel'}
          title={isMobileSheet ? 'Close drawer' : 'Collapse panel'}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]"
        >
          {isMobileSheet ? (
            <X className="h-4 w-4" />
          ) : (
            <PanelRightClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Tab Content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {activeTab === 'structure' && (
          <AnalysisPanel
            study={activeStudy}
            visibleState={visibleState}
            timeframe={timeframe}
            selectedPointId={selectedPointId}
            onSelectPoint={onSelectPoint}
            onJumpToCandle={onJumpToCandle}
            onOpenRulebook={onOpenRulebook}
            onCreateJournalAtCurrent={onCreateJournalAtCurrent}
            isMobileSheet={isMobileSheet}
            embedded
          />
        )}

        {activeTab === 'watchlist' && (
          <div className="flex flex-col gap-4 p-4">
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
                <span>XAUUSD Study Sessions</span>
                <span className="font-mono-tabular text-[var(--zeela-text-muted)]">
                  Simulated
                </span>
              </div>
              <div className="mt-2 flex flex-col divide-y divide-[var(--zeela-border)] rounded-xl border border-[var(--zeela-border)]">
                {studies.map((s) => {
                  const cursor = studyCursors[s.id] ?? 63;
                  const c = s.candles15m[cursor] ?? s.candles15m[0];
                  const first = s.candles15m[0];
                  const delta = c.close - first.open;
                  const isPos = delta >= 0;
                  const active = s.id === activeStudy.id;
                  const isBookmarked = bookmarks.includes(s.id);

                  return (
                    <div
                      key={s.id}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
                        active
                          ? 'bg-[var(--zeela-accent-soft)]'
                          : 'hover:bg-[var(--zeela-surface-elevated)]/55'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectStudy(s.id)}
                        className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] rounded"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                            {s.code}
                          </span>
                          <span className="truncate text-[12.5px] font-semibold text-[var(--zeela-text)]">
                            {s.shortSessionName}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--zeela-text-secondary)]">
                          <span>{s.bias}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            Bar {cursor + 1}/{s.candles15m.length}
                          </span>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-2">
                        <div className="text-right">
                          <div className="font-mono-tabular text-[12.5px] font-semibold text-[var(--zeela-text)]">
                            {c.close.toFixed(2)}
                          </div>
                          <div
                            className="inline-flex items-center gap-0.5 font-mono-tabular text-[11px]"
                            style={{
                              color: isPos ? 'var(--zeela-mint)' : 'var(--zeela-coral)',
                            }}
                          >
                            {isPos ? (
                              <ArrowUpRight className="h-3 w-3" />
                            ) : (
                              <ArrowDownRight className="h-3 w-3" />
                            )}
                            <span>
                              {isPos ? '+' : ''}
                              {delta.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleBookmark(s.id)}
                          aria-label={`Bookmark ${s.code}`}
                          aria-pressed={isBookmarked}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                            isBookmarked
                              ? 'text-[var(--zeela-gold)]'
                              : 'text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]'
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reusable Cross-Asset UI Demonstration */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-secondary)]">
                <span>Macro Watchlist</span>
                <span className="font-mono-tabular text-[var(--zeela-text-muted)]">
                  Design demo
                </span>
              </div>
              <div className="mt-2 flex flex-col divide-y divide-[var(--zeela-border)] rounded-xl border border-[var(--zeela-border)]">
                {WATCHLIST_DEMO_INSTRUMENTS.map((inst) => (
                  <button
                    key={inst.symbol}
                    type="button"
                    onClick={() =>
                      setSelectedDemoSymbol((prev) =>
                        prev === inst.symbol ? null : inst.symbol
                      )
                    }
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[var(--zeela-surface-elevated)]/55 ${
                      selectedDemoSymbol === inst.symbol
                        ? 'bg-[var(--zeela-surface-elevated)]'
                        : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-mono-tabular text-[12px] font-semibold text-[var(--zeela-text)]">
                        {inst.symbol}
                      </div>
                      <div className="truncate text-[11px] text-[var(--zeela-text-secondary)]">
                        {inst.name}
                      </div>
                    </div>
                    <div className="text-right font-mono-tabular">
                      <div className="text-[12px] font-medium text-[var(--zeela-text)]">
                        {inst.price}
                      </div>
                      <div
                        className="text-[11px]"
                        style={{
                          color: inst.positive
                            ? 'var(--zeela-mint)'
                            : 'var(--zeela-coral)',
                        }}
                      >
                        {inst.changePct}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {selectedDemoSymbol && (
                <p className="mt-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 px-3 py-2 text-[11.5px] text-[var(--zeela-text-secondary)]">
                  <strong className="text-[var(--zeela-text)]">{selectedDemoSymbol}</strong> is a static design-kit showcase row. Only the 6 XAUUSD studies include replay candles.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="flex flex-col gap-4 p-4">
            {/* Visual Language Legend */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
                Visual State Language
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[11.5px]">
                <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-2.5">
                  <div className="font-semibold text-[var(--zeela-mint)]">Active</div>
                  <div className="mt-0.5 text-[11px] text-[var(--zeela-text-secondary)]">
                    Solid mark & live replay close
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-2.5">
                  <div className="font-semibold text-[var(--zeela-gold)]">Pending</div>
                  <div className="mt-0.5 text-[11px] text-[var(--zeela-text-secondary)]">
                    Dashed unconfirmed zone
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-2.5">
                  <div className="font-semibold text-[var(--zeela-text-secondary)]">
                    Historical
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--zeela-text-secondary)]">
                    Completed bar archive
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-2.5">
                  <div className="font-semibold text-[var(--zeela-accent)]">
                    Hypothetical
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--zeela-text-secondary)]">
                    Dotted scenario projection
                  </div>
                </div>
              </div>
            </div>

            {/* 1H vs 15m Structural Alignment */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-secondary)]">
                <span>1H vs 15m Alignment</span>
                <span className="font-mono-tabular text-[var(--zeela-text-muted)]">
                  Non-spoiler
                </span>
              </div>
              {visibleState.visibleComparisons.length === 0 ? (
                <div className="mt-2 rounded-xl border border-dashed border-[var(--zeela-border)] p-3 text-[12px] text-[var(--zeela-text-secondary)]">
                  Advance replay to unlock H1 vs 15m comparison metrics.
                </div>
              ) : (
                <div className="mt-2 flex flex-col gap-2">
                  {visibleState.visibleComparisons.map((cmp) => (
                    <div
                      key={cmp.id}
                      className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/40 p-3 text-[12px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--zeela-text)]">
                          {cmp.metric}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 font-mono-tabular text-[11px] font-medium"
                          style={{
                            color:
                              cmp.alignment === 'Aligned'
                                ? 'var(--zeela-mint)'
                                : cmp.alignment === 'Divergent'
                                ? 'var(--zeela-coral)'
                                : 'var(--zeela-gold)',
                          }}
                        >
                          {cmp.alignment === 'Aligned' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          <span>{cmp.alignment}</span>
                        </span>
                      </div>
                      <div className="mt-1.5 grid grid-cols-2 gap-2 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                        <div>1H: {cmp.h1Reading}</div>
                        <div>15m: {cmp.m15Reading}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Outcome Summary (Non-Spoiler) */}
            <div className="border-t border-[var(--zeela-border)] pt-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-secondary)]">
                Session Outcome Note
              </h3>
              {visibleState.outcomeVisible ? (
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--zeela-text)]">
                  {activeStudy.outcomeNote}
                </p>
              ) : (
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-dashed border-[var(--zeela-border)] px-3 py-2.5 text-[12px] text-[var(--zeela-text-muted)]">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Withheld until bar {activeStudy.outcomeReveal15mIndex + 1} to prevent hindsight spoilers.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
