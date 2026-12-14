import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crosshair,
  FlaskConical,
  Lock,
  MessageSquareWarning,
  RefreshCw,
  Scale,
  ShieldCheck,
  Ticket,
  Unlock,
  Users,
  XCircle,
} from 'lucide-react';
import {
  buildPilotChartStudy,
  pilotApi,
  PilotAssignmentSummary,
  PilotChallengeInfo,
  PilotCohortSummary,
  PilotExercisePayload,
  PilotInviteSummary,
  PilotSubmissionInfo,
  PilotTwinVerdict,
  PilotUserInfo,
} from '../services/pilotClient';
import type { ChartDrawing, LayerVisibility, ThemeMode } from '../types/zeela';
import { getVisibleStudyState } from '../utils/replayEngine';
import { ZeelaCandlestickChart } from './ZeelaCandlestickChart';

const VERDICT_OPTIONS: Array<{
  value: PilotTwinVerdict;
  labelEn: string;
  labelUr: string;
}> = [
  { value: 'Confirmed', labelEn: 'Confirmed', labelUr: 'تصدیق شدہ' },
  { value: 'Wait', labelEn: 'Wait', labelUr: 'انتظار کریں' },
  { value: 'Invalid', labelEn: 'Invalid', labelUr: 'منسوخ / غلط' },
];

