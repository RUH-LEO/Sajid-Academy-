import {
  AcademyLesson,
  AppView,
  CalibrationQueueItem,
  DraftWorkflowStatus,
  PracticeAttempt,
  PracticeExercise,
  TeacherCalibrationReview,
  TeacherDraft,
  TwinChartPair,
  TwinChartSampleAnswer,
  TwinLabSubmission,
  TwinVerdict,
} from '../types/zeela';
import { SCRIPTED_TUTOR_QA } from '../data/academyFixtures';
import { getVisibleStudyState, VisibleStudyState } from './replayEngine';

export const ROLLOVER_TEST_UTC_ISO = '2026-12-16T22:30:00Z';

export interface GuidedDemoStep {
  id: string;
  stepNumber: number;
  targetView: AppView;
  scrollToId?: string;
  titleEn: string;
  titleUr: string;
  summaryEn: string;
  summaryUr: string;
}

export const GUIDED_DEMO_STEPS: GuidedDemoStep[] = [
  {
    id: 'demo-home',
    stepNumber: 1,
    targetView: 'academy-home',
    titleEn: 'Student Home & Synthetic Boundaries',
    titleUr: 'اسٹوڈنٹ ہوم اور ڈیمو حدود',
    summaryEn:
      'Review the offline learner home, persistent "Demo · Sample data" badge, and localized Johannesburg + student timezones.',
    summaryUr:
      'اسٹوڈنٹ ہوم پر ڈیمو بیج اور جوہانسبرگ و طالب علم کے مقامی وقت کا موازنہ دیکھیں۔',
  },
  {
    id: 'demo-lesson-replay',
    stepNumber: 2,
    targetView: 'lesson',
    titleEn: 'Lesson & Chart Replay (SAJ-L01)',
    titleUr: 'سبق اور چارٹ ری پلے',
    summaryEn:
      'Step through P1/P2/P3 on XAUUSD, inspect source vs confirmation candles, and toggle 1H to see partial forming bars.',
    summaryUr:
      'P1/P2/P3 مراحل دیکھیں، ماخذ بمقابلہ تصدیقی کینڈل چیک کریں اور 1H جزوی کینڈل کا مشاہدہ کریں۔',
  },
  {
    id: 'demo-bar48-practice',
    stepNumber: 3,
    targetView: 'practice',
    titleEn: 'Bar 48 Blind-Marking Practice',
    titleUr: 'کینڈل 48 بلائنڈ پریکٹس',
    summaryEn:
      'Future bars past Bar 48 remain locked until you submit your P3 price estimate and answers.',
    summaryUr:
      'جواب جمع کرانے سے پہلے کینڈل 48 کے بعد کی کینڈلز اور کلید چھپی رہتی ہے۔',
  },
  {
    id: 'demo-urdu-tutor',
    stepNumber: 4,
    targetView: 'lesson',
    scrollToId: 'urdu-board-tutor',
    titleEn: 'Urdu Board Tutor (Captions & Evidence Guardrail)',
    titleUr: 'اردو بورڈ ٹیوٹر (کیپشنز اور ثبوت کا اصول)',
    summaryEn:
      'Play or repeat Urdu RTL captions on the board. Questions without visible chart evidence return "Ask the teacher."',
    summaryUr:
      'بورڈ پر اردو کیپشنز چلائیں۔ ثبوت نہ ہونے پر ٹیوٹر نیا اصول بنانے کے بجائے "استاد سے پوچھیں" کہے گا۔',
  },
  {
    id: 'demo-live-classroom',
    stepNumber: 5,
    targetView: 'classroom',
    titleEn: 'Live Classroom (Preview-Only Room & Timezones)',
    titleUr: 'لائیو کلاس روم (صرف پیش نظارہ اور ٹائم زون)',
    summaryEn:
      'Planned for 200+ enrolled students worldwide (tested concurrency & checkout not claimed). Preview Join opens a local demo room.',
    summaryUr:
      'دنیا بھر میں 200 سے زائد طلبہ کے لیے منصوبہ بندی (لائیو لنک، ریکارڈنگ اور حاضری ابھی منسلک نہیں)۔',
  },
  {
    id: 'demo-teacher-studio',
    stepNumber: 6,
    targetView: 'studio',
    titleEn: 'Teacher Studio & First-Class Checklist',
    titleUr: 'ٹیچر اسٹوڈیو اور پہلی کلاس کی چیک لسٹ',
    summaryEn:
      'Draft a lesson, preview it as a student, test a midnight date rollover, and review the local Draft → Preview Published flow.',
    summaryUr:
      'یہاں سبق کا مسودہ بنائیں، طالب علم کے طور پر دیکھیں اور نصف شب تاریخ کی تبدیلی کا ٹیسٹ کریں۔',
  },
];

