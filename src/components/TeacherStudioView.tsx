import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  Eye,
  FileWarning,
  Globe2,
  Lock,
  MessageSquareWarning,
  Scale,
  Send,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import {
  CalibrationQueueItem,
  DraftWorkflowStatus,
  LessonLanguage,
  TeacherCalibrationReview,
  TeacherDraft,
} from '../types/zeela';
import { COMMON_STUDENT_TIMEZONES } from '../data/academyFixtures';
import {
  ROLLOVER_TEST_UTC_ISO,
  canAdvanceDraftStatus,
  formatClassroomSchedule,
  validateTeacherDraft,
} from '../utils/academyEngine';

interface TeacherStudioViewProps {
  drafts: TeacherDraft[];
  viewerTimeZoneOverride: string | 'auto';
  checklistAck: Record<string, boolean>;
  calibrationQueue: CalibrationQueueItem[];
  onUpdateDraft: (draftId: string, patch: Partial<TeacherDraft>) => void;
  onTransitionDraftStatus: (
    draftId: string,
    nextStatus: DraftWorkflowStatus
  ) => { ok: boolean; reason?: string };
  onChangeTimeZoneOverride: (tz: string | 'auto') => void;
  onToggleChecklistAck: (key: string) => void;
  onPreviewAsStudent: (draft: TeacherDraft) => void;
  onOpenCourseLibrary: () => void;
  onReviewCalibrationItem: (
    itemId: string,
    review: {
      decision: TeacherCalibrationReview['decision'];
      noteEn: string;
      noteUr?: string;
    }
  ) => void;
}

const WORKFLOW_STEPS: Array<{ id: DraftWorkflowStatus; label: string }> = [
  { id: 'draft', label: '1. Draft' },
  { id: 'review', label: '2. Review' },
  { id: 'approved', label: '3. Approved' },
  { id: 'preview_published', label: '4. Preview Published (Local)' },
];