// ===========================================================================
// 1. ADMIN PANEL (Cohorts + Single-Use Expirable Revocable Invites)
// ===========================================================================
export const PilotAdminPanel: React.FC<{
  token: string;
  user: PilotUserInfo;
}> = ({ token, user }) => {
  const [users, setUsers] = useState<PilotUserInfo[]>([]);
  const [cohorts, setCohorts] = useState<PilotCohortSummary[]>([]);
  const [assignments, setAssignments] = useState<PilotAssignmentSummary[]>([]);
  const [invites, setInvites] = useState<PilotInviteSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [cohortName, setCohortName] = useState('Pilot Rehearsal Cohort 01');
  const [cohortDesc, setCohortDesc] = useState(
    'Zero-payment private test cohort led by Sajid (South Africa SAST).'
  );
  const [teacherId, setTeacherId] = useState('pilot-teacher-sajid');

  const [inviteCohortId, setInviteCohortId] = useState('');
  const [inviteRole, setInviteRole] = useState<'student' | 'teacher'>('student');
  const [inviteRecipient, setInviteRecipient] = useState('Zoya N. (Test Student)');
  const [expiresInMinutes, setExpiresInMinutes] = useState('120');
  const [latestIssuedToken, setLatestIssuedToken] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await pilotApi.adminOverview(token);
      setUsers(res.users);
      setCohorts(res.cohorts);
      setAssignments(res.assignments);
      setInvites(res.invites);
      setInviteCohortId((prev) => prev || res.cohorts[0]?.id || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const teachers = useMemo(
    () => users.filter((u) => u.role === 'teacher'),
    [users]
  );

  const handleCreateCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    try {
      const res = await pilotApi.adminCreateCohort(token, {
        name: cohortName.trim(),
        description: cohortDesc.trim(),
        teacherId,
      });
      setInviteCohortId(res.cohort.id);
      setStatusMsg(
        `Created cohort "${res.cohort.name}" with draft assignment ${res.assignment.code} awaiting teacher approval.`
      );
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create cohort.');
    }
  };

  const handleIssueInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    setLatestIssuedToken(null);
    try {
      const res = await pilotApi.adminCreateInvite(token, {
        cohortId: inviteCohortId,
        role: inviteRole,
        recipientLabel: inviteRecipient.trim(),
        expiresInMinutes: Number.parseInt(expiresInMinutes, 10) || 120,
      });
      setLatestIssuedToken(res.rawInviteToken);
      setStatusMsg(
        `Issued single-use ${res.invite.role} invite for ${res.invite.cohortName}. Token is shown once below.`
      );
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not issue invite.');
    }
  };

  const handleRevoke = async (inviteId: string) => {
    setError(null);
    try {
      await pilotApi.adminRevokeInvite(token, inviteId);
      setStatusMsg('Invite revoked on server.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not revoke invite.');
    }
  };

  return (
    <div className="mx-auto max-w-[1260px] px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-5">
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
              Pilot Admin Console · Signed in as {user.displayName}
            </p>
            <h1 className="mt-1 font-editorial text-2xl sm:text-3xl font-medium text-[var(--zeela-text)]">
              Test Cohorts &amp; Single-Use Invitations
            </h1>
            <p className="mt-1 text-[13px] text-[var(--zeela-text-secondary)]">
              Server-enforced admin controls. Invitations store hashed tokens only, expire cleanly, redeem once, and can be revoked at any time. No real emails are dispatched.
            </p>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-border-strong)] px-3 py-2 text-[12px] font-semibold text-[var(--zeela-text)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-3 rounded-xl border border-[var(--zeela-coral)]/50 bg-[var(--zeela-coral)]/10 p-3 text-[12.5px] text-[var(--zeela-coral)]">
            {error}
          </div>
        )}
        {statusMsg && (
          <div role="status" className="mt-3 rounded-xl border border-[var(--zeela-mint)]/50 bg-[var(--zeela-mint)]/10 p-3 text-[12.5px] text-[var(--zeela-mint)]">
            {statusMsg}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Create Test Cohort */}
        <form
          onSubmit={handleCreateCohort}
          className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-3"
        >
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--zeela-accent)]" />
            <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
              1. Create Test Cohort
            </h2>
          </div>

          <div>
            <label htmlFor="admin-cohort-name" className="block text-[11.5px] font-semibold text-[var(--zeela-text)]">
              Cohort Name
            </label>
            <input
              id="admin-cohort-name"
              type="text"
              required
              value={cohortName}
              onChange={(e) => setCohortName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[12.5px] text-[var(--zeela-text)]"
            />
          </div>

          <div>
            <label htmlFor="admin-cohort-teacher" className="block text-[11.5px] font-semibold text-[var(--zeela-text)]">
              Assigned Teacher
            </label>
            <select
              id="admin-cohort-teacher"
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[12.5px] text-[var(--zeela-text)]"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.displayName} ({t.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="admin-cohort-desc" className="block text-[11.5px] font-semibold text-[var(--zeela-text)]">
              Notes
            </label>
            <input
              id="admin-cohort-desc"
              type="text"
              value={cohortDesc}
              onChange={(e) => setCohortDesc(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[12.5px] text-[var(--zeela-text)]"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[12.5px] font-semibold text-white"
          >
            Create Cohort &amp; Seed Draft Exercise
          </button>
        </form>

        {/* Issue Single-Use Invite */}
        <form
          onSubmit={handleIssueInvite}
          className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-3"
        >
          <div className="flex items-center gap-2">
            <Ticket className="h-4 w-4 text-[var(--zeela-gold)]" />
            <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
              2. Issue Single-Use Invite
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="invite-cohort-select" className="block text-[11.5px] font-semibold text-[var(--zeela-text)]">
                Target Cohort
              </label>
              <select
                id="invite-cohort-select"
                value={inviteCohortId}
                onChange={(e) => setInviteCohortId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[12.5px] text-[var(--zeela-text)]"
              >
                {cohorts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="invite-role-select" className="block text-[11.5px] font-semibold text-[var(--zeela-text)]">
                Invite Role
              </label>
              <select
                id="invite-role-select"
                value={inviteRole}
                onChange={(e) =>
                  setInviteRole(e.target.value === 'teacher' ? 'teacher' : 'student')
                }
                className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[12.5px] text-[var(--zeela-text)]"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="invite-recipient-label" className="block text-[11.5px] font-semibold text-[var(--zeela-text)]">
                Test Recipient Label
              </label>
              <input
                id="invite-recipient-label"
                type="text"
                value={inviteRecipient}
                onChange={(e) => setInviteRecipient(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[12.5px] text-[var(--zeela-text)]"
              />
            </div>

            <div>
              <label htmlFor="invite-expiry-min" className="block text-[11.5px] font-semibold text-[var(--zeela-text)]">
                Expires In (Minutes)
              </label>
              <input
                id="invite-expiry-min"
                type="number"
                min={5}
                max={10080}
                value={expiresInMinutes}
                onChange={(e) => setExpiresInMinutes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 font-mono-tabular text-[12.5px] text-[var(--zeela-text)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!inviteCohortId}
            className="rounded-xl border border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] px-4 py-2 text-[12.5px] font-semibold text-[var(--zeela-gold)] disabled:opacity-45"
          >
            Generate Single-Use Invite Token
          </button>

          {latestIssuedToken && (
            <div
              data-testid="issued-invite-token-box"
              className="rounded-xl border border-[var(--zeela-mint)]/55 bg-[var(--zeela-mint)]/10 p-3 text-[12px]"
            >
              <div className="font-semibold text-[var(--zeela-mint)]">
                Single-Use Invite Token (copy for test student sign-in; stored hashed on server):
              </div>
              <code
                data-testid="issued-invite-token-value"
                className="mt-1 block break-all rounded bg-[var(--zeela-surface)] px-2.5 py-1.5 font-mono-tabular text-[12px] text-[var(--zeela-text)]"
              >
                {latestIssuedToken}
              </code>
            </div>
          )}
        </form>
      </div>

      {/* Cohorts & Invites Lists */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-3">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Active Test Cohorts ({cohorts.length})
          </h2>
          <div className="space-y-2.5">
            {cohorts.map((c) => {
              const cohortAssignments = assignments.filter((a) => a.cohortId === c.id);
              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3 text-[12px]"
                >
                  <div className="font-semibold text-[var(--zeela-text)]">{c.name}</div>
                  <div className="mt-0.5 text-[var(--zeela-text-secondary)]">
                    Teachers: {c.teacherIds?.length ?? 0} · Students: {c.studentIds?.length ?? 0} · Assignments: {cohortAssignments.length}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-3">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Issued Invites ({invites.length})
          </h2>
          {invites.length === 0 ? (
            <p className="text-[12.5px] text-[var(--zeela-text-muted)]">
              No single-use invites issued yet.
            </p>
          ) : (
            <div className="space-y-2">
              {invites.map((inv) => {
                const isExpired = Date.parse(inv.expiresAtUtc) <= Date.now();
                const statusLabel = inv.revokedAtUtc
                  ? 'Revoked'
                  : inv.usedAtUtc
                  ? 'Used (Single-use)'
                  : isExpired
                  ? 'Expired'
                  : 'Active';
                return (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3 text-[12px]"
                  >
                    <div>
                      <div className="font-semibold text-[var(--zeela-text)]">
                        {inv.recipientLabel} ({inv.role})
                      </div>
                      <div className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                        {inv.cohortName} · {inv.tokenPreview} · {statusLabel}
                      </div>
                    </div>
                    {!inv.revokedAtUtc && !inv.usedAtUtc && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(inv.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--zeela-coral)]/50 px-2.5 py-1 text-[11px] font-semibold text-[var(--zeela-coral)]"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Revoke</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

// ===========================================================================
// 2. TEACHER STUDIO PANEL (Cohort Scoped Assignments & Calibration Queue)
// ===========================================================================
export const PilotTeacherStudioPanel: React.FC<{
  token: string;
  user: PilotUserInfo;
}> = ({ token, user }) => {
  const [cohorts, setCohorts] = useState<PilotCohortSummary[]>([]);
  const [assignments, setAssignments] = useState<PilotAssignmentSummary[]>([]);
  const [submissions, setSubmissions] = useState<PilotSubmissionInfo[]>([]);
  const [challenges, setChallenges] = useState<PilotChallengeInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [decisionDrafts, setDecisionDrafts] = useState<
    Record<string, 'accepted_alternative' | 'explained_correction'>
  >({});
  const [noteEnDrafts, setNoteEnDrafts] = useState<Record<string, string>>({});
  const [noteUrDrafts, setNoteUrDrafts] = useState<Record<string, string>>({});

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await pilotApi.teacherWorkspace(token);
      setCohorts(res.cohorts);
      setAssignments(res.assignments);
      setSubmissions(res.submissions);
      setChallenges(res.challenges);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load teacher workspace.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleApproveAssignment = async (assignmentId: string) => {
    setError(null);
    setStatusMsg(null);
    try {
      const res = await pilotApi.teacherApproveAssignment(token, assignmentId);
      setStatusMsg(
        `Approved ${res.assignment.code} (${res.assignment.rubricVersion}) for enrolled cohort students.`
      );
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not approve assignment.');
    }
  };

  const handleResolveChallenge = async (challengeId: string) => {
    setError(null);
    setStatusMsg(null);
    const decision = decisionDrafts[challengeId] ?? 'accepted_alternative';
    const noteEn = (noteEnDrafts[challengeId] ?? '').trim();
    const noteUr = (noteUrDrafts[challengeId] ?? '').trim();
    try {
      const res = await pilotApi.teacherResolveChallenge(token, challengeId, {
        decision,
        noteEn,
        noteUr: noteUr || undefined,
      });
      setStatusMsg(
        `Saved attributed teacher correction (${res.challenge.teacherCorrection?.decision}) while preserving ${res.challenge.originalRubricVersion} untouched.`
      );
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save review.');
    }
  };

  return (
    <div className="mx-auto max-w-[1260px] px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-5">
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
              Pilot Teacher Studio · Cohort-Scoped RBAC · {user.displayName}
            </p>
            <h1 className="mt-1 font-editorial text-2xl sm:text-3xl font-medium text-[var(--zeela-text)]">
              Assigned Cohort Exercises &amp; Calibration Queue
            </h1>
            <p className="mt-1 text-[13px] text-[var(--zeela-text-secondary)]">
              You see only cohorts assigned to you ({cohorts.map((c) => c.name).join(', ') || 'None'}). Approving an exercise unlocks it (strictly up to cutoff) for students in that cohort. Teacher corrections save separately without auto-approving rules.
            </p>
          </div>
          <button
            type="button"
            onClick={loadWorkspace}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-border-strong)] px-3 py-2 text-[12px] font-semibold text-[var(--zeela-text)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-3 rounded-xl border border-[var(--zeela-coral)]/50 bg-[var(--zeela-coral)]/10 p-3 text-[12.5px] text-[var(--zeela-coral)]">
            {error}
          </div>
        )}
        {statusMsg && (
          <div role="status" className="mt-3 rounded-xl border border-[var(--zeela-mint)]/50 bg-[var(--zeela-mint)]/10 p-3 text-[12.5px] text-[var(--zeela-mint)]">
            {statusMsg}
          </div>
        )}
      </section>

      {/* Assigned Twin Chart Exercises */}
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-3">
        <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
          Twin Chart Assignments in Your Assigned Cohorts ({assignments.length})
        </h2>
        <div className="space-y-2.5">
          {assignments.map((asg) => {
            const cohortName =
              cohorts.find((c) => c.id === asg.cohortId)?.name ?? asg.cohortId;
            return (
              <div
                key={asg.id}
                data-testid={`teacher-assignment-${asg.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px]">
                    <span className="font-semibold text-[var(--zeela-gold)]">
                      {asg.code}
                    </span>
                    <span className="text-[var(--zeela-text-muted)]">
                      Cohort: {cohortName}
                    </span>
                    <span className="rounded border border-[var(--zeela-border)] px-1.5 py-0.5 text-[10.5px] text-[var(--zeela-text-secondary)]">
                      {asg.rubricVersion}
                    </span>
                  </div>
                  <div className="mt-1 text-[13.5px] font-semibold text-[var(--zeela-text)]">
                    {asg.titleEn}
                  </div>
                </div>

                {asg.status === 'draft' ? (
                  <button
                    type="button"
                    onClick={() => handleApproveAssignment(asg.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-3.5 py-2 text-[12px] font-semibold text-white shrink-0"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Approve Exercise for Cohort</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--zeela-mint)]/50 bg-[var(--zeela-mint)]/10 px-3 py-1 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-mint)]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Approved · {asg.approvedByName}</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Sealed Cohort Submissions Summary */}
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-2.5">
        <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
          Sealed Student Submissions ({submissions.length})
        </h2>
        {submissions.length === 0 ? (
          <p className="text-[12.5px] text-[var(--zeela-text-muted)]">
            No sealed student submissions in your assigned cohort yet.
          </p>
        ) : (
          <div className="space-y-2">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 p-3 text-[12px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--zeela-text)]">
                    {sub.studentDisplayName} · Verdict: {sub.verdict} (Bar {sub.decidingBarIndex + 1})
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[var(--zeela-mint)]">
                    Sealed · {sub.rubricVersion}
                  </span>
                </div>
                <p className="mt-1 text-[var(--zeela-text-secondary)]">
                  &ldquo;{sub.explanation}&rdquo;
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Cohort Calibration Queue */}
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-4">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-[var(--zeela-gold)]" />
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Assigned Cohort Calibration Challenges ({challenges.length})
          </h2>
        </div>

        {challenges.length === 0 ? (
          <p className="text-[12.5px] text-[var(--zeela-text-muted)]">
            No challenged submissions in your assigned cohorts yet.
          </p>
        ) : (
          <div className="space-y-4">
            {challenges.map((ch) => {
              const decision =
                decisionDrafts[ch.id] ??
                ch.teacherCorrection?.decision ??
                'accepted_alternative';
              const noteEn =
                noteEnDrafts[ch.id] ?? ch.teacherCorrection?.noteEn ?? '';
              const noteUr =
                noteUrDrafts[ch.id] ?? ch.teacherCorrection?.noteUr ?? '';

              return (
                <article
                  key={ch.id}
                  data-testid={`pilot-challenge-${ch.id}`}
                  className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/40 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                        {ch.studentDisplayName} · Bar {ch.frozenSnapshot.decisionBarNumber} Cutoff
                      </span>
                      <div className="text-[13px] font-semibold text-[var(--zeela-text)]">
                        Student Marked: {ch.studentMarking.verdict} · Challenge: {ch.challengeReason}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                      Preserved Rubric: {ch.originalRubricVersion}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 text-[12px]">
                    <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3">
                      <div className="font-semibold text-[var(--zeela-text)]">
                        Original Rubric ({ch.originalRubricVersion} · Immutable)
                      </div>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--zeela-text-secondary)]">
                        {ch.originalRubricSnapshot.criteriaEn.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-[var(--zeela-accent)]/40 bg-[var(--zeela-surface)] p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--zeela-text)]">
                          Separate Attributed Teacher Review
                        </span>
                        <span className="font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                          Auto-rule edits: Off
                        </span>
                      </div>

                      {ch.teacherCorrection ? (
                        <div className="space-y-1.5">
                          <div className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-mint)]">
                            {ch.teacherCorrection.decision === 'accepted_alternative'
                              ? 'Accepted Valid Alternative'
                              : 'Explained Correction'}{' '}
                            · {ch.teacherCorrection.reviewerDisplayName}
                          </div>
                          <p className="text-[var(--zeela-text)]">
                            {ch.teacherCorrection.noteEn}
                          </p>
                          {ch.teacherCorrection.noteUr && (
                            <p dir="rtl" lang="ur" className="text-right text-[13px] text-[var(--zeela-text-secondary)]">
                              {ch.teacherCorrection.noteUr}
                            </p>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setDecisionDrafts((prev) => ({
                                  ...prev,
                                  [ch.id]: 'accepted_alternative',
                                }))
                              }
                              className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                                decision === 'accepted_alternative'
                                  ? 'border-[var(--zeela-mint)] bg-[var(--zeela-mint)]/15 text-[var(--zeela-mint)]'
                                  : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                              }`}
                            >
                              Accept Valid Alternative
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDecisionDrafts((prev) => ({
                                  ...prev,
                                  [ch.id]: 'explained_correction',
                                }))
                              }
                              className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                                decision === 'explained_correction'
                                  ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                                  : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                              }`}
                            >
                              Explain Correction
                            </button>
                          </div>

                          <textarea
                            rows={2}
                            aria-label="Teacher calibration note English"
                            value={noteEn}
                            onChange={(e) =>
                              setNoteEnDrafts((prev) => ({
                                ...prev,
                                [ch.id]: e.target.value,
                              }))
                            }
                            placeholder="Write attributed teacher feedback (English)..."
                            className="w-full rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-2.5 py-1.5 text-[12px] text-[var(--zeela-text)]"
                          />

                          <textarea
                            rows={2}
                            dir="rtl"
                            lang="ur"
                            aria-label="Teacher calibration note Urdu"
                            value={noteUr}
                            onChange={(e) =>
                              setNoteUrDrafts((prev) => ({
                                ...prev,
                                [ch.id]: e.target.value,
                              }))
                            }
                            placeholder="اختیاری اردو وضاحت..."
                            className="w-full rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-2.5 py-1.5 text-right text-[12.5px] text-[var(--zeela-text)]"
                          />

                          <button
                            type="button"
                            disabled={noteEn.trim().length < 4}
                            onClick={() => handleResolveChallenge(ch.id)}
                            className="rounded-lg bg-[var(--zeela-accent-solid)] px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-45"
                          >
                            Save Separate Teacher Correction
                          </button>
                        </>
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

// ===========================================================================
// 3. STUDENT PRACTICE PANEL (Server-Gated Twin Charts + Seal Before Feedback)
// ===========================================================================
export const PilotStudentPracticePanel: React.FC<{
  token: string;
  user: PilotUserInfo;
  theme: ThemeMode;
  layers: LayerVisibility;
  showGrid: boolean;
  showCrosshair: boolean;
}> = ({ token, user, theme, layers, showGrid, showCrosshair }) => {
  const [cohorts, setCohorts] = useState<PilotCohortSummary[]>([]);
  const [assignments, setAssignments] = useState<PilotAssignmentSummary[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('');
  const [payload, setPayload] = useState<PilotExercisePayload | null>(null);

  const [verdict, setVerdict] = useState<PilotTwinVerdict | null>(null);
  const [decidingBarIndex, setDecidingBarIndex] = useState<number>(26);
  const [markedPriceInput, setMarkedPriceInput] = useState<string>('2649.80');
  const [explanation, setExplanation] = useState<string>('');
  const [challengeReason, setChallengeReason] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadWorkspaceAndExercise = useCallback(
    async (preferAssignmentId?: string) => {
      setLoading(true);
      setError(null);
      try {
        const ws = await pilotApi.studentWorkspace(token);
        setCohorts(ws.cohorts);
        setAssignments(ws.assignments);

        const targetId =
          preferAssignmentId || selectedAssignmentId || ws.assignments[0]?.id || '';
        setSelectedAssignmentId(targetId);

        if (targetId) {
          const exRes = await pilotApi.studentGetAssignment(token, targetId);
          setPayload(exRes);
          setDecidingBarIndex(exRes.exercise.decisionBarIndex);
          if (exRes.exercise.quickPricePresets[1]) {
            setMarkedPriceInput(exRes.exercise.quickPricePresets[1].toFixed(2));
          }
          if (exRes.sealedSubmission) {
            setVerdict(exRes.sealedSubmission.verdict);
            setDecidingBarIndex(exRes.sealedSubmission.decidingBarIndex);
            setExplanation(exRes.sealedSubmission.explanation);
            if (exRes.sealedSubmission.markedPrice !== null) {
              setMarkedPriceInput(exRes.sealedSubmission.markedPrice.toFixed(2));
            }
          }
        } else {
          setPayload(null);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load approved cohort work.'
        );
      } finally {
        setLoading(false);
      }
    },
    [selectedAssignmentId, token]
  );

  useEffect(() => {
    loadWorkspaceAndExercise();
  }, [loadWorkspaceAndExercise]);

  const exercise = payload?.exercise ?? null;
  const sealedSubmission = payload?.sealedSubmission ?? null;
  const linkedChallenge = payload?.linkedChallenge ?? null;
  const isSubmitted = sealedSubmission !== null;

  const studyA = useMemo(() => {
    if (!exercise) return null;
    return buildPilotChartStudy(
      `${exercise.id}-A`,
      `${exercise.code}-A`,
      exercise.candlesA
    );
  }, [exercise]);

  const studyB = useMemo(() => {
    if (!exercise) return null;
    return buildPilotChartStudy(
      `${exercise.id}-B`,
      `${exercise.code}-B`,
      exercise.candlesB
    );
  }, [exercise]);

  const visibleA = useMemo(() => {
    if (!studyA || !exercise) return null;
    const cursor = isSubmitted
      ? exercise.candlesA.length - 1
      : exercise.decisionBarIndex;
    return getVisibleStudyState(studyA, '15m', cursor);
  }, [studyA, exercise, isSubmitted]);

  const visibleB = useMemo(() => {
    if (!studyB || !exercise) return null;
    const cursor = isSubmitted
      ? exercise.candlesB.length - 1
      : exercise.decisionBarIndex;
    return getVisibleStudyState(studyB, '15m', cursor);
  }, [studyB, exercise, isSubmitted]);

  const parsedPrice = Number.parseFloat(markedPriceInput);
  const drawingsA: ChartDrawing[] = useMemo(() => {
    if (!studyA || !exercise || !Number.isFinite(parsedPrice)) return [];
    return [
      {
        id: 'pilot-mark-a',
        studyId: studyA.id,
        timeframe: '15m',
        tool: 'hline',
        p1: { tfIndex: exercise.decisionBarIndex, price: parsedPrice },
        label: 'YOUR MARK',
        color: '#D4A853',
        createdAtMs: 0,
      },
    ];
  }, [studyA, exercise, parsedPrice]);

  const drawingsB: ChartDrawing[] = useMemo(() => {
    if (!studyB || !exercise || !Number.isFinite(parsedPrice)) return [];
    return [
      {
        id: 'pilot-mark-b',
        studyId: studyB.id,
        timeframe: '15m',
        tool: 'hline',
        p1: { tfIndex: exercise.decisionBarIndex, price: parsedPrice },
        label: 'YOUR MARK',
        color: '#D4A853',
        createdAtMs: 0,
      },
    ];
  }, [studyB, exercise, parsedPrice]);

  const handleSubmitAndSeal = async () => {
    if (!exercise || !payload || !verdict) return;
    setSubmitting(true);
    setError(null);
    setStatusMsg(null);
    try {
      await pilotApi.studentSubmitAssignment(token, payload.assignment.id, {
        verdict,
        decidingBarIndex,
        markedPrice: Number.isFinite(parsedPrice) ? parsedPrice : null,
        explanation: explanation.trim(),
      });
      setStatusMsg(
        'Submission sealed on server first; structural feedback and explanation are now unlocked.'
      );
      await loadWorkspaceAndExercise(payload.assignment.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChallenge = async () => {
    if (!sealedSubmission || !payload) return;
    setSubmitting(true);
    setError(null);
    try {
      await pilotApi.studentChallengeSubmission(
        token,
        sealedSubmission.id,
        challengeReason.trim() ||
          'Requesting Sajid to calibrate alternative interpretation.'
      );
      setChallengeReason('');
      setStatusMsg(
        'Challenge submitted to your cohort teacher with the original rubric version preserved.'
      );
      await loadWorkspaceAndExercise(payload.assignment.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Challenge failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-mint)]/50 bg-[var(--zeela-mint)]/10 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-mint)]">
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Pilot Practice · {user.displayName}</span>
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                Cohort: {cohorts.map((c) => c.name).join(', ') || 'None'}
              </span>
            </div>
            <h1 className="mt-1.5 font-editorial text-2xl font-medium text-[var(--zeela-text)]">
              Assigned Approved Twin Chart Practice
            </h1>
          </div>

          <button
            type="button"
            onClick={() => loadWorkspaceAndExercise(selectedAssignmentId)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--zeela-border)] px-3 py-1.5 text-[12px] font-semibold text-[var(--zeela-text)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync Cohort Status</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-3 rounded-xl border border-[var(--zeela-coral)]/50 bg-[var(--zeela-coral)]/10 p-3 text-[12.5px] text-[var(--zeela-coral)]">
            {error}
          </div>
        )}
        {statusMsg && (
          <div role="status" className="mt-3 rounded-xl border border-[var(--zeela-mint)]/50 bg-[var(--zeela-mint)]/10 p-3 text-[12.5px] text-[var(--zeela-mint)]">
            {statusMsg}
          </div>
        )}

        {assignments.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[var(--zeela-gold)]/40 bg-[var(--zeela-gold-soft)]/50 p-4 text-[13px] text-[var(--zeela-text)]">
            No teacher-approved exercises are published to your cohort yet. Your teacher must approve a draft Twin Chart exercise before it becomes visible here.
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {assignments.map((asg) => (
              <button
                key={asg.id}
                type="button"
                onClick={() => loadWorkspaceAndExercise(asg.id)}
                className={`rounded-xl border px-3 py-2 text-left text-[12px] font-semibold ${
                  asg.id === selectedAssignmentId
                    ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-text)]'
                    : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                }`}
              >
                {asg.code}: {asg.titleEn}
              </button>
            ))}
          </div>
        )}
      </section>

      {exercise && visibleA && visibleB && studyA && studyB && (
        <>
          {/* Controlled Difference + Anti-Spoiler Notice */}
          <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] px-2.5 py-0.5 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                {exercise.cutoffEnforced ? (
                  <>
                    <Lock className="h-3 w-3 text-[var(--zeela-gold)]" />
                    <span>
                      Server delivered {exercise.candlesA.length} bars (up to Bar{' '}
                      {exercise.decisionBarIndex + 1}) · Future bars &amp; rubric omitted
                    </span>
                  </>
                ) : (
                  <>
                    <Unlock className="h-3 w-3 text-[var(--zeela-mint)]" />
                    <span>
                      Sealed at {sealedSubmission?.sealedAtUtc.slice(0, 19).replace('T', ' ')} UTC · Future bars unlocked
                    </span>
                  </>
                )}
              </span>

              <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                Rubric: {exercise.rubricVersion} · Evidence grading only
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <p className="text-[12.5px] text-[var(--zeela-text)]">
                {exercise.controlledFeatureEn}
              </p>
              <p dir="rtl" lang="ur" className="text-right text-[13px] text-[var(--zeela-text)]">
                {exercise.controlledFeatureUr}
              </p>
            </div>
          </section>

          {/* Frozen Twin Charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {[
              {
                labelEn: exercise.chartALabelEn,
                labelUr: exercise.chartALabelUr,
                study: studyA,
                visible: visibleA,
                drawings: drawingsA,
                sideKey: 'a',
              },
              {
                labelEn: exercise.chartBLabelEn,
                labelUr: exercise.chartBLabelUr,
                study: studyB,
                visible: visibleB,
                drawings: drawingsB,
                sideKey: 'b',
              },
            ].map((item) => {
              const bar = item.study.candles15m[exercise.decisionBarIndex];
              return (
                <div
                  key={item.sideKey}
                  data-testid={`pilot-chart-${item.sideKey}`}
                  className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3 shadow-[var(--zeela-shadow)]"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
                    <div>
                      <div className="font-mono-tabular text-[11px] font-semibold uppercase text-[var(--zeela-gold)]">
                        {item.labelEn}
                      </div>
                      <div dir="rtl" lang="ur" className="text-right text-[12px] text-[var(--zeela-text-secondary)]">
                        {item.labelUr}
                      </div>
                    </div>
                    {bar && (
                      <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]">
                        Bar {exercise.decisionBarIndex + 1} Close: {bar.close.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <div className="min-h-[260px] flex flex-col">
                    <ZeelaCandlestickChart
                      visibleState={item.visible}
                      simulatedSetup={item.study.simulatedSetup}
                      displayPreset="minimal"
                      timeframe="15m"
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
                      studyCode={item.study.code}
                      paneTitle={item.labelEn}
                      selectedPointId={null}
                      onSelectPoint={() => {}}
                      replay15mIndex={
                        isSubmitted
                          ? item.study.candles15m.length - 1
                          : exercise.decisionBarIndex
                      }
                      max15mIndex={item.study.candles15m.length - 1}
                      maxAllowed15mIndex={
                        isSubmitted ? undefined : exercise.decisionBarIndex
                      }
                      onChangeReplayIndex={() => {}}
                      isPlaying={false}
                      onTogglePlay={() => {}}
                      replaySpeed={1}
                      onCycleReplaySpeed={() => {}}
                      drawings={item.drawings}
                      studyId={item.study.id}
                      compactPane
                      studentMode
                      onQuickChartMark={(pt) => {
                        if (isSubmitted) return;
                        setMarkedPriceInput(pt.price.toFixed(2));
                      }}
                    />
                  </div>
                  {!isSubmitted && (
                    <div className="mt-1.5 flex items-center justify-end gap-1 font-mono-tabular text-[11px] text-[var(--zeela-gold)]">
                      <Crosshair className="h-3 w-3" />
                      <span>Click chart to mark level</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Student Form & Sealed Post-Submit Review */}
          <section className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 sm:p-5 shadow-[var(--zeela-shadow)] space-y-4">
            <div className="grid grid-cols-1 gap-3 border-b border-[var(--zeela-border)] pb-3 lg:grid-cols-2">
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                {exercise.questionPromptEn}
              </h2>
              <p dir="rtl" lang="ur" className="text-right text-[14px] text-[var(--zeela-text)]">
                {exercise.questionPromptUr}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-6">
                <div>
                  <label htmlFor="pilot-price-input" className="block text-[12px] font-semibold text-[var(--zeela-text)]">
                    1. Marked Price Level
                  </label>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <input
                      id="pilot-price-input"
                      type="number"
                      step="0.10"
                      disabled={isSubmitted}
                      value={markedPriceInput}
                      onChange={(e) => setMarkedPriceInput(e.target.value)}
                      className="w-36 rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-1.5 font-mono-tabular text-[13px] text-[var(--zeela-text)]"
                    />
                    {!isSubmitted &&
                      exercise.quickPricePresets.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setMarkedPriceInput(p.toFixed(2))}
                          className="rounded-md border border-[var(--zeela-border)] px-2.5 py-1 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]"
                        >
                          {p.toFixed(2)}
                        </button>
                      ))}
                  </div>
                </div>

                <div>
                  <div className="text-[12px] font-semibold text-[var(--zeela-text)]">
                    2. Verdict (Confirmed / Wait / Invalid)
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {VERDICT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={isSubmitted}
                        aria-pressed={verdict === opt.value}
                        onClick={() => setVerdict(opt.value)}
                        className={`rounded-xl border px-2.5 py-2 text-center ${
                          verdict === opt.value
                            ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-text)]'
                            : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                        }`}
                      >
                        <div className="text-[12px] font-semibold">{opt.labelEn}</div>
                        <div dir="rtl" lang="ur" className="text-[11.5px]">
                          {opt.labelUr}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[12px] font-semibold text-[var(--zeela-text)]">
                    3. Deciding Candle
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {exercise.candidateBars.map((barIdx) => (
                      <button
                        key={barIdx}
                        type="button"
                        disabled={isSubmitted}
                        aria-pressed={decidingBarIndex === barIdx}
                        onClick={() => setDecidingBarIndex(barIdx)}
                        className={`rounded-lg border px-3 py-1.5 font-mono-tabular text-[12px] font-semibold ${
                          decidingBarIndex === barIdx
                            ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)] text-[var(--zeela-text)]'
                            : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]'
                        }`}
                      >
                        Bar {barIdx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3 lg:col-span-6">
                <div>
                  <label htmlFor="pilot-explain-why" className="block text-[12px] font-semibold text-[var(--zeela-text)]">
                    4. Explain Chart Reasoning (no P&amp;L grading)
                  </label>
                  <textarea
                    id="pilot-explain-why"
                    rows={4}
                    disabled={isSubmitted}
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Explain why Bar 27 is Wait / Confirmed / Invalid based on wick vs body close..."
                    className="mt-1.5 w-full rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[12.5px] text-[var(--zeela-text)]"
                  />
                </div>

                {!isSubmitted ? (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={submitting || !verdict || explanation.trim().length < 8}
                      onClick={handleSubmitAndSeal}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[12.5px] font-semibold text-white disabled:opacity-45"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Submit &amp; Seal Chart Reasoning</span>
                    </button>
                  </div>
                ) : (
                  <div
                    data-testid="pilot-sealed-feedback"
                    className="space-y-3 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 p-4"
                  >
                    <div className="flex items-start gap-2">
                      {sealedSubmission.feedback.verdictMatched ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-mint)]" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zeela-coral)]" />
                      )}
                      <div className="text-[12.5px]">
                        <div className="font-semibold text-[var(--zeela-text)]">
                          {sealedSubmission.feedback.summaryEn}
                        </div>
                        <p dir="rtl" lang="ur" className="mt-1 text-right text-[13px] text-[var(--zeela-text-secondary)]">
                          {sealedSubmission.feedback.summaryUr}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3 text-[12px]">
                      <div className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-gold)]">
                        Unlocked Sample Review ({sealedSubmission.rubricVersion})
                      </div>
                      <p className="mt-1 text-[var(--zeela-text-secondary)]">
                        {sealedSubmission.feedback.unlockedSampleAnswer.explanationEn}
                      </p>
                      <p dir="rtl" lang="ur" className="mt-1 text-right text-[13px] text-[var(--zeela-text-secondary)]">
                        {sealedSubmission.feedback.unlockedSampleAnswer.explanationUr}
                      </p>
                    </div>

                    {linkedChallenge ? (
                      <div
                        data-testid="pilot-student-challenge-status"
                        className="rounded-lg border border-[var(--zeela-accent)]/45 bg-[var(--zeela-surface)] p-3 text-[12px] space-y-2"
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-[var(--zeela-text)]">
                          <MessageSquareWarning className="h-4 w-4 text-[var(--zeela-gold)]" />
                          <span>
                            Calibration Challenge ({linkedChallenge.originalRubricVersion} preserved)
                          </span>
                        </div>
                        <p className="text-[var(--zeela-text-secondary)]">
                          Reason: {linkedChallenge.challengeReason}
                        </p>
                        {linkedChallenge.teacherCorrection ? (
                          <div
                            data-testid="pilot-student-teacher-review"
                            className="rounded-lg border border-[var(--zeela-mint)]/50 bg-[var(--zeela-mint)]/10 p-2.5"
                          >
                            <div className="font-mono-tabular text-[11px] font-semibold text-[var(--zeela-mint)]">
                              Teacher Review ({linkedChallenge.teacherCorrection.reviewerDisplayName} ·{' '}
                              {linkedChallenge.teacherCorrection.decision === 'accepted_alternative'
                                ? 'Accepted Valid Alternative'
                                : 'Explained Correction'}
                              )
                            </div>
                            <p className="mt-1 text-[var(--zeela-text)]">
                              {linkedChallenge.teacherCorrection.noteEn}
                            </p>
                            {linkedChallenge.teacherCorrection.noteUr && (
                              <p dir="rtl" lang="ur" className="mt-1 text-right text-[13px] text-[var(--zeela-text-secondary)]">
                                {linkedChallenge.teacherCorrection.noteUr}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="font-mono-tabular text-[11px] text-[var(--zeela-gold)]">
                            Awaiting cohort teacher review...
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={challengeReason}
                          onChange={(e) => setChallengeReason(e.target.value)}
                          placeholder="Challenge note for teacher review..."
                          className="flex-1 rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface)] px-3 py-1.5 text-[12px] text-[var(--zeela-text)]"
                        />
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleChallenge}
                          className="rounded-lg border border-[var(--zeela-gold)]/55 bg-[var(--zeela-gold-soft)] px-3 py-1.5 text-[12px] font-semibold text-[var(--zeela-gold)] whitespace-nowrap"
                        >
                          Challenge for Teacher Review
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
