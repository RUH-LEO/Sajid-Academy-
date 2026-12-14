import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  ListChecks,
  NotebookPen,
  PencilRuler,
  Sliders,
  Trash2,
} from 'lucide-react';
import {
  ActivityTab,
  ArchivedStudy,
  ChartDrawing,
  JournalEntry,
  Timeframe,
} from '../types/zeela';
import { formatLisbonShortTime, VisibleStudyState } from '../utils/replayEngine';
import { ResearchSetupCard } from './ResearchSetupCard';
import { EmptyState } from './ui/States';

interface ActivityDrawerProps {
  open: boolean;
  onToggleOpen: () => void;
  activeTab: ActivityTab;
  onSelectTab: (tab: ActivityTab) => void;
  study: ArchivedStudy;
  visibleState: VisibleStudyState;
  timeframe: Timeframe;
  drawings: ChartDrawing[];
  onDeleteDrawing: (id: string) => void;
  onClearDrawings: () => void;
  journalEntries: JournalEntry[];
  onJumpToCandle: (idx: number) => void;
  onOpenJournal: () => void;
}

export const ActivityDrawer: React.FC<ActivityDrawerProps> = ({
  open,
  onToggleOpen,
  activeTab,
  onSelectTab,
  study,
  visibleState,
  timeframe,
  drawings,
  onDeleteDrawing,
  onClearDrawings,
  journalEntries,
  onJumpToCandle,
  onOpenJournal,
}) => {
  const studyDrawings = drawings.filter((d) => d.studyId === study.id);
  const studyNotes = journalEntries.filter((n) => n.studyId === study.id);

  const tabs: Array<{
    id: ActivityTab;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'events',
      label: 'Replay Events',
      count: visibleState.visibleMarkings.length,
      icon: ListChecks,
    },
    { id: 'setup', label: 'Setup & Risk', icon: Sliders },
    {
      id: 'drawings',
      label: 'Drawings',
      count: studyDrawings.length,
      icon: PencilRuler,
    },
    { id: 'notes', label: 'Notes', count: studyNotes.length, icon: NotebookPen },
  ];

  return (
    <section
      aria-label="Workspace Activity Drawer"
      className="shrink-0 overflow-hidden rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] shadow-[var(--zeela-shadow)]"
    >
      {/* Compact Header Strip (always visible, ~36px) */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = open && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onSelectTab(tab.id);
                  if (!open) onToggleOpen();
                }}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  active
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] font-semibold'
                    : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          aria-label={open ? 'Collapse activity drawer' : 'Expand activity drawer'}
          className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11.5px] font-medium text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] whitespace-nowrap shrink-0"
        >
          <span className="hidden sm:inline">{open ? 'Hide drawer' : 'Activity'}</span>
          {open ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Expanded Body */}
      {open && (
        <div className="max-h-[210px] overflow-y-auto border-t border-[var(--zeela-border)] p-3 sm:p-4">
          {activeTab === 'setup' && (
            <ResearchSetupCard
              setup={study.simulatedSetup}
              visibleState={visibleState}
              timeframe={timeframe}
            />
          )}

          {activeTab === 'events' && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {visibleState.visibleMarkings.map((m) => {
                const c = study.candles15m[m.reveal15mIndex];
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onJumpToCandle(m.reveal15mIndex)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 px-3 py-2 text-left transition-colors hover:border-[var(--zeela-border-strong)]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[12px] font-semibold text-[var(--zeela-text)]">
                        {m.label}
                      </div>
                      <div className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                        {c ? formatLisbonShortTime(c.timestampMs) : '--:--'} · Bar{' '}
                        {m.reveal15mIndex + 1}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[11.5px] font-medium text-[var(--zeela-accent)] shrink-0">
                      {m.price.toFixed(2)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'drawings' && (
            <div>
              {studyDrawings.length === 0 ? (
                <EmptyState
                  title="No custom drawings on this chart"
                  description="Pick Trendline, Price Level, Study Zone, or Text Tag from the left chart toolbar to annotate levels."
                />
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[12px] text-[var(--zeela-text-secondary)]">
                    <span>
                      {studyDrawings.length} annotation
                      {studyDrawings.length === 1 ? '' : 's'} on {study.code}
                    </span>
                    <button
                      type="button"
                      onClick={onClearDrawings}
                      className="text-[11.5px] font-medium text-[var(--zeela-coral)] hover:underline"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {studyDrawings.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[12px] font-semibold capitalize text-[var(--zeela-text)]">
                            {d.tool === 'hline' ? 'Price Level' : d.tool}{' '}
                            {d.label ? `· ${d.label}` : ''}
                          </div>
                          <div className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                            {d.p1.price.toFixed(2)}
                            {d.p2 ? ` -> ${d.p2.price.toFixed(2)}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteDrawing(d.id)}
                          aria-label={`Remove ${d.tool} drawing`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--zeela-text-muted)] hover:text-[var(--zeela-coral)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'notes' && (
            <div>
              {studyNotes.length === 0 ? (
                <EmptyState
                  title={`No journal notes for ${study.code}`}
                  description="Capture replay hypotheses or structural checks anchored to any candle."
                  actionLabel="Open Journal"
                  onAction={onOpenJournal}
                />
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {studyNotes.map((note) => (
                    <div
                      key={note.id}
                      className="flex flex-col justify-between rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--zeela-text-secondary)]">
                          <span className="font-semibold text-[var(--zeela-gold)]">
                            {note.tag}
                          </span>
                          <span className="font-mono-tabular">
                            Bar {note.replay15mIndex + 1}
                          </span>
                        </div>
                        <div className="mt-1 text-[12.5px] font-semibold text-[var(--zeela-text)]">
                          {note.title}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11.5px] text-[var(--zeela-text-secondary)]">
                          {note.body}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-end gap-3 text-[11.5px] font-medium text-[var(--zeela-accent)]">
                        <button
                          type="button"
                          onClick={() => onJumpToCandle(note.replay15mIndex)}
                          className="hover:underline"
                        >
                          Jump to bar
                        </button>
                        <button
                          type="button"
                          onClick={onOpenJournal}
                          className="hover:underline"
                        >
                          Edit in Journal
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
