import type { ArchivedStudy, Candle } from '../types/zeela';

export type PilotRole = 'admin' | 'teacher' | 'student';
export type PilotTwinVerdict = 'Confirmed' | 'Wait' | 'Invalid';

export interface PilotUserInfo {
  id: string;
  email: string;
  displayName: string;
  role: PilotRole;
  isTestAccount: true;
  createdAtUtc: string;
}

export interface PilotStatusResponse {
  configured: boolean;
  mode:
    | 'fail_closed'
    | 'local_staging_emulator'
    | 'firebase_emulator'
    | 'firebase_auth';
  providerLabel: string;
  setupSteps: string[];
  availableTestUsers: PilotUserInfo[];
}

export interface PilotCohortSummary {
  id: string;
  name: string;
  description: string;
  teacherIds?: string[];
  studentIds?: string[];
}

export interface PilotInviteSummary {
  id: string;
  tokenPreview: string;
  cohortId: string;
  cohortName: string;
  role: 'student' | 'teacher';
  recipientLabel: string;
  createdAtUtc: string;
  expiresAtUtc: string;
  usedAtUtc: string | null;
  usedByUserId?: string | null;
  revokedAtUtc: string | null;
}

export interface PilotAssignmentSummary {
  id: string;
  cohortId: string;
  fixtureId: string;
  code: string;
  titleEn: string;
  titleUr: string;
  status: 'draft' | 'approved';
  rubricVersion: string;
  approvedByUserId: string | null;
  approvedByName: string | null;
  approvedAtUtc: string | null;
}

export interface PilotSubmissionInfo {
  id: string;
  cohortId: string;
  assignmentId: string;
  fixtureId: string;
  studentUserId: string;
  studentDisplayName: string;
  verdict: PilotTwinVerdict;
  decidingBarIndex: number;
  markedPrice: number | null;
  explanation: string;
  sealed: true;
  sealedAtUtc: string;
  rubricVersion: string;
  feedback: {
    verdictMatched: boolean;
    candleMatched: boolean;
    priceMarkedInZone: boolean;
    reasoningMatched: boolean;
    summaryEn: string;
    summaryUr: string;
    unlockedSampleAnswer: {
      targetChart: 'A' | 'B';
      verdict: PilotTwinVerdict;
      decidingBarIndex: number;
      targetPriceLabel: string;
      explanationEn: string;
      explanationUr: string;
    };
  };
}

export interface PilotChallengeInfo {
  id: string;
  cohortId: string;
  assignmentId: string;
  submissionId: string;
  studentUserId: string;
  studentDisplayName: string;
  challengeReason: string;
  createdAtUtc: string;
  frozenSnapshot: {
    timeframe: '15m';
    decisionBarIndex: number;
    decisionBarNumber: number;
    controlledFeatureEn: string;
    chartADecidingCandle: { open: number; high: number; low: number; close: number };
    chartBDecidingCandle: { open: number; high: number; low: number; close: number };
  };
  studentMarking: {
    verdict: PilotTwinVerdict;
    decidingBarNumber: number;
    markedPrice: number | null;
    explanation: string;
  };
  originalRubricVersion: string;
  originalRubricSnapshot: {
    version: string;
    title: string;
    criteriaEn: string[];
    criteriaUr: string[];
  };
  teacherCorrection: {
    decision: 'accepted_alternative' | 'explained_correction';
    noteEn: string;
    noteUr?: string;
    reviewerUserId: string;
    reviewerDisplayName: string;
    reviewedAtUtc: string;
    autoApprovedNewRule: false;
  } | null;
}

export interface PilotExercisePayload {
  assignment: PilotAssignmentSummary;
  exercise: {
    id: string;
    code: string;
    titleEn: string;
    titleUr: string;
    controlledFeatureEn: string;
    controlledFeatureUr: string;
    questionPromptEn: string;
    questionPromptUr: string;
    timeframe: '15m';
    decisionBarIndex: number;
    candidateBars: number[];
    quickPricePresets: number[];
    chartALabelEn: string;
    chartALabelUr: string;
    chartBLabelEn: string;
    chartBLabelUr: string;
    candlesA: Candle[];
    candlesB: Candle[];
    cutoffEnforced: boolean;
    rubricVersion: string;
  };
  sealedSubmission: PilotSubmissionInfo | null;
  linkedChallenge: PilotChallengeInfo | null;
}

async function apiJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export function buildPilotChartStudy(
  studyId: string,
  code: string,
  candles15m: Candle[]
): ArchivedStudy {
  return {
    id: studyId,
    code,
    shortSessionName: 'Pilot Assignment',
    neutralTitle: `${code} Cutoff Study`,
    title: `${code} Pilot Study`,
    pair: 'XAUUSD',
    session: 'London Open',
    dateLabel: 'Synthetic Pilot Chart',
    bias: 'Bearish',
    summary: 'Server-delivered pre-cutoff synthetic study.',
    outcomeNote: '',
    outcomeReveal15mIndex: 9999,
    relatedRuleIds: [],
    candles15m,
    points: [],
    markings: [],
    comparisonReadings: [],
    simulatedSetup: {
      direction: 'SELL',
      entry: candles15m[candles15m.length - 1]?.close ?? 2647.6,
      stopLoss: 2653.5,
      tp1: 2638.0,
      grossR: 'N/A',
      estimatedNetUsd: 'N/A',
      marginUsd: 0,
      leverage: 'N/A',
      contractOz: 0,
      spreadCostUsd: 0,
      commissionUsd: 0,
      runnerA: '',
      runnerB: '',
      reveal15mIndex: 9999,
      confirmed15mIndex: 9999,
      tp1Hit15mIndex: 9999,
    },
  };
}

