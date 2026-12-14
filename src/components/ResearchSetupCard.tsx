import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { SimulatedSetup } from '../types/zeela';
import { VisibleStudyState } from '../utils/replayEngine';

interface ResearchSetupCardProps {
  setup: SimulatedSetup;
  visibleState: VisibleStudyState;
  timeframe: 'H1' | '15m';
  studentMode?: boolean;
}

function fmt(val: number): string {
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const ResearchSetupCard: React.FC<ResearchSetupCardProps> = ({
  setup,
  visibleState,
  timeframe,
  studentMode = false,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!visibleState.setupVisible) {
    return (
      <section
        aria-label="Simulated Setup Reference"
        className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-4 py-3 text-[12px] text-[var(--zeela-text-secondary)] shadow-[var(--zeela-shadow)]"
      >
        <div className="flex items-center justify-between gap-3">
          <span>
            Simulated study example levels remain concealed until displacement confirms in replay.
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-[var(--zeela-text-muted)] whitespace-nowrap">
            <Lock className="h-3 w-3" />
            Execution locked OFF
          </span>
        </div>
      </section>
    );
  }

  const isBuy = setup.direction === 'BUY';
  const riskDist = Math.max(0.1, Math.abs(setup.entry - setup.stopLoss));
  const rewardDist = Math.max(0.1, Math.abs((setup.tp2 ?? setup.tp1) - setup.entry));
  const totalSpan = riskDist + rewardDist;
  const riskPct = Math.max(12, Math.min(45, (riskDist / totalSpan) * 100));

  return (
    <section
      aria-label="Simulated Setup Research Breakdown"
      className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-4 py-3.5 shadow-[var(--zeela-shadow)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
          {studentMode ? (
            <span className="font-mono-tabular font-semibold text-[var(--zeela-text-secondary)]">
              Study Example ({isBuy ? 'Bullish' : 'Bearish'} Case) · XAUUSD
            </span>
          ) : (
            <span
              className="font-mono-tabular font-semibold"
              style={{
                color: isBuy ? 'var(--zeela-mint)' : 'var(--zeela-coral)',
              }}
            >
              {isBuy ? '▲ BUY' : '▼ SELL'} XAUUSD
            </span>
          )}
          <span aria-hidden="true" className="text-[var(--zeela-text-muted)]">
            ·
          </span>
          <span className="font-mono-tabular text-[var(--zeela-text-secondary)]">
            {timeframe === 'H1' ? '1H' : '15m'} · {visibleState.setupStatus}
          </span>
          <span aria-hidden="true" className="text-[var(--zeela-text-muted)]">
            ·
          </span>
          <span className="text-[11.5px] text-[var(--zeela-text-muted)]">
            {studentMode
              ? 'Study example only · Not live advice'
              : 'Simulated example'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
            <Lock className="h-3 w-3" />
            Execution locked OFF
          </span>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--zeela-border)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--zeela-text-secondary)] transition-colors hover:border-[var(--zeela-border-strong)] hover:text-[var(--zeela-text)]"
          >
            <span>{expanded ? 'Hide sizing & costs' : 'Sizing & costs'}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Core Setup Figures */}
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-6">
        <div>
          <span className="block text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
            Entry
          </span>
          <span className="font-mono-tabular text-[13px] font-semibold text-[var(--zeela-text)]">
            {fmt(setup.entry)}
          </span>
        </div>
        <div>
          <span className="block text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
            Stop loss
          </span>
          <span
            className="font-mono-tabular text-[13px] font-semibold"
            style={{ color: 'var(--zeela-coral)' }}
          >
            {fmt(setup.stopLoss)}
          </span>
        </div>
        <div>
          <span className="block text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
            TP1
          </span>
          <span
            className="font-mono-tabular text-[13px] font-semibold"
            style={{ color: 'var(--zeela-mint)' }}
          >
            {fmt(setup.tp1)}
          </span>
        </div>
        {setup.tp2 !== undefined && (
          <div>
            <span className="block text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
              TP2
            </span>
            <span
              className="font-mono-tabular text-[13px] font-semibold"
              style={{ color: 'var(--zeela-mint)' }}
            >
              {fmt(setup.tp2)}
            </span>
          </div>
        )}
        <div>
          <span className="block text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
            Gross R
          </span>
          <span className="font-mono-tabular text-[13px] font-semibold text-[var(--zeela-text)]">
            {setup.grossR}
          </span>
        </div>
        <div>
          <span className="block text-[10.5px] uppercase tracking-wider text-[var(--zeela-text-muted)]">
            Estimated Net
          </span>
          <span className="font-mono-tabular text-[13px] font-semibold text-[var(--zeela-gold)]">
            {setup.estimatedNetUsd}
          </span>
        </div>
      </div>

      {/* Subtle R:R Visual Bar */}
      <div
        aria-hidden="true"
        className="mt-3 flex h-1 w-full overflow-hidden rounded-full bg-[var(--zeela-surface-elevated)]"
      >
        <div
          style={{
            width: `${riskPct}%`,
            backgroundColor: 'var(--zeela-coral)',
            opacity: 0.78,
          }}
        />
        <div
          style={{
            width: `${100 - riskPct}%`,
            backgroundColor: 'var(--zeela-mint)',
            opacity: 0.85,
          }}
        />
      </div>

      {/* Runner Rules */}
      <div className="mt-2.5 flex flex-col gap-1 text-[11.5px] text-[var(--zeela-text-secondary)]">
        <p>{setup.runnerA}</p>
        {expanded && (
          <>
            <p className="text-[var(--zeela-text-muted)]">{setup.runnerB}</p>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[var(--zeela-border)] pt-2.5 font-mono-tabular text-[11.5px] sm:grid-cols-5">
              <div>
                <span className="text-[var(--zeela-text-muted)]">Margin: </span>
                <span className="text-[var(--zeela-text)]">${setup.marginUsd}</span>
              </div>
              <div>
                <span className="text-[var(--zeela-text-muted)]">Leverage: </span>
                <span className="text-[var(--zeela-text)]">{setup.leverage}</span>
              </div>
              <div>
                <span className="text-[var(--zeela-text-muted)]">Size: </span>
                <span className="text-[var(--zeela-text)]">{setup.contractOz} oz</span>
              </div>
              <div>
                <span className="text-[var(--zeela-text-muted)]">Spread: </span>
                <span className="text-[var(--zeela-text)]">${setup.spreadCostUsd.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[var(--zeela-text-muted)]">Comm: </span>
                <span className="text-[var(--zeela-text)]">${setup.commissionUsd.toFixed(2)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
