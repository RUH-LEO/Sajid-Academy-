import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ArchivedStudy,
  JournalEntry,
  JournalTag,
  Timeframe,
} from '../types/zeela';
import { formatLisbonTimestamp } from '../utils/replayEngine';

interface JournalViewProps {
  entries: JournalEntry[];
  studies: ArchivedStudy[];
  activeStudyId: string;
  activeTimeframe: Timeframe;
  activeReplayIndex: number;
  onAddEntry: (entry: Omit<JournalEntry, 'id' | 'createdAtMs' | 'updatedAtMs'>) => void;
  onUpdateEntry: (id: string, patch: Partial<JournalEntry>) => void;
  onDeleteEntry: (id: string) => void;
  onJumpToStudyMoment: (studyId: string, replayIndex: number, timeframe: Timeframe) => void;
}

const TAGS: JournalTag[] = [
  'Observation',
  'Hypothesis',
  'Execution Review',
  'Rule Check',
];

export const JournalView: React.FC<JournalViewProps> = ({
  entries,
  studies,
  activeStudyId,
  activeTimeframe,
  activeReplayIndex,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onJumpToStudyMoment,
}) => {
  const [studyId, setStudyId] = useState(activeStudyId);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState<JournalTag>('Observation');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [filterTag, setFilterTag] = useState<'ALL' | JournalTag>('ALL');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!editingId) {
      setStudyId(activeStudyId);
    }
  }, [activeStudyId, editingId]);

  const studyLookup = useMemo(
    () => new Map(studies.map((s) => [s.id, s])),
    [studies]
  );

  const selectedStudy = studyLookup.get(studyId) ?? studies[0];
  const anchorIndex =
    studyId === activeStudyId ? activeReplayIndex : Math.min(63, selectedStudy.candles15m.length - 1);
  const anchorCandle = selectedStudy.candles15m[anchorIndex];

  const filtered = useMemo(() => {
    return entries
      .filter((e) => {
        if (filterTag !== 'ALL' && e.tag !== filterTag) return false;
        if (bookmarkedOnly && !e.bookmarked) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            e.title.toLowerCase().includes(q) ||
            e.body.toLowerCase().includes(q) ||
            e.studyCode.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  }, [entries, filterTag, bookmarkedOnly, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || !cleanBody) {
      setErrorMsg('Please enter both a note headline and research observation.');
      return;
    }
    setErrorMsg('');
    const chosenStudy = studyLookup.get(studyId) ?? studies[0];

    if (editingId) {
      onUpdateEntry(editingId, {
        studyId: chosenStudy.id,
        studyCode: chosenStudy.code,
        title: cleanTitle,
        body: cleanBody,
        tag,
        updatedAtMs: Date.now(),
      });
      setEditingId(null);
    } else {
      onAddEntry({
        studyId: chosenStudy.id,
        studyCode: chosenStudy.code,
        title: cleanTitle,
        body: cleanBody,
        tag,
        timeframe: activeTimeframe,
        replay15mIndex: anchorIndex,
        bookmarked: false,
      });
    }
    setTitle('');
    setBody('');
  };

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setStudyId(entry.studyId);
    setTitle(entry.title);
    setBody(entry.body);
    setTag(entry.tag);
    setErrorMsg('');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 pb-24 md:pb-12">
      <div className="border-b border-[var(--zeela-border)] pb-6">
        <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
          Browser-Local Research Log
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
          Research Journal
        </h1>
        <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
          Record timestamped Lisbon observations anchored directly to your active study, timeframe, and replay candle. Saved only in this browser&apos;s local storage.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-editorial text-2xl font-medium text-[var(--zeela-text)]">
              {editingId ? 'Edit Research Entry' : 'New Research Note'}
            </h2>
            {!editingId && anchorCandle && (
              <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                {activeTimeframe === 'H1' ? '1H' : '15m'} · Bar {anchorIndex + 1} ·{' '}
                {formatLisbonTimestamp(anchorCandle.timestampMs, { includeDate: false })}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-3.5">
            <div>
              <label
                htmlFor="journal-study"
                className="block text-[12px] font-medium text-[var(--zeela-text-secondary)]"
              >
                Linked Study
              </label>
              <select
                id="journal-study"
                value={studyId}
                onChange={(e) => setStudyId(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-3 text-[13px] font-medium text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
              >
                {studies.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} · {s.shortSessionName} ({s.neutralTitle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="journal-tag"
                className="block text-[12px] font-medium text-[var(--zeela-text-secondary)]"
              >
                Classification
              </label>
              <select
                id="journal-tag"
                value={tag}
                onChange={(e) => setTag(e.target.value as JournalTag)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-3 text-[13px] font-medium text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
              >
                {TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="journal-title"
                className="block text-[12px] font-medium text-[var(--zeela-text-secondary)]"
              >
                Note Headline
              </label>
              <input
                id="journal-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Clean MSS body close below Asian equilibrium"
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-3 text-[13px] text-[var(--zeela-text)] placeholder:text-[var(--zeela-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
              />
            </div>

            <div>
              <label
                htmlFor="journal-body"
                className="block text-[12px] font-medium text-[var(--zeela-text-secondary)]"
              >
                Structural Observation
              </label>
              <textarea
                id="journal-body"
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Document liquidity behavior, candle wick geometry, and rule alignment..."
                className="mt-1 w-full rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] p-3 text-[13px] leading-relaxed text-[var(--zeela-text)] placeholder:text-[var(--zeela-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
              />
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="text-[12.5px] font-medium"
                style={{ color: 'var(--zeela-coral)' }}
              >
                {errorMsg}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                <span>{editingId ? 'Save Changes' : 'Save Journal Note'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle('');
                    setBody('');
                    setErrorMsg('');
                  }}
                  className="min-h-[42px] rounded-xl border border-[var(--zeela-border)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--zeela-text)]"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--zeela-text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notes..."
                aria-label="Search journal entries"
                className="min-h-[38px] w-48 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] pl-9 pr-3 text-[13px] text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter journal by tag"
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value as 'ALL' | JournalTag)}
                className="min-h-[38px] rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-3 text-[13px] font-medium text-[var(--zeela-text)]"
              >
                <option value="ALL">All Tags</option>
                {TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setBookmarkedOnly((v) => !v)}
                aria-pressed={bookmarkedOnly}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-[13px] font-medium transition-colors ${
                  bookmarkedOnly
                    ? 'border-[var(--zeela-gold)]/55 bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                    : 'border-[var(--zeela-border)] bg-[var(--zeela-surface)] text-[var(--zeela-text-secondary)]'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${bookmarkedOnly ? 'fill-current' : ''}`} />
                <span>Bookmarked</span>
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-6 py-12 text-center">
              <p className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                No journal entries found
              </p>
              <p className="mt-1 text-[13px] text-[var(--zeela-text-secondary)]">
                Log your first structural observation using the editor on the left.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4.5 shadow-[var(--zeela-shadow)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--zeela-text-secondary)]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular font-semibold text-[var(--zeela-gold)]">
                        {entry.studyCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.tag}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {entry.timeframe === 'H1' ? '1H' : '15m'} Bar {entry.replay15mIndex + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {formatLisbonTimestamp(entry.updatedAtMs)}
                      </span>
                      {entry.isSeedExample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[11.5px] text-[var(--zeela-text-muted)]">
                            Seeded example
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateEntry(entry.id, { bookmarked: !entry.bookmarked })
                        }
                        aria-label={`Bookmark note ${entry.title}`}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                          entry.bookmarked
                            ? 'text-[var(--zeela-gold)]'
                            : 'text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${entry.bookmarked ? 'fill-current' : ''}`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        aria-label={`Edit note ${entry.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={`Delete note ${entry.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-muted)] hover:text-[var(--zeela-coral)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-1.5 font-editorial text-xl font-medium text-[var(--zeela-text)]">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
                    {entry.body}
                  </p>

                  <div className="mt-3 flex justify-end border-t border-[var(--zeela-border)] pt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onJumpToStudyMoment(
                          entry.studyId,
                          entry.replay15mIndex,
                          entry.timeframe
                        )
                      }
                      className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--zeela-accent)] hover:underline"
                    >
                      <span>Open Candle in Workspace</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
