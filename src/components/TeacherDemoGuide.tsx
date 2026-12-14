import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  SkipForward,
  X,
} from 'lucide-react';
import { GUIDED_DEMO_STEPS } from '../utils/academyEngine';
import { TeacherDemoTourState } from '../types/zeela';

interface TeacherDemoGuideProps {
  tour: TeacherDemoTourState;
  onSelectStep: (stepIndex: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  onExit: () => void;
}

export const TeacherDemoGuide: React.FC<TeacherDemoGuideProps> = ({
  tour,
  onSelectStep,
  onNext,
  onPrev,
  onSkip,
  onExit,
}) => {
  if (!tour.active) return null;

  const safeIdx = Math.max(
    0,
    Math.min(GUIDED_DEMO_STEPS.length - 1, tour.stepIndex)
  );
  const step = GUIDED_DEMO_STEPS[safeIdx];
  const isFirst = safeIdx === 0;
  const isLast = safeIdx === GUIDED_DEMO_STEPS.length - 1;

  return (
    <section
      aria-label="Guided Teacher Demo Walkthrough"
      className="border-b border-[var(--zeela-gold)]/40 bg-[var(--zeela-surface)]/95 px-3.5 sm:px-6 py-3 shadow-[var(--zeela-shadow)]"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-gold)]/50 bg-[var(--zeela-gold-soft)] px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
              <Compass className="h-3.5 w-3.5" />
              <span>
                Teacher Demo · Step {step.stepNumber} of{' '}
                {GUIDED_DEMO_STEPS.length}
              </span>
            </span>
            <span className="rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2 py-0.5 font-mono-tabular text-[10.5px] font-medium text-[var(--zeela-text-secondary)]">
              Demo · Sample data
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={isFirst}
              onClick={onPrev}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--zeela-border)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--zeela-text)] disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Prev</span>
            </button>

            {!isLast && (
              <button
                type="button"
                onClick={onSkip}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--zeela-border)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)] whitespace-nowrap shrink-0"
              >
                <SkipForward className="h-3 w-3" />
                <span>Skip</span>
              </button>
            )}

            <button
              type="button"
              onClick={isLast ? onExit : onNext}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--zeela-accent-solid)] px-3 py-1 text-[11.5px] font-semibold text-white whitespace-nowrap shrink-0"
            >
              {isLast ? (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Finish Demo</span>
                </>
              ) : (
                <>
                  <span>Next Step</span>
                  <ArrowRight className="h-3 w-3" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onExit}
              aria-label="Exit teacher demo and resume later"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--zeela-border)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--zeela-text-secondary)] hover:border-[var(--zeela-coral)]/50 hover:text-[var(--zeela-coral)] whitespace-nowrap shrink-0"
            >
              <X className="h-3 w-3" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {/* Bilingual Urdu + English Guidance */}
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 px-3 py-2">
            <div className="text-[12.5px] font-semibold text-[var(--zeela-text)]">
              {step.stepNumber}. {step.titleEn}
            </div>
            <p className="mt-0.5 text-[12px] text-[var(--zeela-text-secondary)]">
              {step.summaryEn}
            </p>
          </div>

          <div
            dir="rtl"
            lang="ur"
            className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 px-3 py-2 text-right"
          >
            <div className="text-[12.5px] font-semibold text-[var(--zeela-gold)]">
              {step.stepNumber}. {step.titleUr}
            </div>
            <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--zeela-text-secondary)]">
              {step.summaryUr}
            </p>
          </div>
        </div>

        {/* Step Pills */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {GUIDED_DEMO_STEPS.map((item, idx) => {
            const isCurrent = idx === safeIdx;
            const isDone = tour.completedStepIndices.includes(idx);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`rounded-md border px-2 py-0.5 font-mono-tabular text-[10.5px] transition-colors ${
                  isCurrent
                    ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)] font-semibold'
                    : isDone
                    ? 'border-[var(--zeela-mint)]/45 text-[var(--zeela-mint)]'
                    : 'border-[var(--zeela-border)] text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]'
                }`}
              >
                {item.stepNumber}. {item.titleEn.split(' (')[0]}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