export const TeacherStudioView: React.FC<TeacherStudioViewProps> = ({
  drafts,
  viewerTimeZoneOverride,
  checklistAck,
  calibrationQueue,
  onUpdateDraft,
  onTransitionDraftStatus,
  onChangeTimeZoneOverride,
  onToggleChecklistAck,
  onPreviewAsStudent,
  onOpenCourseLibrary,
  onReviewCalibrationItem,
}) => {
  const draft = drafts[0];
  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [reviewDecisionDrafts, setReviewDecisionDrafts] = useState<
    Record<string, TeacherCalibrationReview['decision']>
  >({});
  const [reviewNoteEnDrafts, setReviewNoteEnDrafts] = useState<
    Record<string, string>
  >({});
  const [reviewNoteUrDrafts, setReviewNoteUrDrafts] = useState<
    Record<string, string>
  >({});
  const [editingReviewIds, setEditingReviewIds] = useState<
    Record<string, boolean>
  >({});

  if (!draft) return null;

  const pendingCalibrationCount = calibrationQueue.filter(
    (item) => item.teacherReview === null
  ).length;

  const validationErrors = validateTeacherDraft(draft);
  const schedule = formatClassroomSchedule(
    draft.scheduleUtcIso,
    viewerTimeZoneOverride
  );

  const isDraftValid = validationErrors.length === 0;
  const isStep1Done = Boolean(checklistAck['studio-drafted']) || draft.status !== 'draft';
  const isStep2Done = Boolean(checklistAck['studio-previewed']) || draft.status === 'preview_published';
  const isStep3Done = Boolean(checklistAck['studio-scheduled']) || schedule.crossesCalendarDate;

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
            ? 'Preview published locally to Course Library (preview-only; no live push).'
            : `Draft moved to ${nextStatus.replace('_', ' ')} and logged in Admin Approval History.`,
      });
    } else if (res.reason) {
      setFeedback({ kind: 'error', text: res.reason });
    }
  };

  const handleRunRolloverTest = () => {
    onUpdateDraft(draft.id, { scheduleUtcIso: ROLLOVER_TEST_UTC_ISO });
    const zaCheck = formatClassroomSchedule(
      ROLLOVER_TEST_UTC_ISO,
      viewerTimeZoneOverride
    );
    if (!zaCheck.crossesCalendarDate) {
      onChangeTimeZoneOverride('America/Toronto');
    }
    if (!checklistAck['studio-scheduled']) {
      onToggleChecklistAck('studio-scheduled');
    }
    setFeedback({
      kind: 'ok',
      text: 'Loaded 2026-12-16T22:30:00Z date-rollover test (17 Dec in South Africa vs 16 Dec in North America/London).',
    });
  };

  return (
    <div className="mx-auto max-w-[1260px] px-4 sm:px-6 pt-8 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[var(--zeela-border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
            Teacher Studio · Preview-Only Local Publishing
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
            Lesson Authoring &amp; Preview Publication
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
            Edit synthetic lesson metadata, test{' '}
            <strong className="text-[var(--zeela-text)]">Draft → Review → Approved → Preview Published</strong>,
            and preview as a student. Joining, invitations, and publishing are preview-only; planned for 200+ enrolled students worldwide (concurrency and checkout untested).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('calibration-queue')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-gold)]/55 bg-[var(--zeela-gold-soft)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--zeela-gold)] whitespace-nowrap shrink-0"
          >
            <Scale className="h-3.5 w-3.5" />
            <span>
              Calibration Queue ({pendingCalibrationCount} pending)
            </span>
          </button>
          <button
            type="button"
            onClick={() => onPreviewAsStudent(draft)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-2 text-[12.5px] font-semibold text-white whitespace-nowrap shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview as Student (Preview-Only)</span>
          </button>
          <button
            type="button"
            onClick={onOpenCourseLibrary}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)] whitespace-nowrap shrink-0"
          >
            <span>Check Course Library</span>
          </button>
        </div>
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="draft-schedule-utc"
                    className="block text-[12px] font-semibold text-[var(--zeela-text)]"
                  >
                    Class Schedule (UTC ISO Timestamp · Preview-Only)
                  </label>
                  <button
                    type="button"
                    onClick={handleRunRolloverTest}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--zeela-gold)]/50 bg-[var(--zeela-gold-soft)] px-2.5 py-1 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)] hover:opacity-90"
                  >
                    <CalendarClock className="h-3 w-3" />
                    <span>Test Midnight Date Rollover (22:30 UTC)</span>
                  </button>
                </div>

                <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    id="draft-schedule-utc"
                    type="text"
                    value={draft.scheduleUtcIso}
                    onChange={(e) =>
                      onUpdateDraft(draft.id, { scheduleUtcIso: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 font-mono-tabular text-[13px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <Globe2 className="h-4 w-4 shrink-0 text-[var(--zeela-accent)]" />
                    <select
                      aria-label="Preview viewer local timezone"
                      value={viewerTimeZoneOverride}
                      onChange={(e) => onChangeTimeZoneOverride(e.target.value)}
                      className="w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-2.5 py-2 text-[12px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                    >
                      <option value="auto">Auto-detect viewer TZ</option>
                      {COMMON_STUDENT_TIMEZONES.map((tz) => (
                        <option key={tz.zone} value={tz.zone}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 font-mono-tabular text-[11.5px]">
                  <div className="rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-2.5 py-1.5 text-[var(--zeela-text)]">
                    South Africa (SAST): {schedule.southAfrica.fullLabel}
                  </div>
                  <div className="rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-2.5 py-1.5 text-[var(--zeela-accent)]">
                    Viewer ({schedule.viewer.zone}): {schedule.viewer.fullLabel}
                  </div>
                </div>

                {schedule.crossesCalendarDate && (
                  <div
                    role="status"
                    className="mt-1.5 rounded-lg border border-[var(--zeela-gold)]/50 bg-[var(--zeela-gold-soft)] px-2.5 py-1.5 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]"
                  >
                    Date rollover confirmed: South Africa is {schedule.southAfrica.dateLabel} while viewer local is {schedule.viewer.dateLabel}.
                  </div>
                )}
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

        {/* Right: Usable Interactive First-Class Checklist */}
        <aside className="lg:col-span-5">
          <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
              <span className="inline-flex items-center gap-2">
                <BookOpenCheck className="h-4 w-4" />
                <span>Usable First-Class Checklist</span>
              </span>
              <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                Preview-only actions
              </span>
            </div>
            <h2 className="mt-1.5 font-editorial text-2xl font-medium text-[var(--zeela-text)]">
              How to run your first class
            </h2>
            <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
              Test drafting, student previewing, and UTC/SAST scheduling locally. Joining, invitations, and publishing remain preview-only.
            </p>

            <ol className="mt-4 space-y-3 text-[12.5px] text-[var(--zeela-text-secondary)]">
              <li className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 font-semibold text-[var(--zeela-text)]">
                    <input
                      type="checkbox"
                      checked={isStep1Done}
                      onChange={() => onToggleChecklistAck('studio-drafted')}
                      className="accent-[var(--zeela-accent-solid)]"
                    />
                    <span>1. Draft a lesson</span>
                  </label>
                  <span
                    className="font-mono-tabular text-[10.5px]"
                    style={{
                      color: isDraftValid ? 'var(--zeela-mint)' : 'var(--zeela-coral)',
                    }}
                  >
                    {isDraftValid ? 'Draft valid' : 'Needs fields'}
                  </span>
                </div>
                <p className="mt-1">
                  Customize the title, summary, or cutoff bar on the left, then submit through local Review → Approved → Preview Published.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      document.getElementById('draft-title')?.focus();
                      if (!checklistAck['studio-drafted']) {
                        onToggleChecklistAck('studio-drafted');
                      }
                    }}
                    className="rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)]"
                  >
                    Focus Draft Form
                  </button>
                  {draft.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() => handleTransition('review')}
                      className="rounded-lg bg-[var(--zeela-accent-solid)] px-2.5 py-1 text-[11.5px] font-semibold text-white"
                    >
                      Move to Review
                    </button>
                  )}
                </div>
              </li>

              <li className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 font-semibold text-[var(--zeela-text)]">
                    <input
                      type="checkbox"
                      checked={isStep2Done}
                      onChange={() => onToggleChecklistAck('studio-previewed')}
                      className="accent-[var(--zeela-accent-solid)]"
                    />
                    <span>2. Preview it as a student</span>
                  </label>
                  <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                    Preview-only
                  </span>
                </div>
                <p className="mt-1">
                  Launch this draft directly inside Lesson &amp; Replay with the Urdu Board Tutor and non-spoiler H1 partial bar indicator.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onPreviewAsStudent(draft)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--zeela-accent-solid)] px-2.5 py-1 text-[11.5px] font-semibold text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview as Student</span>
                  </button>
                </div>
              </li>

              <li className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 font-semibold text-[var(--zeela-text)]">
                    <input
                      type="checkbox"
                      checked={isStep3Done}
                      onChange={() => onToggleChecklistAck('studio-scheduled')}
                      className="accent-[var(--zeela-accent-solid)]"
                    />
                    <span>3. Schedule a sample class &amp; rollover test</span>
                  </label>
                  <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-gold)]">
                    {schedule.crossesCalendarDate ? 'Rollover active' : 'UTC → SAST'}
                  </span>
                </div>
                <p className="mt-1">
                  Test late-evening UTC timestamps so Johannesburg crosses midnight cleanly into the next day relative to international viewers.
                </p>
                <div className="mt-2 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-2 font-mono-tabular text-[11px]">
                  <div className="text-[var(--zeela-text)]">
                    South Africa: {schedule.southAfrica.fullLabel}
                  </div>
                  <div className="mt-0.5 text-[var(--zeela-accent)]">
                    Viewer ({schedule.viewer.zone}): {schedule.viewer.fullLabel}
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRunRolloverTest}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--zeela-gold)]/55 bg-[var(--zeela-gold-soft)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--zeela-gold)]"
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    <span>Run Date Rollover Test</span>
                  </button>
                </div>
              </li>
            </ol>

            <div className="mt-4 space-y-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/40 p-3 text-[11.5px] text-[var(--zeela-text-secondary)]">
              <div className="flex items-start gap-2">
                <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-gold)]" />
                <span>
                  Sample rulebook items remain labeled <strong>Sample · Not approved</strong>. Joining, invitations, and publishing in this offline copy are <strong>preview-only</strong>.
                </span>
              </div>
              <p className="pl-6">
                Planned for <strong>200+ enrolled students worldwide</strong>; tested concurrent attendance capacity and worldwide checkout are not claimed or verified yet.
              </p>
            </div>
          </section>
        </aside>
      </div>

      {/* Calibration Queue: Challenged & Unresolved Markings */}
      <section
        id="calibration-queue"
        aria-label="Teacher Calibration Queue"
        className="mt-8 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]"
      >
        <div className="flex flex-col gap-3 border-b border-[var(--zeela-border)] pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-gold)]/50 bg-[var(--zeela-gold-soft)] px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-gold)]">
                <Scale className="h-3.5 w-3.5" />
                <span>Calibration Queue</span>
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                {pendingCalibrationCount} pending · {calibrationQueue.length} total
              </span>
            </div>
            <h2 className="mt-1.5 font-editorial text-2xl font-medium text-[var(--zeela-text)]">
              Challenged &amp; Unresolved Twin Chart Interpretations
            </h2>
            <p className="mt-1 text-[13px] text-[var(--zeela-text-secondary)]">
              Inspect the frozen pair snapshot, student marking, app sample answer, and original rubric. Accept a valid alternative or explain the correction—the original rubric stays preserved separately and AI never edits or approves rules automatically.
            </p>
          </div>
        </div>

        {calibrationQueue.length === 0 ? (
          <p className="mt-4 text-[13px] text-[var(--zeela-text-muted)]">
            No challenged markings yet. Students can escalate or challenge any pair from Practice → Advanced Lab.
          </p>
        ) : (
          <div className="mt-5 space-y-5">
            {calibrationQueue.map((item) => {
              const review = item.teacherReview;
              const isEditing = review === null || Boolean(editingReviewIds[item.id]);
              const selectedDecision =
                reviewDecisionDrafts[item.id] ??
                review?.decision ??
                'accepted_alternative';
              const noteEnValue =
                reviewNoteEnDrafts[item.id] ?? review?.noteEn ?? '';
              const noteUrValue =
                reviewNoteUrDrafts[item.id] ?? review?.noteUr ?? '';

              return (
                <article
                  key={item.id}
                  data-testid={`calibration-item-${item.id}`}
                  className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/40 p-4 sm:p-5 space-y-4"
                >
                  {/* Item Top Bar */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                          {item.pairCode} · Frozen Bar {item.frozenSnapshot.decisionBarNumber} ({item.frozenSnapshot.timeframe})
                        </span>
                        <span className="rounded border border-[var(--zeela-coral)]/45 bg-[var(--zeela-coral)]/10 px-2 py-0.5 font-mono-tabular text-[10.5px] font-semibold text-[var(--zeela-coral)]">
                          {item.originalRubric.statusLabel}
                        </span>
                      </div>
                      <h3 className="mt-1 text-[15px] font-semibold text-[var(--zeela-text)]">
                        {item.pairTitleEn}
                      </h3>
                      <div
                        dir="rtl"
                        lang="ur"
                        className="text-right text-[12.5px] text-[var(--zeela-text-secondary)]"
                      >
                        {item.pairTitleUr}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] font-semibold"
                        style={{
                          borderColor: review
                            ? 'var(--zeela-mint)'
                            : 'var(--zeela-gold)',
                          color: review
                            ? 'var(--zeela-mint)'
                            : 'var(--zeela-gold)',
                        }}
                      >
                        {review
                          ? review.decision === 'accepted_alternative'
                            ? 'Reviewed · Accepted Alternative'
                            : 'Reviewed · Explained Correction'
                          : 'Pending Teacher Review'}
                      </span>
                    </div>
                  </div>

                  {/* Frozen Snapshot Readout */}
                  <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3 text-[12px]">
                    <div className="font-mono-tabular text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[var(--zeela-text-muted)]">
                      Frozen Chart Snapshot (Target Chart {item.frozenSnapshot.targetChart})
                    </div>
                    <p className="mt-1 text-[var(--zeela-text-secondary)]">
                      {item.frozenSnapshot.controlledFeatureEn}
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-2 font-mono-tabular text-[11px] sm:grid-cols-2">
                      <div className="rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 px-2.5 py-1.5 text-[var(--zeela-text)]">
                        Chart A Bar {item.frozenSnapshot.decisionBarNumber}: O{' '}
                        {item.frozenSnapshot.chartADecidingCandle.open.toFixed(2)} · H{' '}
                        {item.frozenSnapshot.chartADecidingCandle.high.toFixed(2)} · L{' '}
                        {item.frozenSnapshot.chartADecidingCandle.low.toFixed(2)} · C{' '}
                        {item.frozenSnapshot.chartADecidingCandle.close.toFixed(2)}
                      </div>
                      <div className="rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 px-2.5 py-1.5 text-[var(--zeela-text)]">
                        Chart B Bar {item.frozenSnapshot.decisionBarNumber}: O{' '}
                        {item.frozenSnapshot.chartBDecidingCandle.open.toFixed(2)} · H{' '}
                        {item.frozenSnapshot.chartBDecidingCandle.high.toFixed(2)} · L{' '}
                        {item.frozenSnapshot.chartBDecidingCandle.low.toFixed(2)} · C{' '}
                        {item.frozenSnapshot.chartBDecidingCandle.close.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Student Marking vs App Sample Answer */}
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3.5 text-[12px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--zeela-text)]">
                          Student Marking · {item.studentMarking.studentDisplayName}
                        </span>
                        {item.studentMarking.markedAsUnresolved && (
                          <span className="rounded bg-[var(--zeela-gold-soft)] px-2 py-0.5 font-mono-tabular text-[10px] font-semibold text-[var(--zeela-gold)]">
                            Unresolved · Not scored wrong
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 font-mono-tabular text-[11.5px] text-[var(--zeela-text-secondary)]">
                        Verdict: <strong className="text-[var(--zeela-text)]">{item.studentMarking.verdict}</strong> · Bar{' '}
                        {item.studentMarking.decidingBarNumber} · Marked Level:{' '}
                        {item.studentMarking.markedPrice !== null
                          ? item.studentMarking.markedPrice.toFixed(2)
                          : 'None'}
                      </div>
                      <p className="mt-1.5 text-[var(--zeela-text)]">
                        &ldquo;{item.studentMarking.explanation}&rdquo;
                      </p>
                      <div className="mt-2 rounded-lg border border-[var(--zeela-gold)]/35 bg-[var(--zeela-gold-soft)]/35 p-2 text-[11.5px] text-[var(--zeela-text-secondary)]">
                        <span className="font-semibold text-[var(--zeela-gold)]">Challenge note: </span>
                        {item.studentMarking.challengeReason}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3.5 text-[12px]">
                      <div className="font-semibold text-[var(--zeela-text)]">
                        App Sample Answer (Target Chart {item.appSampleAnswer.targetChart})
                      </div>
                      <div className="mt-1.5 font-mono-tabular text-[11.5px] text-[var(--zeela-text-secondary)]">
                        Sample Verdict: <strong className="text-[var(--zeela-mint)]">{item.appSampleAnswer.verdict}</strong> · Bar{' '}
                        {item.appSampleAnswer.decidingBarNumber} · Zone:{' '}
                        {item.appSampleAnswer.targetPriceLabel}
                      </div>
                      <p className="mt-1.5 text-[var(--zeela-text-secondary)]">
                        {item.appSampleAnswer.explanationEn}
                      </p>
                    </div>
                  </div>

                  {/* Separate Original Rubric vs Teacher Review */}
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {/* Original Rubric (Immutable) */}
                    <div
                      data-testid={`original-rubric-${item.id}`}
                      className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3.5 text-[12px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--zeela-text)]">
                          Original Rubric (Preserved Verbatim)
                        </span>
                        <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-gold)]">
                          {item.originalRubric.version} · {item.originalRubric.statusLabel}
                        </span>
                      </div>
                      <div className="mt-1 text-[11.5px] font-medium text-[var(--zeela-text-secondary)]">
                        {item.originalRubric.title}
                      </div>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-[11.5px] text-[var(--zeela-text-secondary)]">
                        {item.originalRubric.criteriaEn.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                      <ul
                        dir="rtl"
                        lang="ur"
                        className="mt-2 space-y-1 text-right text-[12px] text-[var(--zeela-text-muted)]"
                      >
                        {item.originalRubric.criteriaUr.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Sajid's Separate Teacher Review */}
                    <div
                      data-testid={`teacher-review-${item.id}`}
                      className="rounded-xl border border-[var(--zeela-accent)]/40 bg-[var(--zeela-surface)] p-3.5 text-[12px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--zeela-text)]">
                          <MessageSquareWarning className="h-3.5 w-3.5 text-[var(--zeela-gold)]" />
                          <span>Sajid&apos;s Separate Calibration Review</span>
                        </span>
                        <span className="font-mono-tabular text-[10px] text-[var(--zeela-text-muted)]">
                          AI auto-rule edits: Disabled
                        </span>
                      </div>

                      {!isEditing && review ? (
                        <div className="mt-2.5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-md border border-[var(--zeela-mint)]/50 bg-[var(--zeela-mint)]/10 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-mint)]">
                              {review.decision === 'accepted_alternative'
                                ? 'Accepted Valid Alternative'
                                : 'Explained Correction'}
                            </span>
                            <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                              {review.reviewerLabel} · Original rubric unchanged
                            </span>
                          </div>
                          <p className="text-[12.5px] text-[var(--zeela-text)]">
                            {review.noteEn}
                          </p>
                          {review.noteUr && (
                            <p
                              dir="rtl"
                              lang="ur"
                              className="text-right text-[13px] text-[var(--zeela-text-secondary)]"
                            >
                              {review.noteUr}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setEditingReviewIds((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }))
                            }
                            className="rounded-lg border border-[var(--zeela-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]"
                          >
                            Edit Separate Review Note
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2.5 space-y-2.5">
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <button
                              type="button"
                              aria-pressed={selectedDecision === 'accepted_alternative'}
                              onClick={() =>
                                setReviewDecisionDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: 'accepted_alternative',
                                }))
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold ${
                                selectedDecision === 'accepted_alternative'
                                  ? 'border-[var(--zeela-mint)] bg-[var(--zeela-mint)]/15 text-[var(--zeela-mint)]'
                                  : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                              }`}
                            >
                              Accept Valid Alternative
                            </button>
                            <button
                              type="button"
                              aria-pressed={selectedDecision === 'explained_correction'}
                              onClick={() =>
                                setReviewDecisionDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: 'explained_correction',
                                }))
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold ${
                                selectedDecision === 'explained_correction'
                                  ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                                  : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                              }`}
                            >
                              Explain Correction
                            </button>
                          </div>

                          <div>
                            <label
                              htmlFor={`review-en-${item.id}`}
                              className="block text-[11px] font-semibold text-[var(--zeela-text-secondary)]"
                            >
                              Teacher Review Explanation (English)
                            </label>
                            <textarea
                              id={`review-en-${item.id}`}
                              rows={2}
                              value={noteEnValue}
                              onChange={(e) =>
                                setReviewNoteEnDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              placeholder="Explain why the student's alternative is valid or why the original sample rule applies..."
                              className="mt-1 w-full rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`review-ur-${item.id}`}
                              className="block text-[11px] font-semibold text-[var(--zeela-text-secondary)]"
                            >
                              Optional Urdu Note (اردو وضاحت)
                            </label>
                            <textarea
                              id={`review-ur-${item.id}`}
                              dir="rtl"
                              lang="ur"
                              rows={2}
                              value={noteUrValue}
                              onChange={(e) =>
                                setReviewNoteUrDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              placeholder="اختیاری اردو وضاحت لکھیں..."
                              className="mt-1 w-full rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-2.5 py-1.5 text-right text-[12.5px] text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[10.5px] text-[var(--zeela-text-muted)]">
                              Saved separately; original {item.originalRubric.version} stays intact.
                            </span>
                            <button
                              type="button"
                              disabled={noteEnValue.trim().length < 4}
                              onClick={() => {
                                onReviewCalibrationItem(item.id, {
                                  decision: selectedDecision,
                                  noteEn: noteEnValue,
                                  noteUr: noteUrValue,
                                });
                                setEditingReviewIds((prev) => ({
                                  ...prev,
                                  [item.id]: false,
                                }));
                                setFeedback({
                                  kind: 'ok',
                                  text: `Saved separate teacher calibration review for ${item.pairCode}. Original rubric (${item.originalRubric.version}) preserved verbatim.`,
                                });
                              }}
                              className="rounded-lg bg-[var(--zeela-accent-solid)] px-3 py-1.5 text-[11.5px] font-semibold text-white disabled:opacity-45"
                            >
                              Save Separate Teacher Review
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

