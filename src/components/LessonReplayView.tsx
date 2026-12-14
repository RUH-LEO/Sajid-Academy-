import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Info,
} from 'lucide-react';
import {
  AcademyDemoState,
  AcademyLesson,
  ArchivedStudy,
  ChartDrawing,
  LayerKey,
  LayerVisibility,
  ThemeMode,
  Timeframe,
} from '../types/zeela';
import { getVisibleStudyState, REPLAY_MIN_INDEX } from '../utils/replayEngine';
import { ZeelaCandlestickChart } from './ZeelaCandlestickChart';
import { AnalysisPanel } from './AnalysisPanel';
import { ResearchSetupCard } from './ResearchSetupCard';
import { UrduBoardTutor } from './UrduBoardTutor';
import { LayerControlsPanel } from './LayerControlsPanel';

interface LessonReplayViewProps {
  lesson: AcademyLesson;
  study: ArchivedStudy;
  academyState: AcademyDemoState;
  theme: ThemeMode;
  layers: LayerVisibility;
  onToggleLayer: (key: LayerKey) => void;
  onResetLayers: () => void;
  showGrid: boolean;
  showCrosshair: boolean;
  isBookmarked: boolean;
  onToggleBookmark: (studyId: string) => void;
  drawings: ChartDrawing[];
  onAddDrawing: (d: Omit<ChartDrawing, 'id' | 'createdAtMs'>) => void;
  onClearDrawingsForStudy: (studyId: string) => void;
  onMarkTutorStepCompleted: (stepId: string) => void;
  onToggleLessonCompleted: (lessonId: string) => void;
  onToggleVoicePreview: (enabled: boolean) => void;
  onOpenPractice: (lessonId: string) => void;
  onOpenRulebook: () => void;
  onOpenJournal: () => void;
  reducedMotion?: boolean;
}

