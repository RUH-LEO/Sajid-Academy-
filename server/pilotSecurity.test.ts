import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createPilotApp } from './pilotApp.ts';
import type { AuthProviderStatus } from './pilotAuth.ts';

async function startTestServer(statusOverride?: AuthProviderStatus) {
  const { app, store } = createPilotApp({
    dbPath: null, // In-memory isolated DB per test suite
    getAuthStatus: statusOverride ? () => statusOverride : undefined,
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    store,
    close: () =>
      new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      ),
  };
}

async function jsonFetch(
  baseUrl: string,
  route: string,
  init: RequestInit = {},
  token?: string
) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${baseUrl}${route}`, { ...init, headers });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

test('Pilot fails closed when no auth provider env is configured', async () => {
  const failClosedStatus: AuthProviderStatus = {
    configured: false,
    mode: 'fail_closed',
    providerLabel: 'Not Configured (Fail-Closed)',
    setupSteps: ['Set FIREBASE_PROJECT_ID or PILOT_AUTH_MODE=local-staging-emulator'],
  };
  const srv = await startTestServer(failClosedStatus);
  try {
    const statusRes = await jsonFetch(srv.baseUrl, '/api/pilot/status');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.configured, false);
    assert.equal(statusRes.body.mode, 'fail_closed');
    assert.deepEqual(statusRes.body.availableTestUsers, []);

    const loginRes = await jsonFetch(srv.baseUrl, '/api/pilot/auth/emulator-signin', {
      method: 'POST',
      body: JSON.stringify({ userId: 'pilot-admin-01' }),
    });
    assert.equal(loginRes.status, 503);
    assert.equal(loginRes.body.failClosed, true);

    const redeemRes = await jsonFetch(srv.baseUrl, '/api/pilot/invites/redeem', {
      method: 'POST',
      body: JSON.stringify({ inviteToken: 'inv_fake', displayName: 'Tester' }),
    });
    assert.equal(redeemRes.status, 503);

    const adminRes = await jsonFetch(srv.baseUrl, '/api/pilot/admin/overview');
    assert.equal(adminRes.status, 401);

    const studentRes = await jsonFetch(srv.baseUrl, '/api/pilot/student/workspace');
    assert.equal(studentRes.status, 401);
  } finally {
    await srv.close();
  }
});

test('Signed-out, role isolation, cross-cohort boundaries, and invite expiry/revocation/single-use enforcement', async () => {
  const emulatorStatus: AuthProviderStatus = {
    configured: true,
    mode: 'local_staging_emulator',
    providerLabel: 'Local Staging Auth Emulator',
    setupSteps: [],
  };
  const srv = await startTestServer(emulatorStatus);
  try {
    // 1. Signed-out denied
    assert.equal((await jsonFetch(srv.baseUrl, '/api/pilot/me')).status, 401);
    assert.equal(
      (await jsonFetch(srv.baseUrl, '/api/pilot/teacher/workspace')).status,
      401
    );

    // 2. Emulator sign-in ignores client-spoofed role
    const studentSignIn = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/auth/emulator-signin',
      {
        method: 'POST',
        body: JSON.stringify({ userId: 'pilot-student-01', role: 'admin' }),
      }
    );
    assert.equal(studentSignIn.status, 200);
    assert.equal(studentSignIn.body.user.role, 'student');
    const stu1Token: string = studentSignIn.body.token;

    // 3. Student cannot hit admin or teacher routes, nor fetch drafts or another cohort's assignment
    assert.equal(
      (await jsonFetch(srv.baseUrl, '/api/pilot/admin/overview', {}, stu1Token)).status,
      403
    );
    assert.equal(
      (await jsonFetch(srv.baseUrl, '/api/pilot/teacher/workspace', {}, stu1Token)).status,
      403
    );
    assert.equal(
      (
        await jsonFetch(
          srv.baseUrl,
          '/api/pilot/student/assignments/asg-alpha-wait-01',
          {},
          stu1Token
        )
      ).status,
      403 // Still a draft
    );
    assert.equal(
      (
        await jsonFetch(
          srv.baseUrl,
          '/api/pilot/student/assignments/asg-beta-wait-01',
          {},
          stu1Token
        )
      ).status,
      403 // Approved, but in Cohort Beta (stu1 not enrolled)
    );
    // Cannot challenge Cohort Beta student's submission
    assert.equal(
      (
        await jsonFetch(
          srv.baseUrl,
          '/api/pilot/student/submissions/sub-beta-seed-01/challenge',
          {
            method: 'POST',
            body: JSON.stringify({ challengeReason: 'Trying to access peer work' }),
          },
          stu1Token
        )
      ).status,
      403
    );

    // 4. Teacher A sees only Cohort Alpha and gets 403 on Cohort Beta challenge
    const teacherASignIn = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/auth/emulator-signin',
      { method: 'POST', body: JSON.stringify({ userId: 'pilot-teacher-sajid' }) }
    );
    const teacherAToken: string = teacherASignIn.body.token;
    const teacherAWorkspace = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/teacher/workspace',
      {},
      teacherAToken
    );
    assert.equal(teacherAWorkspace.status, 200);
    assert.deepEqual(
      teacherAWorkspace.body.cohorts.map((c: { id: string }) => c.id),
      ['cohort-alpha']
    );
    const crossCohortResolve = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/teacher/challenges/chl-beta-seed-01/resolve',
      {
        method: 'POST',
        body: JSON.stringify({
          decision: 'explained_correction',
          noteEn: 'Cross cohort attempt',
        }),
      },
      teacherAToken
    );
    assert.equal(crossCohortResolve.status, 403);

    // 5. Admin single-use, expired, and revoked invites
    const adminSignIn = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/auth/emulator-signin',
      { method: 'POST', body: JSON.stringify({ userId: 'pilot-admin-01' }) }
    );
    const adminToken: string = adminSignIn.body.token;

    const expiredInviteRes = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/admin/invites',
      {
        method: 'POST',
        body: JSON.stringify({
          cohortId: 'cohort-alpha',
          role: 'student',
          recipientLabel: 'Expired User',
          expiresInMinutes: -5,
        }),
      },
      adminToken
    );
    assert.equal(expiredInviteRes.status, 201);
    const expiredRedeem = await jsonFetch(srv.baseUrl, '/api/pilot/invites/redeem', {
      method: 'POST',
      body: JSON.stringify({
        inviteToken: expiredInviteRes.body.rawInviteToken,
        displayName: 'Expired Student',
      }),
    });
    assert.equal(expiredRedeem.status, 410);

    const revokableInviteRes = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/admin/invites',
      {
        method: 'POST',
        body: JSON.stringify({
          cohortId: 'cohort-alpha',
          role: 'student',
          recipientLabel: 'Revokable User',
          expiresInMinutes: 60,
        }),
      },
      adminToken
    );
    const revokeAction = await jsonFetch(
      srv.baseUrl,
      `/api/pilot/admin/invites/${revokableInviteRes.body.invite.id}/revoke`,
      { method: 'POST' },
      adminToken
    );
    assert.equal(revokeAction.status, 200);
    const revokedRedeem = await jsonFetch(srv.baseUrl, '/api/pilot/invites/redeem', {
      method: 'POST',
      body: JSON.stringify({
        inviteToken: revokableInviteRes.body.rawInviteToken,
        displayName: 'Revoked Student',
      }),
    });
    assert.equal(revokedRedeem.status, 403);
  } finally {
    await srv.close();
  }
});

test('Complete Stage 5 classroom flow: Admin cohort+invite -> Teacher approve -> Student pre-submit cutoff -> Seal Wait -> Challenge -> Teacher separate review', async () => {
  const emulatorStatus: AuthProviderStatus = {
    configured: true,
    mode: 'local_staging_emulator',
    providerLabel: 'Local Staging Auth Emulator',
    setupSteps: [],
  };
  const srv = await startTestServer(emulatorStatus);
  try {
    const adminLogin = await jsonFetch(srv.baseUrl, '/api/pilot/auth/emulator-signin', {
      method: 'POST',
      body: JSON.stringify({ userId: 'pilot-admin-01' }),
    });
    const adminToken: string = adminLogin.body.token;

    // 1. Admin creates test cohort assigned to Sajid + issues single-use student invite
    const cohortRes = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/admin/cohorts',
      {
        method: 'POST',
        body: JSON.stringify({
          name: 'Stage 5 Verification Cohort',
          description: 'Clean rehearsal flow',
          teacherId: 'pilot-teacher-sajid',
        }),
      },
      adminToken
    );
    assert.equal(cohortRes.status, 201);
    const cohortId: string = cohortRes.body.cohort.id;
    const assignmentId: string = cohortRes.body.assignment.id;

    const inviteRes = await jsonFetch(
      srv.baseUrl,
      '/api/pilot/admin/invites',
      {
        method: 'POST',
        body: JSON.stringify({
          cohortId,
          role: 'student',
          recipientLabel: 'Zoya N.',
          expiresInMinutes: 60,
        }),
      },
      adminToken
    );
    assert.equal(inviteRes.status, 201);
    const rawInviteToken: string = inviteRes.body.rawInviteToken;

    // 2. Teacher approves the new cohort's Twin Chart exercise
    const teacherLogin = await jsonFetch(srv.baseUrl, '/api/pilot/auth/emulator-signin', {
      method: 'POST',
      body: JSON.stringify({ userId: 'pilot-teacher-sajid' }),
    });
    const teacherToken: string = teacherLogin.body.token;

    const approveRes = await jsonFetch(
      srv.baseUrl,
      `/api/pilot/teacher/assignments/${assignmentId}/approve`,
      { method: 'POST' },
      teacherToken
    );
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.assignment.status, 'approved');

    // 3. Test student redeems single-use invite (and 2nd reuse fails 409)
    const redeemRes = await jsonFetch(srv.baseUrl, '/api/pilot/invites/redeem', {
      method: 'POST',
      body: JSON.stringify({
        inviteToken: rawInviteToken,
        displayName: 'Zoya N. (Pilot Tester)',
      }),
    });
    assert.equal(redeemRes.status, 201);
    const studentToken: string = redeemRes.body.token;

    const reuseRes = await jsonFetch(srv.baseUrl, '/api/pilot/invites/redeem', {
      method: 'POST',
      body: JSON.stringify({
        inviteToken: rawInviteToken,
        displayName: 'Replay Intruder',
      }),
    });
    assert.equal(reuseRes.status, 409);

    // 4. Pre-submission fetch contains ONLY bars 0..26 (27 bars), ZERO answers, ZERO hidden rubric
    const preSubmitEx = await jsonFetch(
      srv.baseUrl,
      `/api/pilot/student/assignments/${assignmentId}`,
      {},
      studentToken
    );
    assert.equal(preSubmitEx.status, 200);
    assert.equal(preSubmitEx.body.exercise.cutoffEnforced, true);
    assert.equal(preSubmitEx.body.exercise.candlesA.length, 27);
    assert.equal(preSubmitEx.body.exercise.candlesB.length, 27);
    assert.equal(preSubmitEx.body.sealedSubmission, null);
    assert.equal('hiddenSampleAnswer' in preSubmitEx.body.exercise, false);
    assert.equal('sampleAnswer' in preSubmitEx.body.exercise, false);
    assert.equal('hiddenRubric' in preSubmitEx.body.exercise, false);

    // 5. Student marks & submits Wait; submission seals first and grades reasoning (no PnL)
    const submitRes = await jsonFetch(
      srv.baseUrl,
      `/api/pilot/student/assignments/${assignmentId}/submit`,
      {
        method: 'POST',
        body: JSON.stringify({
          verdict: 'Wait',
          decidingBarIndex: 26,
          markedPrice: 2651.5,
          explanation:
            'Wick swept 2649.80 and closed back inside range without MSS displacement yet.',
        }),
      },
      studentToken
    );
    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.submission.sealed, true);
    assert.equal(submitRes.body.submission.verdict, 'Wait');
    assert.equal(submitRes.body.submission.feedback.verdictMatched, true);
    assert.equal(submitRes.body.submission.rubricVersion, 'v1.0-pilot-rubric');

    // Duplicate resubmission blocked once sealed
    const dupSubmit = await jsonFetch(
      srv.baseUrl,
      `/api/pilot/student/assignments/${assignmentId}/submit`,
      {
        method: 'POST',
        body: JSON.stringify({
          verdict: 'Confirmed',
          decidingBarIndex: 26,
          markedPrice: 2651.5,
          explanation: 'Attempt to change answer after reveal.',
        }),
      },
      studentToken
    );
    assert.equal(dupSubmit.status, 409);

    // 6. Student challenges; Teacher resolves separately without altering rubric
    const challengeRes = await jsonFetch(
      srv.baseUrl,
      `/api/pilot/student/submissions/${submitRes.body.submission.id}/challenge`,
      {
        method: 'POST',
        body: JSON.stringify({
          challengeReason: 'Checking whether aggressive wick alone qualifies on 15m.',
        }),
      },
      studentToken
    );
    assert.equal(challengeRes.status, 201);
    const challengeId: string = challengeRes.body.challenge.id;

    const resolveRes = await jsonFetch(
      srv.baseUrl,
      `/api/pilot/teacher/challenges/${challengeId}/resolve`,
      {
        method: 'POST',
        body: JSON.stringify({
          decision: 'accepted_alternative',
          noteEn: 'Valid edge reading noted; rubric v1.0 stays unchanged for cohort consistency.',
          noteUr: 'آپ کا متبادل مشاہدہ نوٹ کر لیا گیا ہے، اصل روبرک برقرار ہے۔',
        }),
      },
      teacherToken
    );
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.challenge.originalRubricVersion, 'v1.0-pilot-rubric');
    assert.equal(resolveRes.body.challenge.teacherCorrection.autoApprovedNewRule, false);

    // 7. Student sees separate teacher review
    const postReviewFetch = await jsonFetch(
      srv.baseUrl,
      `/api/pilot/student/assignments/${assignmentId}`,
      {},
      studentToken
    );
    assert.equal(postReviewFetch.status, 200);
    assert.equal(
      postReviewFetch.body.linkedChallenge.teacherCorrection.decision,
      'accepted_alternative'
    );
    assert.equal(
      postReviewFetch.body.linkedChallenge.teacherCorrection.reviewerDisplayName,
      'Sajid (Test Instructor)'
    );
  } finally {
    await srv.close();
  }
});

test('Client src/ bundle never imports server/pilotFixtures or leaks Pilot rubric keys', () => {
  const srcDir = path.resolve(process.cwd(), 'src');
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });
  const files = walk(srcDir);
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      content.includes('pilotFixtures'),
      false,
      `${file} must not import or reference server/pilotFixtures`
    );
    assert.equal(
      content.includes('v1.0-pilot-rubric'),
      false,
      `${file} must not hardcode Pilot answer/rubric version strings`
    );
  }
});
