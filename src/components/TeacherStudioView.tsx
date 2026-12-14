import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  FileWarning,
  Lock,
  Send,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import {
  DraftWorkflowStatus,
  LessonLanguage,
  TeacherDraft,
} from '../types/zeela';
import {
  canAdvanceDraftStatus,
  formatClassroomSchedule,
  validateTeacherDraft,
} from '../utils/academyEngine';

interface TeacherStudioViewProps {
  drafts: TeacherDraft[];
  onUpdateDraft: (draftId: string, patch: Partial<TeacherDraft>) => void;
  onTransitionDraftStatus: (
    draftId: string,
    nextStatus: DraftWorkflowStatus
  ) => { ok: boolean; reason?: string };
  onOpenCourseLibrary: () => void;
}

const WORKFLOW_STEPS: Array<{ id: DraftWorkflowStatus; label: string }> = [
  { id: 'draft', label: '1. Draft' },
  { id: 'review', label: '2. Review' },
  { id: 'approved', label: '3. Approved' },
  { id: 'preview_published', label: '4. Preview Published' },
];

export const TeacherStudioView: React.FC<TeacherStudioViewProps> = ({
  drafts,
  onUpdateDraft,
  onTransitionDraftStatus,
  onOpenCourseLibrary,
}) => {
  const draft = drafts[0];
  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);

  if (!draft) return null;

  const validationErrors = validateTeacherDraft(draft);
  const schedule = formatClassroomSchedule(draft.scheduleUtcIso, 'auto');

  const handleTransition = (nextStatus: DraftWorkflowStatus) => {
    const check = canAdvanceDraftStatus(draft, nextStatus);
    if (!check.allowed) {
      setFeedback({
        kind: 'error',
        text: check.reason ?? 'Cannot transition workflow state.',
      });
      return;
    }
    const res = onTransitionDraftStatus(draft.id, nextStatus);
    if (res.ok) {
      setFeedback({
        kind: 'ok',
        text:
          nextStatus === 'preview_published'
            ? 'Preview published locally to Course Library (browser-only; no live push).'
            : `Draft moved to ${nextStatus.replace('_', ' ')} and logged in Admin Approval History.`,
      });
    } else if (res.reason) {
      setFeedback({ kind: 'error', text: res.reason });
    }
  };

  return (
    <div className="mx-auto max-w-[1260px] px-4 sm:px-6 pt-8 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[var(--zeela-border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
            Teacher Studio · Offline Local Drafts Only
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
            Lesson Authoring &amp; Preview Publication
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
            Edit fictional preview lesson metadata, verify permission sign-offs, and step through{' '}
            <strong className="text-[var(--zeela-text)]">Draft → Review → Approved → Preview Published</strong>{' '}
            locally without uploading media or pushing to any external server.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCourseLibrary}
          className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)] whitespace-nowrap shrink-0"
        >
          <span>Check Course Library</span>
        </button>
      </div>

      {/* Workflow Status Strip */}
      <section
        aria-label="Draft publication workflow"
        className="mt-5 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {WORKFLOW_STEPS.map((st) => {
              const isCurrent = draft.status === st.id;
              return (
                <span
                  key={st.id}
                  className={`rounded-lg border px-3 py-1 font-mono-tabular text-[11.5px] font-semibold ${
                    isCurrent
                      ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                      : 'border-[var(--zeela-border)] text-[var(--zeela-text-muted)]'
                  }`}
                >
                  {st.label}
                </span>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {draft.status === 'draft' && (
              <button
                type="button"
                onClick={() => handleTransition('review')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-2 text-[12px] font-semibold text-white"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit for Review</span>
              </button>
            )}

            {draft.status === 'review' && (
              <button
                type="button"
                onClick={() => handleTransition('approved')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-2 text-[12px] font-semibold text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Approve Draft</span>
              </button>
            )}

            {draft.status === 'approved' && (
              <button
                type="button"
                onClick={() => handleTransition('preview_published')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-mint)] px-3.5 py-2 text-[12px] font-semibold text-[#06101E]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Publish Local Preview</span>
              </button>
            )}

            {draft.status !== 'draft' && (
              <button
                type="button"
                onClick={() => handleTransition('draft')}
                className="rounded-xl border border-[var(--zeela-border)] px-3 py-2 text-[12px] font-medium text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]"
              >
                Return to Draft
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px]"
            style={{
              borderColor:
                feedback.kind === 'error'
                  ? 'var(--zeela-coral)'
                  : 'var(--zeela-mint)',
              color:
                feedback.kind === 'error'
                  ? 'var(--zeela-coral)'
                  : 'var(--zeela-mint)',
            }}
          >
            {feedback.kind === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </section>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Local Draft Form */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
            <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
              Synthetic Lesson Draft Form
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--zeela-text-secondary)]">
              Use fictional placeholder metadata only. Changes save automatically to isolated local browser storage.
            </p>

            <div className="mt-4 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="draft-title"
                  className="block text-[12px] font-semibold text-[var(--zeela-text)]"
                >
                  Lesson Title
                </label>
                <input
                  id="draft-title"
                  type="text"
                  value={draft.title}
                  onChange={(e) =>
                    onUpdateDraft(draft.id, { title: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="draft-summary"
                  className="block text-[12px] font-semibold text-[var(--zeela-text)]"
                >
                  Lesson Summary
                </label>
                <textarea
                  id="draft-summary"
                  rows={3}
                  value={draft.summary}
                  onChange={(e) =>
                    onUpdateDraft(draft.id, { summary: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="draft-language"
                    className="block text-[12px] font-semibold text-[var(--zeela-text)]"
                  >
                    Lesson Language
                  </label>
                  <select
                    id="draft-language"
                    value={draft.language}
                    onChange={(e) =>
                      onUpdateDraft(draft.id, {
                        language: e.target.value as LessonLanguage,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                  >
                    <option value="bilingual">Bilingual (English + Urdu RTL)</option>
                    <option value="ur">Urdu RTL + Text Fallback</option>
                    <option value="en">English Only</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="draft-cutoff"
                    className="block text-[12px] font-semibold text-[var(--zeela-text)]"
                  >
                    Chart Cutoff (15m Bar Index: Bar {draft.chartCutoff15mIndex + 1})
                  </label>
                  <input
                    id="draft-cutoff"
                    type="number"
                    min={15}
                    max={95}
                    value={draft.chartCutoff15mIndex}
                    onChange={(e) =>
                      onUpdateDraft(draft.id, {
                        chartCutoff15mIndex: Number(e.target.value) || 47,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 font-mono-tabular text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="draft-source-ref"
                  className="block text-[12px] font-semibold text-[var(--zeela-text)]"
                >
                  Source Reference (Synthetic Metadata Only)
                </label>
                <input
                  id="draft-source-ref"
                  type="text"
                  value={draft.sourceReference}
                  onChange={(e) =>
                    onUpdateDraft(draft.id, { sourceReference: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="draft-schedule-utc"
                  className="block text-[12px] font-semibold text-[var(--zeela-text)]"
                >
                  Class Schedule (UTC ISO Timestamp)
                </label>
                <input
                  id="draft-schedule-utc"
                  type="text"
                  value={draft.scheduleUtcIso}
                  onChange={(e) =>
                    onUpdateDraft(draft.id, { scheduleUtcIso: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 font-mono-tabular text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                />
                <div className="mt-1 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                  Africa/Johannesburg: {schedule.southAfrica.fullLabel} · Your TZ:{' '}
                  {schedule.viewer.fullLabel}
                </div>
              </div>

              <div>
                <label
                  htmlFor="draft-answer-key"
                  className="block text-[12px] font-semibold text-[var(--zeela-text)]"
                >
                  Exercise Answer Key Summary (Demo Fixture)
                </label>
                <textarea
                  id="draft-answer-key"
                  rows={2}
                  value={draft.answerKeySummary}
                  onChange={(e) =>
                    onUpdateDraft(draft.id, { answerKeySummary: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="draft-p1-key"
                    className="block text-[11px] font-semibold text-[var(--zeela-text-secondary)]"
                  >
                    P1 Key
                  </label>
                  <input
                    id="draft-p1-key"
                    type="text"
                    value={draft.p1CorrectOption}
                    onChange={(e) =>
                      onUpdateDraft(draft.id, { p1CorrectOption: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="draft-p2-key"
                    className="block text-[11px] font-semibold text-[var(--zeela-text-secondary)]"
                  >
                    P2 Key
                  </label>
                  <input
                    id="draft-p2-key"
                    type="text"
                    value={draft.p2CorrectOption}
                    onChange={(e) =>
                      onUpdateDraft(draft.id, { p2CorrectOption: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="draft-p3-key"
                    className="block text-[11px] font-semibold text-[var(--zeela-text-secondary)]"
                  >
                    P3 Retest Key
                  </label>
                  <input
                    id="draft-p3-key"
                    type="text"
                    value={draft.p3CorrectOption}
                    onChange={(e) =>
                      onUpdateDraft(draft.id, { p3CorrectOption: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)]"
                  />
                </div>
              </div>
            </div>

            {validationErrors.length > 0 && (
              <div className="mt-4 rounded-xl border border-[var(--zeela-coral)]/50 bg-[var(--zeela-coral)]/10 p-3 text-[12px] text-[var(--zeela-coral)]">
                {validationErrors.map((err, i) => (
                  <div key={i}>• {err}</div>
                ))}
              </div>
            )}
          </section>

          {/* Disabled Upload Control + Permission Checks */}
          <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
            <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
              Media Upload &amp; Permission Checks
            </h2>

            {/* Disabled Upload Control (No file picker, no network storage) */}
            <div className="mt-3 rounded-xl border border-dashed border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/45 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <UploadCloud className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-text-muted)]" />
                  <div>
                    <div className="text-[12.5px] font-semibold text-[var(--zeela-text)]">
                      Teacher Video, Private Chart &amp; Audio Upload
                    </div>
                    <p className="mt-0.5 text-[12px] text-[var(--zeela-text-secondary)]">
                      Disabled in offline preview: no file picker, cloud bucket, or network storage is connected so real teacher recordings and student files cannot be uploaded accidentally.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-3 py-1.5 font-mono-tabular text-[11.5px] font-semibold text-[var(--zeela-text-muted)] opacity-65 cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <Lock className="h-3 w-3" />
                  <span>Upload Disabled (Preview)</span>
                </button>
              </div>
            </div>

            {/* 3 Required Permission Checkboxes */}
            <div className="mt-4 flex flex-col gap-2.5">
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-text-muted)]">
                Required Sign-Offs Before Approval
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={draft.permissions.mediaCleared}
                  onChange={(e) =>
                    onUpdateDraft(draft.id, {
                      permissions: {
                        ...draft.permissions,
                        mediaCleared: e.target.checked,
                      },
                    })
                  }
                  className="mt-0.5 accent-[var(--zeela-accent-solid)]"
                />
                <span>
                  <strong className="text-[var(--zeela-text)]">Lesson Media Permission:</strong>{' '}
                  <span className="text-[var(--zeela-text-secondary)]">
                    Confirmed synthetic/licensed slides only (no unauthorized teacher recordings).
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={draft.permissions.dataCleared}
                  onChange={(e) =>
                    onUpdateDraft(draft.id, {
                      permissions: {
                        ...draft.permissions,
                        dataCleared: e.target.checked,
                      },
                    })
                  }
                  className="mt-0.5 accent-[var(--zeela-accent-solid)]"
                />
                <span>
                  <strong className="text-[var(--zeela-text)]">Chart Data Clearance:</strong>{' '}
                  <span className="text-[var(--zeela-text-secondary)]">
                    Confirmed synthetic fixture or properly licensed OHLC history without proprietary leak.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={draft.permissions.voiceCleared}
                  onChange={(e) =>
                    onUpdateDraft(draft.id, {
                      permissions: {
                        ...draft.permissions,
                        voiceCleared: e.target.checked,
                      },
                    })
                  }
                  className="mt-0.5 accent-[var(--zeela-accent-solid)]"
                />
                <span>
                  <strong className="text-[var(--zeela-text)]">Voice &amp; Caption Consent:</strong>{' '}
                  <span className="text-[var(--zeela-text-secondary)]">
                    Urdu RTL captions reviewed; generic voice preview remains optional with zero voice cloning.
                  </span>
                </span>
              </label>
            </div>
          </section>
        </div>

        {/* Right: One-Page How to Run Your First Class Guide */}
        <aside className="lg:col-span-5">
          <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
              <BookOpenCheck className="h-4 w-4" />
              <span>One-Page Instructor Quickstart</span>
            </div>
            <h2 className="mt-1.5 font-editorial text-2xl font-medium text-[var(--zeela-text)]">
              How to run your first class
            </h2>
            <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
              A 5-step walkthrough for Sajid to test this offline preview before wiring live accounts or video.
            </p>

            <ol className="mt-4 space-y-3 text-[12.5px] text-[var(--zeela-text-secondary)]">
              <li className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3">
                <div className="font-semibold text-[var(--zeela-text)]">
                  1. Set your cutoff &amp; confirm UTC → SAST schedule
                </div>
                <p className="mt-0.5">
                  Choose the 15m replay cutoff bar and enter your UTC class time. Verify both
                  Africa/Johannesburg and student local times in Live Classroom.
                </p>
              </li>

              <li className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3">
                <div className="font-semibold text-[var(--zeela-text)]">
                  2. Walk students through Lesson &amp; Replay
                </div>
                <p className="mt-0.5">
                  Use the Urdu Board Tutor for P1 Sweep → P2 Body-Close MSS → P3 Retest. Toggle 1H
                  to point out why an unfinished H1 candle is marked partial and never confirmed.
                </p>
              </li>

              <li className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3">
                <div className="font-semibold text-[var(--zeela-text)]">
                  3. Run the Blind-Marking Practice at Bar 48
                </div>
                <p className="mt-0.5">
                  Have students mark P3 before submitting so future bars stay hidden. Remind them
                  that missing chart evidence triggers &ldquo;Ask the teacher,&rdquo; never an invented rule.
                </p>
              </li>

              <li className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3">
                <div className="font-semibold text-[var(--zeela-text)]">
                  4. Review permission checks &amp; publish locally
                </div>
                <p className="mt-0.5">
                  Tick all three sign-offs (Media, Chart Data, Voice) to move a draft from Review →
                  Approved → Preview Published inside this browser.
                </p>
              </li>

              <li className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3">
                <div className="font-semibold text-[var(--zeela-text)]">
                  5. Decide production gates before student launch
                </div>
                <p className="mt-0.5">
                  Open Admin to inspect the readiness checklist—authentication, server answer-key gating,
                  private media storage, Meet/Zoom integration, payment eligibility, and 200-seat load testing.
                </p>
              </li>
            </ol>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/40 p-3 text-[11.5px] text-[var(--zeela-text-secondary)]">
              <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-gold)]" />
              <span>
                Sample rulebook items remain labeled <strong>Sample · Not approved</strong> until Sajid writes and signs off on the confirmed curriculum.
              </span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
