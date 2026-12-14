import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Crosshair,
  FlaskConical,
  HelpCircle,
  Lock,
  MessageSquareWarning,
  RotateCcw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import {
  CalibrationQueueItem,
  ChartDrawing,
  LayerVisibility,
  ThemeMode,
  TwinChartPair,
  TwinLabSubmission,
  TwinVerdict,
} from '../types/zeela';
import {
  createCalibrationItem,
  getTwinPairVisibleContext,
  gradeTwinChartSubmission,
} from '../utils/academyEngine';
import { ZeelaCandlestickChart } from './ZeelaCandlestickChart';

interface TwinChartLabProps {
  pairs: TwinChartPair[];
  theme: ThemeMode;
  layers: LayerVisibility;
  showGrid: boolean;
  showCrosshair: boolean;
  savedSubmissions: Record<string, TwinLabSubmission>;
  calibrationQueue: CalibrationQueueItem[];
  onSaveSubmission: (submission: TwinLabSubmission) => void;
  onResetSubmission?: (pairId: string) => void;
  onChallengeToCalibration: (item: CalibrationQueueItem) => void;
}

const VERDICT_OPTIONS: Array<{
  value: TwinVerdict;
  labelEn: string;
  labelUr: string;
}> = [
  { value: 'Confirmed', labelEn: 'Confirmed', labelUr: 'تصدیق شدہ' },
  { value: 'Wait', labelEn: 'Wait', labelUr: 'انتظار کریں' },
  { value: 'Invalid', labelEn: 'Invalid', labelUr: 'منسوخ / غلط' },
];