export function pickSuitableUrduVoice<T extends { lang: string; name: string }>(
  voices: readonly T[]
): T | null {
  if (!voices.length) return null;
  const urduVoices = voices.filter(
    (v) => /^ur([-_]|$)/i.test(v.lang) || /\burdu\b/i.test(v.name)
  );
  if (!urduVoices.length) return null;
  return (
    urduVoices.find((v) => /male/i.test(v.name)) ?? urduVoices[0] ?? null
  );
}

export interface FormattedTimeZoneSlot {
  zone: string;
  dateLabel: string;
  timeLabel: string;
  tzName: string;
  fullLabel: string;
}

export function getViewerTimeZone(override: string | 'auto' = 'auto'): string {
  if (override && override !== 'auto') return override;
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved) return resolved;
  } catch {
    // Fallback below
  }
  return 'UTC';
}

export function formatUtcInTimeZone(
  utcIso: string,
  timeZone: string
): FormattedTimeZoneSlot {
  const date = new Date(utcIso);
  if (Number.isNaN(date.getTime())) {
    return {
      zone: timeZone,
      dateLabel: 'Invalid date',
      timeLabel: '--:--',
      tzName: timeZone,
      fullLabel: 'Invalid UTC timestamp',
    };
  }

  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const timeLabel = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    timeZoneName: 'short',
  }).formatToParts(date);

  const tzName =
    parts.find((p) => p.type === 'timeZoneName')?.value ?? timeZone;

  return {
    zone: timeZone,
    dateLabel,
    timeLabel,
    tzName,
    fullLabel: `${dateLabel} · ${timeLabel} ${tzName}`,
  };
}

export interface ClassroomScheduleDisplay {
  utcIso: string;
  southAfrica: FormattedTimeZoneSlot;
  viewer: FormattedTimeZoneSlot;
  sameZone: boolean;
  crossesCalendarDate: boolean;
}

export function formatClassroomSchedule(
  utcIso: string,
  viewerTimeZoneOverride: string | 'auto' = 'auto'
): ClassroomScheduleDisplay {
  const viewerZone = getViewerTimeZone(viewerTimeZoneOverride);
  const southAfrica = formatUtcInTimeZone(utcIso, 'Africa/Johannesburg');
  const viewer = formatUtcInTimeZone(utcIso, viewerZone);
  return {
    utcIso,
    southAfrica,
    viewer,
    sameZone: viewerZone === 'Africa/Johannesburg',
    crossesCalendarDate:
      southAfrica.dateLabel !== 'Invalid date' &&
      viewer.dateLabel !== 'Invalid date' &&
      southAfrica.dateLabel !== viewer.dateLabel,
  };
}

/**
 * Enforces blind-marking cutoff isolation.
 * While `submitted` is false, the effective replay cursor cannot advance beyond `exercise.cutoff15mIndex`,
 * and answer keys / explanations remain redacted.
 */
export function getExerciseVisibleContext(
  exercise: PracticeExercise,
  submitted: boolean,
  requestedCursor15m: number
): {
  effectiveCursor15m: number;
  cutoffEnforced: boolean;
  answerKeyUnlocked: boolean;
} {
  if (!submitted) {
    const clamped = Math.min(
      Math.max(0, requestedCursor15m),
      exercise.cutoff15mIndex
    );
    return {
      effectiveCursor15m: clamped,
      cutoffEnforced: true,
      answerKeyUnlocked: false,
    };
  }

  return {
    effectiveCursor15m: Math.max(0, requestedCursor15m),
    cutoffEnforced: false,
    answerKeyUnlocked: true,
  };
}

export function gradeBlindExercise(
  exercise: PracticeExercise,
  selectedAnswers: Record<string, string>,
  markedZonePrice: number | null,
  submittedAtMs = Date.now()
): PracticeAttempt {
  let score = 0;
  for (const q of exercise.questions) {
    if (selectedAnswers[q.id] === q.correctOptionId) {
      score += 1;
    }
  }

  const zoneAccurate =
    markedZonePrice !== null &&
    Number.isFinite(markedZonePrice) &&
    markedZonePrice >= exercise.targetPriceZone.minPrice &&
    markedZonePrice <= exercise.targetPriceZone.maxPrice;

  return {
    id: `att-${submittedAtMs}`,
    lessonId: exercise.lessonId,
    exerciseId: exercise.id,
    submittedAtMs,
    selectedAnswers: { ...selectedAnswers },
    markedZonePrice,
    score,
    totalQuestions: exercise.questions.length,
    zoneAccurate,
  };
}