export const LessonReplayView: React.FC<LessonReplayViewProps> = ({
  lesson,
  study,
  academyState,
  theme,
  layers,
  onToggleLayer,
  onResetLayers,
  showGrid,
  showCrosshair,
  isBookmarked,
  onToggleBookmark,
  drawings,
  onAddDrawing,
  onClearDrawingsForStudy,
  onMarkTutorStepCompleted,
  onToggleLessonCompleted,
  onToggleVoicePreview,
  onOpenPractice,
  onOpenRulebook,
  onOpenJournal,
  reducedMotion = false,
}) => {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [timeframe, setTimeframe] = useState<Timeframe>('15m');
  const [replay15mIndex, setReplay15mIndex] = useState<number>(
    lesson.tutorSteps[0]?.replay15mIndex ?? 20
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState<1 | 2 | 4>(1);
  const [showLayers, setShowLayers] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedPointId, setSelectedPointId] = useState<'P1' | 'P2' | 'P3' | null>('P1');

  const max15mIndex = study.candles15m.length - 1;
  const visibleState = useMemo(
    () => getVisibleStudyState(study, timeframe, replay15mIndex),
    [study, timeframe, replay15mIndex]
  );

  // Sync chart cursor when tutor step changes
  const handleSelectStep = (idx: number) => {
    setIsPlaying(false);
    setActiveStepIdx(idx);
    const step = lesson.tutorSteps[idx];
    if (step) {
      setReplay15mIndex(Math.min(max15mIndex, step.replay15mIndex));
      if (step.boardHighlightNode === 'P1') setSelectedPointId('P1');
      if (step.boardHighlightNode === 'P2') setSelectedPointId('P2');
      if (step.boardHighlightNode === 'P3') setSelectedPointId('P3');
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    const step = timeframe === 'H1' ? 4 : 1;
    const ms = replaySpeed === 4 ? 180 : replaySpeed === 2 ? 340 : 620;
    const timer = window.setInterval(() => {
      setReplay15mIndex((curr) => {
        if (curr >= max15mIndex) {
          setIsPlaying(false);
          return curr;
        }
        return Math.min(max15mIndex, curr + step);
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [isPlaying, max15mIndex, timeframe, replaySpeed]);

  const isCompleted = academyState.completedLessonIds.includes(lesson.id);

  return (
    <div className="mx-auto max-w-[1460px] px-3.5 sm:px-5 lg:px-6 pt-5 pb-24 md:pb-10">
      {/* Lesson Header & Intro */}
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tabular text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
              {lesson.code}
            </span>
            <span className="rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2 py-0.5 font-mono-tabular text-[10.5px] font-medium text-[var(--zeela-text-secondary)]">
              {lesson.statusLabel}
            </span>
            <span className="rounded-md border border-[var(--zeela-border)] px-2 py-0.5 font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
              {lesson.sourceReference}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleLessonCompleted(lesson.id)}
              aria-pressed={isCompleted}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap shrink-0 ${
                isCompleted
                  ? 'border-[var(--zeela-mint)] bg-[var(--zeela-mint)]/10 text-[var(--zeela-mint)]'
                  : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenPractice(lesson.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-1.5 text-[12px] font-semibold text-white whitespace-nowrap shrink-0"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Start Blind Practice</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <h1 className="mt-2 font-editorial text-2xl sm:text-3xl font-medium text-[var(--zeela-text)] text-balance">
          {lesson.title}
        </h1>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 p-3 text-[12.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-gold)]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Lesson Introduction (English)</span>
            </div>
            {lesson.introNote}
          </div>
          <div
            dir="rtl"
            lang="ur"
            className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 p-3 text-right text-[13.5px] leading-relaxed text-[var(--zeela-text-secondary)]"
          >
            <div className="mb-1 text-[11px] font-semibold text-[var(--zeela-gold)]">
              سبق کا خلاصہ (اردو)
            </div>
            {lesson.introNoteUr}
          </div>
        </div>

        {/* Step-by-step P1/P2/P3 walkthrough chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
            <Clock className="h-3.5 w-3.5" />
            Walkthrough:
          </span>
          {lesson.tutorSteps.map((st, idx) => {
            const active = idx === activeStepIdx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleSelectStep(idx)}
                className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  active
                    ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)] font-semibold'
                    : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
                }`}
              >
                {st.stepNumber}. {st.boardHighlightNode} (Bar {st.replay15mIndex + 1})
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Chart + Structure Inspector */}
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8 flex flex-col gap-3">
          {showLayers && (
            <LayerControlsPanel
              theme={theme}
              displayPreset="structure"
              onSelectPreset={() => {}}
              layers={layers}
              onToggleLayer={onToggleLayer}
              onResetLayers={onResetLayers}
              onClose={() => setShowLayers(false)}
            />
          )}

          <ZeelaCandlestickChart
            visibleState={visibleState}
            simulatedSetup={study.simulatedSetup}
            displayPreset="structure"
            timeframe={timeframe}
            onSelectTimeframe={setTimeframe}
            theme={theme}
            layers={layers}
            showGrid={showGrid}
            showCrosshair={showCrosshair}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => setIsFullscreen((f) => !f)}
            showLayers={showLayers}
            onToggleLayers={() => setShowLayers((s) => !s)}
            isBookmarked={isBookmarked}
            onToggleBookmark={() => onToggleBookmark(study.id)}
            studyCode={study.code}
            studyLabel={`${lesson.code} · Sample Lesson`}
            selectedPointId={selectedPointId}
            onSelectPoint={setSelectedPointId}
            replay15mIndex={replay15mIndex}
            max15mIndex={max15mIndex}
            onChangeReplayIndex={(idx) => {
              setIsPlaying(false);
              setReplay15mIndex(Math.max(REPLAY_MIN_INDEX, Math.min(max15mIndex, idx)));
            }}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            replaySpeed={replaySpeed}
            onCycleReplaySpeed={() =>
              setReplaySpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))
            }
            drawings={drawings.filter((d) => d.studyId === study.id)}
            onAddDrawing={onAddDrawing}
            onClearDrawings={() => onClearDrawingsForStudy(study.id)}
            studyId={study.id}
            studentMode
          />

          <div className="flex items-start gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-3.5 py-2.5 text-[12px] text-[var(--zeela-text-secondary)]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--zeela-gold)]" />
            <span>
              Tip: Switch between <strong className="text-[var(--zeela-text)]">15m</strong> and{' '}
              <strong className="text-[var(--zeela-text)]">1H</strong> above the chart to observe how an unfinished
              H1 candle renders as a dashed <strong className="text-[var(--zeela-gold)]">H1 forming (partial)</strong> bar—never a confirmed close.
            </span>
          </div>

          <ResearchSetupCard
            setup={study.simulatedSetup}
            visibleState={visibleState}
            timeframe={timeframe}
            studentMode
          />
        </div>

        <div className="xl:col-span-4 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] overflow-hidden shadow-[var(--zeela-shadow)]">
          <AnalysisPanel
            study={study}
            visibleState={visibleState}
            timeframe={timeframe}
            selectedPointId={selectedPointId}
            onSelectPoint={setSelectedPointId}
            onJumpToCandle={(idx) => {
              setIsPlaying(false);
              setReplay15mIndex(Math.max(REPLAY_MIN_INDEX, Math.min(max15mIndex, idx)));
            }}
            onOpenRulebook={onOpenRulebook}
            onCreateJournalAtCurrent={onOpenJournal}
            embedded
            defaultWhyOpen
          />
        </div>
      </div>

      {/* Urdu Board Tutor */}
      <div className="mt-5">
        <UrduBoardTutor
          steps={lesson.tutorSteps}
          activeStepIndex={activeStepIdx}
          onSelectStepIndex={handleSelectStep}
          completedStepIds={academyState.completedTutorStepIds}
          onMarkStepCompleted={onMarkTutorStepCompleted}
          currentReplay15mIndex={replay15mIndex}
          preferredLanguage={academyState.preferredLanguage}
          voicePreviewEnabled={academyState.voicePreviewEnabled}
          onToggleVoicePreview={onToggleVoicePreview}
          reducedMotion={reducedMotion}
        />
      </div>
    </div>
  );
};
