import { AcademyDemoState } from '../types/zeela';
import {
  INITIAL_APPROVAL_HISTORY,
  INITIAL_CALIBRATION_QUEUE,
  INITIAL_TEACHER_DRAFTS,
} from '../data/academyFixtures';

export const ACADEMY_STORAGE_KEYS = {
  STATE: 'sajid.academy.state.v1',
} as const;

export function createInitialAcademyState(): AcademyDemoState {
  return {
    role: 'student',
    completedTutorStepIds: [],
    completedLessonIds: [],
    practiceAttempts: [],
    classroomRsvpIds: ['class-2026-12-16'],
    preferredLanguage: 'bilingual',
    voicePreviewEnabled: false,
    viewerTimeZoneOverride: 'auto',
    teacherDrafts: INITIAL_TEACHER_DRAFTS.map((d) => ({
      ...d,
      permissions: { ...d.permissions },
    })),
    approvalHistory: INITIAL_APPROVAL_HISTORY.map((a) => ({ ...a })),
    checklistAck: {},
    teacherDemoTour: {
      active: false,
      stepIndex: 0,
      hasStarted: false,
      completedStepIndices: [],
    },
    twinLabSubmissions: {},
    calibrationQueue: INITIAL_CALIBRATION_QUEUE.map((item) => ({
      ...item,
      frozenSnapshot: {
        ...item.frozenSnapshot,
        chartADecidingCandle: { ...item.frozenSnapshot.chartADecidingCandle },
        chartBDecidingCandle: { ...item.frozenSnapshot.chartBDecidingCandle },
      },
      studentMarking: { ...item.studentMarking },
      appSampleAnswer: { ...item.appSampleAnswer },
      originalRubric: {
        ...item.originalRubric,
        criteriaEn: [...item.originalRubric.criteriaEn],
        criteriaUr: [...item.originalRubric.criteriaUr],
      },
      teacherReview: item.teacherReview ? { ...item.teacherReview } : null,
    })),
  };
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadAcademyState(): AcademyDemoState {
  const initial = createInitialAcademyState();
  const storage = getSafeStorage();
  if (!storage) return initial;
  try {
    const raw = storage.getItem(ACADEMY_STORAGE_KEYS.STATE);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<AcademyDemoState>;
    return {
      ...initial,
      ...parsed,
      teacherDrafts: Array.isArray(parsed.teacherDrafts)
        ? parsed.teacherDrafts
        : initial.teacherDrafts,
      approvalHistory: Array.isArray(parsed.approvalHistory)
        ? parsed.approvalHistory
        : initial.approvalHistory,
      practiceAttempts: Array.isArray(parsed.practiceAttempts)
        ? parsed.practiceAttempts
        : initial.practiceAttempts,
      completedTutorStepIds: Array.isArray(parsed.completedTutorStepIds)
        ? parsed.completedTutorStepIds
        : initial.completedTutorStepIds,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : initial.completedLessonIds,
      classroomRsvpIds: Array.isArray(parsed.classroomRsvpIds)
        ? parsed.classroomRsvpIds
        : initial.classroomRsvpIds,
      twinLabSubmissions:
        parsed.twinLabSubmissions && typeof parsed.twinLabSubmissions === 'object'
          ? parsed.twinLabSubmissions
          : initial.twinLabSubmissions,
      calibrationQueue: Array.isArray(parsed.calibrationQueue)
        ? parsed.calibrationQueue
        : initial.calibrationQueue,
      teacherDemoTour:
        parsed.teacherDemoTour &&
        typeof parsed.teacherDemoTour === 'object'
          ? {
              active: Boolean(parsed.teacherDemoTour.active),
              stepIndex:
                typeof parsed.teacherDemoTour.stepIndex === 'number'
                  ? parsed.teacherDemoTour.stepIndex
                  : 0,
              hasStarted: Boolean(parsed.teacherDemoTour.hasStarted),
              completedStepIndices: Array.isArray(
                parsed.teacherDemoTour.completedStepIndices
              )
                ? parsed.teacherDemoTour.completedStepIndices
                : [],
            }
          : initial.teacherDemoTour,
    };
  } catch {
    return initial;
  }
}

export function saveAcademyState(state: AcademyDemoState): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(ACADEMY_STORAGE_KEYS.STATE, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Resets ONLY Sajid Academy demo keys (sajid.academy.state.v1).
 * Never touches zeela.signature.* journal entries, drawings, or preferences.
 */
export function resetAcademyDemoData(): AcademyDemoState {
  const storage = getSafeStorage();
  if (storage) {
    Object.values(ACADEMY_STORAGE_KEYS).forEach((key) => {
      storage.removeItem(key);
    });
  }
  return createInitialAcademyState();
}
