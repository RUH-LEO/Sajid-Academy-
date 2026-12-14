import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lock,
  PanelRightClose,
  Plus,
  X,
} from 'lucide-react';
import { ArchivedStudy, Timeframe } from '../types/zeela';
import { formatLisbonTimestamp, VisibleStudyState } from '../utils/replayEngine';

interface AnalysisPanelProps {
  study: ArchivedStudy;
  visibleState: VisibleStudyState;
  timeframe: Timeframe;
  selectedPointId: 'P1' | 'P2' | 'P3' | null;
  onSelectPoint: (id: 'P1' | 'P2' | 'P3') => void;
  onJumpToCandle: (index15m: number) => void;
  onOpenRulebook: () => void;
  onCreateJournalAtCurrent: () => void;
  onCollapse?: () => void;
  isMobileSheet?: boolean;
  embedded?: boolean;
  defaultWhyOpen?: boolean;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  study,
  visibleState,
  timeframe,
  selectedPointId,
  onSelectPoint,
  onJumpToCandle,
  onOpenRulebook,
  onCreateJournalAtCurrent,
  onCollapse,
  isMobileSheet = false,
  embedded = false,
  defaultWhyOpen = false,
}) => {
  const [showWhy, setShowWhy] = useState(defaultWhyOpen);

  const unlockedPoints = visibleState.visiblePoints;
  const activePoint =
    unlockedPoints.find((p) => p.id === selectedPointId) ??
    unlockedPoints[unlockedPoints.length - 1] ??
    null;

  // Reset evidence disclosure if the active point becomes locked again on rewind
  useEffect(() => {
    if (!activePoint) {
      setShowWhy(false);
    } else if (defaultWhyOpen) {
      setShowWhy(true);
    }
  }, [activePoint, defaultWhyOpen]);

  const activeCandle = activePoint
    ? study.candles15m[activePoint.candle15mIndex]
    : null;
  const confirmCandle = activePoint
    ? study.candles15m[activePoint.confirmation15mIndex]
    : null;
  const isConfirmedAtCursor =
    activePoint !== null &&
    visibleState.currentCandle.index >= activePoint.confirmation15mIndex;
  const pointEventKind =
    activePoint?.id === 'P1'
      ? 'Touch / Sweep'
      : isConfirmedAtCursor
      ? 'Confirmed event'
      : 'Touch (awaiting close)';

  return (
    <aside
      aria-label="Structure map"
      className={`flex h-full flex-col justify-between bg-[var(--zeela-surface)] ${
        embedded
          ? 'p-4'
          : isMobileSheet
          ? 'p-5 pb-8'
          : 'rounded-2xl border border-[var(--zeela-border)] p-5 shadow-[var(--zeela-shadow)]'
      }`}
    >
      <div className="flex min-h-0 flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-editorial text-[22px] font-medium leading-tight text-[var(--zeela-text)]">
              Structure map
            </h2>
            <p className="mt-1 text-[12px] text-[var(--zeela-text-secondary)]">
              <span className="font-mono-tabular">
                {timeframe === 'H1' ? '1H' : '15m'}
              </span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span>
                {unlockedPoints.length} of {study.points.length} points revealed
              </span>
            </p>
          </div>

          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title={isMobileSheet ? 'Close structure map' : 'Collapse structure map'}
              aria-label={isMobileSheet ? 'Close structure map' : 'Collapse structure map'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
            >
              {isMobileSheet ? (
                <X className="h-4 w-4" />
              ) : (
                <PanelRightClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Distinct Event Grammar Legend */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-2 text-[10.5px]">
          <div className="flex items-center gap-1.5 text-[var(--zeela-text-secondary)]">
            <span className="inline-block h-2 w-2 rounded-full border border-dashed border-[var(--zeela-accent)]" />
            <span>Scenario · Hypothetical</span>
          </div>
          <div className="flex items-center gap-1.5 text-[var(--zeela-text-secondary)]">
            <span className="inline-block h-2 w-2 rotate-45 border border-[var(--zeela-gold)]" />
            <span>Touch · Probe</span>
          </div>
          <div className="flex items-center gap-1.5 text-[var(--zeela-text-secondary)]">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--zeela-mint)]" />
            <span>Confirmed · Closed</span>
          </div>
          <div className="flex items-center gap-1.5 text-[var(--zeela-text-secondary)]">
            <span className="inline-block h-2 w-2 bg-[var(--zeela-coral)]" />
            <span>Simulated fill · Study</span>
          </div>
        </div>

        {/* Connected P1 -> P2 -> P3 Timeline */}
        <div className="relative mt-4 flex flex-col gap-3">
          <div
            aria-hidden="true"
            className="absolute left-[17px] top-[18px] bottom-[18px] w-px border-l border-dashed border-[var(--zeela-border-strong)]"
          />

          {study.points.map((pt) => {
            const unlocked = unlockedPoints.some((vp) => vp.id === pt.id);
            const isSelected = activePoint?.id === pt.id;
            const candle = study.candles15m[pt.candle15mIndex];

            if (!unlocked) {
              return (
                <div
                  key={pt.id}
                  className="relative flex items-center justify-between gap-3 rounded-xl px-1 py-1.5 text-[var(--zeela-text-muted)]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="relative z-10 inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-dashed border-[var(--zeela-border-strong)] bg-[var(--zeela-surface)] font-mono-tabular text-[11.5px] font-medium text-[var(--zeela-text-muted)]">
                      {pt.id}
                    </span>
                    <div>
                      <div className="text-[13px] font-medium text-[var(--zeela-text-muted)]">
                        Locked in replay
                      </div>
                      <div className="text-[11px] text-[var(--zeela-text-muted)]/80">
                        Step forward to reveal
                      </div>
                    </div>
                  </div>
                  <Lock className="h-3.5 w-3.5 shrink-0 opacity-65" />
                </div>
              );
            }

            const shortTime = candle
              ? new Intl.DateTimeFormat('en-GB', {
                  timeZone: 'Europe/Lisbon',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                }).format(new Date(candle.timestampMs))
              : '--:--';

            return (
              <button
                key={pt.id}
                type="button"
                onClick={() => onSelectPoint(pt.id)}
                aria-pressed={isSelected}
                className={`group relative flex w-full items-center justify-between gap-3 rounded-xl px-1.5 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  isSelected
                    ? 'bg-[var(--zeela-surface-elevated)]/65'
                    : 'hover:bg-[var(--zeela-surface-elevated)]/40'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`relative z-10 inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border bg-[var(--zeela-surface)] font-mono-tabular text-[12px] font-medium transition-colors ${
                      isSelected
                        ? 'border-[var(--zeela-gold)] text-[var(--zeela-gold)]'
                        : 'border-[var(--zeela-accent-solid)]/65 text-[var(--zeela-accent)] group-hover:border-[var(--zeela-accent)]'
                    }`}
                  >
                    {pt.id}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-semibold text-[var(--zeela-text)]">
                      {pt.shortMeaning}
                    </div>
                    <div className="font-mono-tabular text-[11.5px] text-[var(--zeela-text-secondary)]">
                      Bar {pt.candle15mIndex + 1} · {shortTime}
                    </div>
                  </div>
                </div>

                <span className="shrink-0 font-mono-tabular text-[13px] font-medium text-[var(--zeela-text)]">
                  {pt.price.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </button>
            );
          })}
        </div>

        {/* Single Expanded Observation Block with Explicit Source/Confirmation/Timeframe/Why */}
        <div className="mt-4 border-t border-[var(--zeela-border)] pt-4">
          {activePoint ? (
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
                  {activePoint.id} &nbsp;/&nbsp; {pointEventKind}
                </span>
                <button
                  type="button"
                  onClick={() => setShowWhy((v) => !v)}
                  aria-expanded={showWhy}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--zeela-accent)] transition-colors hover:underline"
                >
                  <span>Why this mark?</span>
                  {showWhy ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <p className="mt-2 text-[13px] leading-relaxed text-[var(--zeela-text)]/90">
                {activePoint.description}
              </p>

              {/* Separated Metadata Grid: Source Candle, Confirmation Candle, Timeframe */}
              <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/40 p-2.5 text-[11.5px]">
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
                    Source candle
                  </dt>
                  <dd className="mt-0.5 font-mono-tabular font-medium text-[var(--zeela-text)]">
                    {activeCandle
                      ? `Bar ${activePoint.candle15mIndex + 1} · ${formatLisbonTimestamp(
                          activeCandle.timestampMs,
                          { includeDate: false }
                        )}`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
                    Confirmation candle
                  </dt>
                  <dd className="mt-0.5 font-mono-tabular font-medium text-[var(--zeela-text)]">
                    {confirmCandle
                      ? isConfirmedAtCursor
                        ? `Bar ${activePoint.confirmation15mIndex + 1} · ${formatLisbonTimestamp(
                            confirmCandle.timestampMs,
                            { includeDate: false }
                          )}`
                        : 'Pending close'
                      : '—'}
                  </dd>
                </div>
                <div className="col-span-2 border-t border-[var(--zeela-border)] pt-2">
                  <dt className="text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
                    Timeframe & bar status
                  </dt>
                  <dd className="mt-0.5 font-mono-tabular text-[var(--zeela-text-secondary)]">
                    {timeframe === 'H1' ? '1H aggregated from 15m' : '15m base resolution'}
                    {visibleState.isPartialH1Candle
                      ? ' · H1 forming (partial — never a confirmed close)'
                      : ''}
                  </dd>
                </div>
              </dl>

              {showWhy && (
                <div className="mt-3 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/65 p-3 text-[11.5px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-secondary)]">
                      Why this mark?
                    </span>
                    <span className="font-mono-tabular text-[10.5px] font-semibold text-[var(--zeela-gold)]">
                      {activePoint.demoRuleCode} · Sample · Not approved
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[var(--zeela-text-secondary)]">
                    {activePoint.evidenceSummary}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenRulebook}
                    className="mt-2 text-[11px] font-medium text-[var(--zeela-accent)] hover:underline"
                  >
                    Inspect sample rulebook →
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => onJumpToCandle(activePoint.candle15mIndex)}
                className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--zeela-accent)] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
              >
                <span>Review source candle</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-[12.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
              Step forward in replay to reveal P1, P2, and P3 structural observations without hindsight bias.
            </p>
          )}
        </div>
      </div>

      {/* Primary Bottom Action */}
      <button
        type="button"
        onClick={onCreateJournalAtCurrent}
        className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/45 px-4 py-2.5 text-[13px] font-medium text-[var(--zeela-text)] transition-colors hover:border-[var(--zeela-accent)] hover:bg-[var(--zeela-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
      >
        <Plus className="h-4 w-4 text-[var(--zeela-accent)]" />
        <span>Add journal note</span>
      </button>
    </aside>
  );
};
