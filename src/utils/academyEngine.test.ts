import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_TEACHER_DRAFTS,
  SYNTHETIC_EXERCISES,
  SYNTHETIC_LESSONS,
} from '../data/academyFixtures';
import {
  GUIDED_DEMO_STEPS,
  ROLLOVER_TEST_UTC_ISO,
  canAdvanceDraftStatus,
  draftToPreviewLesson,
  formatClassroomSchedule,
  getExerciseVisibleContext,
  gradeBlindExercise,
  matchTutorResponse,
  pickSuitableUrduVoice,
  validateTeacherDraft,
} from './academyEngine';

test('classroom schedule stores UTC and formats Africa/Johannesburg plus viewer timezone', () => {
  const utc = '2026-12-16T16:00:00Z';
  const karachi = formatClassroomSchedule(utc, 'Asia/Karachi');
  assert.equal(karachi.southAfrica.timeLabel, '18:00');
  assert.equal(karachi.viewer.timeLabel, '21:00');
  assert.equal(karachi.sameZone, false);
  assert.equal(karachi.crossesCalendarDate, false);

  const jhb = formatClassroomSchedule(utc, 'Africa/Johannesburg');
  assert.equal(jhb.southAfrica.timeLabel, '18:00');
  assert.equal(jhb.viewer.timeLabel, '18:00');
  assert.equal(jhb.sameZone, true);

  const london = formatClassroomSchedule(utc, 'Europe/London');
  assert.equal(london.viewer.timeLabel, '16:00');
});

test('date rollover test handles midnight boundary between South Africa and North America/Europe', () => {
  const rollover = formatClassroomSchedule(ROLLOVER_TEST_UTC_ISO, 'America/Toronto');
  assert.equal(rollover.southAfrica.dateLabel, '17 Dec 2026');
  assert.equal(rollover.southAfrica.timeLabel, '00:30');
  assert.equal(rollover.viewer.dateLabel, '16 Dec 2026');
  assert.equal(rollover.viewer.timeLabel, '17:30');
  assert.equal(rollover.crossesCalendarDate, true);
});

test('pickSuitableUrduVoice uses Urdu voices only and never falls back to English', () => {
  assert.equal(
    pickSuitableUrduVoice([
      { lang: 'en-US', name: 'David' },
      { lang: 'en-GB', name: 'Daniel' },
    ]),
    null
  );

  const picked = pickSuitableUrduVoice([
    { lang: 'en-US', name: 'Alex' },
    { lang: 'ur-PK', name: 'Urdu Male Voice' },
  ]);
  assert.equal(picked?.lang, 'ur-PK');
});

test('guided teacher demo covers all 6 steps including Home, Replay, Bar 48, Urdu Tutor, Classroom, Studio', () => {
  assert.equal(GUIDED_DEMO_STEPS.length, 6);
  assert.deepEqual(
    GUIDED_DEMO_STEPS.map((s) => s.targetView),
    ['academy-home', 'lesson', 'practice', 'lesson', 'classroom', 'studio']
  );
  assert.equal(GUIDED_DEMO_STEPS[3].scrollToId, 'urdu-board-tutor');
});

test('blind-marking exercise strictly enforces cutoff and locks answer key until submission', () => {
  const exercise = SYNTHETIC_EXERCISES[0];
  // Attempting to peek past cutoff (47) before submission is clamped
  const preSubmit = getExerciseVisibleContext(exercise, false, 90);
  assert.equal(preSubmit.effectiveCursor15m, exercise.cutoff15mIndex);
  assert.equal(preSubmit.cutoffEnforced, true);
  assert.equal(preSubmit.answerKeyUnlocked, false);

  // After submission, full replay and answer key unlock
  const postSubmit = getExerciseVisibleContext(exercise, true, 80);
  assert.equal(postSubmit.effectiveCursor15m, 80);
  assert.equal(postSubmit.cutoffEnforced, false);
  assert.equal(postSubmit.answerKeyUnlocked, true);

  const attempt = gradeBlindExercise(
    exercise,
    {
      'q1-sweep': 'bar-27',
      'q2-mss': 'body-close',
      'q3-retest': 'zone-breaker-fvg',
    },
    2645.2,
    1700000000000
  );
  assert.equal(attempt.score, 3);
  assert.equal(attempt.totalQuestions, 3);
  assert.equal(attempt.zoneAccurate, true);
});

test('Urdu Board Tutor answers scripted evidence only when revealed and falls back to Ask the teacher', () => {
  // P1 appears at bar 27 (index 26). At index 20, P1 has not printed yet -> Ask the teacher
  const tooEarly = matchTutorResponse('Why is P1 marked here?', 20);
  assert.equal(tooEarly.matched, false);
  assert.match(tooEarly.answerEn, /Ask the teacher/);
  assert.match(tooEarly.answerUr, /استاد سے پوچھیں/);

  // At index 26, P1 is visible -> matched scripted demo content
  const p1Visible = matchTutorResponse('Why is P1 marked here?', 26);
  assert.equal(p1Visible.matched, true);
  assert.match(p1Visible.answerEn, /Scripted demo note/);

  // Unknown rule / missing evidence -> Ask the teacher, never invent a rule
  const unknown = matchTutorResponse('What stop size guarantees profit on news?', 63);
  assert.equal(unknown.matched, false);
  assert.match(unknown.answerEn, /Ask the teacher/);
  assert.match(unknown.answerUr, /استاد سے پوچھیں/);
});

test('Teacher Studio enforces workflow steps and media/data/voice permission checks', () => {
  const baseDraft = {
    ...INITIAL_TEACHER_DRAFTS[0],
    permissions: { mediaCleared: false, dataCleared: true, voiceCleared: false },
  };
  assert.deepEqual(validateTeacherDraft(baseDraft), []);

  // Draft -> Review allowed
  assert.equal(canAdvanceDraftStatus(baseDraft, 'review').allowed, true);

  // Review -> Approved blocked until all 3 permissions are cleared
  const inReview = { ...baseDraft, status: 'review' as const };
  const blockedApproval = canAdvanceDraftStatus(inReview, 'approved');
  assert.equal(blockedApproval.allowed, false);
  assert.match(blockedApproval.reason ?? '', /permission checks/i);

  // Ticking all permissions allows Approved -> Preview Published
  const clearedReview = {
    ...inReview,
    permissions: { mediaCleared: true, dataCleared: true, voiceCleared: true },
  };
  assert.equal(canAdvanceDraftStatus(clearedReview, 'approved').allowed, true);

  const approved = { ...clearedReview, status: 'approved' as const };
  assert.equal(canAdvanceDraftStatus(approved, 'preview_published').allowed, true);

  const previewLesson = draftToPreviewLesson(approved, SYNTHETIC_LESSONS[0]);
  assert.equal(previewLesson.isTeacherPublishedPreview, true);
  assert.equal(previewLesson.statusLabel, 'Teacher Preview Draft · Local Only');
});
