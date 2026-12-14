import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_TEACHER_DRAFTS,
  SYNTHETIC_EXERCISES,
  SYNTHETIC_LESSONS,
  TWIN_CHART_PAIRS,
} from '../data/academyFixtures';
import {
  GUIDED_DEMO_STEPS,
  ROLLOVER_TEST_UTC_ISO,
  applyTeacherCalibrationReview,
  canAdvanceDraftStatus,
  createCalibrationItem,
  draftToPreviewLesson,
  formatClassroomSchedule,
  getExerciseVisibleContext,
  getTwinPairVisibleContext,
  gradeBlindExercise,
  gradeTwinChartSubmission,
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

test('Twin Chart Lab defines 3 controlled pairs, includes Wait, and hides future candles & answers before submission', () => {
  assert.equal(TWIN_CHART_PAIRS.length, 3);
  assert.ok(TWIN_CHART_PAIRS.some((p) => p.sampleAnswer.verdict === 'Wait'));

  for (const pair of TWIN_CHART_PAIRS) {
    assert.equal(pair.originalRubric.statusLabel, 'Sample · Not approved');

    // Only the deciding candle differs between Chart A and Chart B up to cutoff
    const preCtx = getTwinPairVisibleContext(pair, false);
    assert.equal(preCtx.cutoffEnforced, true);
    assert.equal(preCtx.answerUnlocked, false);
    assert.equal(preCtx.sampleAnswer, null);
    assert.equal(preCtx.visibleA.candles.length, pair.decisionBarIndex + 1);
    assert.equal(preCtx.visibleB.candles.length, pair.decisionBarIndex + 1);

    for (let i = 0; i < pair.decisionBarIndex; i++) {
      assert.deepEqual(preCtx.visibleA.candles[i], preCtx.visibleB.candles[i]);
    }
    assert.notDeepEqual(
      preCtx.visibleA.candles[pair.decisionBarIndex],
      preCtx.visibleB.candles[pair.decisionBarIndex]
    );
  }
});

test('Twin Chart Lab grades Wait correctly and sends unresolved interpretations to Sajid without scoring wrong', () => {
  const waitPair = TWIN_CHART_PAIRS.find((p) => p.sampleAnswer.verdict === 'Wait')!;
  const waitPass = gradeTwinChartSubmission(waitPair, {
    verdict: 'Wait',
    decidingBarIndex: waitPair.decisionBarIndex,
    markedPrice: 2649.8,
    explanation: 'Bar 27 wick swept above 2649.80 and closed inside without MSS displacement yet.',
    submittedAtMs: 1700000001000,
  });

  assert.equal(waitPass.status, 'graded');
  assert.equal(waitPass.verdictMatched, true);
  assert.equal(waitPass.candleMatched, true);
  assert.equal(waitPass.priceMarkedInZone, true);
  assert.equal(waitPass.reasoningMatched, true);

  const unresolved = gradeTwinChartSubmission(waitPair, {
    verdict: 'Confirmed',
    decidingBarIndex: waitPair.decisionBarIndex,
    markedPrice: 2651.9,
    explanation: 'Unclear whether strong upper wick rejection already confirms reversal.',
    unresolvedEscalation: true,
    submittedAtMs: 1700000002000,
  });
  assert.equal(unresolved.status, 'unresolved_sent_to_sajid');
  assert.match(unresolved.reasoningSummaryEn, /not scored wrong/i);
});

test('Calibration Queue preserves original rubric verbatim when teacher records a separate review', () => {
  const pair = TWIN_CHART_PAIRS[0];
  const sub = gradeTwinChartSubmission(pair, {
    verdict: 'Confirmed',
    decidingBarIndex: pair.decisionBarIndex,
    markedPrice: 2651.9,
    explanation: 'Challenging sample answer with sweep rejection reading.',
    unresolvedEscalation: true,
    submittedAtMs: 1700000003000,
  });

  const calItem = createCalibrationItem(
    pair,
    sub,
    'Strong rejection wick might qualify on higher timeframe.',
    'Amina K. (Demo)',
    '2026-12-13T18:00:00Z'
  );
  const originalSnapshot = JSON.parse(JSON.stringify(calItem.originalRubric));

  const reviewed = applyTeacherCalibrationReview(calItem, {
    decision: 'explained_correction',
    noteEn: 'Wait for a 15m MSS body close before treating the sweep wick as confirmed.',
    noteUr: 'مخالف 15 منٹ باڈی کلوز کا انتظار کریں۔',
    reviewerLabel: 'Sajid (Teacher Demo Review)',
    reviewedAtUtc: '2026-12-13T18:10:00Z',
  });

  assert.deepEqual(reviewed.originalRubric, originalSnapshot);
  assert.equal(reviewed.originalRubric.version, 'v0.1-sample-not-approved');
  assert.equal(reviewed.teacherReview?.decision, 'explained_correction');
  assert.equal(reviewed.teacherReview?.rubricModifiedAutomatically, false);
});

