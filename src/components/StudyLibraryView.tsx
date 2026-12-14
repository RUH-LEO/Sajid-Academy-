import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Search } from 'lucide-react';
import { ArchivedStudy, ThemeMode } from '../types/zeela';
import { THEME_PALETTES } from '../styles/tokens';
import { buildVisibleCandles, map15mToTimeframeIndex } from '../utils/replayEngine';

interface StudyLibraryViewProps {
  studies: ArchivedStudy[];
  theme: ThemeMode;
  activeStudyId: string;
  studyCursors: Record<string, number>;
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  onOpenStudy: (id: string) => void;
}

const MiniStudyChart: React.FC<{ study: ArchivedStudy; theme: ThemeMode }> = ({
  study,
  theme,
}) => {
  const palette = THEME_PALETTES[theme];
  const h1 = useMemo(
    () => buildVisibleCandles(study.candles15m, 'H1', study.candles15m.length - 1),
    [study]
  );

  const w = 320;
  const h = 112;
  const padX = 10;
  const padY = 12;

  let minP = Infinity;
  let maxP = -Infinity;
  for (const c of h1) {
    if (c.low < minP) minP = c.low;
    if (c.high > maxP) maxP = c.high;
  }
  const span = Math.max(2, maxP - minP);
  const toY = (p: number) => padY + ((maxP - p) / span) * (h - padY * 2);
  const stepX = (w - padX * 2) / Math.max(1, h1.length);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-28 w-full rounded-xl border border-[var(--zeela-border)]"
      style={{ backgroundColor: palette.surfaceElevated }}
      role="img"
      aria-label={`Theme-aware H1 candlestick preview for ${study.code}`}
    >
      <line x1="0" y1={h * 0.33} x2={w} y2={h * 0.33} stroke={palette.grid} />
      <line x1="0" y1={h * 0.66} x2={w} y2={h * 0.66} stroke={palette.grid} />

      {h1.map((c, idx) => {
        const x = padX + idx * stepX + stepX / 2;
        const isBull = c.close >= c.open;
        const color = isBull ? palette.bullCandle : palette.bearCandle;
        const yHigh = toY(c.high);
        const yLow = toY(c.low);
        const yTop = toY(Math.max(c.open, c.close));
        const yBot = toY(Math.min(c.open, c.close));
        return (
          <g key={c.index}>
            <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={color} strokeWidth="1" />
            <rect
              x={x - Math.max(2, stepX * 0.28)}
              y={yTop}
              width={Math.max(3, stepX * 0.56)}
              height={Math.max(1.5, yBot - yTop)}
              fill={color}
              rx="0.5"
            />
          </g>
        );
      })}

      {study.points.map((pt) => {
        const h1Idx = map15mToTimeframeIndex(pt.candle15mIndex, 'H1');
        const x = padX + h1Idx * stepX + stepX / 2;
        const y = toY(pt.price);
        return (
          <circle
            key={pt.id}
            cx={x}
            cy={y}
            r="3.2"
            fill={palette.pointBg}
            stroke={palette.gold}
            strokeWidth="1.4"
          />
        );
      })}
    </svg>
  );
};

export const StudyLibraryView: React.FC<StudyLibraryViewProps> = ({
  studies,
  theme,
  activeStudyId,
  studyCursors,
  bookmarks,
  onToggleBookmark,
  onOpenStudy,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'BOOKMARKED' | 'Bullish' | 'Bearish'>(
    'ALL'
  );
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return studies.filter((s) => {
      if (filter === 'BOOKMARKED' && !bookmarks.includes(s.id)) return false;
      if (filter === 'Bullish' && s.bias !== 'Bullish') return false;
      if (filter === 'Bearish' && s.bias !== 'Bearish') return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          s.title.toLowerCase().includes(q) ||
          s.shortSessionName.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.session.toLowerCase().includes(q) ||
          s.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [studies, bookmarks, filter, query]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 pb-24 md:pb-12">
      <div className="flex flex-col gap-4 border-b border-[var(--zeela-border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
            Simulated XAUUSD Demo Sessions
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
            Study Library
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
            Six synthetic XAUUSD replay demonstrations with synchronized 1H and 15m candle histories, P1–P3 structure maps, and seasonal Lisbon timestamps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--zeela-text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search studies..."
              aria-label="Search simulated studies"
              className="min-h-[38px] w-56 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] pl-9 pr-3 text-[13px] text-[var(--zeela-text)] placeholder:text-[var(--zeela-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter Studies"
            className="inline-flex items-center rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-0.5"
          >
            {(
              [
                { id: 'ALL', label: `All (${studies.length})` },
                { id: 'BOOKMARKED', label: `Bookmarked (${bookmarks.length})` },
                { id: 'Bullish', label: 'Bullish' },
                { id: 'Bearish', label: 'Bearish' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={filter === tab.id}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                    : 'text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-6 py-14 text-center">
          <p className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            No studies match your filter
          </p>
          <p className="mt-1 text-[13px] text-[var(--zeela-text-secondary)]">
            Clear your search or switch back to all six simulated sessions.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('ALL');
              setQuery('');
            }}
            className="mt-4 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[13px] font-medium text-white hover:opacity-90"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((study) => {
            const isBookmarked = bookmarks.includes(study.id);
            const savedCursor = studyCursors[study.id];
            const isActive = study.id === activeStudyId;
            return (
              <article
                key={study.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--zeela-text-secondary)]">
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-mono-tabular font-semibold text-[var(--zeela-gold)]">
                        {study.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{study.session}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{study.dateLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(study.id)}
                      aria-pressed={isBookmarked}
                      aria-label={
                        isBookmarked
                          ? `Remove bookmark for ${study.code}`
                          : `Bookmark ${study.code}`
                      }
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        isBookmarked
                          ? 'border-[var(--zeela-gold)]/50 bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                          : 'border-[var(--zeela-border)] text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>

                  <h2 className="mt-2 font-editorial text-[21px] font-medium leading-snug text-[var(--zeela-text)]">
                    {study.title}
                  </h2>

                  <div className="mt-3">
                    <MiniStudyChart study={study} theme={theme} />
                  </div>

                  <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-[var(--zeela-text-secondary)]">
                    {study.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--zeela-border)] pt-3.5">
                  <div className="flex items-center gap-2 text-[12px]">
                    <span
                      className="font-semibold"
                      style={{
                        color:
                          study.bias === 'Bullish'
                            ? 'var(--zeela-mint)'
                            : 'var(--zeela-coral)',
                      }}
                    >
                      {study.bias === 'Bullish' ? '▲ Bullish' : '▼ Bearish'}
                    </span>
                    <span aria-hidden="true" className="text-[var(--zeela-text-muted)]">
                      ·
                    </span>
                    <span className="font-mono-tabular text-[var(--zeela-text-secondary)]">
                      Simulated · 96 bars
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenStudy(study.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    <span>
                      {isActive || savedCursor !== undefined
                        ? `Resume (${(savedCursor ?? 63) + 1}/96)`
                        : 'Open Replay'}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
