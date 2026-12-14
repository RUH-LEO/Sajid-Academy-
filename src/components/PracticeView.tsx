import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  Lock,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  ArchivedStudy,
  CalibrationQueueItem,
  ChartDrawing,
  LayerVisibility,
  PracticeAttempt,
  PracticeExercise,
  ThemeMode,
  Timeframe,
  TwinChartPair,
  TwinLabSubmission,
} from '../types/zeela';
import { getVisibleStudyState, REPLAY_MIN_INDEX } from '../utils/replayEngine';
import {
  getExerciseVisibleContext,
  gradeBlindExercise,
} from '../utils/academyEngine';
import { ZeelaCandlestickChart } from './ZeelaCandlestickChart';
import { AnalysisPanel } from './AnalysisPanel';
import { TwinChartLab } from './TwinChartLab';

interface PracticeViewProps {
  exercise: PracticeExercise;
  study: ArchivedStudy;
  theme: ThemeMode;
  layers: LayerVisibility;
  showGrid: boolean;
  showCrosshair: boolean;
  isBookmarked: boolean;
  onToggleBookmark: (studyId: string) => void;
  drawings: ChartDrawing[];
  onAddDrawing: (d: Omit<ChartDrawing, 'id' | 'createdAtMs'>) => void;
  onClearDrawingsForStudy: (studyId: string) => void;
  onSaveAttempt: (attempt: PracticeAttempt) => void;
  onOpenProgress: () => void;
  onOpenRulebook: () => void;
  onOpenJournal: () => void;
  twinPairs: TwinChartPair[];
  twinSubmissions: Record<string, TwinLabSubmission>;
  calibrationQueue: CalibrationQueueItem[];
  onSaveTwinSubmission: (submission: TwinLabSubmission) => void;
  onResetTwinSubmission: (pairId: string) => void;
  onChallengeToCalibration: (item: CalibrationQueueItem) => void;
  pilotModeOverride?: React.ReactNode;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  exercise,
  study,
  theme,
  layers,
  showGrid,
  showCrosshair,
  isBookmarked,
  onToggleBookmark,
  drawings,
  onAddDrawing,
  onClearDrawingsForStudy,
  onSaveAttempt,
  onOpenProgress,
  onOpenRulebook,
  onOpenJournal,
  twinPairs,
  twinSubmissions,
  calibrationQueue,
  onSaveTwinSubmission,
  onResetTwinSubmission,
  onChallengeToCalibration,
  pilotModeOverride,
}) => {
  const [practiceTab, setPracticeTab] = useState<'blind48' | 'advanced-lab'>('blind48');
  const [timeframe, setTimeframe] = useState<Timeframe>('15m');
  const [requestedCursor, setRequestedCursor] = useState<number>(
    exercise.cutoff15mIndex
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>(
    {}
  );
  const [markedPriceInput, setMarkedPriceInput] = useState<string>('2645.10');
  const [submittedAttempt, setSubmittedAttempt] =
    useState<PracticeAttempt | null>(null);
  const [selectedPointId, setSelectedPointId] = useState<'P1' | 'P2' | 'P3' | null>('P2');

  const submitted = submittedAttempt !== null;
  const ctx = getExerciseVisibleContext(exercise, submitted, requestedCursor);
  const max15mIndex = study.candles15m.length - 1;

  const visibleState = useMemo(
    () => getVisibleStudyState(study, timeframe, ctx.effectiveCursor15m),
    [study, timeframe, ctx.effectiveCursor15m]
  );

  const allQuestionsAnswered = exercise.questions.every(
    (q) => Boolean(selectedAnswers[q.id])
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number.parseFloat(markedPriceInput);
    const attempt = gradeBlindExercise(
      exercise,
      selectedAnswers,
      Number.isFinite(parsedPrice) ? parsedPrice : null
    );
    setSubmittedAttempt(attempt);
    setRequestedCursor(49); // Jump to P3 bar after submission so student sees result
    setSelectedPointId('P3');
    onSaveAttempt(attempt);
  };

  const handleResetExercise = () => {
    setSubmittedAttempt(null);
    setSelectedAnswers({});
    setRequestedCursor(exercise.cutoff15mIndex);
    setSelectedPointId('P2');
  };

  if (pilotModeOverride) {
    return (
      <div className="mx-auto max-w-[1460px] px-3.5 sm:px-5 lg:px-6 pt-5 pb-24 md:pb-10">
        {pilotModeOverride}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1460px] px-3.5 sm:px-5 lg:px-6 pt-5 pb-24 md:pb-10">
      {/* Practice Mode Switcher (Bar 48 Blind Exercise | Practice -> Advanced Lab) */}
      <div
        role="tablist"
        aria-label="Practice workspace modes"
        className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-2.5 shadow-[var(--zeela-shadow)]"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={practiceTab === 'blind48'}
            onClick={() => setPracticeTab('blind48')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold transition-colors ${
              practiceTab === 'blind48'
                ? 'bg-[var(--zeela-accent-solid)] text-white'
                : 'border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>Bar 48 Blind Exercise</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={practiceTab === 'advanced-lab'}
            onClick={() => setPracticeTab('advanced-lab')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold transition-colors ${
              practiceTab === 'advanced-lab'
                ? 'border border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                : 'border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            <span>Advanced Lab · Twin Charts</span>
          </button>
        </div>

        <span className="px-2 font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
          Sample · Not approved · Reasoning only
        </span>
      </div>

      {practiceTab === 'advanced-lab' ? (
        <TwinChartLab
          pairs={twinPairs}
          theme={theme}
          layers={layers}
          showGrid={showGrid}
          showCrosshair={showCrosshair}
          savedSubmissions={twinSubmissions}
          calibrationQueue={calibrationQueue}
          onSaveSubmission={onSaveTwinSubmission}
          onResetSubmission={onResetTwinSubmission}
          onChallengeToCalibration={onChallengeToCalibration}
        />
      ) : (
        <>
          {/* Header */}
          <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-gold)]/45 bg-[var(--zeela-gold-soft)] px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-gold)]">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  <span>Blind-Marking Exercise</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2.5 py-0.5 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                  {ctx.cutoffEnforced ? (
                    <>
                      <Lock className="h-3 w-3 text-[var(--zeela-gold)]" />
                      <span>Cutoff enforced at Bar {exercise.cutoff15mIndex + 1}</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="h-3 w-3 text-[var(--zeela-mint)]" />
                      <span>Submitted · Future candles &amp; demo key unlocked</span>
                    </>
                  )}
                </span>
              </div>

              {submitted && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetExercise}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-border)] px-3 py-1.5 text-[12px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-border-strong)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retry Blind</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenProgress}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-1.5 text-[12px] font-semibold text-white"
                  >
                    <span>View Progress</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <h1 className="mt-2 font-editorial text-2xl sm:text-3xl font-medium text-[var(--zeela-text)] text-balance">
              {exercise.title}
            </h1>
            <p className="mt-1.5 text-[13px] text-[var(--zeela-text-secondary)]">
              {exercise.instructions}
            </p>
            <p
              dir="rtl"
              lang="ur"
              className="mt-1 text-right text-[13.5px] text-[var(--zeela-text-secondary)]"
            >
              {exercise.instructionsUr}
            </p>
          </section>

          {/* Chart + Cutoff-Isolated Inspector + Blind Quiz Form */}
          <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7 flex flex-col gap-4">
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
            isFullscreen={false}
            onToggleFullscreen={() => {}}
            showLayers={false}
            onToggleLayers={() => {}}
            isBookmarked={isBookmarked}
            onToggleBookmark={() => onToggleBookmark(study.id)}
            studyCode={study.code}
            studyLabel="Blind Practice Cutoff"
            selectedPointId={selectedPointId}
            onSelectPoint={setSelectedPointId}
            replay15mIndex={ctx.effectiveCursor15m}
            max15mIndex={max15mIndex}
            maxAllowed15mIndex={
              ctx.cutoffEnforced ? exercise.cutoff15mIndex : undefined
            }
            cutoffNotice={
              ctx.cutoffEnforced
                ? `Cutoff locked at Bar ${exercise.cutoff15mIndex + 1} (future P3 & outcomes hidden)`
                : undefined
            }
            onChangeReplayIndex={(idx) => {
              const upper = ctx.cutoffEnforced
                ? exercise.cutoff15mIndex
                : max15mIndex;
              setRequestedCursor(
                Math.max(REPLAY_MIN_INDEX, Math.min(upper, idx))
              );
            }}
            isPlaying={false}
            onTogglePlay={() => {}}
            replaySpeed={1}
            onCycleReplaySpeed={() => {}}
            drawings={drawings.filter((d) => d.studyId === study.id)}
            onAddDrawing={onAddDrawing}
            onClearDrawings={() => onClearDrawingsForStudy(study.id)}
            studyId={study.id}
            studentMode
          />

          <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] overflow-hidden shadow-[var(--zeela-shadow)]">
            <AnalysisPanel
              study={study}
              visibleState={visibleState}
              timeframe={timeframe}
              selectedPointId={selectedPointId}
              onSelectPoint={setSelectedPointId}
              onJumpToCandle={(idx) => {
                const upper = ctx.cutoffEnforced
                  ? exercise.cutoff15mIndex
                  : max15mIndex;
                setRequestedCursor(
                  Math.max(REPLAY_MIN_INDEX, Math.min(upper, idx))
                );
              }}
              onOpenRulebook={onOpenRulebook}
              onCreateJournalAtCurrent={onOpenJournal}
              embedded
              defaultWhyOpen
            />
          </div>
        </div>

        {/* Blind Questions & Grading */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--zeela-border)] pb-3">
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                Blind Marking Worksheet
              </h2>
              <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                {ctx.answerKeyUnlocked ? 'Key Unlocked (Demo)' : 'Key Locked'}
              </span>
            </div>

            {!ctx.answerKeyUnlocked ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--zeela-gold)]/35 bg-[var(--zeela-gold-soft)]/50 p-3 text-[12px] text-[var(--zeela-text)]">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-gold)]" />
                <span>
                  Future bars past Bar {exercise.cutoff15mIndex + 1}, P3 label, and answer keys are
                  withheld until submission. (Demo fixture note: production apps must gate real answer keys on the server.)
                </span>
              </div>
            ) : (
              submittedAttempt && (
                <div className="mt-3 rounded-xl border border-[var(--zeela-mint)]/45 bg-[var(--zeela-mint)]/10 p-3.5 text-[12.5px]">
                  <div className="flex items-center justify-between gap-2 font-semibold text-[var(--zeela-text)]">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[var(--zeela-mint)]" />
                      Score: {submittedAttempt.score} / {submittedAttempt.totalQuestions}
                    </span>
                    <span className="font-mono-tabular text-[11.5px]">
                      P3 Zone:{' '}
                      {submittedAttempt.zoneAccurate
                        ? 'Inside 2643.40–2646.90'
                        : 'Outside target band'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-[var(--zeela-text-secondary)]">
                    Demo-only synthetic key unlocked. Replay slider can now inspect Bar 50 (P3) and outcome bars.
                  </p>
                </div>
              )
            )}

            {/* Blind P3 Zone Estimate */}
            <div className="mt-4 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 p-3.5">
              <label
                htmlFor="p3-price-mark"
                className="block text-[12px] font-semibold text-[var(--zeela-text)]"
              >
                Your Blind P3 Retest Price Estimate (XAUUSD)
              </label>
              <p className="mt-0.5 text-[11.5px] text-[var(--zeela-text-secondary)]">
                Inspect Bars 1–48 and enter where price should test inside the bearish structure before continuing.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  id="p3-price-mark"
                  type="number"
                  step="0.10"
                  disabled={submitted}
                  value={markedPriceInput}
                  onChange={(e) => setMarkedPriceInput(e.target.value)}
                  className="w-36 rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface)] px-3 py-1.5 font-mono-tabular text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none disabled:opacity-70"
                />
                {!submitted && (
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {['2645.10', '2646.50', '2652.00'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setMarkedPriceInput(preset)}
                        className="rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-2 py-1 font-mono-tabular text-[var(--zeela-text-secondary)] hover:border-[var(--zeela-accent)]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {ctx.answerKeyUnlocked && (
                <div className="mt-2 font-mono-tabular text-[11.5px] text-[var(--zeela-gold)]">
                  Target zone (Demo key): {exercise.targetPriceZone.label}
                </div>
              )}
            </div>

            {/* Questions */}
            <div className="mt-4 flex flex-col gap-4">
              {exercise.questions.map((q, qIndex) => {
                const chosen = selectedAnswers[q.id];
                const isCorrect = chosen === q.correctOptionId;

                return (
                  <fieldset
                    key={q.id}
                    className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/35 p-3.5"
                  >
                    <legend className="px-1 text-[12.5px] font-semibold text-[var(--zeela-text)]">
                      {qIndex + 1}. {q.prompt}
                    </legend>
                    <p
                      dir="rtl"
                      lang="ur"
                      className="mt-1 text-right text-[12.5px] text-[var(--zeela-text-secondary)]"
                    >
                      {q.promptUr}
                    </p>

                    <div className="mt-2.5 flex flex-col gap-1.5">
                      {q.options.map((opt) => {
                        const checked = chosen === opt.id;
                        const revealCorrect =
                          ctx.answerKeyUnlocked && opt.id === q.correctOptionId;

                        return (
                          <label
                            key={opt.id}
                            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-[12px] transition-colors ${
                              revealCorrect
                                ? 'border-[var(--zeela-mint)] bg-[var(--zeela-mint)]/10 text-[var(--zeela-text)]'
                                : checked
                                ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)] text-[var(--zeela-text)]'
                                : 'border-[var(--zeela-border)] bg-[var(--zeela-surface)] text-[var(--zeela-text-secondary)]'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              value={opt.id}
                              disabled={submitted}
                              checked={checked}
                              onChange={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt.id,
                                }))
                              }
                              className="mt-0.5 accent-[var(--zeela-accent-solid)]"
                            />
                            <div>
                              <div className="font-medium text-[var(--zeela-text)]">
                                {opt.label}
                              </div>
                              {opt.barHint && (
                                <div className="text-[11px] text-[var(--zeela-text-muted)]">
                                  {opt.barHint}
                                </div>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>

                    {ctx.answerKeyUnlocked && (
                      <div className="mt-2.5 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-2.5 text-[11.5px]">
                        <div
                          className="inline-flex items-center gap-1 font-semibold"
                          style={{
                            color: isCorrect
                              ? 'var(--zeela-mint)'
                              : 'var(--zeela-coral)',
                          }}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <AlertCircle className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {isCorrect ? 'Correct' : 'Review Answer Key (Demo)'}
                          </span>
                        </div>
                        <p className="mt-1 text-[var(--zeela-text-secondary)]">
                          {q.explanationEn}
                        </p>
                        <p
                          dir="rtl"
                          lang="ur"
                          className="mt-1 text-right text-[12.5px] text-[var(--zeela-text-secondary)]"
                        >
                          {q.explanationUr}
                        </p>
                      </div>
                    )}
                  </fieldset>
                );
              })}
            </div>

            {!submitted && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[11.5px] text-[var(--zeela-text-muted)]">
                  Answer all 3 checks to unlock demo explanations
                </span>
                <button
                  type="submit"
                  disabled={!allQuestionsAnswered}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[12.5px] font-semibold text-white disabled:opacity-45"
                >
                  <span>Submit Blind Answers &amp; Unlock Key</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
