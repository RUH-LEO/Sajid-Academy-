import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { SERVER_PILOT_FIXTURES } from './pilotFixtures.ts';
import type {
  PilotAssignmentRecord,
  PilotChallengeRecord,
  PilotCohort,
  PilotDatabase,
  PilotInviteRecord,
  PilotSubmissionRecord,
  PilotUser,
} from './pilotTypes.ts';

export function hashSecret(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function createInitialPilotDatabase(): PilotDatabase {
  const nowIso = '2026-12-13T12:00:00Z';

  const users: PilotUser[] = [
    {
      id: 'pilot-admin-01',
      email: 'pilot-admin@sajid-academy.test',
      displayName: 'Umar (Test Admin)',
      role: 'admin',
      isTestAccount: true,
      createdAtUtc: nowIso,
    },
    {
      id: 'pilot-teacher-sajid',
      email: 'pilot-sajid@sajid-academy.test',
      displayName: 'Sajid (Test Instructor)',
      role: 'teacher',
      isTestAccount: true,
      createdAtUtc: nowIso,
    },
    {
      id: 'pilot-teacher-other',
      email: 'pilot-teacher-b@sajid-academy.test',
      displayName: 'Tariq M. (Cohort B Instructor)',
      role: 'teacher',
      isTestAccount: true,
      createdAtUtc: nowIso,
    },
    {
      id: 'pilot-student-01',
      email: 'pilot-student1@sajid-academy.test',
      displayName: 'Amina K. (Test Student 1)',
      role: 'student',
      isTestAccount: true,
      createdAtUtc: nowIso,
    },
    {
      id: 'pilot-student-02',
      email: 'pilot-student2@sajid-academy.test',
      displayName: 'Bilal R. (Test Student 2)',
      role: 'student',
      isTestAccount: true,
      createdAtUtc: nowIso,
    },
  ];

  const cohorts: PilotCohort[] = [
    {
      id: 'cohort-alpha',
      name: 'Pilot Cohort Alpha (SAST Evening)',
      description: 'Initial private staging rehearsal cohort led by Sajid.',
      teacherIds: ['pilot-teacher-sajid'],
      studentIds: ['pilot-student-01'],
      createdByUserId: 'pilot-admin-01',
      createdAtUtc: nowIso,
    },
    {
      id: 'cohort-beta',
      name: 'Pilot Cohort Beta (Secondary Track)',
      description: 'Isolated cohort assigned to Cohort B teacher for RBAC boundary tests.',
      teacherIds: ['pilot-teacher-other'],
      studentIds: ['pilot-student-02'],
      createdByUserId: 'pilot-admin-01',
      createdAtUtc: nowIso,
    },
  ];

  const fx1 = SERVER_PILOT_FIXTURES['pilot-fx-twin-wait-01'];
  const fx2 = SERVER_PILOT_FIXTURES['pilot-fx-twin-confirm-02'];

  const assignments: PilotAssignmentRecord[] = [
    {
      id: 'asg-alpha-wait-01',
      cohortId: 'cohort-alpha',
      fixtureId: fx1.id,
      code: fx1.code,
      titleEn: fx1.titleEn,
      titleUr: fx1.titleUr,
      status: 'draft', // Teacher approves in classroom test flow
      rubricVersion: fx1.hiddenRubric.version,
      approvedByUserId: null,
      approvedByName: null,
      approvedAtUtc: null,
    },
    {
      id: 'asg-alpha-confirm-02',
      cohortId: 'cohort-alpha',
      fixtureId: fx2.id,
      code: fx2.code,
      titleEn: fx2.titleEn,
      titleUr: fx2.titleUr,
      status: 'draft', // Stays unapproved draft unless teacher approves
      rubricVersion: fx2.hiddenRubric.version,
      approvedByUserId: null,
      approvedByName: null,
      approvedAtUtc: null,
    },
    {
      id: 'asg-beta-wait-01',
      cohortId: 'cohort-beta',
      fixtureId: fx1.id,
      code: fx1.code,
      titleEn: fx1.titleEn,
      titleUr: fx1.titleUr,
      status: 'approved',
      rubricVersion: fx1.hiddenRubric.version,
      approvedByUserId: 'pilot-teacher-other',
      approvedByName: 'Tariq M. (Cohort B Instructor)',
      approvedAtUtc: nowIso,
    },
  ];

  const seedBetaSubmission: PilotSubmissionRecord = {
    id: 'sub-beta-seed-01',
    cohortId: 'cohort-beta',
    assignmentId: 'asg-beta-wait-01',
    fixtureId: fx1.id,
    studentUserId: 'pilot-student-02',
    studentDisplayName: 'Bilal R. (Test Student 2)',
    verdict: 'Confirmed',
    decidingBarIndex: 26,
    markedPrice: 2651.9,
    explanation: 'Upper wick spike at Bar 27 rejected cleanly in Cohort Beta test.',
    sealed: true,
    sealedAtUtc: nowIso,
    rubricVersion: fx1.hiddenRubric.version,
    feedback: {
      verdictMatched: false,
      candleMatched: true,
      priceMarkedInZone: true,
      reasoningMatched: true,
      summaryEn:
        'Your verdict (Confirmed) differs from the rubric verdict (Wait). You can request teacher calibration without penalty.',
      summaryUr:
        'آپ کا فیصلہ (Confirmed) نمونہ جواب (Wait) سے مختلف ہے۔ آپ بغیر کسی منفی نمبر کے استاد سے نظرثانی کروا سکتے ہیں۔',
      unlockedSampleAnswer: {
        targetChart: fx1.hiddenSampleAnswer.targetChart,
        verdict: fx1.hiddenSampleAnswer.verdict,
        decidingBarIndex: fx1.hiddenSampleAnswer.decidingBarIndex,
        targetPriceLabel: fx1.hiddenSampleAnswer.targetPriceRange.label,
        explanationEn: fx1.hiddenSampleAnswer.explanationEn,
        explanationUr: fx1.hiddenSampleAnswer.explanationUr,
      },
    },
  };

  const cA = fx1.candlesAFull[fx1.decisionBarIndex];
  const cB = fx1.candlesBFull[fx1.decisionBarIndex];
  const seedBetaChallenge: PilotChallengeRecord = {
    id: 'chl-beta-seed-01',
    cohortId: 'cohort-beta',
    assignmentId: 'asg-beta-wait-01',
    submissionId: seedBetaSubmission.id,
    studentUserId: 'pilot-student-02',
    studentDisplayName: 'Bilal R. (Test Student 2)',
    challengeReason: 'Testing Cohort Beta isolation from Cohort Alpha teacher.',
    createdAtUtc: nowIso,
    frozenSnapshot: {
      timeframe: '15m',
      decisionBarIndex: fx1.decisionBarIndex,
      decisionBarNumber: fx1.decisionBarIndex + 1,
      controlledFeatureEn: fx1.controlledFeatureEn,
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
      verdict: 'Confirmed',
      decidingBarNumber: 27,
      markedPrice: 2651.9,
      explanation: seedBetaSubmission.explanation,
    },
    originalRubricVersion: fx1.hiddenRubric.version,
    originalRubricSnapshot: {
      version: fx1.hiddenRubric.version,
      title: fx1.hiddenRubric.title,
      criteriaEn: [...fx1.hiddenRubric.criteriaEn],
      criteriaUr: [...fx1.hiddenRubric.criteriaUr],
    },
    teacherCorrection: null,
  };

  return {
    users,
    cohorts,
    invites: [],
    assignments,
    submissions: [seedBetaSubmission],
    challenges: [seedBetaChallenge],
    sessions: [],
  };
}

export class PilotStore {
  private readonly dbPath: string | null;
  private db: PilotDatabase;

  constructor(options: { dbPath?: string | null } = {}) {
    this.dbPath =
      options.dbPath === undefined
        ? process.env.PILOT_DB_PATH || path.resolve(process.cwd(), '.pilot-data/pilot-db.json')
        : options.dbPath;
    this.db = this.loadFromDiskOrSeed();
  }

  private loadFromDiskOrSeed(): PilotDatabase {
    if (this.dbPath && fs.existsSync(this.dbPath)) {
      try {
        const raw = fs.readFileSync(this.dbPath, 'utf8');
        const parsed = JSON.parse(raw) as PilotDatabase;
        if (
          parsed &&
          Array.isArray(parsed.users) &&
          Array.isArray(parsed.cohorts) &&
          Array.isArray(parsed.assignments)
        ) {
          return {
            users: parsed.users,
            cohorts: parsed.cohorts,
            invites: Array.isArray(parsed.invites) ? parsed.invites : [],
            assignments: parsed.assignments,
            submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
            challenges: Array.isArray(parsed.challenges) ? parsed.challenges : [],
            sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
          };
        }
      } catch {
        // Fall through to clean synthetic seed
      }
    }
    const fresh = createInitialPilotDatabase();
    this.persistSync(fresh);
    return fresh;
  }

  private persistSync(snapshot: PilotDatabase = this.db): void {
    if (!this.dbPath) return;
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmp = `${this.dbPath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(snapshot, null, 2), 'utf8');
    fs.renameSync(tmp, this.dbPath);
  }

  read(): PilotDatabase {
    return this.db;
  }

  mutate<T>(fn: (db: PilotDatabase) => T): T {
    const result = fn(this.db);
    this.persistSync(this.db);
    return result;
  }

  resetToFreshSeed(): void {
    this.db = createInitialPilotDatabase();
    this.persistSync(this.db);
  }

  findInviteByRawToken(rawToken: string): PilotInviteRecord | undefined {
    const tokenHash = hashSecret(rawToken.trim());
    return this.db.invites.find((inv) => inv.tokenHash === tokenHash);
  }
}
