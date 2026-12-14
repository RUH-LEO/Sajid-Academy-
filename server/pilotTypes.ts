export type PilotRole = 'admin' | 'teacher' | 'student';

export type PilotTwinVerdict = 'Confirmed' | 'Wait' | 'Invalid';

export type PilotAssignmentStatus = 'draft' | 'approved';

export type PilotAuthMode =
  | 'fail_closed'
  | 'local_staging_emulator'
  | 'firebase_emulator'
  | 'firebase_auth';

export interface PilotUser {
  id: string;
  email: string;
  displayName: string;
  role: PilotRole;
  isTestAccount: true;
  createdAtUtc: string;
}

export interface PilotCohort {
  id: string;
  name: string;
  description: string;
  teacherIds: string[];
  studentIds: string[];
  createdByUserId: string;
  createdAtUtc: string;
}

export interface PilotInviteRecord {
  id: string;
  tokenHash: string;
  tokenPreview: string;
  cohortId: string;
  cohortName: string;
  role: 'student' | 'teacher';
  recipientLabel: string;
  createdByUserId: string;
  createdAtUtc: string;
  expiresAtUtc: string;
  usedAtUtc: string | null;
  usedByUserId: string | null;
  revokedAtUtc: string | null;
}

export interface PilotAssignmentRecord {
  id: string;
  cohortId: string;
  fixtureId: string;
  code: string;
  titleEn: string;
  titleUr: string;
  status: PilotAssignmentStatus;
  rubricVersion: string;
  approvedByUserId: string | null;
  approvedByName: string | null;
  approvedAtUtc: string | null;
}

export interface PilotSubmissionRecord {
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

export interface PilotCalibrationReview {
  decision: 'accepted_alternative' | 'explained_correction';
  noteEn: string;
  noteUr?: string;
  reviewerUserId: string;
  reviewerDisplayName: string;
  reviewedAtUtc: string;
  autoApprovedNewRule: false;
}

export interface PilotChallengeRecord {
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
    chartADecidingCandle: {
      open: number;
      high: number;
      low: number;
      close: number;
    };
    chartBDecidingCandle: {
      open: number;
      high: number;
      low: number;
      close: number;
    };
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
  teacherCorrection: PilotCalibrationReview | null;
}

export interface PilotSessionRecord {
  tokenHash: string;
  userId: string;
  createdAtUtc: string;
  expiresAtUtc: string;
  providerMode: PilotAuthMode;
}

export interface PilotDatabase {
  users: PilotUser[];
  cohorts: PilotCohort[];
  invites: PilotInviteRecord[];
  assignments: PilotAssignmentRecord[];
  submissions: PilotSubmissionRecord[];
  challenges: PilotChallengeRecord[];
  sessions: PilotSessionRecord[];
}
