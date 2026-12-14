import React, { useEffect, useState } from 'react';
import {
  Bot,
  MessageSquareText,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LessonLanguage, TutorStep } from '../types/zeela';
import { SCRIPTED_TUTOR_QA } from '../data/academyFixtures';
import {
  matchTutorResponse,
  pickSuitableUrduVoice,
  TutorQaResult,
} from '../utils/academyEngine';

interface UrduBoardTutorProps {
  steps: TutorStep[];
  activeStepIndex: number;
  onSelectStepIndex: (idx: number) => void;
  completedStepIds: string[];
  onMarkStepCompleted: (stepId: string) => void;
  currentReplay15mIndex: number;
  preferredLanguage: LessonLanguage;
  voicePreviewEnabled: boolean;
  onToggleVoicePreview: (enabled: boolean) => void;
  reducedMotion?: boolean;
}

const BOARD_NODES: Array<{
  id: TutorStep['boardHighlightNode'];
  x: number;
  y: number;
  label: string;
}> = [
  { id: 'INTRO', x: 76, y: 84, label: 'Intro' },
  { id: 'P1', x: 148, y: 58, label: 'P1 Sweep' },
  { id: 'P2', x: 228, y: 122, label: 'P2 MSS' },
  { id: 'P3', x: 308, y: 82, label: 'P3 Retest' },
  { id: 'PRACTICE', x: 374, y: 112, label: 'Practice' },
];