export interface TutorQaResult {
  matched: boolean;
  isScriptedDemo: true;
  answerEn: string;
  answerUr: string;
  evidenceBarUsed: number;
}

/**
 * Matches a student question strictly against scripted demo responses whose evidence bar
 * has already been revealed at `currentReplay15mIndex`.
 * If evidence is missing or hasn't printed yet, returns "Ask the teacher" instead of inventing a rule.
 */
export function matchTutorResponse(
  query: string,
  currentReplay15mIndex: number
): TutorQaResult {
  const clean = query.trim().toLowerCase();
  if (!clean) {
    return {
      matched: false,
      isScriptedDemo: true,
      answerEn:
        'Ask the teacher — enter a question about visible P1/P2/P3 bars or pick a scripted prompt.',
      answerUr:
        'استاد سے پوچھیں — براہ کرم نظر آنے والی کینڈلز یا P1/P2/P3 کے بارے میں سوال لکھیں۔',
      evidenceBarUsed: currentReplay15mIndex,
    };
  }

  for (const item of SCRIPTED_TUTOR_QA) {
    const hit = item.keywords.some((kw) => clean.includes(kw));
    if (hit) {
      if (currentReplay15mIndex < item.requiredMinBar15mIndex) {
        return {
          matched: false,
          isScriptedDemo: true,
          answerEn: `Ask the teacher — chart evidence for this step does not appear until Bar ${
            item.requiredMinBar15mIndex + 1
          }. Advance the replay or ask your live instructor.`,
          answerUr: `استاد سے پوچھیں — اس مرحلے کا چارٹ ثبوت کینڈل نمبر ${
            item.requiredMinBar15mIndex + 1
          } سے پہلے موجود نہیں ہے۔`,
          evidenceBarUsed: currentReplay15mIndex,
        };
      }
      return {
        matched: true,
        isScriptedDemo: true,
        answerEn: item.answerEn,
        answerUr: item.answerUr,
        evidenceBarUsed: currentReplay15mIndex,
      };
    }
  }

  return {
    matched: false,
    isScriptedDemo: true,
    answerEn:
      'Ask the teacher — no scripted demo evidence covers this question, so no rule is generated automatically.',
    answerUr:
      'استاد سے پوچھیں — اس سوال کے لیے ڈیمو چارٹ ثبوت موجود نہیں، اس لیے کوئی نیا اصول خودکار طور پر نہیں بنایا گیا۔',
    evidenceBarUsed: currentReplay15mIndex,
  };
}

export function validateTeacherDraft(draft: TeacherDraft): string[] {
  const errors: string[] = [];
  if (!draft.title.trim()) errors.push('Lesson title is required.');
  if (!draft.summary.trim()) errors.push('Lesson summary is required.');
  if (!draft.sourceReference.trim()) {
    errors.push('Source reference is required.');
  }
  if (draft.chartCutoff15mIndex < 15 || draft.chartCutoff15mIndex > 95) {
    errors.push('Chart cutoff must stay between Bar 16 and Bar 96.');
  }
  if (!draft.answerKeySummary.trim()) {
    errors.push('Exercise answer key summary is required.');
  }
  const sched = new Date(draft.scheduleUtcIso);
  if (Number.isNaN(sched.getTime())) {
    errors.push('Class schedule must be a valid UTC date and time.');
  }
  return errors;
}

export function canAdvanceDraftStatus(
  draft: TeacherDraft,
  nextStatus: DraftWorkflowStatus
): { allowed: boolean; reason?: string } {
  const fieldErrors = validateTeacherDraft(draft);
  if (fieldErrors.length > 0 && nextStatus !== 'draft') {
    return { allowed: false, reason: fieldErrors[0] };
  }

  const allCleared =
    draft.permissions.mediaCleared &&
    draft.permissions.dataCleared &&
    draft.permissions.voiceCleared;

  if (nextStatus === 'review') {
    if (draft.status !== 'draft') {
      return { allowed: false, reason: 'Only a Draft can move to Review.' };
    }
    return { allowed: true };
  }

  if (nextStatus === 'approved') {
    if (draft.status !== 'review') {
      return { allowed: false, reason: 'Move draft to Review before approving.' };
    }
    if (!allCleared) {
      return {
        allowed: false,
        reason:
          'All three permission checks (media, data, and voice) must be ticked before approval.',
      };
    }
    return { allowed: true };
  }

  if (nextStatus === 'preview_published') {
    if (draft.status !== 'approved') {
      return {
        allowed: false,
        reason: 'Draft must be Approved before preview publication.',
      };
    }
    if (!allCleared) {
      return {
        allowed: false,
        reason: 'Permission checks must remain confirmed for preview publication.',
      };
    }
    return { allowed: true };
  }

  return { allowed: true };
}

