import {
  AcademyLesson,
  DraftWorkflowStatus,
  PracticeAttempt,
  PracticeExercise,
  TeacherDraft,
} from '../types/zeela';
import { SCRIPTED_TUTOR_QA } from '../data/academyFixtures';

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
