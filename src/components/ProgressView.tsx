import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
} from 'lucide-react';
import {
  AcademyDemoState,
  AcademyLesson,
  ClassroomSession,
} from '../types/zeela';

interface ProgressViewProps {
  academyState: AcademyDemoState;
  lessons: AcademyLesson[];
  sessions: ClassroomSession[];
  onOpenLesson: (lessonId: string) => void;
  onOpenPractice: (lessonId: string) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  academyState,
  lessons,
  sessions,
  onOpenLesson,
  onOpenPractice,
}) => {
  const primaryLesson = lessons[0];
  const totalSteps = primaryLesson?.tutorSteps.length ?? 5;
  const completedSteps = academyState.completedTutorStepIds.length;
  const stepPct = Math.min(100, Math.round((completedSteps / totalSteps) * 100));

  const latestAttempt = academyState.practiceAttempts[0] ?? null;

  return (
    <div className="mx-auto max-w-[1080px] px-4 sm:px-6 pt-8 pb-24 md:pb-12">
      <div className="border-b border-[var(--zeela-border)] pb-6">
        <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
          Demo · Sample data · Browser-Local Only
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
          Student Progress
        </h1>
        <p className="mt-1 text-[14px] text-[var(--zeela-text-secondary)]">
          Tracks tutor steps viewed, lesson completion, blind-marking attempts, and live classroom RSVPs in this browser only.
        </p>
      </div>

      {/* Summary metrics */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
            <span>Urdu Tutor Steps</span>
            <CheckCircle2 className="h-4 w-4 text-[var(--zeela-gold)]" />
          </div>
          <div className="mt-2 font-mono-tabular text-2xl font-semibold text-[var(--zeela-text)]">
            {completedSteps} / {totalSteps} ({stepPct}%)
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--zeela-surface-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--zeela-gold)]"
              style={{ width: `${stepPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
            <span>Blind Practice Attempts</span>
            <ClipboardCheck className="h-4 w-4 text-[var(--zeela-accent)]" />
          </div>
          <div className="mt-2 font-mono-tabular text-2xl font-semibold text-[var(--zeela-text)]">
            {academyState.practiceAttempts.length}
          </div>
          <div className="mt-1 text-[12px] text-[var(--zeela-text-secondary)]">
            {latestAttempt
              ? `Latest: ${latestAttempt.score}/${latestAttempt.totalQuestions} (${
                  latestAttempt.zoneAccurate ? 'P3 zone hit' : 'Zone missed'
                })`
              : 'No blind submission recorded yet'}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
            <span>Classroom RSVPs</span>
            <Award className="h-4 w-4 text-[var(--zeela-mint)]" />
          </div>
          <div className="mt-2 font-mono-tabular text-2xl font-semibold text-[var(--zeela-text)]">
            {academyState.classroomRsvpIds.length} / {sessions.length}
          </div>
          <div className="mt-1 text-[12px] text-[var(--zeela-text-secondary)]">
            Local preview reservations only
          </div>
        </div>
      </div>

      {/* Practice Attempt History */}
      <section className="mt-6 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Blind-Marking Exercise History
          </h2>
          {primaryLesson && (
            <button
              type="button"
              onClick={() => onOpenPractice(primaryLesson.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-2 text-[12px] font-semibold text-white"
            >
              <span>Attempt Blind Exercise</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {academyState.practiceAttempts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--zeela-border)] p-5 text-[13px] text-[var(--zeela-text-secondary)]">
            No blind-marking exercises submitted yet. Open Lesson & Replay or Blind Practice to record a submission.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--zeela-border)] text-[11px] uppercase tracking-[0.09em] text-[var(--zeela-text-muted)]">
                  <th className="py-2 pr-4">Submitted</th>
                  <th className="py-2 pr-4">Questions Score</th>
                  <th className="py-2 pr-4">Marked P3 Price</th>
                  <th className="py-2">Zone Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--zeela-border)]">
                {academyState.practiceAttempts.map((att) => (
                  <tr key={att.id}>
                    <td className="py-2.5 pr-4 font-mono-tabular text-[var(--zeela-text-secondary)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3 w-3" />
                        {new Date(att.submittedAtMs).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 font-mono-tabular font-semibold text-[var(--zeela-text)]">
                      {att.score} / {att.totalQuestions}
                    </td>
                    <td className="py-2.5 pr-4 font-mono-tabular text-[var(--zeela-text)]">
                      {att.markedZonePrice !== null
                        ? att.markedZonePrice.toFixed(2)
                        : '—'}
                    </td>
                    <td className="py-2.5">
                      <span
                        className="font-mono-tabular text-[11.5px] font-semibold"
                        style={{
                          color: att.zoneAccurate
                            ? 'var(--zeela-mint)'
                            : 'var(--zeela-coral)',
                        }}
                      >
                        {att.zoneAccurate
                          ? 'Inside Breaker + FVG'
                          : 'Outside target zone'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Lesson Completion Summary */}
      <section className="mt-6 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
        <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
          Curriculum Checklist
        </h2>
        <div className="mt-3 flex flex-col gap-2.5">
          {lessons.map((lesson) => {
            const done = academyState.completedLessonIds.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-4 py-3"
              >
                <div>
                  <div className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                    {lesson.code} · {lesson.statusLabel}
                  </div>
                  <div className="text-[13.5px] font-semibold text-[var(--zeela-text)]">
                    {lesson.title}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className="font-mono-tabular text-[11.5px] font-semibold"
                    style={{
                      color: done ? 'var(--zeela-mint)' : 'var(--zeela-text-secondary)',
                    }}
                  >
                    {done ? 'Completed' : 'In Progress'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson.id)}
                    className="rounded-lg border border-[var(--zeela-border)] px-3 py-1.5 text-[12px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)]"
                  >
                    Review
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
