import React, { useState } from 'react';
import {
  AlertTriangle,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  TicketCheck,
} from 'lucide-react';
import {
  pilotApi,
  PilotRole,
  PilotStatusResponse,
  PilotUserInfo,
} from '../services/pilotClient';

interface PilotGatePanelProps {
  status: PilotStatusResponse | null;
  statusError: string | null;
  loadingStatus: boolean;
  currentUser: PilotUserInfo | null;
  requiredRole?: PilotRole;
  onAuthenticated: (token: string, user: PilotUserInfo) => void;
  onLogout: () => void;
  onBackToDemo: () => void;
}

export const PilotGatePanel: React.FC<PilotGatePanelProps> = ({
  status,
  statusError,
  loadingStatus,
  currentUser,
  requiredRole,
  onAuthenticated,
  onLogout,
  onBackToDemo,
}) => {
  const [inviteToken, setInviteToken] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleEmulatorLogin = async (userId: string) => {
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await pilotApi.emulatorSignIn(userId);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRedeemInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await pilotApi.redeemInvite({
        inviteToken: inviteToken.trim(),
        displayName: inviteName.trim(),
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Invite redemption failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingStatus) {
    return (
      <section className="mx-auto max-w-[920px] px-4 py-8">
        <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-6 text-center text-[13px] text-[var(--zeela-text-secondary)]">
          Checking server-side Pilot auth provider configuration...
        </div>
      </section>
    );
  }

  // FAIL-CLOSED STATE WHEN NO PROVIDER CONFIGURED
  if (statusError || !status || !status.configured) {
    return (
      <section
        data-testid="pilot-fail-closed-panel"
        className="mx-auto max-w-[920px] px-4 py-6"
      >
        <div className="rounded-2xl border border-[var(--zeela-coral)]/55 bg-[var(--zeela-surface)] p-5 sm:p-6 shadow-[var(--zeela-shadow)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-[var(--zeela-coral)]" />
              <h2 className="font-editorial text-2xl font-medium text-[var(--zeela-text)]">
                Pilot Mode Failed Closed · Auth Provider Not Configured
              </h2>
            </div>
            <span className="rounded-md border border-[var(--zeela-coral)]/50 bg-[var(--zeela-coral)]/10 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-coral)]">
              HTTP 503 / 401 · Zero Demo Role Fallback
            </span>
          </div>

          <p className="text-[13.5px] leading-relaxed text-[var(--zeela-text-secondary)]">
            Server-side Pilot endpoints refuse access when no verified auth
            provider is configured. Pilot never falls back to the offline Demo
            role switch or stores real student records in browser storage.
          </p>

          {statusError && (
            <div className="rounded-xl border border-[var(--zeela-coral)]/40 bg-[var(--zeela-coral)]/10 p-3 text-[12.5px] text-[var(--zeela-coral)]">
              Server status check: {statusError}
            </div>
          )}

          <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 p-4">
            <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--zeela-gold)]">
              Exact Setup Steps Required Before Pilot Testing
            </div>
            <ul className="mt-2.5 space-y-2 text-[12.5px] text-[var(--zeela-text-secondary)]">
              {(status?.setupSteps ?? [
                'Configure FIREBASE_PROJECT_ID (or FIREBASE_AUTH_EMULATOR_HOST) in server environment variables.',
                'Or for non-production classroom verification only, set PILOT_AUTH_MODE=local-staging-emulator and restart the server.',
              ]).map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
              Planned for 200+ enrolled worldwide later · Concurrent load capacity not tested
            </span>
            <button
              type="button"
              onClick={onBackToDemo}
              className="rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)] px-4 py-2 text-[12.5px] font-semibold text-[var(--zeela-text)] hover:border-[var(--zeela-gold)]"
            >
              Return to Offline Demo
            </button>
          </div>
        </div>
      </section>
    );
  }

  // AUTHENTICATED BUT WRONG SERVER ROLE FOR THIS PANEL
  if (currentUser && requiredRole && currentUser.role !== requiredRole) {
    return (
      <section className="mx-auto max-w-[920px] px-4 py-6">
        <div className="rounded-2xl border border-[var(--zeela-gold)]/55 bg-[var(--zeela-surface)] p-5 sm:p-6 shadow-[var(--zeela-shadow)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[var(--zeela-gold)]" />
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                Server RBAC Boundary · Signed in as {currentUser.role.toUpperCase()}
              </h2>
            </div>
            <span className="font-mono-tabular text-[11px] text-[var(--zeela-gold)]">
              Required server role: {requiredRole}
            </span>
          </div>
          <p className="text-[13px] text-[var(--zeela-text-secondary)]">
            Your verified Pilot session belongs to{' '}
            <strong className="text-[var(--zeela-text)]">{currentUser.displayName}</strong>{' '}
            ({currentUser.role}). Unlike Demo mode, Pilot roles are enforced on the server and cannot be toggled in-place. Sign out to switch to a {requiredRole} test account.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[12.5px] font-semibold text-white"
            >
              Sign Out Current Pilot Session
            </button>
            <button
              type="button"
              onClick={onBackToDemo}
              className="rounded-xl border border-[var(--zeela-border)] px-4 py-2 text-[12.5px] font-semibold text-[var(--zeela-text-secondary)]"
            >
              Switch to Offline Demo
            </button>
          </div>
        </div>
      </section>
    );
  }

  // SIGNED-OUT GATE WHEN AUTH PROVIDER / EMULATOR IS ACTIVE
  return (
    <section
      data-testid="pilot-signin-gate"
      className="mx-auto max-w-[980px] px-4 py-6 space-y-5"
    >
      <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--zeela-mint)]" />
            <h2 className="font-editorial text-2xl font-medium text-[var(--zeela-text)]">
              Invite-Only Pilot · Server Session Required
            </h2>
          </div>
          <span className="rounded-md border border-[var(--zeela-mint)]/45 bg-[var(--zeela-mint)]/10 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-mint)]">
            {status.providerLabel}
          </span>
        </div>
        <p className="mt-1.5 text-[13px] text-[var(--zeela-text-secondary)]">
          Pilot uses server-issued Bearer sessions and synthetic test accounts only.
          Roles, cohort access, and Twin Chart answers are verified strictly on the server.
        </p>

        {authError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-[var(--zeela-coral)]/50 bg-[var(--zeela-coral)]/10 px-3.5 py-2 text-[12.5px] text-[var(--zeela-coral)]"
          >
            {authError}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Redeem Single-Use Invite */}
        <form
          onSubmit={handleRedeemInvite}
          className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <TicketCheck className="h-4 w-4 text-[var(--zeela-gold)]" />
            <h3 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
              Join With Single-Use Invite Token
            </h3>
          </div>
          <p className="text-[12px] text-[var(--zeela-text-secondary)]">
            Admins issue single-use, expirable, revocable invite tokens bound to one cohort and role.
          </p>

          <div>
            <label
              htmlFor="pilot-invite-token"
              className="block text-[11.5px] font-semibold text-[var(--zeela-text)]"
            >
              Invite Token
            </label>
            <input
              id="pilot-invite-token"
              type="text"
              required
              value={inviteToken}
              onChange={(e) => setInviteToken(e.target.value)}
              placeholder="inv_..."
              className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 font-mono-tabular text-[12.5px] text-[var(--zeela-text)]"
            />
          </div>

          <div>
            <label
              htmlFor="pilot-invite-name"
              className="block text-[11.5px] font-semibold text-[var(--zeela-text)]"
            >
              Test Display Name
            </label>
            <input
              id="pilot-invite-name"
              type="text"
              required
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Zoya N. (Test Student)"
              className="mt-1 w-full rounded-xl border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/60 px-3 py-2 text-[12.5px] text-[var(--zeela-text)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !inviteToken.trim() || inviteName.trim().length < 2}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--zeela-accent-solid)] px-4 py-2 text-[12.5px] font-semibold text-white disabled:opacity-45"
          >
            <KeyRound className="h-4 w-4" />
            <span>Redeem Invite &amp; Start Pilot Session</span>
          </button>
        </form>

        {/* Staging Emulator Test Account Selector */}
        <div className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)] space-y-3">
          <div className="flex items-center gap-2">
            <LogIn className="h-4 w-4 text-[var(--zeela-accent)]" />
            <h3 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
              Staging Test Accounts
            </h3>
          </div>
          <p className="text-[12px] text-[var(--zeela-text-secondary)]">
            Sign into a pre-seeded synthetic test account (server assigns role strictly from the user database):
          </p>

          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {status.availableTestUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                disabled={submitting}
                onClick={() => handleEmulatorLogin(user.id)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/50 px-3 py-2.5 text-left transition-colors hover:border-[var(--zeela-gold)] disabled:opacity-50"
              >
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold text-[var(--zeela-text)]">
                    {user.displayName}
                  </div>
                  <div className="truncate font-mono-tabular text-[11px] text-[var(--zeela-text-muted)]">
                    {user.email}
                  </div>
                </div>
                <span className="rounded border border-[var(--zeela-gold)]/45 bg-[var(--zeela-gold-soft)] px-2 py-0.5 font-mono-tabular text-[10.5px] font-semibold uppercase text-[var(--zeela-gold)] shrink-0">
                  {user.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