export function draftToPreviewLesson(
  draft: TeacherDraft,
  baseTemplate: AcademyLesson
): AcademyLesson {
  return {
    ...baseTemplate,
    id: `preview-${draft.id}`,
    code: 'DRAFT-PREVIEW',
    title: draft.title.trim(),
    summary: draft.summary.trim(),
    language: draft.language,
    sourceReference: draft.sourceReference.trim(),
    studyId: draft.studyId,
    chartCutoff15mIndex: draft.chartCutoff15mIndex,
    statusLabel: 'Teacher Preview Draft · Local Only',
    isTeacherPublishedPreview: true,
    introNote: `${draft.summary.trim()} (Local Teacher Studio preview draft — cutoff Bar ${
      draft.chartCutoff15mIndex + 1
    }).`,
  };
}

export interface TwinPairVisibleContext {
  effectiveCursor15m: number;
  cutoffEnforced: boolean;
  answerUnlocked: boolean;
  visibleA: VisibleStudyState;
  visibleB: VisibleStudyState;
  sampleAnswer: TwinChartSampleAnswer | null;
}

/**
 * Strictly freezes both Chart A and Chart B at `pair.decisionBarIndex` until submission.
 * Future candles beyond the decision bar and `sampleAnswer` remain null/withheld before submit.
 */
export function getTwinPairVisibleContext(
  pair: TwinChartPair,
  submitted: boolean
): TwinPairVisibleContext {
  const effectiveCursor15m = pair.decisionBarIndex;
  const visibleA = getVisibleStudyState(
    pair.chartA.study,
    pair.timeframe,
    effectiveCursor15m
  );
  const visibleB = getVisibleStudyState(
    pair.chartB.study,
    pair.timeframe,
    effectiveCursor15m
  );

  return {
    effectiveCursor15m,
    cutoffEnforced: !submitted,
    answerUnlocked: submitted,
    visibleA,
    visibleB,
    sampleAnswer: submitted ? pair.sampleAnswer : null,
  };
}

export interface GradeTwinLabInput {
  verdict: TwinVerdict;
  decidingBarIndex: number;
  markedPrice: number | null;
  explanation: string;
  unresolvedEscalation?: boolean;
  submittedAtMs?: number;
}

/**
 * Grades chart structure reasoning only (never hypothetical profit or PnL).
 * Any unresolved/escalated interpretation is routed to Sajid rather than marked wrong.
 */
export function gradeTwinChartSubmission(
  pair: TwinChartPair,
  input: GradeTwinLabInput
): TwinLabSubmission {
  const submittedAtMs = input.submittedAtMs ?? Date.now();
  const cleanExp = input.explanation.trim();
  const lowerExp = cleanExp.toLowerCase();

  const verdictMatched = input.verdict === pair.sampleAnswer.verdict;
  const candleMatched =
    input.decidingBarIndex === pair.sampleAnswer.decidingBarIndex;
  const priceMarkedInZone =
    input.markedPrice !== null &&
    Number.isFinite(input.markedPrice) &&
    input.markedPrice >= pair.sampleAnswer.targetPriceRange.minPrice &&
    input.markedPrice <= pair.sampleAnswer.targetPriceRange.maxPrice;

  const reasoningMatched =
    cleanExp.length >= 12 &&
    pair.sampleAnswer.reasoningKeywords.some((kw) => lowerExp.includes(kw));

  if (input.unresolvedEscalation) {
    return {
      id: `twin-sub-${submittedAtMs}`,
      pairId: pair.id,
      submittedAtMs,
      verdict: input.verdict,
      decidingBarIndex: input.decidingBarIndex,
      markedPrice: input.markedPrice,
      explanation: cleanExp,
      status: 'unresolved_sent_to_sajid',
      verdictMatched,
      candleMatched,
      priceMarkedInZone,
      reasoningMatched,
      reasoningSummaryEn:
        'Sent to Sajid in Calibration Queue as an unresolved interpretation (not scored wrong).',
      reasoningSummaryUr:
        'غیر حتمی تشریح کے طور پر ساجد کی کیلیبریشن قطار میں بھیج دیا گیا (اسے غلط نمبر نہیں دیا گیا)۔',
    };
  }

  return {
    id: `twin-sub-${submittedAtMs}`,
    pairId: pair.id,
    submittedAtMs,
    verdict: input.verdict,
    decidingBarIndex: input.decidingBarIndex,
    markedPrice: input.markedPrice,
    explanation: cleanExp,
    status: 'graded',
    verdictMatched,
    candleMatched,
    priceMarkedInZone,
    reasoningMatched,
    reasoningSummaryEn: verdictMatched
      ? `Chart reasoning matched the sample verdict (${pair.sampleAnswer.verdict}) at Bar ${
          pair.sampleAnswer.decidingBarIndex + 1
        }.`
      : `Your verdict (${input.verdict}) differs from the sample key (${pair.sampleAnswer.verdict}). You can challenge this in Teacher Studio without penalty.`,
    reasoningSummaryUr: verdictMatched
      ? `آپ کا چارٹ استدلال نمونہ جواب (${pair.sampleAnswer.verdict}) سے مطابقت رکھتا ہے۔`
      : `آپ کا فیصلہ (${input.verdict}) نمونہ جواب (${pair.sampleAnswer.verdict}) سے مختلف ہے۔ آپ اسے استاد کے پاس نظرثانی کے لیے بھیج سکتے ہیں۔`,
  };
}

