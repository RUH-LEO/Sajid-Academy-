import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  FileEdit,
  Search,
} from 'lucide-react';
import { RuleStatus } from '../types/zeela';
import { ZEELA_RULEBOOK } from '../data/rulebook';
import { ARCHIVED_STUDIES } from '../data/studies';

interface RulebookViewProps {
  onOpenStudy: (studyId: string) => void;
}

export const RulebookView: React.FC<RulebookViewProps> = ({ onOpenStudy }) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | RuleStatus>('ALL');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    return {
      ALL: ZEELA_RULEBOOK.length,
      CONFIRMED: ZEELA_RULEBOOK.filter((r) => r.status === 'CONFIRMED').length,
      DRAFT: ZEELA_RULEBOOK.filter((r) => r.status === 'DRAFT').length,
      UNRESOLVED: ZEELA_RULEBOOK.filter((r) => r.status === 'UNRESOLVED').length,
    };
  }, []);

  const filtered = useMemo(() => {
    return ZEELA_RULEBOOK.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          r.code.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.sourceLabel.toLowerCase().includes(q) ||
          r.scope.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [statusFilter, query]);

  const studyMap = useMemo(
    () => new Map(ARCHIVED_STUDIES.map((s) => [s.id, s])),
    []
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 pb-24 md:pb-12">
      <div className="flex flex-col gap-4 border-b border-[var(--zeela-border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
            Sample · Not approved · Illustrative Reference Only
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
            Sample Rulebook (Not Sajid&apos;s Confirmed Rules)
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
            Illustrative demo rules demonstrating separation between CONFIRMED criteria, working DRAFT hypotheses, and UNRESOLVED edge cases. All bundled entries are Sample · Not approved and remain unverified pending teacher review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--zeela-text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search rules..."
              aria-label="Search rulebook entries"
              className="min-h-[38px] w-52 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] pl-9 pr-3 text-[13px] text-[var(--zeela-text)] placeholder:text-[var(--zeela-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter rules by verification status"
            className="inline-flex flex-wrap items-center rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-0.5"
          >
            {(['ALL', 'CONFIRMED', 'DRAFT', 'UNRESOLVED'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === status
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                    : 'text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
                }`}
              >
                {status === 'ALL' ? `All (${counts.ALL})` : `${status} (${counts[status]})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-6 py-12 text-center">
          <p className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            No rules match your current filter
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('ALL');
              setQuery('');
            }}
            className="mt-4 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[13px] font-medium text-white"
          >
            Show All Rules
          </button>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {filtered.map((rule) => {
            const statusIcon =
              rule.status === 'CONFIRMED' ? (
                <CheckCircle2
                  className="h-4 w-4"
                  style={{ color: 'var(--zeela-mint)' }}
                />
              ) : rule.status === 'DRAFT' ? (
                <FileEdit className="h-4 w-4 text-[var(--zeela-accent)]" />
              ) : (
                <AlertCircle className="h-4 w-4 text-[var(--zeela-gold)]" />
              );

            const statusColor =
              rule.status === 'CONFIRMED'
                ? 'var(--zeela-mint)'
                : rule.status === 'DRAFT'
                ? 'var(--zeela-accent)'
                : 'var(--zeela-gold)';

            return (
              <article
                key={rule.id}
                className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--zeela-text-secondary)]">
                    <span className="font-mono-tabular font-semibold text-[var(--zeela-gold)]">
                      {rule.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-[var(--zeela-gold)]">
                      Sample · Not approved
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{rule.sourceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{rule.scope}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">Updated {rule.updatedLisbon}</span>
                  </div>

                  <div
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold"
                    style={{ color: statusColor }}
                  >
                    {statusIcon}
                    <span className="font-mono-tabular tracking-wide">{rule.status} (Sample)</span>
                  </div>
                </div>

                <h2 className="mt-2 font-editorial text-2xl font-medium text-[var(--zeela-text)]">
                  {rule.title}
                </h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--zeela-text-secondary)]">
                  {rule.summary}
                </p>

                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {rule.criteria.map((c, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[var(--zeela-text)]"
                    >
                      <span className="font-mono-tabular mr-1.5 text-[var(--zeela-text-muted)]">
                        0{idx + 1}.
                      </span>
                      {c}
                    </li>
                  ))}
                </ul>

                {rule.unresolvedQuestion && (
                  <div className="mt-4 rounded-xl border border-[var(--zeela-gold)]/35 bg-[var(--zeela-gold-soft)] px-4 py-2.5 text-[12.5px] text-[var(--zeela-text)]">
                    <span className="font-semibold text-[var(--zeela-gold)]">
                      Open Question:{' '}
                    </span>
                    {rule.unresolvedQuestion}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--zeela-border)] pt-3">
                  <span className="text-[12px] text-[var(--zeela-text-secondary)]">
                    Linked studies:
                  </span>
                  {rule.linkedStudyIds.map((sid) => {
                    const st = studyMap.get(sid);
                    if (!st) return null;
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => onOpenStudy(sid)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/70 px-2.5 py-1 font-mono-tabular text-[12px] font-medium text-[var(--zeela-text)] transition-colors hover:border-[var(--zeela-accent)]"
                      >
                        <span>{st.code}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
