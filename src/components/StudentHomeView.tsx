import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CandlestickChart,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  AcademyDemoState,
  AcademyLesson,
  AppView,
  ClassroomSession,
} from '../types/zeela';
import { GUIDED_DEMO_STEPS, formatClassroomSchedule } from '../utils/academyEngine';

interface StudentHomeViewProps {
  brandName: string;
  academyState: AcademyDemoState;
  lessons: AcademyLesson[];
  nextSession: ClassroomSession;
  onNavigate: (view: AppView) => void;
  onOpenLesson: (lessonId: string) => void;
  onStartTeacherDemo: () => void;
  onResumeTeacherDemo: () => void;
}

export const StudentHomeView: React.FC<StudentHomeViewProps> = ({
  brandName,
  academyState,
  lessons,
  nextSession,
  onNavigate,
  onOpenLesson,
  onStartTeacherDemo,
  onResumeTeacherDemo,
}) => {
  const tour = academyState.teacherDemoTour;
  const canResume =
    tour.hasStarted && !tour.active && tour.stepIndex < GUIDED_DEMO_STEPS.length;
  const primaryLesson = lessons[0];
  const schedule = formatClassroomSchedule(
    nextSession.startUtcIso,
    academyState.viewerTimeZoneOverride
  );
  const completedStepsCount = academyState.completedTutorStepIds.length;
  const totalSteps = primaryLesson?.tutorSteps.length ?? 5;
  const bestAttempt = academyState.practiceAttempts.reduce<number | null>(
    (best, a) => (best === null || a.score > best ? a.score : best),
    null
  );

  return (
    <div className="mx-auto max-w-[1220px] px-4 sm:px-6 pt-7 pb-24 md:pb-12">
      {/* Hero */}
      <section className="rounded-3xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-6 sm:p-8 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-gold)]/45 bg-[var(--zeela-gold-soft)] px-2.5 py-1 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Demo · Sample data</span>
            </span>
            <span className="rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2.5 py-1 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
              Offline Teacher Preview · Active Role: {academyState.role.toUpperCase()}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="text-[12px] font-medium text-[var(--zeela-accent)] hover:underline"
          >
            Switch Demo Role ({academyState.role}) →
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--zeela-text)] text-balance">
              {brandName} — Student Learning Preview
            </h1>
            <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
              Structured XAUUSD market-structure lessons powered by non-spoiler candle replay,
              bilingual Urdu/English board tutoring, and blind-marking exercises. All fixtures
              and sample rules shown here are preview placeholders pending teacher approval.
            </p>
            <p
              dir="rtl"
              lang="ur"
              className="mt-2 max-w-2xl text-right text-[14px] leading-relaxed text-[var(--zeela-text-secondary)]"
            >
              ساجد اکیڈمی آف لائن ڈیمو پیش نظارہ — بغیر مستقبل کی کینڈلز دیکھے مرحلہ وار چارٹ ری پلے، اردو بورڈ ٹیوٹر اور مشق۔
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap gap-2.5 lg:justify-end">
            <button
              type="button"
              onClick={canResume ? onResumeTeacherDemo : onStartTeacherDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--zeela-gold)]/60 bg-[var(--zeela-gold-soft)] px-4 py-2.5 text-[13px] font-semibold text-[var(--zeela-gold)] transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <span>
                {canResume
                  ? `Resume teacher demo (Step ${tour.stepIndex + 1}/6)`
                  : 'Start teacher demo'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
            {canResume && (
              <button
                type="button"
                onClick={onStartTeacherDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-3 py-2.5 text-[12px] font-medium text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)] whitespace-nowrap shrink-0"
              >
                <span>Restart demo</span>
              </button>
            )}
            {primaryLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson(primaryLesson.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
              >
                <span>Start Sample Lesson (SAJ-L01)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)] px-4 py-2.5 text-[13px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)] whitespace-nowrap shrink-0"
            >
              <span>Course Library</span>
            </button>
          </div>
        </div>
      </section>

      {/* Guided 5-Step Journey */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
                Step 1 · Course Library
              </span>
              <BookOpen className="h-4 w-4 text-[var(--zeela-text-muted)]" />
            </div>
            <h2 className="mt-2 font-editorial text-xl font-medium text-[var(--zeela-text)]">
              {lessons.length} Preview Lesson{lessons.length === 1 ? '' : 's'}
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
              Synthetic P1–P3 sequence built on ZLA-01 plus any Teacher Studio drafts published locally.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--zeela-accent)] hover:underline"
          >
            <span>Browse Courses</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
                Step 2 · Lesson & Tutor
              </span>
              <CheckCircle2 className="h-4 w-4 text-[var(--zeela-text-muted)]" />
            </div>
            <h2 className="mt-2 font-editorial text-xl font-medium text-[var(--zeela-text)]">
              {completedStepsCount} / {totalSteps} Board Steps
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
              Compare source vs confirmation candle with the Urdu Board Tutor and non-spoiler replay.
            </p>
          </div>
          <button
            type="button"
            onClick={() => primaryLesson && onOpenLesson(primaryLesson.id)}
            className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--zeela-accent)] hover:underline"
          >
            <span>Open Lesson & Replay</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
                Step 3 · Blind Practice
              </span>
              <ClipboardCheck className="h-4 w-4 text-[var(--zeela-text-muted)]" />
            </div>
            <h2 className="mt-2 font-editorial text-xl font-medium text-[var(--zeela-text)]">
              {bestAttempt !== null ? `Best: ${bestAttempt} / 3` : 'Cutoff at Bar 48'}
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
              Future candles and answer keys remain locked until you submit your blind P3 marking.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--zeela-accent)] hover:underline"
          >
            <span>Open Blind Practice</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
                Step 4 · Progress
              </span>
              <Award className="h-4 w-4 text-[var(--zeela-text-muted)]" />
            </div>
            <h2 className="mt-2 font-editorial text-xl font-medium text-[var(--zeela-text)]">
              {academyState.practiceAttempts.length} Attempt
              {academyState.practiceAttempts.length === 1 ? '' : 's'} Saved
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
              Stored locally in your browser under isolated demo keys—no account or external sync required.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--zeela-accent)] hover:underline"
          >
            <span>View Progress</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Upcoming Live Classroom + Role/Tools Shortcuts */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
              <CalendarClock className="h-4 w-4" />
              <span>Upcoming Live Classroom (Preview)</span>
            </div>
            <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
              Planned for 200+ enrolled worldwide (preview only)
            </span>
          </div>

          <h2 className="mt-2 font-editorial text-2xl font-medium text-[var(--zeela-text)]">
            {nextSession.title}
          </h2>
          <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
            Presenter: {nextSession.presenterName} · {nextSession.presenterNote}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/65 p-3">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
                Instructor Time (Africa/Johannesburg)
              </div>
              <div className="mt-1 font-mono-tabular text-[13.5px] font-semibold text-[var(--zeela-text)]">
                {schedule.southAfrica.fullLabel}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/65 p-3">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
                Your Local Time ({schedule.viewer.zone})
              </div>
              <div className="mt-1 font-mono-tabular text-[13.5px] font-semibold text-[var(--zeela-accent)]">
                {schedule.viewer.fullLabel}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11.5px] text-[var(--zeela-text-muted)]">
              Meet link, recording & attendance: Not configured in offline preview
            </span>
            <button
              type="button"
              onClick={() => onNavigate('classroom')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-surface-elevated)] border border-[var(--zeela-border-strong)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)]"
            >
              <span>Open Live Classroom</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-muted)]">
              <ShieldAlert className="h-4 w-4 text-[var(--zeela-gold)]" />
              <span>Preview Boundaries & Workspace Access</span>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--zeela-text-secondary)]">
              This preview keeps every classic ZEELA research tool intact—candlestick replay, drawings,
              sample rulebook, journal, and 4 themes—while adding the Sajid Academy teacher & student flow.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="flex items-center justify-between rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 px-3.5 py-2.5 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-gold)]"
            >
              <span>Teacher Studio (Draft → Preview Publish)</span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--zeela-gold)]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="flex items-center justify-between rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 px-3.5 py-2.5 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)]"
            >
              <span className="inline-flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
                <span>Admin Cohort, Role Switch & Readiness</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="flex items-center justify-between rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 px-3.5 py-2.5 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-accent)]"
            >
              <span className="inline-flex items-center gap-2">
                <CandlestickChart className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
                <span>Open Classic ZEELA Replay Workspace</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