export const pilotApi = {
  getStatus: () => apiJson<PilotStatusResponse>('/api/pilot/status'),

  emulatorSignIn: (userId: string) =>
    apiJson<{ token: string; expiresAtUtc: string; user: PilotUserInfo }>(
      '/api/pilot/auth/emulator-signin',
      {
        method: 'POST',
        body: JSON.stringify({ userId }),
      }
    ),

  redeemInvite: (payload: {
    inviteToken: string;
    displayName: string;
    email?: string;
  }) =>
    apiJson<{
      token: string;
      expiresAtUtc: string;
      user: PilotUserInfo;
      joinedCohortId: string;
      joinedCohortName: string;
    }>('/api/pilot/invites/redeem', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: (token: string) =>
    apiJson<{ ok: boolean }>('/api/pilot/auth/logout', { method: 'POST' }, token),

  // Admin
  adminOverview: (token: string) =>
    apiJson<{
      users: PilotUserInfo[];
      cohorts: PilotCohortSummary[];
      assignments: PilotAssignmentSummary[];
      invites: PilotInviteSummary[];
    }>('/api/pilot/admin/overview', {}, token),

  adminCreateCohort: (
    token: string,
    payload: { name: string; description: string; teacherId: string }
  ) =>
    apiJson<{ cohort: PilotCohortSummary; assignment: PilotAssignmentSummary }>(
      '/api/pilot/admin/cohorts',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  adminCreateInvite: (
    token: string,
    payload: {
      cohortId: string;
      role: 'student' | 'teacher';
      recipientLabel: string;
      expiresInMinutes: number;
    }
  ) =>
    apiJson<{ invite: PilotInviteSummary; rawInviteToken: string }>(
      '/api/pilot/admin/invites',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  adminRevokeInvite: (token: string, inviteId: string) =>
    apiJson<{ invite: { id: string; revokedAtUtc: string } }>(
      `/api/pilot/admin/invites/${encodeURIComponent(inviteId)}/revoke`,
      { method: 'POST' },
      token
    ),

  // Teacher
  teacherWorkspace: (token: string) =>
    apiJson<{
      cohorts: PilotCohortSummary[];
      assignments: PilotAssignmentSummary[];
      submissions: PilotSubmissionInfo[];
      challenges: PilotChallengeInfo[];
    }>('/api/pilot/teacher/workspace', {}, token),

  teacherApproveAssignment: (token: string, assignmentId: string) =>
    apiJson<{ assignment: PilotAssignmentSummary }>(
      `/api/pilot/teacher/assignments/${encodeURIComponent(assignmentId)}/approve`,
      { method: 'POST' },
      token
    ),

  teacherResolveChallenge: (
    token: string,
    challengeId: string,
    payload: {
      decision: 'accepted_alternative' | 'explained_correction';
      noteEn: string;
      noteUr?: string;
    }
  ) =>
    apiJson<{ challenge: PilotChallengeInfo }>(
      `/api/pilot/teacher/challenges/${encodeURIComponent(challengeId)}/resolve`,
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  // Student
  studentWorkspace: (token: string) =>
    apiJson<{
      cohorts: PilotCohortSummary[];
      assignments: PilotAssignmentSummary[];
      submissions: PilotSubmissionInfo[];
      challenges: PilotChallengeInfo[];
    }>('/api/pilot/student/workspace', {}, token),

  studentGetAssignment: (token: string, assignmentId: string) =>
    apiJson<PilotExercisePayload>(
      `/api/pilot/student/assignments/${encodeURIComponent(assignmentId)}`,
      {},
      token
    ),

  studentSubmitAssignment: (
    token: string,
    assignmentId: string,
    payload: {
      verdict: PilotTwinVerdict;
      decidingBarIndex: number;
      markedPrice: number | null;
      explanation: string;
    }
  ) =>
    apiJson<{
      submission: PilotSubmissionInfo;
      candlesA: Candle[];
      candlesB: Candle[];
    }>(
      `/api/pilot/student/assignments/${encodeURIComponent(assignmentId)}/submit`,
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  studentChallengeSubmission: (
    token: string,
    submissionId: string,
    challengeReason: string
  ) =>
    apiJson<{ challenge: PilotChallengeInfo }>(
      `/api/pilot/student/submissions/${encodeURIComponent(submissionId)}/challenge`,
      { method: 'POST', body: JSON.stringify({ challengeReason }) },
      token
    ),
};