export const TwinChartLab: React.FC<TwinChartLabProps> = ({
  pairs,
  theme,
  layers,
  showGrid,
  showCrosshair,
  savedSubmissions,
  calibrationQueue,
  onSaveSubmission,
  onResetSubmission,
  onChallengeToCalibration,
}) => {
  const [selectedPairId, setSelectedPairId] = useState<string>(pairs[0].id);
  const pair = useMemo(
    () => pairs.find((p) => p.id === selectedPairId) ?? pairs[0],
    [pairs, selectedPairId]
  );

  // Per-pair draft form state keyed by pairId so switching pairs preserves work cleanly
  const [verdictDrafts, setVerdictDrafts] = useState<Record<string, TwinVerdict>>({});
  const [candleDrafts, setCandleDrafts] = useState<Record<string, number>>({});
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [explanationDrafts, setExplanationDrafts] = useState<Record<string, string>>({});
  const [challengeNotes, setChallengeNotes] = useState<Record<string, string>>({});
  const [challengedNotice, setChallengedNotice] = useState<Record<string, string>>({});

  const submission = savedSubmissions[pair.id] ?? null;
  const submitted = submission !== null;

  const ctx = useMemo(
    () => getTwinPairVisibleContext(pair, submitted),
    [pair, submitted]
  );

  const currentVerdict: TwinVerdict | null =
    submission?.verdict ?? verdictDrafts[pair.id] ?? null;
  const currentDecidingBarIndex: number =
    submission?.decidingBarIndex ??
    candleDrafts[pair.id] ??
    pair.candidateBars[pair.candidateBars.length - 1];
  const currentPriceString: string =
    submission?.markedPrice !== null && submission?.markedPrice !== undefined
      ? submission.markedPrice.toFixed(2)
      : priceDrafts[pair.id] ?? pair.quickPricePresets[1].toFixed(2);
  const currentExplanation: string =
    submission?.explanation ?? explanationDrafts[pair.id] ?? '';

  const parsedMarkedPrice = Number.parseFloat(currentPriceString);
  const liveDrawingsA: ChartDrawing[] = useMemo(() => {
    if (!Number.isFinite(parsedMarkedPrice)) return [];
    return [
      {
        id: `twin-mark-a-${pair.id}`,
        studyId: pair.chartA.study.id,
        timeframe: pair.timeframe,
        tool: 'hline',
        p1: { tfIndex: pair.decisionBarIndex, price: parsedMarkedPrice },
        label: 'YOUR MARK',
        color: '#D4A853',
        createdAtMs: 0,
      },
    ];
  }, [parsedMarkedPrice, pair]);

  const liveDrawingsB: ChartDrawing[] = useMemo(() => {
    if (!Number.isFinite(parsedMarkedPrice)) return [];
    return [
      {
        id: `twin-mark-b-${pair.id}`,
        studyId: pair.chartB.study.id,
        timeframe: pair.timeframe,
        tool: 'hline',
        p1: { tfIndex: pair.decisionBarIndex, price: parsedMarkedPrice },
        label: 'YOUR MARK',
        color: '#D4A853',
        createdAtMs: 0,
      },
    ];
  }, [parsedMarkedPrice, pair]);

  const pairQueueCount = useMemo(
    () => calibrationQueue.filter((item) => item.pairId === pair.id).length,
    [calibrationQueue, pair.id]
  );

  const canSubmit =
    !submitted &&
    currentVerdict !== null &&
    currentExplanation.trim().length >= 8;

  const handleSelectPair = (pairId: string) => {
    setSelectedPairId(pairId);
  };

  const handleQuickChartMark = (price: number, tfIndex: number) => {
    if (submitted) return;
    setPriceDrafts((prev) => ({ ...prev, [pair.id]: price.toFixed(2) }));
    if (pair.candidateBars.includes(tfIndex)) {
      setCandleDrafts((prev) => ({ ...prev, [pair.id]: tfIndex }));
    }
  };

  const handleSubmit = (unresolvedEscalation: boolean) => {
    if (!currentVerdict || currentExplanation.trim().length < 8) return;
    const result = gradeTwinChartSubmission(pair, {
      verdict: currentVerdict,
      decidingBarIndex: currentDecidingBarIndex,
      markedPrice: Number.isFinite(parsedMarkedPrice) ? parsedMarkedPrice : null,
      explanation: currentExplanation,
      unresolvedEscalation,
    });
    onSaveSubmission(result);

    if (unresolvedEscalation) {
      const calItem = createCalibrationItem(
        pair,
        result,
        'Student flagged interpretation as unresolved before calibration.'
      );
      onChallengeToCalibration(calItem);
      setChallengedNotice((prev) => ({
        ...prev,
        [pair.id]:
          'Sent to Sajid in Teacher Studio → Calibration Queue (not scored wrong).',
      }));
    }
  };

  const handleChallengeSample = () => {
    if (!submission) return;
    const reason =
      (challengeNotes[pair.id] ?? '').trim() ||
      'Student requested teacher calibration on this sample interpretation.';
    const calItem = createCalibrationItem(pair, submission, reason);
    onChallengeToCalibration(calItem);
    setChallengeNotes((prev) => ({ ...prev, [pair.id]: '' }));
    setChallengedNotice((prev) => ({
      ...prev,
      [pair.id]:
        'Challenged sample answer saved to Teacher Studio → Calibration Queue with original rubric intact.',
    }));
  };

  const handleResetPair = () => {
    setVerdictDrafts((prev) => {
      const next = { ...prev };
      delete next[pair.id];
      return next;
    });
    setExplanationDrafts((prev) => ({ ...prev, [pair.id]: '' }));
    setChallengedNotice((prev) => {
      const next = { ...prev };
      delete next[pair.id];
      return next;
    });
    onResetSubmission?.(pair.id);
  };

  const candleA = pair.chartA.study.candles15m[pair.decisionBarIndex];
  const candleB = pair.chartB.study.candles15m[pair.decisionBarIndex];

  return (
    <div className="mt-4 space-y-4">
      {/* Lab Intro + Pair Selector */}
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-gold)]/50 bg-[var(--zeela-gold-soft)] px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-gold)]">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Advanced Lab · Twin Chart Lab</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-coral)]/45 bg-[var(--zeela-coral)]/10 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-coral)]">
              Sample · Not approved
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2.5 py-0.5 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
              {ctx.cutoffEnforced ? (
                <>
                  <Lock className="h-3 w-3 text-[var(--zeela-gold)]" />
                  <span>
                    Frozen at Bar {pair.decisionBarIndex + 1} · Future bars &amp; sample answer hidden
                  </span>
                </>
              ) : (
                <>
                  <Unlock className="h-3 w-3 text-[var(--zeela-mint)]" />
                  <span>Submitted · Chart reasoning review unlocked</span>
                </>
              )}
            </span>
          </div>

          <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
            Graded on chart reasoning only · No PnL scoring
          </span>
        </div>

        {/* 3 Synthetic Pair Tabs */}
        <div
          role="tablist"
          aria-label="Twin Chart Pairs"
          className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3"
        >
          {pairs.map((item) => {
            const isActive = item.id === pair.id;
            const sub = savedSubmissions[item.id];
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectPair(item.id)}
                className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors ${
                  isActive
                    ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)]/60 text-[var(--zeela-text)]'
                    : 'border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 text-[var(--zeela-text-secondary)] hover:border-[var(--zeela-border-strong)]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                    {item.code} · Bar {item.decisionBarIndex + 1} Cutoff
                  </span>
                  {sub ? (
                    <span
                      className="font-mono-tabular text-[10.5px] font-semibold"
                      style={{
                        color:
                          sub.status === 'unresolved_sent_to_sajid'
                            ? 'var(--zeela-gold)'
                            : sub.verdictMatched
                            ? 'var(--zeela-mint)'
                            : 'var(--zeela-coral)',
                      }}
                    >
                      {sub.status === 'unresolved_sent_to_sajid'
                        ? 'Sent to Sajid'
                        : sub.verdict}
                    </span>
                  ) : (
                    <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                      Sample · Not approved
                    </span>
                  )}
                </div>
                <div className="text-[12.5px] font-semibold text-[var(--zeela-text)]">
                  {item.titleEn}
                </div>
                <div
                  dir="rtl"
                  lang="ur"
                  className="w-full text-right text-[12px] text-[var(--zeela-text-secondary)]"
                >
                  {item.titleUr}
                </div>
              </button>
            );
          })}
        </div>

        {/* Controlled Feature Difference Strip */}
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 p-3.5 lg:grid-cols-2">
          <div>
            <div className="font-mono-tabular text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-gold)]">
              One Controlled Difference · {pair.code}
            </div>
            <p className="mt-1 text-[12.5px] text-[var(--zeela-text)]">
              {pair.controlledFeatureEn}
            </p>
          </div>
          <div dir="rtl" lang="ur" className="text-right">
            <div className="text-[11px] font-semibold text-[var(--zeela-gold)]">
              واحد متعین تبدیلی
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--zeela-text)]">
              {pair.controlledFeatureUr}
            </p>
          </div>
        </div>
      </section>

      {/* Side-by-Side Frozen Twin Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[
          {
            side: pair.chartA,
            visible: ctx.visibleA,
            candle: candleA,
            drawings: liveDrawingsA,
          },
          {
            side: pair.chartB,
            visible: ctx.visibleB,
            candle: candleB,
            drawings: liveDrawingsB,
          },
        ].map(({ side, visible, candle, drawings }) => {
          const isPromptFocus = pair.sampleAnswer.targetChart === side.side;
          return (
            <div
              key={side.study.id}
              data-testid={`twin-chart-${side.side.toLowerCase()}`}
              className={`flex flex-col rounded-2xl border bg-[var(--zeela-surface)] p-3 shadow-[var(--zeela-shadow)] ${
                isPromptFocus
                  ? 'border-[var(--zeela-gold)]/70'
                  : 'border-[var(--zeela-border)]'
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--zeela-gold)]">
                      {side.labelEn}
                    </span>
                    {isPromptFocus && (
                      <span className="rounded border border-[var(--zeela-accent)]/50 bg-[var(--zeela-accent-soft)] px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[var(--zeela-text)]">
                        Decision Target
                      </span>
                    )}
                  </div>
                  <div
                    dir="rtl"
                    lang="ur"
                    className="mt-0.5 text-right text-[12px] text-[var(--zeela-text-secondary)]"
                  >
                    {side.labelUr}
                  </div>
                </div>
                <div className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                  Bar {pair.decisionBarIndex + 1} Close:{' '}
                  <strong className="text-[var(--zeela-text)]">
                    {candle.close.toFixed(2)}
                  </strong>
                </div>
              </div>

              <div className="min-h-[270px] sm:min-h-[300px] flex flex-col">
                <ZeelaCandlestickChart
                  visibleState={visible}
                  simulatedSetup={side.study.simulatedSetup}
                  displayPreset="minimal"
                  timeframe={pair.timeframe}
                  onSelectTimeframe={() => {}}
                  theme={theme}
                  layers={{
                    ...layers,
                    signals: false,
                    tpSl: false,
                    points: false,
                    breaker: false,
                    fvg: false,
                  }}
                  showGrid={showGrid}
                  showCrosshair={showCrosshair}
                  isFullscreen={false}
                  onToggleFullscreen={() => {}}
                  showLayers={false}
                  onToggleLayers={() => {}}
                  isBookmarked={false}
                  onToggleBookmark={() => {}}
                  studyCode={`${pair.code}-${side.side}`}
                  paneTitle={side.labelEn}
                  selectedPointId={null}
                  onSelectPoint={() => {}}
                  replay15mIndex={ctx.effectiveCursor15m}
                  max15mIndex={ctx.effectiveCursor15m}
                  maxAllowed15mIndex={pair.decisionBarIndex}
                  onChangeReplayIndex={() => {}}
                  isPlaying={false}
                  onTogglePlay={() => {}}
                  replaySpeed={1}
                  onCycleReplaySpeed={() => {}}
                  drawings={drawings}
                  studyId={side.study.id}
                  compactPane
                  isFocusedPane={isPromptFocus}
                  studentMode
                  onQuickChartMark={(pt) =>
                    handleQuickChartMark(pt.price, pt.tfIndex)
                  }
                />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                <span>
                  Frozen OHLC Bar {pair.decisionBarIndex + 1}: O {candle.open.toFixed(2)} · H{' '}
                  {candle.high.toFixed(2)} · L {candle.low.toFixed(2)} · C{' '}
                  {candle.close.toFixed(2)}
                </span>
                {!submitted && (
                  <span className="inline-flex items-center gap-1 text-[var(--zeela-gold)]">
                    <Crosshair className="h-3 w-3" />
                    <span>Click chart to mark price</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reasoning Submission Form OR Post-Submission Review */}
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)]">
        <div className="grid grid-cols-1 gap-3 border-b border-[var(--zeela-border)] pb-4 lg:grid-cols-2">
          <div>
            <div className="font-mono-tabular text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-gold)]">
              Student Decision Prompt · Sample · Not approved
            </div>
            <h2 className="mt-1 font-editorial text-xl font-medium text-[var(--zeela-text)]">
              {pair.questionPromptEn}
            </h2>
          </div>
          <div dir="rtl" lang="ur" className="text-right">
            <div className="text-[11px] font-semibold text-[var(--zeela-gold)]">
              طالب علم کے لیے سوال
            </div>
            <p className="mt-1 text-[14px] leading-relaxed text-[var(--zeela-text)]">
              {pair.questionPromptUr}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Inputs: Price Mark + Verdict + Deciding Candle */}
          <div className="space-y-4 lg:col-span-6">
            {/* 1. Chart Mark Level */}
            <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3.5">
              <label
                htmlFor="twin-price-mark"
                className="block text-[12px] font-semibold text-[var(--zeela-text)]"
              >
                1. Marked Price Level (click either chart or enter price)
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  id="twin-price-mark"
                  type="number"
                  step="0.10"
                  disabled={submitted}
                  value={currentPriceString}
                  onChange={(e) =>
                    setPriceDrafts((prev) => ({
                      ...prev,
                      [pair.id]: e.target.value,
                    }))
                  }
                  className="w-36 rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface)] px-3 py-1.5 font-mono-tabular text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none disabled:opacity-70"
                />
                {!submitted && (
                  <div className="flex flex-wrap gap-1.5">
                    {pair.quickPricePresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [pair.id]: preset.toFixed(2),
                          }))
                        }
                        className="rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-2.5 py-1 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)] hover:border-[var(--zeela-gold)]"
                      >
                        {preset.toFixed(2)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 2. Verdict: Confirmed / Wait / Invalid */}
            <fieldset className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3.5">
              <legend className="px-1 text-[12px] font-semibold text-[var(--zeela-text)]">
                2. Select Verdict (Confirmed / Wait / Invalid)
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {VERDICT_OPTIONS.map((opt) => {
                  const active = currentVerdict === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={submitted}
                      aria-pressed={active}
                      onClick={() =>
                        setVerdictDrafts((prev) => ({
                          ...prev,
                          [pair.id]: opt.value,
                        }))
                      }
                      className={`flex flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition-colors disabled:opacity-75 ${
                        active
                          ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-text)]'
                          : 'border-[var(--zeela-border)] bg-[var(--zeela-surface)] text-[var(--zeela-text-secondary)] hover:border-[var(--zeela-border-strong)]'
                      }`}
                    >
                      <span className="text-[12.5px] font-semibold">
                        {opt.labelEn}
                      </span>
                      <span dir="rtl" lang="ur" className="text-[12px]">
                        {opt.labelUr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 3. Deciding Candle */}
            <fieldset className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3.5">
              <legend className="px-1 text-[12px] font-semibold text-[var(--zeela-text)]">
                3. Identify the Deciding Candle
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {pair.candidateBars.map((barIdx) => {
                  const active = currentDecidingBarIndex === barIdx;
                  return (
                    <button
                      key={barIdx}
                      type="button"
                      disabled={submitted}
                      aria-pressed={active}
                      onClick={() =>
                        setCandleDrafts((prev) => ({
                          ...prev,
                          [pair.id]: barIdx,
                        }))
                      }
                      className={`rounded-lg border px-3 py-1.5 font-mono-tabular text-[12px] font-semibold transition-colors disabled:opacity-75 ${
                        active
                          ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)] text-[var(--zeela-text)]'
                          : 'border-[var(--zeela-border)] bg-[var(--zeela-surface)] text-[var(--zeela-text-secondary)]'
                      }`}
                    >
                      Bar {barIdx + 1}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Right Input: Explain Why + Submit / Escalate */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3.5">
              <label
                htmlFor="twin-explain-why"
                className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[var(--zeela-text)]"
              >
                <span>4. Explain why (chart structure reasoning)</span>
                <span dir="rtl" lang="ur" className="text-[var(--zeela-text-secondary)]">
                  وجہ بیان کریں
                </span>
              </label>
              <textarea
                id="twin-explain-why"
                rows={4}
                disabled={submitted}
                value={currentExplanation}
                onChange={(e) =>
                  setExplanationDrafts((prev) => ({
                    ...prev,
                    [pair.id]: e.target.value,
                  }))
                }
                placeholder="Explain what separates Chart A from Chart B at the deciding candle (wick vs body close, pivot, or P1 invalidation)..."
                className="mt-2 w-full rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface)] px-3 py-2 text-[12.5px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none disabled:opacity-75"
              />
              <p className="mt-1.5 text-[11px] text-[var(--zeela-text-muted)]">
                Graded only on structural reasoning (minimum 8 characters). Hypothetical profit or R-multiples are never graded.
              </p>
            </div>

            {!submitted ? (
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => handleSubmit(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-gold)]/55 bg-[var(--zeela-gold-soft)] px-3.5 py-2 text-[12px] font-semibold text-[var(--zeela-gold)] disabled:opacity-45"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Unresolved · Send to Sajid</span>
                </button>

                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => handleSubmit(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[12.5px] font-semibold text-white disabled:opacity-45"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Submit Chart Reasoning</span>
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 p-4 space-y-3">
                {/* Post-Submit Status Banner */}
                {submission.status === 'unresolved_sent_to_sajid' ? (
                  <div className="flex items-start gap-2 rounded-lg border border-[var(--zeela-gold)]/50 bg-[var(--zeela-gold-soft)]/70 p-3 text-[12.5px] text-[var(--zeela-text)]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-gold)]" />
                    <div>
                      <div className="font-semibold text-[var(--zeela-gold)]">
                        Sent to Sajid for calibration · Not scored wrong
                      </div>
                      <p className="mt-0.5 text-[12px] text-[var(--zeela-text-secondary)]">
                        {submission.reasoningSummaryEn}
                      </p>
                      <p dir="rtl" lang="ur" className="mt-1 text-right text-[12.5px]">
                        {submission.reasoningSummaryUr}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    className="flex items-start gap-2 rounded-lg border p-3 text-[12.5px]"
                    style={{
                      borderColor: submission.verdictMatched
                        ? 'var(--zeela-mint)'
                        : 'var(--zeela-coral)',
                      backgroundColor: submission.verdictMatched
                        ? 'rgba(52, 211, 153, 0.08)'
                        : 'rgba(248, 113, 113, 0.08)',
                    }}
                  >
                    {submission.verdictMatched ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-mint)]" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-coral)]" />
                    )}
                    <div>
                      <div className="font-semibold text-[var(--zeela-text)]">
                        {submission.verdictMatched
                          ? `Verdict Match: ${submission.verdict} (Chart Reasoning Passed)`
                          : `Verdict Check: Selected ${submission.verdict} · Sample key is ${ctx.sampleAnswer?.verdict}`}
                      </div>
                      <p className="mt-0.5 text-[12px] text-[var(--zeela-text-secondary)]">
                        Deciding Bar: {submission.candleMatched ? 'Matched' : 'Review'} (Bar{' '}
                        {submission.decidingBarIndex + 1}) · Marked Level:{' '}
                        {submission.priceMarkedInZone ? 'Inside zone' : 'Outside sample band'} ·
                        Reasoning text:{' '}
                        {submission.reasoningMatched
                          ? 'Key structure terms cited'
                          : 'Teacher review recommended'}
                      </p>
                      <p className="mt-1 text-[12px] text-[var(--zeela-text)]">
                        {submission.reasoningSummaryEn}
                      </p>
                    </div>
                  </div>
                )}

                {/* Unlocked Sample Answer (ONLY rendered after submission) */}
                {ctx.sampleAnswer && (
                  <div className="rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3 text-[12px]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--zeela-gold)]">
                        Sample Explanation ({pair.originalRubric.version} · Sample · Not approved)
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                        Target: Chart {ctx.sampleAnswer.targetChart} · {ctx.sampleAnswer.verdict}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[var(--zeela-text-secondary)]">
                      {ctx.sampleAnswer.explanationEn}
                    </p>
                    <p
                      dir="rtl"
                      lang="ur"
                      className="mt-1.5 text-right text-[13px] text-[var(--zeela-text-secondary)]"
                    >
                      {ctx.sampleAnswer.explanationUr}
                    </p>
                  </div>
                )}

                {/* Challenge Sample Answer -> Teacher Studio Calibration Queue */}
                <div className="rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--zeela-text)]">
                      <MessageSquareWarning className="h-3.5 w-3.5 text-[var(--zeela-gold)]" />
                      <span>Disagree or see a valid alternative? Send to Sajid</span>
                    </span>
                    <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                      Queue items for {pair.code}: {pairQueueCount}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={challengeNotes[pair.id] ?? ''}
                      onChange={(e) =>
                        setChallengeNotes((prev) => ({
                          ...prev,
                          [pair.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional note for Sajid explaining your alternative reading..."
                      className="flex-1 rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-1.5 text-[12px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleChallengeSample}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--zeela-gold)]/55 bg-[var(--zeela-gold-soft)] px-3 py-1.5 text-[12px] font-semibold text-[var(--zeela-gold)] whitespace-nowrap shrink-0"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Challenge Sample Answer</span>
                    </button>
                  </div>
                  {challengedNotice[pair.id] && (
                    <p
                      role="status"
                      className="mt-2 text-[11.5px] font-medium text-[var(--zeela-mint)]"
                    >
                      {challengedNotice[pair.id]}
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleResetPair}
                    className="inline-flex items-center gap-1 text-[11px] text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Retry Pair Blind</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
