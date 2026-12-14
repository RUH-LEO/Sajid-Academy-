import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  PanelRightOpen,
} from 'lucide-react';
import {
  ActivityTab,
  ArchivedStudy,
  ChartDrawing,
  ChartLayoutMode,
  DisplayPreset,
  DrawingTool,
  InspectorTab,
  JournalEntry,
  LayerKey,
  LayerVisibility,
  ThemeMode,
  Timeframe,
} from '../types/zeela';
import {
  DEFAULT_REPLAY_INDEX,
  getVisibleStudyState,
  REPLAY_MIN_INDEX,
} from '../utils/replayEngine';
import { getChartPaneConfigs } from '../utils/layoutHelpers';
import { EtchedPanorama } from './EtchedPanorama';
import { ZeelaCandlestickChart } from './ZeelaCandlestickChart';
import { LayerControlsPanel } from './LayerControlsPanel';
import { InspectorTabsPanel } from './InspectorTabsPanel';
import { ActivityDrawer } from './ActivityDrawer';
import { ResearchSetupCard } from './ResearchSetupCard';

interface WorkspaceViewProps {
  studies: ArchivedStudy[];
  activeStudyId: string;
  onSelectStudy: (id: string) => void;
  studyCursors: Record<string, number>;
  timeframe: Timeframe;
  onSelectTimeframe: (tf: Timeframe) => void;
  replay15mIndex: number;
  onChangeReplayIndex: (idx: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  replaySpeed: 1 | 2 | 4;
  onCycleReplaySpeed: () => void;
  theme: ThemeMode;
  displayPreset: DisplayPreset;
  onSelectPreset: (preset: DisplayPreset) => void;
  layers: LayerVisibility;
  onToggleLayer: (key: LayerKey) => void;
  onResetLayers: () => void;
  showGrid: boolean;
  showCrosshair: boolean;
  bookmarks: string[];
  onToggleBookmark: (studyId: string) => void;
  onOpenRulebook: () => void;
  onCreateJournalAtCurrent: () => void;
  onOpenJournal: () => void;
  journalEntries: JournalEntry[];
  chartLayout: ChartLayoutMode;
  onSelectChartLayout: (layout: ChartLayoutMode) => void;
  inspectorTab: InspectorTab;
  onSelectInspectorTab: (tab: InspectorTab) => void;
  showInspector: boolean;
  onToggleInspector: (open: boolean) => void;
  activityOpen: boolean;
  onToggleActivityOpen: () => void;
  activityTab: ActivityTab;
  onSelectActivityTab: (tab: ActivityTab) => void;
  drawings: ChartDrawing[];
  onAddDrawing: (drawing: Omit<ChartDrawing, 'id' | 'createdAtMs'>) => void;
  onDeleteDrawing: (id: string) => void;
  onClearDrawingsForStudy: (studyId: string) => void;
  showProjectedScenario: boolean;
  onToggleProjectedScenario: () => void;
  studentMode?: boolean;
}

function renderSessionTitle(shortSessionName: string) {
  const parts = shortSessionName.trim().split(/\s+/);
  if (parts.length <= 1) {
    return <span>{shortSessionName}</span>;
  }
  const lastWord = parts.pop()!;
  return (
    <>
      <span>{parts.join(' ')} </span>
      <em className="font-normal italic text-[var(--zeela-gold)]">{lastWord}</em>
    </>
  );
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  studies,
  activeStudyId,
  onSelectStudy,
  studyCursors,
  timeframe,
  onSelectTimeframe,
  replay15mIndex,
  onChangeReplayIndex,
  isPlaying,
  onTogglePlay,
  replaySpeed,
  onCycleReplaySpeed,
  theme,
  displayPreset,
  onSelectPreset,
  layers,
  onToggleLayer,
  onResetLayers,
  showGrid,
  showCrosshair,
  bookmarks,
  onToggleBookmark,
  onOpenRulebook,
  onCreateJournalAtCurrent,
  onOpenJournal,
  journalEntries,
  chartLayout,
  onSelectChartLayout,
  inspectorTab,
  onSelectInspectorTab,
  showInspector,
  onToggleInspector,
  activityOpen,
  onToggleActivityOpen,
  activityTab,
  onSelectActivityTab,
  drawings,
  onAddDrawing,
  onDeleteDrawing,
  onClearDrawingsForStudy,
  showProjectedScenario,
  onToggleProjectedScenario,
  studentMode = false,
}) => {
  const [showLayers, setShowLayers] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<DrawingTool>('cursor');
  const [inspectorWidth, setInspectorWidth] = useState(338);
  const [isResizing, setIsResizing] = useState(false);
  const [selectedPointId, setSelectedPointId] = useState<'P1' | 'P2' | 'P3' | null>(
    null
  );
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const activeStudy = useMemo(
    () => studies.find((s) => s.id === activeStudyId) ?? studies[0],
    [studies, activeStudyId]
  );

  const visibleState = useMemo(
    () => getVisibleStudyState(activeStudy, timeframe, replay15mIndex),
    [activeStudy, timeframe, replay15mIndex]
  );

  const chartPanes = useMemo(
    () => getChartPaneConfigs(chartLayout, studies, activeStudy.id, timeframe),
    [chartLayout, studies, activeStudy.id, timeframe]
  );

  const paneStates = useMemo(
    () =>
      chartPanes.map((pane) => {
        const cursor =
          pane.study.id === activeStudy.id
            ? replay15mIndex
            : studyCursors[pane.study.id] ?? DEFAULT_REPLAY_INDEX;
        return {
          pane,
          cursor,
          state: getVisibleStudyState(pane.study, pane.timeframe, cursor),
        };
      }),
    [chartPanes, activeStudy.id, replay15mIndex, studyCursors]
  );

  // Reset selected point when switching studies
  useEffect(() => {
    setSelectedPointId(null);
  }, [activeStudyId]);

  useEffect(() => {
    if (!pickerOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [pickerOpen]);

  // Drag-to-resize right inspector on desktop
  useEffect(() => {
    if (!isResizing) return;
    const onMove = (e: PointerEvent) => {
      const next = Math.max(280, Math.min(440, window.innerWidth - e.clientX - 24));
      setInspectorWidth(next);
    };
    const onUp = () => setIsResizing(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isResizing]);

  const max15mIndex = activeStudy.candles15m.length - 1;
  const stepDelta = timeframe === 'H1' ? 4 : 1;
  const isBookmarked = bookmarks.includes(activeStudy.id);

  // Guarded keyboard shortcuts for replay, fullscreen escape, and menus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        target?.isContentEditable
      ) {
        if (e.key === 'Escape') {
          setPickerOpen(false);
          setMobileSheetOpen(false);
          if (isFullscreen) setIsFullscreen(false);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (pickerOpen) setPickerOpen(false);
        else if (mobileSheetOpen) setMobileSheetOpen(false);
        else if (isFullscreen) setIsFullscreen(false);
        else if (activeTool !== 'cursor') setActiveTool('cursor');
      } else if (e.key === ' ') {
        e.preventDefault();
        onTogglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeReplayIndex(Math.min(max15mIndex, replay15mIndex + stepDelta));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeReplayIndex(
          Math.max(REPLAY_MIN_INDEX, replay15mIndex - stepDelta)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTool,
    isFullscreen,
    mobileSheetOpen,
    pickerOpen,
    max15mIndex,
    onChangeReplayIndex,
    onTogglePlay,
    replay15mIndex,
    stepDelta,
  ]);

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-40 flex flex-col bg-[var(--zeela-bg)] p-3 sm:p-5'
          : 'flex min-h-[calc(100dvh-56px)] lg:h-[calc(100dvh-56px)] flex-col overflow-x-hidden'
      }
    >
      {/* Etched Panorama Header Band (auto-hidden in short mobile landscape & fullscreen) */}
      {!isFullscreen && (
        <section
          aria-label="Active Study Header"
          className="relative shrink-0 h-[104px] md:h-[clamp(86px,calc(22dvh-80px),142px)] overflow-visible [@media(max-height:480px)]:hidden"
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <EtchedPanorama mode={theme} />
          </div>

          <div className="relative z-20 mx-auto flex h-full max-w-[1680px] flex-col justify-center px-3.5 sm:px-5 lg:px-6">
            <div className="flex items-center gap-2 font-mono-tabular text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
              <span
                aria-hidden="true"
                className="inline-block h-px w-4 bg-[var(--zeela-gold)]/75"
              />
              <span>{activeStudy.code}</span>
              <span aria-hidden="true">/</span>
              <span>Simulated replay</span>
            </div>

            {/* Quiet Session Study Picker */}
            <div ref={pickerRef} className="relative mt-0.5 w-fit">
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={pickerOpen}
                aria-label={`Active study ${activeStudy.shortSessionName}, open study picker`}
                className="group inline-flex items-center gap-2 rounded-lg py-0.5 pr-1 text-left font-editorial text-[26px] sm:text-[32px] lg:text-[36px] font-medium leading-[1.08] tracking-tight text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
              >
                {renderSessionTitle(activeStudy.shortSessionName)}
                <ChevronDown
                  className={`h-4 w-4 sm:h-5 sm:w-5 text-[var(--zeela-text-secondary)] transition-transform duration-150 group-hover:text-[var(--zeela-text)] ${
                    pickerOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {pickerOpen && (
                <div
                  role="listbox"
                  aria-label="Select simulated study"
                  className="absolute left-0 top-full z-50 mt-2 w-[310px] sm:w-[360px] rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-1.5 shadow-[var(--zeela-shadow)]"
                >
                  {studies.map((s) => {
                    const selected = s.id === activeStudy.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onSelectStudy(s.id);
                          setPickerOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                          selected
                            ? 'bg-[var(--zeela-accent-soft)]'
                            : 'hover:bg-[var(--zeela-surface-elevated)]/70'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                              {s.code}
                            </span>
                            <span className="truncate text-[13px] font-semibold text-[var(--zeela-text)]">
                              {s.shortSessionName}
                            </span>
                          </div>
                          <div className="truncate text-[11px] text-[var(--zeela-text-secondary)]">
                            {s.neutralTitle}
                          </div>
                        </div>
                        {selected && (
                          <Check className="h-4 w-4 shrink-0 text-[var(--zeela-accent)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Lisbon Date & Replay Time */}
            <div className="mt-0.5 flex items-center gap-3 text-[12px] text-[var(--zeela-text-secondary)]">
              <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                <Calendar className="h-3.5 w-3.5 text-[var(--zeela-text-muted)]" />
                <span>{visibleState.lisbonDate}</span>
              </span>
              <span aria-hidden="true" className="text-[var(--zeela-text-muted)]">
                ·
              </span>
              <span
                data-testid="lisbon-replay-time"
                className="inline-flex items-center gap-1.5 font-mono-tabular"
              >
                <Clock className="h-3.5 w-3.5 text-[var(--zeela-text-muted)]" />
                <span>{visibleState.lisbonTime} Lisbon</span>
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Main Workstation Shell */}
      <div
        className={`mx-auto flex w-full max-w-[1680px] flex-1 min-h-0 flex-col gap-2.5 px-3 sm:px-5 lg:px-6 ${
          isFullscreen ? 'pb-0' : 'pb-[72px] md:pb-3 pt-1'
        }`}
      >
        {/* Collapsible Layers / Display Presets Drawer */}
        {showLayers && (
          <div className="shrink-0">
            <LayerControlsPanel
              theme={theme}
              displayPreset={displayPreset}
              layers={layers}
              onSelectPreset={onSelectPreset}
              onToggleLayer={onToggleLayer}
              onResetLayers={onResetLayers}
              onClose={() => setShowLayers(false)}
            />
          </div>
        )}

        {/* Chart Area (Single, Dual, or Quad) + Resizable Right Inspector */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:gap-0">
          {/* Dominant Chart + Activity Drawer Column */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
            <div
              className={
                chartLayout === '1'
                  ? 'flex min-h-[360px] sm:min-h-[420px] lg:min-h-0 flex-1 flex-col'
                  : chartLayout === '2'
                  ? 'grid min-h-[540px] lg:min-h-0 flex-1 grid-cols-1 gap-2.5 xl:grid-cols-2'
                  : 'grid min-h-[640px] lg:min-h-0 flex-1 grid-cols-1 gap-2.5 md:grid-cols-2'
              }
            >
              {paneStates.map(({ pane, cursor, state }) => {
                const isPrimary = pane.isPrimary;
                return (
                  <div
                    key={pane.paneId}
                    className={`flex min-h-[260px] lg:min-h-0 flex-col ${
                      chartLayout === '1' ? 'flex-1' : ''
                    }`}
                  >
                    <ZeelaCandlestickChart
                      visibleState={state}
                      simulatedSetup={pane.study.simulatedSetup}
                      displayPreset={displayPreset}
                      timeframe={isPrimary ? timeframe : pane.timeframe}
                      onSelectTimeframe={
                        isPrimary ? onSelectTimeframe : () => undefined
                      }
                      theme={theme}
                      layers={layers}
                      showGrid={showGrid}
                      showCrosshair={showCrosshair}
                      isFullscreen={isFullscreen}
                      onToggleFullscreen={() => setIsFullscreen((v) => !v)}
                      showLayers={showLayers}
                      onToggleLayers={() => setShowLayers((v) => !v)}
                      isBookmarked={bookmarks.includes(pane.study.id)}
                      onToggleBookmark={() => onToggleBookmark(pane.study.id)}
                      studyCode={pane.study.code}
                      studyLabel={pane.study.shortSessionName}
                      selectedPointId={isPrimary ? selectedPointId : null}
                      onSelectPoint={(id) => {
                        if (isPrimary) setSelectedPointId(id);
                      }}
                      replay15mIndex={cursor}
                      max15mIndex={pane.study.candles15m.length - 1}
                      onChangeReplayIndex={onChangeReplayIndex}
                      isPlaying={isPlaying}
                      onTogglePlay={onTogglePlay}
                      replaySpeed={replaySpeed}
                      onCycleReplaySpeed={onCycleReplaySpeed}
                      chartLayout={chartLayout}
                      onSelectChartLayout={onSelectChartLayout}
                      activeTool={isPrimary ? activeTool : 'cursor'}
                      onSelectTool={isPrimary ? setActiveTool : undefined}
                      drawings={drawings}
                      onAddDrawing={isPrimary ? onAddDrawing : undefined}
                      onClearDrawings={
                        isPrimary
                          ? () => onClearDrawingsForStudy(activeStudy.id)
                          : undefined
                      }
                      showProjectedScenario={showProjectedScenario}
                      onToggleProjectedScenario={onToggleProjectedScenario}
                      studyId={pane.study.id}
                      compactPane={!isPrimary}
                      paneTitle={pane.label}
                      isFocusedPane={isPrimary}
                      studentMode={studentMode}
                      onFocusPane={
                        !isPrimary
                          ? () => {
                              if (pane.study.id !== activeStudy.id) {
                                onSelectStudy(pane.study.id);
                              } else {
                                onSelectTimeframe(pane.timeframe);
                              }
                            }
                          : undefined
                      }
                    />
                  </div>
                );
              })}
            </div>

            {/* Inline Simulated Setup Card when Research Detail preset is active */}
            {displayPreset === 'research' &&
              chartLayout === '1' &&
              !isFullscreen &&
              !(activityOpen && activityTab === 'setup') && (
                <div className="shrink-0">
                  <ResearchSetupCard
                    setup={activeStudy.simulatedSetup}
                    visibleState={visibleState}
                    timeframe={timeframe}
                    studentMode={studentMode}
                  />
                </div>
              )}

            {/* Collapsible Bottom Activity Drawer */}
            {!isFullscreen && (
              <ActivityDrawer
                open={activityOpen}
                onToggleOpen={onToggleActivityOpen}
                activeTab={activityTab}
                onSelectTab={onSelectActivityTab}
                study={activeStudy}
                visibleState={visibleState}
                timeframe={timeframe}
                drawings={drawings}
                onDeleteDrawing={onDeleteDrawing}
                onClearDrawings={() => onClearDrawingsForStudy(activeStudy.id)}
                journalEntries={journalEntries}
                onJumpToCandle={(idx) => onChangeReplayIndex(idx)}
                onOpenJournal={onOpenJournal}
              />
            )}
          </div>

          {/* Desktop Resizable Right Inspector */}
          {!isFullscreen && (
            <>
              {showInspector ? (
                <>
                  {/* Drag Resize Handle (lg+) */}
                  <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize right inspector panel"
                    aria-valuemin={280}
                    aria-valuemax={440}
                    aria-valuenow={inspectorWidth}
                    tabIndex={0}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setIsResizing(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowLeft') {
                        setInspectorWidth((w) => Math.min(440, w + 16));
                      } else if (e.key === 'ArrowRight') {
                        setInspectorWidth((w) => Math.max(280, w - 16));
                      }
                    }}
                    title="Drag to resize inspector"
                    className="hidden lg:flex w-3 shrink-0 cursor-col-resize items-center justify-center group focus-visible:outline-none"
                  >
                    <span
                      className={`h-10 w-1 rounded-full transition-colors ${
                        isResizing
                          ? 'bg-[var(--zeela-accent-solid)]'
                          : 'bg-[var(--zeela-border)] group-hover:bg-[var(--zeela-accent)]'
                      }`}
                    />
                  </div>

                  <div
                    className="hidden lg:flex shrink-0 min-h-0 flex-col"
                    style={{ width: `${inspectorWidth}px` }}
                  >
                    <InspectorTabsPanel
                      activeTab={inspectorTab}
                      onSelectTab={onSelectInspectorTab}
                      studies={studies}
                      activeStudy={activeStudy}
                      studyCursors={studyCursors}
                      bookmarks={bookmarks}
                      onToggleBookmark={onToggleBookmark}
                      onSelectStudy={onSelectStudy}
                      visibleState={visibleState}
                      timeframe={timeframe}
                      selectedPointId={selectedPointId}
                      onSelectPoint={(id) => setSelectedPointId(id)}
                      onJumpToCandle={(idx) => onChangeReplayIndex(idx)}
                      onOpenRulebook={onOpenRulebook}
                      onCreateJournalAtCurrent={onCreateJournalAtCurrent}
                      onCollapse={() => onToggleInspector(false)}
                    />
                  </div>
                </>
              ) : (
                <div className="hidden lg:flex shrink-0 items-start pl-3">
                  <button
                    type="button"
                    onClick={() => onToggleInspector(true)}
                    title="Open inspector panel"
                    aria-label="Open Inspector Panel"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] text-[var(--zeela-text-secondary)] shadow-[var(--zeela-shadow)] transition-colors hover:border-[var(--zeela-border-strong)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
                  >
                    <PanelRightOpen className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Narrow Screen / Mobile Inspector Sheet Trigger Bar */}
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-4 py-3 text-left shadow-[var(--zeela-shadow)] lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
              >
                <span className="font-editorial text-[19px] font-medium text-[var(--zeela-text)]">
                  Structure map & watchlist
                </span>
                <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--zeela-text-secondary)]">
                  <span>
                    {visibleState.visiblePoints.length} of {activeStudy.points.length} revealed
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Narrow Screen Bottom Sheet Drawer for Inspector Tabs */}
      {mobileSheetOpen && !isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Structure map and watchlist drawer"
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-[2px] lg:hidden"
        >
          <div
            className="flex-1"
            onClick={() => setMobileSheetOpen(false)}
            aria-hidden="true"
          />
          <div className="flex max-h-[82dvh] flex-col overflow-hidden rounded-t-2xl border-t border-[var(--zeela-border)] bg-[var(--zeela-surface)] shadow-2xl">
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <span
                aria-hidden="true"
                className="h-1 w-10 rounded-full bg-[var(--zeela-border-strong)]"
              />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <InspectorTabsPanel
                activeTab={inspectorTab}
                onSelectTab={onSelectInspectorTab}
                studies={studies}
                activeStudy={activeStudy}
                studyCursors={studyCursors}
                bookmarks={bookmarks}
                onToggleBookmark={onToggleBookmark}
                onSelectStudy={(id) => {
                  onSelectStudy(id);
                  setMobileSheetOpen(false);
                }}
                visibleState={visibleState}
                timeframe={timeframe}
                selectedPointId={selectedPointId}
                onSelectPoint={(id) => setSelectedPointId(id)}
                onJumpToCandle={(idx) => {
                  onChangeReplayIndex(idx);
                  setMobileSheetOpen(false);
                }}
                onOpenRulebook={() => {
                  setMobileSheetOpen(false);
                  onOpenRulebook();
                }}
                onCreateJournalAtCurrent={() => {
                  setMobileSheetOpen(false);
                  onCreateJournalAtCurrent();
                }}
                onCollapse={() => setMobileSheetOpen(false)}
                isMobileSheet
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
