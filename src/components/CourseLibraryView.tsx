import React from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Clock,
  Lock,
  Sparkles,
} from 'lucide-react';
import { AcademyLesson, PracticeAttempt } from '../types/zeela';

interface CourseLibraryViewProps {
  lessons: AcademyLesson[];
  completedLessonIds: string[];
  practiceAttempts: PracticeAttempt[];
  onOpenLesson: (lessonId: string) => void;
  onOpenPractice: (lessonId: string) => void;
  onOpenStudiesLibrary: () => void;
}

export const CourseLibraryView: React.FC<CourseLibraryViewProps> = ({
  lessons,
  completedLessonIds,
  practiceAttempts,
  onOpenLesson,
  onOpenPractice,
  onOpenStudiesLibrary,
}) => {
  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 pb-24 md:pb-12">
      <div className="flex flex-col gap-3 border-b border-[var(--zeela-border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
            Sajid Academy · Sample Curriculum
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
            Course Library
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
            Synthetic walkthrough lessons with enforced chart cutoffs and Urdu Board Tutor support.
            All bundled rules carry a Sample · Not approved label until Sajid confirms them.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenStudiesLibrary}
          className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)] whitespace-nowrap shrink-0"
        >
          <span>View 6 Synthetic Chart Fixtures</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {lessons.map((lesson) => {
          const isCompleted = completedLessonIds.includes(lesson.id);
          const attempts = practiceAttempts.filter(
            (a) => a.lessonId === lesson.id
          );
          const best = attempts.reduce<number | null>(
            (b, a) => (b === null || a.score > b ? a.score : b),
            null
          );

          return (
            <article
              key={lesson.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-[11.5px] font-semibold text-[var(--zeela-gold)]">
                      {lesson.code}
                    </span>
                    <span className="rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2 py-0.5 font-mono-tabular text-[10.5px] text-[var(--zeela-text-secondary)]">
                      {lesson.statusLabel}
                    </span>
                    {lesson.isTeacherPublishedPreview && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[var(--zeela-accent)]/40 bg-[var(--zeela-accent-soft)] px-2 py-0.5 font-mono-tabular text-[10.5px] text-[var(--zeela-accent)]">
                        <Sparkles className="h-3 w-3" />
                        <span>Published from Teacher Studio</span>
                      </span>
                    )}
                  </div>

                  <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                    {isCompleted ? 'Completed' : 'In Progress'}
                  </span>
                </div>

                <h2 className="mt-3 font-editorial text-xl font-medium text-[var(--zeela-text)]">
                  {lesson.title}
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--zeela-text-secondary)]">
                  {lesson.summary}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 p-3 text-[12px] sm:grid-cols-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
                      Language
                    </div>
                    <div className="mt-0.5 font-medium text-[var(--zeela-text)]">
                      {lesson.language === 'bilingual'
                        ? 'English + Urdu RTL'
                        : lesson.language === 'ur'
                        ? 'Urdu RTL'
                        : 'English'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
                      Replay Cutoff
                    </div>
                    <div className="mt-0.5 inline-flex items-center gap-1 font-mono-tabular font-medium text-[var(--zeela-text)]">
                      <Lock className="h-3 w-3 text-[var(--zeela-gold)]" />
                      <span>Bar {lesson.chartCutoff15mIndex + 1} (15m)</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
                      Practice Score
                    </div>
                    <div className="mt-0.5 font-mono-tabular font-medium text-[var(--zeela-text)]">
                      {best !== null ? `${best}/3 (${attempts.length} try)` : 'Not attempted'}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 text-[11.5px] text-[var(--zeela-text-muted)]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Source: {lesson.sourceReference}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[var(--zeela-border)] pt-4">
                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-2 text-[12.5px] font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Open Lesson & Replay</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPractice(lesson.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-gold)] whitespace-nowrap shrink-0"
                >
                  <ClipboardCheck className="h-3.5 w-3.5 text-[var(--zeela-gold)]" />
                  <span>Blind Practice</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