export function createCalibrationItem(
  pair: TwinChartPair,
  submission: TwinLabSubmission,
  challengeReason: string,
  studentDisplayName = 'Student (Demo Preview)',
  createdAtUtc = new Date().toISOString()
): CalibrationQueueItem {
  const cA = pair.chartA.study.candles15m[pair.decisionBarIndex];
  const cB = pair.chartB.study.candles15m[pair.decisionBarIndex];

  return {
    id: `cal-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    createdAtUtc,
    pairId: pair.id,
    pairCode: pair.code,
    pairTitleEn: pair.titleEn,
    pairTitleUr: pair.titleUr,
    frozenSnapshot: {
      timeframe: pair.timeframe,
      decisionBarIndex: pair.decisionBarIndex,
      decisionBarNumber: pair.decisionBarIndex + 1,
      controlledFeatureEn: pair.controlledFeatureEn,
      targetChart: pair.sampleAnswer.targetChart,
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
      studentDisplayName,
      verdict: submission.verdict,
      decidingBarNumber: submission.decidingBarIndex + 1,
      markedPrice: submission.markedPrice,
      explanation: submission.explanation,
      challengeReason: challengeReason.trim(),
      markedAsUnresolved: submission.status === 'unresolved_sent_to_sajid',
    },
    appSampleAnswer: {
      targetChart: pair.sampleAnswer.targetChart,
      verdict: pair.sampleAnswer.verdict,
      decidingBarNumber: pair.sampleAnswer.decidingBarIndex + 1,
      targetPriceLabel: pair.sampleAnswer.targetPriceRange.label,
      explanationEn: pair.sampleAnswer.explanationEn,
    },
    // Deep copy of original rubric so teacher calibration reviews never mutate or overwrite it
    originalRubric: {
      version: pair.originalRubric.version,
      statusLabel: pair.originalRubric.statusLabel,
      title: pair.originalRubric.title,
      criteriaEn: [...pair.originalRubric.criteriaEn],
      criteriaUr: [...pair.originalRubric.criteriaUr],
    },
    teacherReview: null,
  };
}

/**
 * Records Sajid's calibration review separately while keeping `originalRubric` verbatim and untouched.
 * AI never edits or approves rules automatically (`rubricModifiedAutomatically: false`).
 */
export function applyTeacherCalibrationReview(
  item: CalibrationQueueItem,
  review: {
    decision: TeacherCalibrationReview['decision'];
    noteEn: string;
    noteUr?: string;
    reviewerLabel?: string;
    reviewedAtUtc?: string;
  }
): CalibrationQueueItem {
  return {
    ...item,
    originalRubric: {
      ...item.originalRubric,
      criteriaEn: [...item.originalRubric.criteriaEn],
      criteriaUr: [...item.originalRubric.criteriaUr],
    },
    teacherReview: {
      decision: review.decision,
      noteEn: review.noteEn.trim(),
      noteUr: review.noteUr?.trim() || undefined,
      reviewedAtUtc: review.reviewedAtUtc ?? new Date().toISOString(),
      reviewerLabel: review.reviewerLabel ?? 'Sajid (Teacher Demo Review)',
      rubricModifiedAutomatically: false,
    },
  };
}

