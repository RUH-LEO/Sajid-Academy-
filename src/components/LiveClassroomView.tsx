import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Globe2,
  Lock,
  Radio,
  Users,
  Video,
} from 'lucide-react';
import { ClassroomSession } from '../types/zeela';
import { COMMON_STUDENT_TIMEZONES } from '../data/academyFixtures';
import { formatClassroomSchedule } from '../utils/academyEngine';

interface LiveClassroomViewProps {
  sessions: ClassroomSession[];
  rsvpIds: string[];
  onToggleRsvp: (sessionId: string) => void;
  viewerTimeZoneOverride: string | 'auto';
  onChangeTimeZoneOverride: (tz: string | 'auto') => void;
  onOpenLesson: (lessonId: string) => void;
}

export const LiveClassroomView: React.FC<LiveClassroomViewProps> = ({
  sessions,
  rsvpIds,
  onToggleRsvp,
  viewerTimeZoneOverride,
  onChangeTimeZoneOverride,
  onOpenLesson,
}) => {
  const [activeRoomSessionId, setActiveRoomSessionId] = useState<string | null>(
    null
  );

  const activeRoomSession =
    sessions.find((s) => s.id === activeRoomSessionId) ?? null;

  return (
    <div className="mx-auto max-w-[1160px] px-4 sm:px-6 pt-8 pb-24 md:pb-12">
      {/* Header + Timezone selector */}
      <div className="flex flex-col gap-4 border-b border-[var(--zeela-border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
            Sajid Teaches From South Africa · Stored in UTC
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
            Live Classroom Schedule
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
            Every class timestamp is stored in UTC and converted to both{' '}
            <strong className="text-[var(--zeela-text)]">Africa/Johannesburg (SAST)</strong>{' '}
            and each international student&apos;s local timezone.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="student-timezone-select"
            className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]"
          >
            Preview Student Timezone
          </label>
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-[var(--zeela-accent)]" />
            <select
              id="student-timezone-select"
              value={viewerTimeZoneOverride}
              onChange={(e) => onChangeTimeZoneOverride(e.target.value)}
              className="rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface)] px-3 py-2 text-[12.5px] font-medium text-[var(--zeela-text)] focus:border-[var(--zeela-accent)] focus:outline-none"
            >
              <option value="auto">Auto-detect browser timezone</option>
              {COMMON_STUDENT_TIMEZONES.map((tz) => (
                <option key={tz.zone} value={tz.zone}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Capacity & Unconfigured Provider Notice */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 text-[12.5px]">
          <div className="flex items-center gap-2 font-semibold text-[var(--zeela-text)]">
            <Users className="h-4 w-4 text-[var(--zeela-gold)]" />
            <span>Planned for 200+ Enrolled Students Worldwide</span>
          </div>
          <p className="mt-1 text-[var(--zeela-text-secondary)] leading-relaxed">
            Designed around a cohort plan for <strong className="text-[var(--zeela-text)]">200+ enrolled students worldwide</strong>,
            distinct from simultaneous live attendance. Tested concurrent capacity and worldwide checkout are not claimed or verified in this preview.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 text-[12.5px]">
          <div className="flex items-center gap-2 font-semibold text-[var(--zeela-text)]">
            <AlertTriangle className="h-4 w-4 text-[var(--zeela-gold)]" />
            <span>External Classroom Integrations</span>
          </div>
          <ul className="mt-1.5 space-y-1 font-mono-tabular text-[11.5px] text-[var(--zeela-text-secondary)]">
            <li>• Real Meet / Zoom link: <strong className="text-[var(--zeela-coral)]">Not configured</strong></li>
            <li>• Cloud recording archival: <strong className="text-[var(--zeela-coral)]">Not configured</strong></li>
            <li>• Automated attendance sync: <strong className="text-[var(--zeela-coral)]">Not configured</strong></li>
          </ul>
        </div>
      </div>

      {/* Active Demo Room Overlay Panel */}
      {activeRoomSession && (
        <section
          aria-label="Offline Classroom Demo Room"
          className="mt-6 rounded-2xl border border-[var(--zeela-gold)]/55 bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--zeela-border)] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--zeela-gold-soft)] px-2.5 py-1 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                <Radio className="h-3.5 w-3.5" />
                <span>Demo Room Only · Offline</span>
              </span>
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                {activeRoomSession.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setActiveRoomSessionId(null)}
              className="rounded-lg border border-[var(--zeela-border)] px-3 py-1.5 text-[12px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-border-strong)]"
            >
              Leave Demo Room
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8 rounded-xl border border-[var(--zeela-border)] bg-[#081326] p-5 text-[#ECF2F9]">
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#8EA6C6]">
                <span>PRESENTER: {activeRoomSession.presenterName}</span>
                <span>NO LIVE AUDIO / VIDEO STREAM</span>
              </div>
              <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/20 py-10 text-center px-4">
                <Video className="h-8 w-8 text-[#EDCA89]" />
                <div className="mt-3 font-editorial text-xl text-white">
                  Offline Preview Waiting Room
                </div>
                <p className="mt-1.5 max-w-md text-[12.5px] text-[#B7C8E0]">
                  In production, this frame connects to the teacher&apos;s verified classroom provider.
                  No microphone, camera, or external network stream is active in this demo.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenLesson(activeRoomSession.linkedLessonId)}
                  className="mt-4 rounded-xl bg-[#3D7AF0] px-4 py-2 text-[12.5px] font-semibold text-white"
                >
                  Open Linked Lesson Charts (SAJ-L01)
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 p-4 text-[12px]">
              <div className="font-semibold text-[var(--zeela-text)]">
                Session Status (Preview)
              </div>
              <dl className="mt-3 space-y-2">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--zeela-text-secondary)]">Meet Link</dt>
                  <dd className="font-mono-tabular text-[var(--zeela-coral)]">Not configured</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--zeela-text-secondary)]">Recording</dt>
                  <dd className="font-mono-tabular text-[var(--zeela-coral)]">Not configured</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--zeela-text-secondary)]">Attendance</dt>
                  <dd className="font-mono-tabular text-[var(--zeela-coral)]">Not configured</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--zeela-text-secondary)]">Concurrency</dt>
                  <dd className="font-mono-tabular text-[var(--zeela-text)]">Not tested (200+ enrolled plan)</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      )}

      {/* Session Cards */}
      <div className="mt-6 flex flex-col gap-5">
        {sessions.map((session) => {
          const schedule = formatClassroomSchedule(
            session.startUtcIso,
            viewerTimeZoneOverride
          );
          const isRsvped = rsvpIds.includes(session.id);

          return (
            <article
              key={session.id}
              className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[var(--zeela-gold)]/45 bg-[var(--zeela-gold-soft)] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                      <CalendarClock className="h-3 w-3" />
                      <span>{session.durationMinutes} min</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                      UTC: {session.startUtcIso}
                    </span>
                  </div>

                  <h2 className="mt-2 font-editorial text-2xl font-medium text-[var(--zeela-text)]">
                    {session.title}
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--zeela-text-secondary)]">
                    Presenter: <strong className="text-[var(--zeela-text)]">{session.presenterName}</strong> · {session.presenterNote}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleRsvp(session.id)}
                    aria-pressed={isRsvped}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[12.5px] font-semibold whitespace-nowrap shrink-0 ${
                      isRsvped
                        ? 'border-[var(--zeela-mint)] bg-[var(--zeela-mint)]/10 text-[var(--zeela-mint)]'
                        : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isRsvped ? 'RSVP Saved (Local)' : 'Save RSVP'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveRoomSessionId(session.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[12.5px] font-semibold text-white whitespace-nowrap shrink-0"
                  >
                    <Video className="h-3.5 w-3.5" />
                    <span>Preview Join (Preview-Only Room)</span>
                  </button>
                </div>
              </div>

              {/* Dual Timezone Display */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/65 p-3">
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
                    South Africa (Africa/Johannesburg)
                  </div>
                  <div className="mt-1 font-mono-tabular text-[13.5px] font-semibold text-[var(--zeela-text)]">
                    {schedule.southAfrica.fullLabel}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/65 p-3">
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
                    Viewer Local ({schedule.viewer.zone})
                  </div>
                  <div className="mt-1 font-mono-tabular text-[13.5px] font-semibold text-[var(--zeela-accent)]">
                    {schedule.viewer.fullLabel}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/65 p-3">
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-text-muted)]">
                    Cohort Plan (Demo · Unverified)
                  </div>
                  <div className="mt-1 font-mono-tabular text-[13px] font-semibold text-[var(--zeela-text)]">
                    {session.enrolledSeats} demo / planned 200+ enrolled
                  </div>
                </div>
              </div>

              {/* Agenda */}
              <div className="mt-4 border-t border-[var(--zeela-border)] pt-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--zeela-text-muted)]">
                  Class Agenda
                </div>
                <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-[12.5px] text-[var(--zeela-text-secondary)]">
                  {session.agenda.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono-tabular text-[var(--zeela-gold)]">
                        {i + 1}.
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-mono-tabular text-[var(--zeela-text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  Meet Link: Not configured
                </span>
                <span>Recording: Not configured</span>
                <span>Attendance: Not configured</span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
