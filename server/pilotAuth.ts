import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { hashSecret, PilotStore } from './pilotStore.ts';
import type { PilotAuthMode, PilotRole, PilotUser } from './pilotTypes.ts';

export interface AuthProviderStatus {
  configured: boolean;
  mode: PilotAuthMode;
  providerLabel: string;
  setupSteps: string[];
}

export interface AuthenticatedRequest extends Request {
  pilotUser?: PilotUser;
  pilotTokenHash?: string;
}

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export function getAuthProviderStatus(
  env: NodeJS.ProcessEnv = process.env
): AuthProviderStatus {
  const explicitMode = (env.PILOT_AUTH_MODE || '').trim();
  const firebaseProjectId = (env.FIREBASE_PROJECT_ID || '').trim();
  const firebaseEmulatorHost = (env.FIREBASE_AUTH_EMULATOR_HOST || '').trim();

  if (firebaseEmulatorHost && firebaseProjectId) {
    return {
      configured: true,
      mode: 'firebase_emulator',
      providerLabel: `Firebase Auth Emulator (${firebaseEmulatorHost})`,
      setupSteps: [],
    };
  }

  if (firebaseProjectId) {
    return {
      configured: true,
      mode: 'firebase_auth',
      providerLabel: `Firebase Auth (${firebaseProjectId})`,
      setupSteps: [],
    };
  }

  if (
    explicitMode === 'local-staging-emulator' &&
    env.NODE_ENV !== 'production'
  ) {
    return {
      configured: true,
      mode: 'local_staging_emulator',
      providerLabel: 'Local Staging Auth Emulator (Non-Production Test Accounts Only)',
      setupSteps: [],
    };
  }

  return {
    configured: false,
    mode: 'fail_closed',
    providerLabel: 'Not Configured (Fail-Closed)',
    setupSteps: [
      '1. Recommended Staging/Production: Provision Firebase Authentication or set FIREBASE_PROJECT_ID in server environment.',
      '2. Optional Local Auth Emulator: Set FIREBASE_AUTH_EMULATOR_HOST + FIREBASE_PROJECT_ID for Firebase Auth Emulator.',
      '3. Optional Non-Production Classroom Verification: Set PILOT_AUTH_MODE=local-staging-emulator in development/staging to test cohort RBAC and single-use invites with synthetic test accounts.',
      '4. Demo Mode Remains Offline: Do NOT use the client-side Demo role switch for real accounts or private lessons.',
    ],
  };
}

export function issueSessionForUser(
  store: PilotStore,
  userId: string,
  mode: PilotAuthMode
): { rawToken: string; expiresAtUtc: string } {
  const rawToken = `sajp_${crypto.randomBytes(28).toString('hex')}`;
  const tokenHash = hashSecret(rawToken);
  const createdAtUtc = new Date().toISOString();
  const expiresAtUtc = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  store.mutate((db) => {
    // Prune expired sessions opportunistically
    const nowMs = Date.now();
    db.sessions = db.sessions.filter(
      (s) => Date.parse(s.expiresAtUtc) > nowMs
    );
    db.sessions.push({
      tokenHash,
      userId,
      createdAtUtc,
      expiresAtUtc,
      providerMode: mode,
    });
  });

  return { rawToken, expiresAtUtc };
}

export function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || typeof auth !== 'string') return null;
  const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return match ? match[1].trim() : null;
}

export function createRequirePilotAuth(
  store: PilotStore,
  getStatus: () => AuthProviderStatus = () => getAuthProviderStatus()
) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const status = getStatus();
    if (!status.configured) {
      res.status(401).json({
        error: 'Pilot auth provider not configured. Access denied (fail-closed).',
        failClosed: true,
        setupSteps: status.setupSteps,
      });
      return;
    }

    const rawToken = extractBearerToken(req);
    if (!rawToken) {
      res.status(401).json({
        error: 'Authentication required. Sign in with a Pilot session token.',
      });
      return;
    }

    const tokenHash = hashSecret(rawToken);
    const db = store.read();
    const session = db.sessions.find((s) => s.tokenHash === tokenHash);
    if (!session) {
      res.status(401).json({ error: 'Invalid or revoked Pilot session.' });
      return;
    }

    if (Date.parse(session.expiresAtUtc) <= Date.now()) {
      store.mutate((draftDb) => {
        draftDb.sessions = draftDb.sessions.filter(
          (s) => s.tokenHash !== tokenHash
        );
      });
      res.status(401).json({ error: 'Pilot session expired. Sign in again.' });
      return;
    }

    const user = db.users.find((u) => u.id === session.userId);
    if (!user) {
      res.status(401).json({ error: 'Pilot account not found.' });
      return;
    }

    req.pilotUser = user;
    req.pilotTokenHash = tokenHash;
    next();
  };
}

export function requirePilotRole(...allowedRoles: PilotRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.pilotUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.pilotUser.role)) {
      res.status(403).json({
        error: `Forbidden for role '${req.pilotUser.role}'. Required: ${allowedRoles.join(', ')}.`,
      });
      return;
    }
    next();
  };
}
