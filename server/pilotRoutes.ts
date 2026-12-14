import crypto from 'crypto';
import express from 'express';
import {
  createRequirePilotAuth,
  getAuthProviderStatus,
  issueSessionForUser,
  requirePilotRole,
  type AuthenticatedRequest,
  type AuthProviderStatus,
} from './pilotAuth.ts';
import { SERVER_PILOT_FIXTURES } from './pilotFixtures.ts';
import { hashSecret, PilotStore } from './pilotStore.ts';
import type {
  PilotChallengeRecord,
  PilotSubmissionRecord,
  PilotTwinVerdict,
  PilotUser,
} from './pilotTypes.ts';

export interface PilotRouterOptions {
  store: PilotStore;
  getAuthStatus?: () => AuthProviderStatus;
}

const VALID_VERDICTS = new Set<PilotTwinVerdict>(['Confirmed', 'Wait', 'Invalid']);

export function createPilotRouter(options: PilotRouterOptions) {
  const { store } = options;
  const getAuthStatus = options.getAuthStatus ?? (() => getAuthProviderStatus());
  const router = express.Router();
  const requireAuth = createRequirePilotAuth(store, getAuthStatus);

  // Public auth-provider readiness check (no user data, no secrets, no answers)
  router.get('/status', (_req, res) => {
    const status = getAuthStatus();
    const db = store.read();
    res.json({
      configured: status.configured,
      mode: status.mode,
      providerLabel: status.providerLabel,
      setupSteps: status.setupSteps,
      availableTestUsers:
        status.mode === 'local_staging_emulator'
          ? db.users.map((u) => ({
              id: u.id,
              email: u.email,
              displayName: u.displayName,
              role: u.role,
              isTestAccount: u.isTestAccount,
            }))
          : [],
    });
  });

  // Local staging emulator sign-in (fails closed with 503 unless local-staging-emulator is active)
  router.post('/auth/emulator-signin', (req, res) => {
    const status = getAuthStatus();
    if (!status.configured || status.mode !== 'local_staging_emulator') {
      res.status(503).json({
        error: 'Pilot auth provider not configured. Sign-in disabled (fail-closed).',
        failClosed: true,
        setupSteps: status.setupSteps,
      });
      return;
    }

    const userId =
      typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
    if (!userId) {
      res.status(400).json({ error: 'userId is required.' });
      return;
    }

    // Never honor any role supplied by the client; look up stored server user strictly by ID
    const user = store.read().users.find((u) => u.id === userId);
    if (!user) {
      res.status(404).json({ error: 'Test account not found.' });
      return;
    }

    const session = issueSessionForUser(store, user.id, status.mode);
    res.json({
      token: session.rawToken,
      expiresAtUtc: session.expiresAtUtc,
      user,
    });
  });

  // Redeem single-use, expirable, revocable invite token
  router.post('/invites/redeem', (req, res) => {
    const status = getAuthStatus();
    if (!status.configured) {
      res.status(503).json({
        error: 'Pilot auth provider not configured. Invitations fail closed.',
        failClosed: true,
        setupSteps: status.setupSteps,
      });
      return;
    }

    const rawToken =
      typeof req.body?.inviteToken === 'string'
        ? req.body.inviteToken.trim()
        : '';
    const displayName =
      typeof req.body?.displayName === 'string'
        ? req.body.displayName.trim()
        : '';

    if (!rawToken) {
      res.status(400).json({ error: 'Invite token is required.' });
      return;
    }
    if (displayName.length < 2 || displayName.length > 80) {
      res.status(400).json({
        error: 'Display name (2–80 chars) is required to join via invite.',
      });
      return;
    }

    const invite = store.findInviteByRawToken(rawToken);
    if (!invite) {
      res.status(404).json({ error: 'Invite token is invalid.' });
      return;
    }
    if (invite.revokedAtUtc) {
      res.status(403).json({ error: 'Invite token has been revoked by Admin.' });
      return;
    }
    if (Date.parse(invite.expiresAtUtc) <= Date.now()) {
      res.status(410).json({ error: 'Invite token has expired.' });
      return;
    }
    if (invite.usedAtUtc) {
      res.status(409).json({
        error: 'Invite token has already been used (single-use only).',
      });
      return;
    }

    const emailInput =
      typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const safeEmail =
      emailInput && emailInput.includes('@')
        ? emailInput.toLowerCase()
        : `invite-${crypto.randomBytes(4).toString('hex')}@sajid-academy.test`;

    const nowIso = new Date().toISOString();
    const createdUser: PilotUser = store.mutate((db) => {
      const targetInvite = db.invites.find((i) => i.id === invite.id)!;
      targetInvite.usedAtUtc = nowIso;

      const newUser: PilotUser = {
        id: `pilot-invited-${crypto.randomBytes(5).toString('hex')}`,
        email: safeEmail,
        displayName,
        role: targetInvite.role, // Strictly from server invite record
        isTestAccount: true,
        createdAtUtc: nowIso,
      };
      db.users.push(newUser);
      targetInvite.usedByUserId = newUser.id;

      const cohort = db.cohorts.find((c) => c.id === targetInvite.cohortId);
      if (cohort) {
        if (targetInvite.role === 'teacher') {
          if (!cohort.teacherIds.includes(newUser.id)) {
            cohort.teacherIds.push(newUser.id);
          }
        } else if (!cohort.studentIds.includes(newUser.id)) {
          cohort.studentIds.push(newUser.id);
        }
      }

      return newUser;
    });

    const session = issueSessionForUser(store, createdUser.id, status.mode);
    res.status(201).json({
      token: session.rawToken,
      expiresAtUtc: session.expiresAtUtc,
      user: createdUser,
      joinedCohortId: invite.cohortId,
      joinedCohortName: invite.cohortName,
    });
  });

  router.post('/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
    const tokenHash = req.pilotTokenHash;
    if (tokenHash) {
      store.mutate((db) => {
        db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
      });
    }
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.pilotUser });
  });

  // =========================================================================
  // ADMIN ROUTES (cohort creation, membership, single-use expirable invites)
  // =========================================================================
  router.get(
    '/admin/overview',
    requireAuth,
    requirePilotRole('admin'),
    (_req, res) => {
      const db = store.read();
      res.json({
        users: db.users,
        cohorts: db.cohorts,
        assignments: db.assignments,
        invites: db.invites.map((inv) => ({
          id: inv.id,
          tokenPreview: inv.tokenPreview,
          cohortId: inv.cohortId,
          cohortName: inv.cohortName,
          role: inv.role,
          recipientLabel: inv.recipientLabel,
          createdAtUtc: inv.createdAtUtc,
          expiresAtUtc: inv.expiresAtUtc,
          usedAtUtc: inv.usedAtUtc,
          usedByUserId: inv.usedByUserId,
          revokedAtUtc: inv.revokedAtUtc,
        })),
      });
    }
  );

  router.post(
    '/admin/cohorts',
    requireAuth,
    requirePilotRole('admin'),
    (req: AuthenticatedRequest, res) => {
      const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
      const description =
        typeof req.body?.description === 'string'
          ? req.body.description.trim()
          : '';
      const teacherId =
        typeof req.body?.teacherId === 'string'
          ? req.body.teacherId.trim()
          : '';

      if (name.length < 3 || name.length > 100) {
        res.status(400).json({ error: 'Cohort name must be 3–100 characters.' });
        return;
      }

      const db = store.read();
      const teacher = teacherId
        ? db.users.find((u) => u.id === teacherId && u.role === 'teacher')
        : null;
      if (teacherId && !teacher) {
        res.status(400).json({ error: 'Assigned teacherId must be a valid teacher.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const cohortId = `cohort-${crypto.randomBytes(4).toString('hex')}`;
      const fx1 = SERVER_PILOT_FIXTURES['pilot-fx-twin-wait-01'];

      const result = store.mutate((draftDb) => {
        const cohort = {
          id: cohortId,
          name,
          description:
            description || 'Private test cohort (local/staging pilot)',
          teacherIds: teacher ? [teacher.id] : [],
          studentIds: [],
          createdByUserId: req.pilotUser!.id,
          createdAtUtc: nowIso,
        };
        draftDb.cohorts.push(cohort);

        const assignment = {
          id: `asg-${cohortId}-wait-01`,
          cohortId,
          fixtureId: fx1.id,
          code: fx1.code,
          titleEn: fx1.titleEn,
          titleUr: fx1.titleUr,
          status: 'draft' as const,
          rubricVersion: fx1.hiddenRubric.version,
          approvedByUserId: null,
          approvedByName: null,
          approvedAtUtc: null,
        };
        draftDb.assignments.push(assignment);
        return { cohort, assignment };
      });

      res.status(201).json(result);
    }
  );

  router.post(
    '/admin/cohorts/:cohortId/members',
    requireAuth,
    requirePilotRole('admin'),
    (req, res) => {
      const { cohortId } = req.params;
      const userId =
        typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
      const db = store.read();
      const cohort = db.cohorts.find((c) => c.id === cohortId);
      if (!cohort) {
        res.status(404).json({ error: 'Cohort not found.' });
        return;
      }
      const user = db.users.find((u) => u.id === userId);
      if (!user || (user.role !== 'teacher' && user.role !== 'student')) {
        res.status(400).json({ error: 'Target user must be a teacher or student.' });
        return;
      }

      const updatedCohort = store.mutate((draftDb) => {
        const c = draftDb.cohorts.find((item) => item.id === cohortId)!;
        if (user.role === 'teacher') {
          if (!c.teacherIds.includes(user.id)) c.teacherIds.push(user.id);
        } else if (!c.studentIds.includes(user.id)) {
          c.studentIds.push(user.id);
        }
        return c;
      });

      res.json({ cohort: updatedCohort });
    }
  );

  router.post(
    '/admin/invites',
    requireAuth,
    requirePilotRole('admin'),
    (req: AuthenticatedRequest, res) => {
      const cohortId =
        typeof req.body?.cohortId === 'string' ? req.body.cohortId.trim() : '';
      const role: 'student' | 'teacher' =
        req.body?.role === 'teacher' ? 'teacher' : 'student';
      const recipientLabel =
        typeof req.body?.recipientLabel === 'string'
          ? req.body.recipientLabel.trim()
          : 'Invited Tester';
      const expiresInMinutesRaw = Number(req.body?.expiresInMinutes ?? 120);
      const expiresInMinutes = Number.isFinite(expiresInMinutesRaw)
        ? Math.max(-10, Math.min(10080, expiresInMinutesRaw))
        : 120;

      const cohort = store.read().cohorts.find((c) => c.id === cohortId);
      if (!cohort) {
        res.status(404).json({ error: 'Target cohort not found.' });
        return;
      }

      const rawInviteToken = `inv_${crypto.randomBytes(12).toString('hex')}`;
      const tokenHash = hashSecret(rawInviteToken);
      const nowMs = Date.now();
      const createdAtUtc = new Date(nowMs).toISOString();
      const expiresAtUtc = new Date(
        nowMs + expiresInMinutes * 60 * 1000
      ).toISOString();

      const record = store.mutate((db) => {
        const inv = {
          id: `inv-${crypto.randomBytes(4).toString('hex')}`,
          tokenHash,
          tokenPreview: `${rawInviteToken.slice(0, 8)}...${rawInviteToken.slice(-4)}`,
          cohortId: cohort.id,
          cohortName: cohort.name,
          role,
          recipientLabel: recipientLabel || 'Invited Tester',
          createdByUserId: req.pilotUser!.id,
          createdAtUtc,
          expiresAtUtc,
          usedAtUtc: null,
          usedByUserId: null,
          revokedAtUtc: null,
        };
        db.invites.unshift(inv);
        return inv;
      });

      res.status(201).json({
        invite: {
          id: record.id,
          tokenPreview: record.tokenPreview,
          cohortId: record.cohortId,
          cohortName: record.cohortName,
          role: record.role,
          recipientLabel: record.recipientLabel,
          createdAtUtc: record.createdAtUtc,
          expiresAtUtc: record.expiresAtUtc,
          usedAtUtc: record.usedAtUtc,
          revokedAtUtc: record.revokedAtUtc,
        },
        rawInviteToken,
      });
    }
  );

  router.post(
    '/admin/invites/:inviteId/revoke',
    requireAuth,
    requirePilotRole('admin'),
    (req, res) => {
      const { inviteId } = req.params;
      const invite = store.read().invites.find((i) => i.id === inviteId);
      if (!invite) {
        res.status(404).json({ error: 'Invite not found.' });
        return;
      }
      if (invite.usedAtUtc) {
        res.status(409).json({ error: 'Invite was already redeemed.' });
        return;
      }

      const updated = store.mutate((db) => {
        const target = db.invites.find((i) => i.id === inviteId)!;
        target.revokedAtUtc = new Date().toISOString();
        return target;
      });

      res.json({
        invite: {
          id: updated.id,
          revokedAtUtc: updated.revokedAtUtc,
        },
      });
    }
  );

  // =========================================================================
  // TEACHER ROUTES (strictly scoped to teacher's assigned cohorts)
  // =========================================================================
  router.get(
    '/teacher/workspace',
    requireAuth,
    requirePilotRole('teacher'),
    (req: AuthenticatedRequest, res) => {
      const teacherId = req.pilotUser!.id;
      const db = store.read();
      const myCohorts = db.cohorts.filter((c) => c.teacherIds.includes(teacherId));
      const myCohortIds = new Set(myCohorts.map((c) => c.id));

      const assignments = db.assignments.filter((a) =>
        myCohortIds.has(a.cohortId)
      );
      const submissions = db.submissions.filter((s) =>
        myCohortIds.has(s.cohortId)
      );
      const challenges = db.challenges.filter((ch) =>
        myCohortIds.has(ch.cohortId)
      );

      res.json({
        cohorts: myCohorts,
        assignments,
        submissions,
        challenges,
      });
    }
  );

  router.post(
    '/teacher/assignments/:assignmentId/approve',
    requireAuth,
    requirePilotRole('teacher'),
    (req: AuthenticatedRequest, res) => {
      const teacher = req.pilotUser!;
      const { assignmentId } = req.params;
      const db = store.read();
      const assignment = db.assignments.find((a) => a.id === assignmentId);
      if (!assignment) {
        res.status(404).json({ error: 'Assignment not found.' });
        return;
      }

      const cohort = db.cohorts.find((c) => c.id === assignment.cohortId);
      if (!cohort || !cohort.teacherIds.includes(teacher.id)) {
        res.status(403).json({
          error: 'Forbidden: Teachers can only approve assignments in their assigned cohort.',
        });
        return;
      }

      const updated = store.mutate((draftDb) => {
        const target = draftDb.assignments.find((a) => a.id === assignmentId)!;
        target.status = 'approved';
        target.approvedByUserId = teacher.id;
        target.approvedByName = teacher.displayName;
        target.approvedAtUtc = new Date().toISOString();
        return target;
      });

      res.json({ assignment: updated });
    }
  );

  router.post(
    '/teacher/challenges/:challengeId/resolve',
    requireAuth,
    requirePilotRole('teacher'),
    (req: AuthenticatedRequest, res) => {
      const teacher = req.pilotUser!;
      const { challengeId } = req.params;
      const decision =
        req.body?.decision === 'accepted_alternative'
          ? 'accepted_alternative'
          : req.body?.decision === 'explained_correction'
          ? 'explained_correction'
          : null;
      const noteEn =
        typeof req.body?.noteEn === 'string' ? req.body.noteEn.trim() : '';
      const noteUr =
        typeof req.body?.noteUr === 'string' ? req.body.noteUr.trim() : '';

      if (!decision) {
        res.status(400).json({
          error: 'decision must be accepted_alternative or explained_correction.',
        });
        return;
      }
      if (noteEn.length < 4) {
        res.status(400).json({
          error: 'Teacher review note (at least 4 characters) is required.',
        });
        return;
      }

      const db = store.read();
      const challenge = db.challenges.find((ch) => ch.id === challengeId);
      if (!challenge) {
        res.status(404).json({ error: 'Calibration challenge not found.' });
        return;
      }

      const cohort = db.cohorts.find((c) => c.id === challenge.cohortId);
      if (!cohort || !cohort.teacherIds.includes(teacher.id)) {
        res.status(403).json({
          error: 'Forbidden: Teachers can only review challenges in their assigned cohort.',
        });
        return;
      }

      // Preserve originalRubricVersion & originalRubricSnapshot verbatim; save separate attributed correction
      const updated = store.mutate((draftDb) => {
        const target = draftDb.challenges.find((ch) => ch.id === challengeId)!;
        target.teacherCorrection = {
          decision,
          noteEn,
          noteUr: noteUr || undefined,
          reviewerUserId: teacher.id,
          reviewerDisplayName: teacher.displayName,
          reviewedAtUtc: new Date().toISOString(),
          autoApprovedNewRule: false,
        };
        return target;
      });

      res.json({ challenge: updated });
    }
  );

  // =========================================================================
  // STUDENT ROUTES (approved cohort material only; future bars & keys stripped)
  // =========================================================================
  router.get(
    '/student/workspace',
    requireAuth,
    requirePilotRole('student'),
    (req: AuthenticatedRequest, res) => {
      const studentId = req.pilotUser!.id;
      const db = store.read();
      const myCohorts = db.cohorts.filter((c) => c.studentIds.includes(studentId));
      const myCohortIds = new Set(myCohorts.map((c) => c.id));

      // Only APPROVED assignments in student's joined cohorts; drafts are hidden
      const approvedAssignments = db.assignments.filter(
        (a) => myCohortIds.has(a.cohortId) && a.status === 'approved'
      );

      // Strictly student's own sealed submissions and own challenges
      const mySubmissions = db.submissions.filter(
        (s) => s.studentUserId === studentId
      );
      const myChallenges = db.challenges.filter(
        (ch) => ch.studentUserId === studentId
      );

      res.json({
        cohorts: myCohorts.map((c) => ({
          id: c.id,
          name: c.name,
          description: c.description,
        })),
        assignments: approvedAssignments,
        submissions: mySubmissions,
        challenges: myChallenges,
      });
    }
  );

  router.get(
    '/student/assignments/:assignmentId',
    requireAuth,
    requirePilotRole('student'),
    (req: AuthenticatedRequest, res) => {
      const studentId = req.pilotUser!.id;
      const { assignmentId } = req.params;
      const db = store.read();

      const assignment = db.assignments.find((a) => a.id === assignmentId);
      if (!assignment) {
        res.status(404).json({ error: 'Assignment not found.' });
        return;
      }

      const cohort = db.cohorts.find((c) => c.id === assignment.cohortId);
      if (!cohort || !cohort.studentIds.includes(studentId)) {
        res.status(403).json({
          error: 'Forbidden: Student is not enrolled in this cohort.',
        });
        return;
      }

      if (assignment.status !== 'approved') {
        res.status(403).json({
          error: 'Forbidden: Assignment is still a draft and not teacher-approved.',
        });
        return;
      }

      const fixture = SERVER_PILOT_FIXTURES[assignment.fixtureId];
      if (!fixture) {
        res.status(500).json({ error: 'Fixture missing on server.' });
        return;
      }

      const sealedSubmission =
        db.submissions.find(
          (s) =>
            s.assignmentId === assignment.id && s.studentUserId === studentId
        ) ?? null;

      const linkedChallenge = sealedSubmission
        ? db.challenges.find(
            (ch) =>
              ch.submissionId === sealedSubmission.id &&
              ch.studentUserId === studentId
          ) ?? null
        : null;

      const isSealedSubmitted = sealedSubmission !== null;

      // BEFORE SUBMISSION: slice strictly up to cutoff bar and omit sample answer & hidden rubric
      const visibleCandlesA = isSealedSubmitted
        ? fixture.candlesAFull
        : fixture.candlesAFull.slice(0, fixture.decisionBarIndex + 1);
      const visibleCandlesB = isSealedSubmitted
        ? fixture.candlesBFull
        : fixture.candlesBFull.slice(0, fixture.decisionBarIndex + 1);

      res.json({
        assignment,
        exercise: {
          id: fixture.id,
          code: fixture.code,
          titleEn: fixture.titleEn,
          titleUr: fixture.titleUr,
          controlledFeatureEn: fixture.controlledFeatureEn,
          controlledFeatureUr: fixture.controlledFeatureUr,
          questionPromptEn: fixture.questionPromptEn,
          questionPromptUr: fixture.questionPromptUr,
          timeframe: fixture.timeframe,
          decisionBarIndex: fixture.decisionBarIndex,
          candidateBars: fixture.candidateBars,
          quickPricePresets: fixture.quickPricePresets,
          chartALabelEn: fixture.chartALabelEn,
          chartALabelUr: fixture.chartALabelUr,
          chartBLabelEn: fixture.chartBLabelEn,
          chartBLabelUr: fixture.chartBLabelUr,
          candlesA: visibleCandlesA,
          candlesB: visibleCandlesB,
          cutoffEnforced: !isSealedSubmitted,
          rubricVersion: assignment.rubricVersion,
        },
        sealedSubmission,
        linkedChallenge,
      });
    }
  );

  router.post(
    '/student/assignments/:assignmentId/submit',
    requireAuth,
    requirePilotRole('student'),
    (req: AuthenticatedRequest, res) => {
      const student = req.pilotUser!;
      const { assignmentId } = req.params;
      const db = store.read();

      const assignment = db.assignments.find((a) => a.id === assignmentId);
      if (!assignment) {
        res.status(404).json({ error: 'Assignment not found.' });
        return;
      }

      const cohort = db.cohorts.find((c) => c.id === assignment.cohortId);
      if (!cohort || !cohort.studentIds.includes(student.id)) {
        res.status(403).json({
          error: 'Forbidden: Student is not enrolled in this cohort.',
        });
        return;
      }

      if (assignment.status !== 'approved') {
        res.status(403).json({
          error: 'Forbidden: Cannot submit an unapproved draft exercise.',
        });
        return;
      }

      const existing = db.submissions.find(
        (s) => s.assignmentId === assignment.id && s.studentUserId === student.id
      );
      if (existing) {
        res.status(409).json({
          error: 'Submission is already sealed for this assignment.',
          submission: existing,
        });
        return;
      }

      const fixture = SERVER_PILOT_FIXTURES[assignment.fixtureId];
      if (!fixture) {
        res.status(500).json({ error: 'Fixture missing on server.' });
        return;
      }

      const verdict = req.body?.verdict as PilotTwinVerdict;
      if (!VALID_VERDICTS.has(verdict)) {
        res.status(400).json({ error: 'verdict must be Confirmed, Wait, or Invalid.' });
        return;
      }

      const decidingBarIndex = Number(req.body?.decidingBarIndex);
      if (
        !Number.isInteger(decidingBarIndex) ||
        decidingBarIndex < 0 ||
        decidingBarIndex > fixture.decisionBarIndex
      ) {
        res.status(400).json({
          error: `decidingBarIndex must be <= cutoff bar (${fixture.decisionBarIndex}).`,
        });
        return;
      }

      const markedPriceRaw = req.body?.markedPrice;
      const markedPrice =
        markedPriceRaw === null || markedPriceRaw === undefined
          ? null
          : Number(markedPriceRaw);
      if (markedPrice !== null && !Number.isFinite(markedPrice)) {
        res.status(400).json({ error: 'markedPrice must be a valid number or null.' });
        return;
      }

      const explanation =
        typeof req.body?.explanation === 'string'
          ? req.body.explanation.trim()
          : '';
      if (explanation.length < 8) {
        res.status(400).json({
          error: 'Chart reasoning explanation (minimum 8 characters) is required.',
        });
        return;
      }

      // Server-side evidence & reasoning grading ONLY (zero P&L/profit calculation)
      const lowerExp = explanation.toLowerCase();
      const verdictMatched = verdict === fixture.hiddenSampleAnswer.verdict;
      const candleMatched =
        decidingBarIndex === fixture.hiddenSampleAnswer.decidingBarIndex;
      const priceMarkedInZone =
        markedPrice !== null &&
        markedPrice >= fixture.hiddenSampleAnswer.targetPriceRange.minPrice &&
        markedPrice <= fixture.hiddenSampleAnswer.targetPriceRange.maxPrice;
      const reasoningMatched =
        explanation.length >= 12 &&
        fixture.hiddenSampleAnswer.reasoningKeywords.some((kw) =>
          lowerExp.includes(kw)
        );

      const sealedAtUtc = new Date().toISOString();

      const submission: PilotSubmissionRecord = {
        id: `psub-${crypto.randomBytes(5).toString('hex')}`,
        cohortId: assignment.cohortId,
        assignmentId: assignment.id,
        fixtureId: fixture.id,
        studentUserId: student.id,
        studentDisplayName: student.displayName,
        verdict,
        decidingBarIndex,
        markedPrice,
        explanation,
        sealed: true,
        sealedAtUtc,
        rubricVersion: assignment.rubricVersion,
        feedback: {
          verdictMatched,
          candleMatched,
          priceMarkedInZone,
          reasoningMatched,
          summaryEn: verdictMatched
            ? `Sealed submission passed structural verdict (${fixture.hiddenSampleAnswer.verdict}) at Bar ${
                fixture.hiddenSampleAnswer.decidingBarIndex + 1
              } under ${assignment.rubricVersion}.`
            : `Sealed under ${assignment.rubricVersion}. Your verdict (${verdict}) differs from the sample verdict (${fixture.hiddenSampleAnswer.verdict}); challenge to send for teacher review.`,
          summaryUr: verdictMatched
            ? `آپ کا محفوظ شدہ جواب (${fixture.hiddenSampleAnswer.verdict}) کینڈل ${
                fixture.hiddenSampleAnswer.decidingBarIndex + 1
              } پر روبرک سے مطابقت رکھتا ہے۔`
            : `آپ کا فیصلہ (${verdict}) نمونہ جواب (${fixture.hiddenSampleAnswer.verdict}) سے مختلف ہے۔ آپ استاد سے نظرثانی کی درخواست کر سکتے ہیں۔`,
          unlockedSampleAnswer: {
            targetChart: fixture.hiddenSampleAnswer.targetChart,
            verdict: fixture.hiddenSampleAnswer.verdict,
            decidingBarIndex: fixture.hiddenSampleAnswer.decidingBarIndex,
            targetPriceLabel: fixture.hiddenSampleAnswer.targetPriceRange.label,
            explanationEn: fixture.hiddenSampleAnswer.explanationEn,
            explanationUr: fixture.hiddenSampleAnswer.explanationUr,
          },
        },
      };

      // Seal & persist to server store FIRST before returning feedback
      store.mutate((draftDb) => {
        draftDb.submissions.unshift(submission);
      });

      res.status(201).json({
        submission,
        candlesA: fixture.candlesAFull,
        candlesB: fixture.candlesBFull,
      });
    }
  );

  router.get(
    '/student/submissions',
    requireAuth,
    requirePilotRole('student'),
    (req: AuthenticatedRequest, res) => {
      const studentId = req.pilotUser!.id;
      const db = store.read();
      res.json({
        submissions: db.submissions.filter((s) => s.studentUserId === studentId),
        challenges: db.challenges.filter((ch) => ch.studentUserId === studentId),
      });
    }
  );

  router.post(
    '/student/submissions/:submissionId/challenge',
    requireAuth,
    requirePilotRole('student'),
    (req: AuthenticatedRequest, res) => {
      const student = req.pilotUser!;
      const { submissionId } = req.params;
      const challengeReason =
        typeof req.body?.challengeReason === 'string'
          ? req.body.challengeReason.trim()
          : '';

      if (challengeReason.length < 6) {
        res.status(400).json({
          error: 'Please enter a challenge explanation (at least 6 characters).',
        });
        return;
      }

      const db = store.read();
      const submission = db.submissions.find((s) => s.id === submissionId);
      if (!submission) {
        res.status(404).json({ error: 'Submission not found.' });
        return;
      }
      if (submission.studentUserId !== student.id) {
        res.status(403).json({
          error: 'Forbidden: Students can only challenge their own sealed submissions.',
        });
        return;
      }

      const fixture = SERVER_PILOT_FIXTURES[submission.fixtureId];
      if (!fixture) {
        res.status(500).json({ error: 'Fixture missing on server.' });
        return;
      }

      const cA = fixture.candlesAFull[fixture.decisionBarIndex];
      const cB = fixture.candlesBFull[fixture.decisionBarIndex];

      const challenge: PilotChallengeRecord = {
        id: `pchl-${crypto.randomBytes(5).toString('hex')}`,
        cohortId: submission.cohortId,
        assignmentId: submission.assignmentId,
        submissionId: submission.id,
        studentUserId: student.id,
        studentDisplayName: student.displayName,
        challengeReason,
        createdAtUtc: new Date().toISOString(),
        frozenSnapshot: {
          timeframe: '15m',
          decisionBarIndex: fixture.decisionBarIndex,
          decisionBarNumber: fixture.decisionBarIndex + 1,
          controlledFeatureEn: fixture.controlledFeatureEn,
          chartADecidingCandle: {
            open: cA.open,
            high: cA.high,
            low: cA.low,
            close: cA.close,
          },
          chartBDecidingCandle: {
            open: cB.open,
            high: cB.high,
            low: cB.low,
            close: cB.close,
          },
        },
        studentMarking: {
          verdict: submission.verdict,
          decidingBarNumber: submission.decidingBarIndex + 1,
          markedPrice: submission.markedPrice,
          explanation: submission.explanation,
        },
        originalRubricVersion: submission.rubricVersion,
        originalRubricSnapshot: {
          version: fixture.hiddenRubric.version,
          title: fixture.hiddenRubric.title,
          criteriaEn: [...fixture.hiddenRubric.criteriaEn],
          criteriaUr: [...fixture.hiddenRubric.criteriaUr],
        },
        teacherCorrection: null,
      };

      store.mutate((draftDb) => {
        draftDb.challenges.unshift(challenge);
      });

      res.status(201).json({ challenge });
    }
  );

  return router;
}
