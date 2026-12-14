import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  History,
  Lock,
  Mail,
  RotateCcw,
  ShieldAlert,
  UserCog,
  Users,
} from 'lucide-react';
import {
  AcademyDemoState,
  AcademyRole,
  CohortStudent,
  LessonLanguage,
} from '../types/zeela';
import {
  COMMON_STUDENT_TIMEZONES,
  PRODUCTION_READINESS_GATES,
} from '../data/academyFixtures';
import { ConfirmDialog } from './ui/Modal';

interface AdminViewProps {
  academyState: AcademyDemoState;
  cohortRoster: CohortStudent[];
  onSwitchRole: (role: AcademyRole) => void;
  onToggleChecklistGate: (gateId: string) => void;
  onResetAcademyDemo: () => void;
}

const ROLE_OPTIONS: Array<{
  id: AcademyRole;
  title: string;
  desc: string;
}> = [
  {
    id: 'student',
    title: 'Student Mode',
    desc: 'Subdued study example labels, blind-marking focus, and learner dashboard.',
  },
  {
    id: 'teacher',
    title: 'Teacher Mode',
    desc: 'Author drafts in Teacher Studio and test approval → preview publication.',
  },
  {
    id: 'admin',
    title: 'Admin Mode',
    desc: 'Inspect demo cohort roster, invite preview, approval log, and readiness gates.',
  },
];