export const UrduBoardTutor: React.FC<UrduBoardTutorProps> = ({
  steps,
  activeStepIndex,
  onSelectStepIndex,
  completedStepIds,
  onMarkStepCompleted,
  currentReplay15mIndex,
  preferredLanguage,
  voicePreviewEnabled,
  onToggleVoicePreview,
  reducedMotion = false,
}) => {
  const [isTutorPlaying, setIsTutorPlaying] = useState(false);
  const [showTextFallback, setShowTextFallback] = useState(true);
  const [repeatNonce, setRepeatNonce] = useState(0);
  const [qaInput, setQaInput] = useState('');
  const [qaResult, setQaResult] = useState<TutorQaResult | null>(null);
  const [urduVoiceAvailable, setUrduVoiceAvailable] = useState<boolean>(false);

  const safeIndex = Math.max(0, Math.min(steps.length - 1, activeStepIndex));
  const step = steps[safeIndex] ?? steps[0];

  // Detect browser Urdu speech voices only (never fall back to English or impersonate Sajid)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setUrduVoiceAvailable(false);
      return;
    }

    const syncVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setUrduVoiceAvailable(pickSuitableUrduVoice(voices) !== null);
    };

    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  // Auto-mark step visited
  useEffect(() => {
    if (step) {
      onMarkStepCompleted(step.id);
    }
  }, [step, onMarkStepCompleted]);

  // Auto-advance timer when Play is active
  useEffect(() => {
    if (!isTutorPlaying) return;
    const timer = window.setInterval(() => {
      if (safeIndex >= steps.length - 1) {
        setIsTutorPlaying(false);
        return;
      }
      onSelectStepIndex(safeIndex + 1);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isTutorPlaying, safeIndex, steps.length, onSelectStepIndex]);

  // Optional generic browser Urdu speech only if a suitable Urdu voice exists; otherwise keep captions-only
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    if (!voicePreviewEnabled || !step) return;

    const urduVoice = pickSuitableUrduVoice(window.speechSynthesis.getVoices());
    if (!urduVoice) return;

    const utterance = new SpeechSynthesisUtterance(step.urduCaption);
    utterance.voice = urduVoice;
    utterance.lang = urduVoice.lang || 'ur-PK';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [voicePreviewEnabled, step, repeatNonce, urduVoiceAvailable]);

  const handleRepeat = () => {
    setRepeatNonce((n) => n + 1);
    onSelectStepIndex(safeIndex);
  };

  const handleAskQuestion = (promptText: string) => {
    setQaInput(promptText);
    const res = matchTutorResponse(promptText, currentReplay15mIndex);
    setQaResult(res);
  };

  const handleSubmitQa = (e: React.FormEvent) => {
    e.preventDefault();
    const res = matchTutorResponse(qaInput, currentReplay15mIndex);
    setQaResult(res);
  };

  if (!step) return null;

  return (
    <section
      id="urdu-board-tutor"
      aria-label="Urdu Board Tutor"
      className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--zeela-border)] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--zeela-gold)]/40 bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-editorial text-lg font-medium text-[var(--zeela-text)]">
                Urdu Board Tutor
              </h2>
              <span className="rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2 py-0.5 font-mono-tabular text-[10.5px] font-medium text-[var(--zeela-text-secondary)]">
                Scripted demo content
              </span>
            </div>
            <p className="text-[12px] text-[var(--zeela-text-secondary)]">
              Captions-first board walkthrough · No mic, voice cloning, or external audio calls
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsTutorPlaying((p) => !p)}
            aria-label={isTutorPlaying ? 'Pause tutor' : 'Play tutor'}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--zeela-accent-solid)] px-3 text-[12px] font-semibold text-white whitespace-nowrap shrink-0"
          >
            {isTutorPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRepeat}
            aria-label="Repeat tutor step"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2.5 text-[12px] font-medium text-[var(--zeela-text)] hover:border-[var(--zeela-border-strong)] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Repeat</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTextFallback((v) => !v)}
            aria-pressed={showTextFallback}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--zeela-border)] px-2.5 text-[12px] font-medium text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)] whitespace-nowrap shrink-0"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            <span>{showTextFallback ? 'Hide Text Fallback' : 'Text Fallback'}</span>
          </button>
        </div>
      </div>

      {/* Board + Pointer & Step List */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Visual Chalkboard & Pointer */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="relative overflow-hidden rounded-xl border border-[var(--zeela-border-strong)] bg-[#081326] p-3 text-[#ECF2F9]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-mono-tabular uppercase tracking-[0.12em] text-[#EDCA89]">
                {step.boardDiagramLabel}
              </span>
              <span className="font-mono-tabular text-[#8EA6C6]">
                Step {step.stepNumber} of {steps.length} · Cursor Bar{' '}
                {currentReplay15mIndex + 1}
              </span>
            </div>

            <svg
              viewBox="0 0 430 164"
              className="mt-2 h-[156px] w-full select-none"
              role="img"
              aria-label={`Tutor board showing ${step.titleEn}`}
            >
              {/* Subtle board grid */}
              <line x1="18" y1="40" x2="412" y2="40" stroke="rgba(142,166,198,0.14)" strokeDasharray="3 4" />
              <line x1="18" y1="90" x2="412" y2="90" stroke="rgba(142,166,198,0.14)" strokeDasharray="3 4" />
              <line x1="18" y1="138" x2="412" y2="138" stroke="rgba(142,166,198,0.14)" strokeDasharray="3 4" />

              {/* Structure trajectory */}
              <polyline
                fill="none"
                stroke="rgba(87,157,255,0.55)"
                strokeWidth="2"
                points="34,116 76,84 148,58 228,122 308,82 374,112"
              />

              {/* Cutoff vertical bar before Practice */}
              <line
                x1="340"
                y1="22"
                x2="340"
                y2="146"
                stroke="rgba(237,202,137,0.45)"
                strokeDasharray="4 4"
              />
              <text x="344" y="32" fill="#EDCA89" fontSize="8.5" fontFamily="monospace">
                CUTOFF
              </text>

              {BOARD_NODES.map((node) => {
                const isActive = node.id === step.boardHighlightNode;
                return (
                  <g key={node.id}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isActive ? 11 : 7}
                      fill={isActive ? '#EDCA89' : '#0F223D'}
                      stroke={isActive ? '#FFFFFF' : '#579DFF'}
                      strokeWidth={isActive ? 2 : 1.5}
                    />
                    <text
                      x={node.x}
                      y={node.y + (node.y < 75 ? -16 : 22)}
                      textAnchor="middle"
                      fill={isActive ? '#EDCA89' : '#B7C8E0'}
                      fontSize="10"
                      fontWeight={isActive ? '700' : '500'}
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}

              {/* Small bot tutor pointer */}
              <g
                style={{
                  transition: reducedMotion ? 'none' : 'transform 380ms ease-out',
                  transform: `translate(${step.pointerTarget.x}px, ${step.pointerTarget.y}px)`,
                }}
              >
                <line
                  x1="16"
                  y1="22"
                  x2="4"
                  y2="6"
                  stroke="#EDCA89"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="4" cy="6" r="3" fill="#EDCA89" />
                <rect x="14" y="18" width="22" height="16" rx="5" fill="#183259" stroke="#EDCA89" strokeWidth="1.2" />
                <circle cx="21" cy="25" r="1.5" fill="#7CE4C1" />
                <circle cx="29" cy="25" r="1.5" fill="#7CE4C1" />
              </g>
            </svg>

            {/* Urdu RTL Caption */}
            <div
              dir="rtl"
              lang="ur"
              className="mt-2 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-right"
            >
              <div className="text-[12px] font-semibold text-[#EDCA89]">
                {step.titleUr}
              </div>
              <p className="mt-1 text-[14.5px] leading-relaxed text-[#F5F8FC]">
                {step.urduCaption}
              </p>
            </div>

            {/* Text Fallback (English + Roman Urdu) */}
            {showTextFallback && (
              <div className="mt-2 rounded-lg border border-white/10 bg-[#0D1C34] px-3 py-2 text-[12px] text-[#DCE6F2]">
                <div className="font-semibold text-[#579DFF]">
                  {step.titleEn}
                  {preferredLanguage === 'ur' ? ' (Text fallback)' : ''}
                </div>
                <p className="mt-0.5 leading-relaxed">{step.englishCaption}</p>
                <p className="mt-1 font-mono-tabular text-[11px] text-[#9BB1CE]">
                  Roman Urdu fallback: {step.romanUrduFallback}
                </p>
              </div>
            )}
          </div>

          {/* Step navigation + optional generic voice preview toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safeIndex <= 0}
                onClick={() => {
                  setIsTutorPlaying(false);
                  onSelectStepIndex(Math.max(0, safeIndex - 1));
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--zeela-border)] px-2.5 text-[12px] font-medium text-[var(--zeela-text)] disabled:opacity-40"
              >
                <SkipBack className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={safeIndex >= steps.length - 1}
                onClick={() => {
                  setIsTutorPlaying(false);
                  onSelectStepIndex(Math.min(steps.length - 1, safeIndex + 1));
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--zeela-border)] px-2.5 text-[12px] font-medium text-[var(--zeela-text)] disabled:opacity-40"
              >
                <span>Next</span>
                <SkipForward className="h-3.5 w-3.5" />
              </button>
            </div>

            <label
              className={`inline-flex items-center gap-2 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 px-2.5 py-1.5 text-[11.5px] text-[var(--zeela-text-secondary)] ${
                urduVoiceAvailable ? 'cursor-pointer' : 'opacity-80 cursor-not-allowed'
              }`}
            >
              <input
                type="checkbox"
                disabled={!urduVoiceAvailable}
                checked={urduVoiceAvailable && voicePreviewEnabled}
                onChange={(e) => onToggleVoicePreview(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--zeela-accent-solid)]"
              />
              {urduVoiceAvailable && voicePreviewEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[var(--zeela-text-muted)]" />
              )}
              <span>
                {urduVoiceAvailable
                  ? 'Generic Urdu voice preview (captions default · no impersonation)'
                  : 'Captions only · No Urdu browser voice on this device'}
              </span>
            </label>
          </div>
        </div>

        {/* Step selector + Scripted Evidence-Gated Q&A */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-muted)]">
              Board Sequence
            </div>
            <div className="mt-2 flex flex-col gap-1.5">
              {steps.map((item, idx) => {
                const active = idx === safeIndex;
                const done = completedStepIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsTutorPlaying(false);
                      onSelectStepIndex(idx);
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[12px] transition-colors ${
                      active
                        ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-text)] font-semibold'
                        : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)] hover:border-[var(--zeela-border-strong)] hover:text-[var(--zeela-text)]'
                    }`}
                  >
                    <span className="truncate">
                      {item.stepNumber}. {item.titleEn}
                    </span>
                    <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)] shrink-0">
                      {done ? 'Viewed' : `Bar ${item.replay15mIndex + 1}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scripted Q&A */}
          <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-text-muted)]">
                Ask Board Tutor (Scripted Demo)
              </span>
              <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-secondary)]">
                Visible ≤ Bar {currentReplay15mIndex + 1}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {SCRIPTED_TUTOR_QA.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleAskQuestion(q.questionEn)}
                  className="rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-2 py-1 text-[11px] text-[var(--zeela-text-secondary)] hover:border-[var(--zeela-accent)] hover:text-[var(--zeela-text)]"
                >
                  {q.questionEn}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmitQa} className="mt-2 flex gap-1.5">
              <input
                type="text"
                value={qaInput}
                onChange={(e) => setQaInput(e.target.value)}
                placeholder="Ask about visible bars or test missing rule..."
                aria-label="Ask scripted demo tutor"
                className="min-w-0 flex-1 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)] placeholder:text-[var(--zeela-text-muted)] focus:border-[var(--zeela-accent)] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-[var(--zeela-surface)] border border-[var(--zeela-border-strong)] px-3 py-1.5 text-[12px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)]"
              >
                Ask
              </button>
            </form>

            {qaResult && (
              <div className="mt-2.5 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-2.5 text-[12px]">
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono-tabular">
                  <span
                    style={{
                      color: qaResult.matched
                        ? 'var(--zeela-mint)'
                        : 'var(--zeela-gold)',
                    }}
                  >
                    {qaResult.matched
                      ? 'Scripted demo content'
                      : 'Ask the teacher · Missing evidence'}
                  </span>
                  <span className="text-[var(--zeela-text-muted)]">
                    Bar {qaResult.evidenceBarUsed + 1}
                  </span>
                </div>
                <p className="mt-1 text-[var(--zeela-text)] leading-snug">
                  {qaResult.answerEn}
                </p>
                <p
                  dir="rtl"
                  lang="ur"
                  className="mt-1.5 text-right text-[13px] text-[var(--zeela-text-secondary)] leading-relaxed"
                >
                  {qaResult.answerUr}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