export const AdminView: React.FC<AdminViewProps> = ({
  academyState,
  cohortRoster,
  onSwitchRole,
  onToggleChecklistGate,
  onResetAcademyDemo,
}) => {
  const [inviteName, setInviteName] = useState('Tariq H. (Demo Invite)');
  const [inviteEmail, setInviteEmail] = useState('student-demo@example.invalid');
  const [inviteTz, setInviteTz] = useState('Asia/Karachi');
  const [inviteLang, setInviteLang] = useState<LessonLanguage>('bilingual');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <div className="mx-auto max-w-[1260px] px-4 sm:px-6 pt-8 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[var(--zeela-border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
            Admin Preview · Demo · Sample Data
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
            Role Switch, Cohort Preview &amp; Production Gates
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
            Explore Student, Teacher, and Admin workflows in one offline preview. Real login,
            permissions, private storage, payments, and live classroom integrations remain unconfigured.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl border border-[var(--zeela-coral)]/45 px-4 py-2 text-[12.5px] font-semibold hover:bg-[var(--zeela-coral)]/10 whitespace-nowrap shrink-0"
          style={{ color: 'var(--zeela-coral)' }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Academy Demo Data</span>
        </button>
      </div>

      {/* Clearly Marked UI-Only Demo Role Switch */}
      <section className="mt-6 rounded-2xl border border-[var(--zeela-gold)]/45 bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <UserCog className="h-4 w-4 text-[var(--zeela-gold)]" />
            <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
              Demo Role Switch (UI Preview Only — Not Real Security)
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2.5 py-0.5 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
            <ShieldAlert className="h-3.5 w-3.5 text-[var(--zeela-gold)]" />
            <span>No server auth or RBAC active</span>
          </span>
        </div>

        <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
          Switching roles updates local UI emphasis only. Do not treat a client-side role toggle as access control; production requires verified accounts and server-side RBAC.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {ROLE_OPTIONS.map((opt) => {
            const active = academyState.role === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSwitchRole(opt.id)}
                aria-pressed={active}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)]'
                    : 'border-[var(--zeela-border)] hover:border-[var(--zeela-border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[var(--zeela-text)]">
                    {opt.title}
                  </span>
                  {active && (
                    <CheckCircle2 className="h-4 w-4 text-[var(--zeela-accent)]" />
                  )}
                </div>
                <p className="mt-1 text-[12px] text-[var(--zeela-text-secondary)]">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sample Cohort Roster + Invite Preview */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[var(--zeela-accent)]" />
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                Sample Cohort Roster (Fictional Demo Data)
              </h2>
            </div>
            <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
              {cohortRoster.length} sample entries
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[var(--zeela-border)] text-[10.5px] uppercase tracking-[0.09em] text-[var(--zeela-text-muted)]">
                  <th className="py-2 pr-3">Student</th>
                  <th className="py-2 pr-3">Location / TZ</th>
                  <th className="py-2 pr-3">Language</th>
                  <th className="py-2 pr-3">Lesson</th>
                  <th className="py-2">Practice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--zeela-border)]">
                {cohortRoster.map((stu) => (
                  <tr key={stu.id}>
                    <td className="py-2.5 pr-3 font-medium text-[var(--zeela-text)]">
                      {stu.displayName}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--zeela-text-secondary)]">
                      <div>{stu.cityLabel}</div>
                      <div className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                        {stu.timeZone}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono-tabular text-[var(--zeela-text-secondary)]">
                      {stu.preferredLanguage.toUpperCase()}
                    </td>
                    <td className="py-2.5 pr-3 font-mono-tabular">
                      <span
                        style={{
                          color: stu.lessonCompleted
                            ? 'var(--zeela-mint)'
                            : 'var(--zeela-text-secondary)',
                        }}
                      >
                        {stu.lessonCompleted ? 'Complete' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-2.5 font-mono-tabular text-[var(--zeela-text)]">
                      {stu.practiceBestScore}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Invite-Preview Screen */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[var(--zeela-gold)]" />
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                Invite-Preview Screen (Preview-Only)
              </h2>
            </div>
            <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-coral)]">
              Preview-only · Email not configured
            </span>
          </div>

          <div className="mt-3 space-y-3">
            <div>
              <label
                htmlFor="invite-name"
                className="block text-[11.5px] font-semibold text-[var(--zeela-text-secondary)]"
              >
                Sample Recipient Name
              </label>
              <input
                id="invite-name"
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-3 py-1.5 text-[12.5px] text-[var(--zeela-text)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="invite-email"
                  className="block text-[11.5px] font-semibold text-[var(--zeela-text-secondary)]"
                >
                  Placeholder Address
                </label>
                <input
                  id="invite-email"
                  type="text"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)]"
                />
              </div>

              <div>
                <label
                  htmlFor="invite-tz"
                  className="block text-[11.5px] font-semibold text-[var(--zeela-text-secondary)]"
                >
                  Cohort Timezone
                </label>
                <select
                  id="invite-tz"
                  value={inviteTz}
                  onChange={(e) => setInviteTz(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)]"
                >
                  {COMMON_STUDENT_TIMEZONES.map((tz) => (
                    <option key={tz.zone} value={tz.zone}>
                      {tz.zone}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="invite-lang"
                className="block text-[11.5px] font-semibold text-[var(--zeela-text-secondary)]"
              >
                Preferred Lesson Captions
              </label>
              <select
                id="invite-lang"
                value={inviteLang}
                onChange={(e) => setInviteLang(e.target.value as LessonLanguage)}
                className="mt-1 w-full rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)]"
              >
                <option value="bilingual">Bilingual (EN + UR)</option>
                <option value="ur">Urdu RTL</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 p-3 text-[12px] text-[var(--zeela-text-secondary)]">
              <div className="font-mono-tabular text-[10.5px] uppercase tracking-[0.1em] text-[var(--zeela-gold)]">
                Rendered Invite Preview
              </div>
              <p className="mt-1 text-[var(--zeela-text)]">
                Salam {inviteName}, you are preview-listed for Sajid Academy (Cohort 01, {inviteLang.toUpperCase()} captions, schedule localized for {inviteTz}).
              </p>
            </div>

            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-3 py-2 text-[12px] font-semibold text-[var(--zeela-text-muted)] opacity-70 cursor-not-allowed"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Send Live Invite (Disabled · Email &amp; Auth Not Configured)</span>
            </button>
          </div>
        </section>
      </div>

      {/* Approval History + Production Readiness Checklist */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--zeela-accent)]" />
            <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
              Approval History (Local)
            </h2>
          </div>

          <ul className="mt-4 space-y-2.5">
            {academyState.approvalHistory.map((entry) => (
              <li
                key={entry.id}
                className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3 text-[12px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px]">
                  <span className="font-semibold text-[var(--zeela-gold)]">
                    {entry.fromStatus} → {entry.toStatus}
                  </span>
                  <span className="text-[var(--zeela-text-muted)]">
                    {entry.timestampUtcIso.slice(0, 19).replace('T', ' ')} UTC
                  </span>
                </div>
                <div className="mt-1 font-medium text-[var(--zeela-text)]">
                  {entry.draftTitle}
                </div>
                <p className="mt-0.5 text-[var(--zeela-text-secondary)]">
                  {entry.note}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[var(--zeela-gold)]" />
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                Production-Readiness Checklist
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[var(--zeela-coral)]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>6 gates unconfigured / pending</span>
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {PRODUCTION_READINESS_GATES.map((gate) => {
              const ack = Boolean(academyState.checklistAck[gate.id]);
              return (
                <label
                  key={gate.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3.5 text-[12.5px]"
                >
                  <input
                    type="checkbox"
                    checked={ack}
                    onChange={() => onToggleChecklistGate(gate.id)}
                    className="mt-0.5 accent-[var(--zeela-accent-solid)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--zeela-text)]">
                        {gate.title}
                      </span>
                      <span className="rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-2 py-0.5 font-mono-tabular text-[10.5px] font-semibold text-[var(--zeela-coral)]">
                        {gate.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-[var(--zeela-text-secondary)]">
                      {gate.detail}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/40 p-3 text-[12px] text-[var(--zeela-text-secondary)]">
            <strong className="text-[var(--zeela-text)]">Demo Reset Isolation:</strong>{' '}
            Clicking &ldquo;Reset Academy Demo Data&rdquo; clears only{' '}
            <code className="font-mono-tabular">sajid.academy.state.v1</code> while keeping all existing
            ZEELA journal notes, chart drawings, bookmarks, and preferences untouched.
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          onResetAcademyDemo();
          setConfirmResetOpen(false);
        }}
        title="Reset Sajid Academy demo data?"
        message="This resets demo role, tutor progress, practice attempts, RSVPs, and Teacher Studio drafts back to defaults. Existing ZEELA journal notes and chart drawings are preserved."
        confirmLabel="Reset Academy Demo"
        destructive
      />
    </div>
  );
};
