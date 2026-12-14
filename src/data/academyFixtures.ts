import {
  AcademyLesson,
  ApprovalLogEntry,
  ArchivedStudy,
  CalibrationQueueItem,
  Candle,
  ClassroomSession,
  CohortStudent,
  PracticeExercise,
  TeacherDraft,
  TwinChartPair,
} from '../types/zeela';
import { ARCHIVED_STUDIES } from './studies';

/**
 * DEMO-ONLY CLIENT FIXTURES
 * All lessons, schedules, student names, and answer keys below are synthetic fixtures
 * created exclusively for this offline preview.
 * In production, blind-marking answer keys and unpublished lesson media must be gated server-side.
 */

export const SYNTHETIC_LESSONS: AcademyLesson[] = [
  {
    id: 'lesson-saj-01',
    code: 'SAJ-L01',
    title: 'London Open Liquidity Sweep & P1–P3 Structure Walkthrough',
    summary:
      'Step-by-step synthetic XAUUSD case study showing how to separate a sweep touch, a confirmed body-close shift, and a pre-outcome retest without hindsight bias.',
    language: 'bilingual',
    sourceReference: 'Synthetic Fixture · ZLA-01 (XAUUSD 15m / 1H)',
    studyId: 'study-01',
    chartCutoff15mIndex: 49,
    statusLabel: 'Sample · Not approved',
    introNote:
      'This sample lesson introduces a 3-point structural sequence (P1 Sweep → P2 Displacement MSS → P3 Retest). Advance the replay cursor bar by bar and verify source candle vs confirmation candle before drawing conclusions.',
    introNoteUr:
      'یہ نمونہ سبق تین نکاتی مارکیٹ اسٹرکچر (P1 سوئپ، P2 ڈسپلیسمنٹ MSS، اور P3 ری ٹیسٹ) کی وضاحت کرتا ہے۔ نتیجہ دیکھے بغیر ہر کینڈل کو ترتیب سے سمجھیں اور تصدیقی کینڈل کی جانچ کریں۔',
    exerciseId: 'ex-saj-01',
    tutorSteps: [
      {
        id: 'tutor-step-1',
        stepNumber: 1,
        titleEn: 'Lesson Introduction & Non-Spoiler Cutoff',
        titleUr: 'سبق کا تعارف اور کٹ آف اصول',
        boardDiagramLabel: 'STAGE 01 · OBSERVATION BEFORE OUTCOME',
        boardHighlightNode: 'INTRO',
        replay15mIndex: 20,
        englishCaption:
          'We begin at Bar 21 before any structural mark prints. Never jump ahead to future bars—observe Asian highs forming cleanly.',
        urduCaption:
          'ہم کینڈل نمبر 21 سے آغاز کرتے ہیں، جہاں ابھی کوئی نشان ظاہر نہیں ہوا۔ مستقبل کی کینڈلز دیکھے بغیر صرف موجودہ رینج کا مشاہدہ کریں۔',
        romanUrduFallback:
          'Hum candle 21 se shuru karte hain jahan abhi koi mark nahi bana. Aane wali candles dekhe baghair sirf range ka mushahida karein.',
        pointerTarget: { x: 76, y: 84 },
      },
      {
        id: 'tutor-step-2',
        stepNumber: 2,
        titleEn: 'P1 Liquidity Sweep (Touch vs Close)',
        titleUr: 'P1 لیکویڈیٹی سوئپ (وک ٹچ بمقابلہ کلوز)',
        boardDiagramLabel: 'STAGE 02 · P1 SWEEP ABOVE ASIAN HIGH',
        boardHighlightNode: 'P1',
        replay15mIndex: 26,
        englishCaption:
          'At Bar 27 (08:30 WET), an upper wick sweeps 2649.80 and closes back inside the range. This is a P1 liquidity probe—wait for opposing displacement.',
        urduCaption:
          'کینڈل 27 پر اوپر کی وک نے ایشین ہائی کو سوئپ کیا لیکن باڈی واپس رینج کے اندر بند ہوئی۔ یہ P1 سوئپ ہے؛ اب مخالف ڈسپلیسمنٹ کا انتظار کریں۔',
        romanUrduFallback:
          'Candle 27 par upar ki wick ne Asian high ko sweep kiya lekin body range ke andar close hui. Yeh P1 sweep hai; ab displacement ka intezar karein.',
        pointerTarget: { x: 148, y: 58 },
      },
      {
        id: 'tutor-step-3',
        stepNumber: 3,
        titleEn: 'P2 Market Structure Shift (Confirmed Body Close)',
        titleUr: 'P2 مارکیٹ اسٹرکچر شفٹ (تصدیقی باڈی کلوز)',
        boardDiagramLabel: 'STAGE 03 · P2 DISPLACEMENT & FVG',
        boardHighlightNode: 'P2',
        replay15mIndex: 36,
        englishCaption:
          'P2 forms at Bar 36 and confirms at Bar 37 when 15m bodies close decisively beneath the 2642.00 internal pivot, leaving an open FVG.',
        urduCaption:
          'P2 کینڈل 36 پر بنتا ہے اور کینڈل 37 پر باڈی کلوز کے ساتھ تصدیق ہوتی ہے، جو واضح بیرش ڈسپلیسمنٹ اور FVG زون چھوڑتا ہے۔',
        romanUrduFallback:
          'P2 candle 36 par banta hai aur candle 37 par body close se confirm hota hai, jo bearish displacement aur FVG chhorta hai.',
        pointerTarget: { x: 228, y: 122 },
      },
      {
        id: 'tutor-step-4',
        stepNumber: 4,
        titleEn: 'P3 Retest Inside Breaker + FVG Zone',
        titleUr: 'P3 بریکر اور FVG زون میں ری ٹیسٹ',
        boardDiagramLabel: 'STAGE 04 · P3 ZONE MITIGATION',
        boardHighlightNode: 'P3',
        replay15mIndex: 49,
        englishCaption:
          'At Bar 50 (14:15 WET), price returns to the overlapping Breaker and FVG zone while closing below the QML shoulder. Compare source vs confirmation.',
        urduCaption:
          'کینڈل 50 پر قیمت بریکر اور FVG زون میں واپس آتی ہے لیکن QML سے نیچے بند ہوتی ہے۔ یہاں ماخذ اور تصدیقی کینڈل کا فرق دیکھیں۔',
        romanUrduFallback:
          'Candle 50 par qeemat Breaker aur FVG zone mein wapas aati hai magar QML se neeche close hoti hai.',
        pointerTarget: { x: 308, y: 82 },
      },
      {
        id: 'tutor-step-5',
        stepNumber: 5,
        titleEn: 'Blind-Marking Practice Before Outcome',
        titleUr: 'نتیجے سے پہلے پریکٹس مشق',
        boardDiagramLabel: 'STAGE 05 · STUDENT BLIND MARKING',
        boardHighlightNode: 'PRACTICE',
        replay15mIndex: 47,
        englishCaption:
          'Now test yourself at the Bar 48 cutoff before P3 or outcomes appear. If evidence is missing on the chart, ask the teacher rather than guessing a rule.',
        urduCaption:
          'اب کینڈل 48 کے کٹ آف پر خود مشق کریں۔ اگر چارٹ پر ثبوت واضح نہ ہو تو نیا اصول گھڑنے کے بجائے استاد سے پوچھیں۔',
        romanUrduFallback:
          'Ab candle 48 ke cutoff par khud mashq karein. Agar chart par saboot na ho to naya rule banane ke bajaye ustad se poochein.',
        pointerTarget: { x: 374, y: 112 },
      },
    ],
  },
];

export const SYNTHETIC_EXERCISES: PracticeExercise[] = [
  {
    id: 'ex-saj-01',
    lessonId: 'lesson-saj-01',
    studyId: 'study-01',
    cutoff15mIndex: 47, // Bar 48: strictly before P3 (index 49 / bar 50) & outcome (index 82)
    title: 'Blind-Marking Exercise · ZLA-01 Cutoff at Bar 48',
    instructions:
      'Future candles after Bar 48 and P3/outcome overlays are strictly concealed. Inspect Bars 1–48 on the chart, mark your estimated P3 retest price, and answer all three blind checks before unlocking the demo answer key.',
    instructionsUr:
      'کینڈل 48 کے بعد کا چارٹ اور جوابات چھپائے گئے ہیں۔ صرف کینڈل 1 تا 48 دیکھ کر اپنے P3 ری ٹیسٹ لیول کا اندازہ لگائیں اور تینوں سوالات مکمل کریں۔',
    targetPriceZone: {
      label: 'Breaker + FVG Overlap (2643.40 – 2646.90)',
      minPrice: 2643.4,
      maxPrice: 2646.9,
    },
    questions: [
      {
        id: 'q1-sweep',
        prompt: 'Which bar printed the P1 liquidity sweep above the Asian range high?',
        promptUr: 'کس کینڈل نے ایشین ہائی کے اوپر P1 لیکویڈیٹی سوئپ پرنٹ کیا؟',
        options: [
          { id: 'bar-17', label: 'Bar 17 (06:00 WET)', barHint: 'Early range rotation' },
          { id: 'bar-27', label: 'Bar 27 (08:30 WET)', barHint: 'Upper wick spike above 2649.80' },
          { id: 'bar-39', label: 'Bar 39 (11:30 WET)', barHint: 'Mid-leg continuation low' },
        ],
        correctOptionId: 'bar-27',
        explanationEn:
          'Bar 27 (index 26) spiked to 2651.90 above the 2649.80 prior swing and closed back inside the Asian boundary.',
        explanationUr:
          'کینڈل 27 نے 2651.90 تک سوئپ کیا اور رینج کے اندر واپس بند ہوئی۔',
      },
      {
        id: 'q2-mss',
        prompt: 'How was the P2 Market Structure Shift (MSS) confirmed before Bar 48?',
        promptUr: 'کینڈل 48 سے پہلے P2 مارکیٹ اسٹرکچر شفٹ کی تصدیق کیسے ہوئی؟',
        options: [
          {
            id: 'wick-only',
            label: 'Single wick touch below 2642.00 without body close',
          },
          {
            id: 'body-close',
            label: '15m candle bodies closed decisively below 2642.00 (Bars 36–37)',
          },
          {
            id: 'h1-forming',
            label: 'An unfinished 1H forming candle was treated as confirmed',
          },
        ],
        correctOptionId: 'body-close',
        explanationEn:
          'Confirmed displacement required full 15m body closes beneath the opposing internal pivot at Bars 36–37, never an unfinished H1 bar.',
        explanationUr:
          'تصدیق 15 منٹ کی کینڈل باڈی کلوز (کینڈل 36–37) سے ہوئی، نہ کہ نامکمل H1 کینڈل سے۔',
      },
      {
        id: 'q3-retest',
        prompt: 'Going into Bar 49+, which zone represents the structured P3 retest area?',
        promptUr: 'کینڈل 49 اور اس کے بعد کے لیے P3 ری ٹیسٹ کا متوقع زون کون سا ہے؟',
        options: [
          {
            id: 'zone-breaker-fvg',
            label: 'The 2643.40 – 2646.90 Breaker & FVG overlap below P1',
          },
          {
            id: 'zone-above-p1',
            label: 'Above 2653.50 (above the swept P1 extreme)',
          },
          {
            id: 'zone-low-2630',
            label: 'Below 2630.50 prior to any pullback',
          },
        ],
        correctOptionId: 'zone-breaker-fvg',
        explanationEn:
          'The 2643.40–2646.90 band aligns the bearish Breaker origin with the unmitigated FVG created during the MSS leg.',
        explanationUr:
          '2643.40 تا 2646.90 کا زون بیرش بریکر اور FVG کے ملاپ پر مبنی ہے۔',
      },
    ],
  },
];

export const SCRIPTED_TUTOR_QA: Array<{
  id: string;
  keywords: string[];
  questionEn: string;
  questionUr: string;
  requiredMinBar15mIndex: number;
  answerEn: string;
  answerUr: string;
}> = [
  {
    id: 'qa-p1',
    keywords: ['p1', 'sweep', 'wick', 'asian', 'high'],
    questionEn: 'Why is P1 marked at Bar 27?',
    questionUr: 'P1 کو کینڈل 27 پر کیوں نشان زد کیا گیا؟',
    requiredMinBar15mIndex: 26,
    answerEn:
      'Scripted demo note: Bar 27 pierced the prior 2649.80 swing high with an upper wick and closed back inside the Asian boundary.',
    answerUr:
      'ڈیمو وضاحت: کینڈل 27 کی وک نے پچھلا 2649.80 ہائی عبور کیا لیکن کلوز رینج کے اندر ہوا۔',
  },
  {
    id: 'qa-p2',
    keywords: ['p2', 'mss', 'shift', 'body', 'close', 'displacement'],
    questionEn: 'What separates a touch from a confirmed P2 shift?',
    questionUr: 'ٹچ اور تصدیق شدہ P2 شفٹ میں کیا فرق ہے؟',
    requiredMinBar15mIndex: 35,
    answerEn:
      'Scripted demo note: A touch is only a wick probe; a confirmed P2 shift requires 15m candle bodies closing beyond the internal pivot (Bars 36–37).',
    answerUr:
      'ڈیمو وضاحت: ٹچ صرف وک کا چھونا ہے، جبکہ تصدیق شدہ شفٹ کے لیے 15 منٹ کینڈل باڈی کا کلوز ضروری ہے۔',
  },
  {
    id: 'qa-h1',
    keywords: ['h1', 'partial', 'unfinished', '1h', 'timeframe'],
    questionEn: 'Can an unfinished 1H candle confirm a close?',
    questionUr: 'کیا نامکمل 1H کینڈل سے کلوز کی تصدیق ہو سکتی ہے؟',
    requiredMinBar15mIndex: 0,
    answerEn:
      'Scripted demo note: No. An unfinished 1H aggregate is only shown as partial while forming and is never treated as a confirmed close.',
    answerUr:
      'ڈیمو وضاحت: نہیں، بنتی ہوئی 1H کینڈل صرف جزوی مشاہدے کے لیے ہے اور اسے تصدیق شدہ کلوز نہیں مانا جاتا۔',
  },
];

export const CLASSROOM_SESSIONS: ClassroomSession[] = [
  {
    id: 'class-2026-12-16',
    title: 'Cohort Walkthrough: Separation of Wick Touches & Confirmed Closes',
    presenterName: 'Sajid (Demo Instructor)',
    presenterNote: 'Broadcasting from Johannesburg (SAST) · Bilingual EN / UR captions',
    startUtcIso: '2026-12-16T16:00:00Z',
    durationMinutes: 75,
    enrolledSeats: 184,
    plannedSeatCap: 200,
    linkedLessonId: 'lesson-saj-01',
    agenda: [
      '00–15m: Review pre-cutoff Asian range structure on XAUUSD (ZLA-01)',
      '15–35m: Urdu Board Tutor recap — P1 sweep vs P2 body-close MSS',
      '35–55m: Live blind-marking exercise at Bar 48 cutoff (no future bars)',
      '55–75m: Open student Q&A across South Africa, UK, UAE, and Pakistan',
    ],
  },
  {
    id: 'class-2026-12-19',
    title: 'Weekend Clinic: Partial H1 Aggregates & Common Marking Mistakes',
    presenterName: 'Sajid (Demo Instructor) · Guest Host: Tariq M. (Demo)',
    presenterNote: 'Weekend review clinic · Offline preview schedule',
    startUtcIso: '2026-12-19T13:00:00Z',
    durationMinutes: 60,
    enrolledSeats: 142,
    plannedSeatCap: 200,
    linkedLessonId: 'lesson-saj-01',
    agenda: [
      '00–20m: Why unfinished 1H bars must never be read as confirmed closes',
      '20–45m: Comparing student blind-marking attempts in Practice view',
      '45–60m: Questions flagged "Ask the teacher"',
    ],
  },
];

export const DEMO_COHORT_ROSTER: CohortStudent[] = [
  {
    id: 'stu-01',
    displayName: 'Amina K. (Demo)',
    cityLabel: 'Johannesburg, ZA',
    timeZone: 'Africa/Johannesburg',
    preferredLanguage: 'bilingual',
    lessonCompleted: true,
    practiceBestScore: '3/3',
    enrollmentType: 'Demo sample',
  },
  {
    id: 'stu-02',
    displayName: 'Bilal R. (Demo)',
    cityLabel: 'Lahore, PK',
    timeZone: 'Asia/Karachi',
    preferredLanguage: 'ur',
    lessonCompleted: true,
    practiceBestScore: '2/3',
    enrollmentType: 'Demo sample',
  },
  {
    id: 'stu-03',
    displayName: 'Zainab S. (Demo)',
    cityLabel: 'London, UK',
    timeZone: 'Europe/London',
    preferredLanguage: 'en',
    lessonCompleted: false,
    practiceBestScore: 'Not attempted',
    enrollmentType: 'Demo sample',
  },
  {
    id: 'stu-04',
    displayName: 'Hamza N. (Demo)',
    cityLabel: 'Dubai, AE',
    timeZone: 'Asia/Dubai',
    preferredLanguage: 'bilingual',
    lessonCompleted: true,
    practiceBestScore: '3/3',
    enrollmentType: 'Demo sample',
  },
  {
    id: 'stu-05',
    displayName: 'Fatima D. (Demo)',
    cityLabel: 'Kuala Lumpur, MY',
    timeZone: 'Asia/Kuala_Lumpur',
    preferredLanguage: 'en',
    lessonCompleted: false,
    practiceBestScore: '1/3',
    enrollmentType: 'Demo sample',
  },
  {
    id: 'stu-06',
    displayName: 'Yusuf A. (Demo)',
    cityLabel: 'Toronto, CA',
    timeZone: 'America/Toronto',
    preferredLanguage: 'bilingual',
    lessonCompleted: false,
    practiceBestScore: 'Not attempted',
    enrollmentType: 'Demo sample',
  },
];

export const INITIAL_TEACHER_DRAFTS: TeacherDraft[] = [
  {
    id: 'draft-01',
    title: 'New York Open Double-Bottom Sweep (Draft Preview)',
    summary:
      'Synthetic NY AM session illustrating equal-low liquidity sweep before bullish Breaker retest.',
    language: 'bilingual',
    sourceReference: 'Synthetic Fixture · ZLA-02 (XAUUSD 15m)',
    studyId: 'study-02',
    chartCutoff15mIndex: 49,
    scheduleUtcIso: '2026-12-21T16:00:00Z',
    answerKeySummary:
      'P1 sweep at Bar 33 (2658.40) · P2 displacement high at Bar 43 · P3 discount retest zone 2665.50–2668.40.',
    p1CorrectOption: 'Bar 33 (16:00 WET)',
    p2CorrectOption: 'Bar 43 close above 2669.00',
    p3CorrectOption: '2665.50 – 2668.40 FVG + Breaker',
    status: 'draft',
    permissions: {
      mediaCleared: false,
      dataCleared: true,
      voiceCleared: false,
    },
    updatedAtMs: Date.UTC(2026, 11, 13, 12, 0, 0),
  },
];

export const INITIAL_APPROVAL_HISTORY: ApprovalLogEntry[] = [
  {
    id: 'apr-01',
    draftId: 'draft-01',
    draftTitle: 'New York Open Double-Bottom Sweep (Draft Preview)',
    fromStatus: 'new',
    toStatus: 'draft',
    actorLabel: 'Teacher Studio (Local Demo)',
    timestampUtcIso: '2026-12-13T12:00:00Z',
    note: 'Created synthetic preview draft; awaiting media & voice consent checks.',
  },
];

export const PRODUCTION_READINESS_GATES: Array<{
  id: string;
  title: string;
  status: string;
  detail: string;
}> = [
  {
    id: 'gate-auth',
    title: 'Verified enrollment & server-side role permissions',
    status: 'Not configured',
    detail:
      'Local role switcher is UI-only. Production requires real authentication, cohort enrollment tokens, and server-side RBAC + answer-key gating.',
  },
  {
    id: 'gate-media',
    title: 'Private media & signed asset storage',
    status: 'Not configured',
    detail:
      'File uploads are disabled in preview. Production requires private object storage with short-lived signed URLs for teacher lessons and recordings.',
  },
  {
    id: 'gate-consent',
    title: 'Teacher rights, data licensing & voice consent',
    status: 'Pending teacher sign-off',
    detail:
      'Sajid must review and approve all curriculum rules, chart data sources, and any recorded or synthesized voice usage before publishing.',
  },
  {
    id: 'gate-classroom',
    title: 'Live classroom provider, recording & attendance',
    status: 'Not configured',
    detail:
      'Preview Join runs an offline demo room. Production requires wiring Google Meet / Zoom / LiveKit, recording archival, and attendance webhooks.',
  },
  {
    id: 'gate-payments',
    title: 'Country eligibility & payment checkout',
    status: 'Not configured',
    detail:
      'No payment collection is wired and worldwide checkout is not guaranteed. Regional tax, payout, and ZAR/USD/PKR gateway support must be verified.',
  },
  {
    id: 'gate-capacity',
    title: 'Load & simultaneous attendee capacity testing',
    status: 'Not tested',
    detail:
      'Planned for 200 enrolled cohort seats, which is distinct from 200 simultaneous live video/chart attendees. Concurrency load testing is required prior to launch.',
  },
];

export const COMMON_STUDENT_TIMEZONES: Array<{ zone: string; label: string }> = [
  { zone: 'Africa/Johannesburg', label: 'Johannesburg (SAST, UTC+2)' },
  { zone: 'Asia/Karachi', label: 'Karachi / Lahore (PKT, UTC+5)' },
  { zone: 'Europe/London', label: 'London (GMT/BST)' },
  { zone: 'Europe/Lisbon', label: 'Lisbon (WET/WEST)' },
  { zone: 'Asia/Dubai', label: 'Dubai (GST, UTC+4)' },
  { zone: 'Asia/Kuala_Lumpur', label: 'Kuala Lumpur (MYT, UTC+8)' },
  { zone: 'America/Toronto', label: 'Toronto (EST/EDT)' },
];

function cloneStudyWithBarOverride(
  baseStudy: ArchivedStudy,
  suffix: string,
  targetIdx: number,
  mutateCandle: (c: Candle) => Candle,
  stripSpoilerMarkingsUpTo?: number
): ArchivedStudy {
  const clonedCandles = baseStudy.candles15m.map((c, idx) =>
    idx === targetIdx ? mutateCandle({ ...c }) : { ...c }
  );

  return {
    ...baseStudy,
    id: `${baseStudy.id}-${suffix}`,
    candles15m: clonedCandles,
    // Keep only non-spoiler early structure points/markings before cutoff when requested
    points:
      stripSpoilerMarkingsUpTo !== undefined
        ? baseStudy.points.filter((p) => p.candle15mIndex < stripSpoilerMarkingsUpTo)
        : baseStudy.points.map((p) => ({ ...p })),
    markings:
      stripSpoilerMarkingsUpTo !== undefined
        ? baseStudy.markings.filter((m) => m.reveal15mIndex < stripSpoilerMarkingsUpTo)
        : baseStudy.markings.map((m) => ({ ...m })),
  };
}

const baseStudy01 = ARCHIVED_STUDIES[0];

const pair1ChartA = cloneStudyWithBarOverride(
  baseStudy01,
  'twin1-a',
  26,
  (c) => ({
    ...c,
    open: 2648.1,
    high: 2651.9,
    low: 2647.2,
    close: 2647.6,
  }),
  26
);

const pair1ChartB = cloneStudyWithBarOverride(
  baseStudy01,
  'twin1-b',
  26,
  (c) => ({
    ...c,
    open: 2648.1,
    high: 2652.7,
    low: 2647.9,
    close: 2652.1,
  }),
  26
);

const pair2ChartA = cloneStudyWithBarOverride(
  baseStudy01,
  'twin2-a',
  36,
  (c) => ({
    ...c,
    open: 2642.8,
    high: 2643.1,
    low: 2637.6,
    close: 2638.4,
  }),
  36
);

const pair2ChartB = cloneStudyWithBarOverride(
  baseStudy01,
  'twin2-b',
  36,
  (c) => ({
    ...c,
    open: 2642.8,
    high: 2643.4,
    low: 2638.9,
    close: 2642.9,
  }),
  36
);

const pair3ChartA = cloneStudyWithBarOverride(
  baseStudy01,
  'twin3-a',
  49,
  (c) => ({
    ...c,
    open: 2643.9,
    high: 2646.7,
    low: 2643.4,
    close: 2644.6,
  }),
  49
);

const pair3ChartB = cloneStudyWithBarOverride(
  baseStudy01,
  'twin3-b',
  49,
  (c) => ({
    ...c,
    open: 2645.2,
    high: 2654.2,
    low: 2645.0,
    close: 2653.4,
  }),
  49
);

export const TWIN_CHART_PAIRS: TwinChartPair[] = [
  {
    id: 'twin-pair-01',
    code: 'LAB-P1',
    titleEn: 'Pair 1 · Wick Sweep vs Body Close Beyond Range High',
    titleUr: 'جوڑا 1 · وک سوئپ بمقابلہ رینج ہائی کے باہر باڈی کلوز',
    controlledFeatureEn:
      'Controlled change at Bar 27 (08:30 WET): Chart A only pierces 2649.80 with an upper wick and closes inside (2647.60); Chart B closes its full body above 2649.80 (2652.10).',
    controlledFeatureUr:
      'کینڈل 27 پر واحد تبدیلی: چارٹ A میں صرف اوپری وک 2649.80 سے اوپر جا کر باڈی اندر (2647.60) بند ہوتی ہے، جبکہ چارٹ B کی باڈی 2649.80 سے اوپر (2652.10) بند ہوتی ہے۔',
    questionPromptEn:
      'Focus on Chart A at Bar 27: after the upper wick probes 2651.90 and closes inside 2647.60 with no MSS yet, what is your decision?',
    questionPromptUr:
      'کینڈل 27 پر چارٹ A کو دیکھیں: 2651.90 تک وک سوئپ اور 2647.60 پر اندر کلوز (بغیر کسی MSS کے) کے بعد آپ کا فیصلہ کیا ہے؟',
    timeframe: '15m',
    decisionBarIndex: 26,
    candidateBars: [22, 24, 26],
    quickPricePresets: [2647.6, 2649.8, 2651.9],
    chartA: {
      side: 'A',
      labelEn: 'Chart A · Wick Sweep & Inside Close',
      labelUr: 'چارٹ A · وک سوئپ اور اندر کلوز',
      study: pair1ChartA,
    },
    chartB: {
      side: 'B',
      labelEn: 'Chart B · Body Close Above Level',
      labelUr: 'چارٹ B · لیول کے اوپر باڈی کلوز',
      study: pair1ChartB,
    },
    sampleAnswer: {
      targetChart: 'A',
      verdict: 'Wait',
      decidingBarIndex: 26,
      targetPriceRange: {
        label: '2649.20 – 2652.20 (Asian High Sweep Band)',
        minPrice: 2649.2,
        maxPrice: 2652.2,
      },
      explanationEn:
        'Chart A at Bar 27 is a Wait: an upper wick swept 2649.80 and closed back inside at 2647.60, but opposing MSS body displacement has not printed yet. By contrast, Chart B closed above the range high.',
      explanationUr:
        'کینڈل 27 پر چارٹ A کا درست فیصلہ انتظار (Wait) ہے: وک نے 2649.80 کو سوئپ کر کے رینج کے اندر کلوز کیا، مگر مخالف MSS باڈی کلوز ابھی باقی ہے۔',
      reasoningKeywords: ['wick', 'wait', 'inside', 'sweep', 'mss', 'displacement', 'close', 'وک', 'انتظار'],
    },
    originalRubric: {
      version: 'v0.1-sample-not-approved',
      statusLabel: 'Sample · Not approved',
      title: 'Sweep Touch vs Close Separation Rubric (Sample)',
      criteriaEn: [
        'Wick crossing a prior swing high without body acceptance outside is treated as a probe, not a confirmed breakout or confirmed entry.',
        'Without opposing 15m MSS body close, the action remains Wait.',
      ],
      criteriaUr: [
        'سابقہ ہائی کے اوپر صرف وک نکل کر باڈی اندر بند ہو تو اسے حتمی بریک آؤٹ یا کنفرم انٹری نہیں مانا جاتا۔',
        'مخالف 15 منٹ MSS باڈی کلوز سے پہلے فیصلہ انتظار (Wait) رہتا ہے۔',
      ],
    },
  },
  {
    id: 'twin-pair-02',
    code: 'LAB-P2',
    titleEn: 'Pair 2 · Completed 15m Body-Close MSS vs Wick-Only Probe',
    titleUr: 'جوڑا 2 · مکمل 15 منٹ باڈی کلوز MSS بمقابلہ صرف وک ٹچ',
    controlledFeatureEn:
      'Controlled change at Bar 37 (11:00 WET): Chart A closes a full 15m body below the 2642.00 pivot (2638.40); Chart B only pokes a lower wick below 2642.00 and snaps back to 2642.90.',
    controlledFeatureUr:
      'کینڈل 37 پر واحد تبدیلی: چارٹ A میں 15 منٹ باڈی 2642.00 کے نیچے (2638.40) بند ہوتی ہے، جبکہ چارٹ B میں صرف وک نیچے جا کر باڈی 2642.90 پر اوپر بند ہوتی ہے۔',
    questionPromptEn:
      'Focus on Chart A at Bar 37: does the 2638.40 candle close beneath the 2642.00 internal pivot confirm the bearish MSS?',
    questionPromptUr:
      'کینڈل 37 پر چارٹ A کو دیکھیں: کیا 2642.00 پیوٹ کے نیچے 2638.40 پر باڈی کلوز بیرش MSS کی تصدیق کرتا ہے؟',
    timeframe: '15m',
    decisionBarIndex: 36,
    candidateBars: [34, 35, 36],
    quickPricePresets: [2638.4, 2642.0, 2642.9],
    chartA: {
      side: 'A',
      labelEn: 'Chart A · 15m Body Close Below Pivot',
      labelUr: 'چارٹ A · پیوٹ کے نیچے باڈی کلوز',
      study: pair2ChartA,
    },
    chartB: {
      side: 'B',
      labelEn: 'Chart B · Wick Poke Only (Snap-Back Close)',
      labelUr: 'چارٹ B · صرف وک ٹچ اور اوپر کلوز',
      study: pair2ChartB,
    },
    sampleAnswer: {
      targetChart: 'A',
      verdict: 'Confirmed',
      decidingBarIndex: 36,
      targetPriceRange: {
        label: '2638.00 – 2642.50 (MSS Pivot & Close Zone)',
        minPrice: 2638.0,
        maxPrice: 2642.5,
      },
      explanationEn:
        'Chart A at Bar 37 is Confirmed: the completed 15m body closed decisively below 2642.00 at 2638.40. Chart B only poked with a lower wick and closed back above 2642.00.',
      explanationUr:
        'کینڈل 37 پر چارٹ A کی تصدیق (Confirmed) ہو گئی ہے کیونکہ مکمل 15 منٹ باڈی 2642.00 کے نیچے بند ہوئی، جبکہ چارٹ B میں صرف وک لگی۔',
      reasoningKeywords: ['body', 'close', 'confirmed', 'mss', 'pivot', '2642', 'displacement', 'باڈی', 'تصدیق'],
    },
    originalRubric: {
      version: 'v0.1-sample-not-approved',
      statusLabel: 'Sample · Not approved',
      title: 'Body-Close Displacement Confirmation Rubric (Sample)',
      criteriaEn: [
        'A confirmed Market Structure Shift (MSS) requires a completed 15m candle body close beyond the opposing pivot.',
        'A wick probe that closes back inside the pivot does not confirm MSS.',
      ],
      criteriaUr: [
        'تصدیق شدہ MSS کے لیے مخالف پیوٹ کے باہر مکمل 15 منٹ باڈی کلوز ضروری ہے۔',
        'ایسی وک جو واپس اندر کلوز ہو جائے MSS کی تصدیق نہیں کرتی۔',
      ],
    },
  },
  {
    id: 'twin-pair-03',
    code: 'LAB-P3',
    titleEn: 'Pair 3 · Valid Breaker Retest vs P1 Anchor Invalidation',
    titleUr: 'جوڑا 3 · درست بریکر ری ٹیسٹ بمقابلہ P1 کی خلاف ورزی',
    controlledFeatureEn:
      'Controlled change at Bar 50 (14:15 WET): Chart A retests inside 2643.40–2646.90 while closing below P1 (2651.90); Chart B breaks and closes above P1 at 2653.40.',
    controlledFeatureUr:
      'کینڈل 50 پر واحد تبدیلی: چارٹ A بریکر زون میں ری ٹیسٹ کر کے P1 (2651.90) کے نیچے بند ہوتا ہے، جبکہ چارٹ B کی کینڈل 2653.40 پر P1 کے اوپر بند ہوتی ہے۔',
    questionPromptEn:
      'Focus on Chart B at Bar 50: after price breaks and closes at 2653.40 above the swept P1 high (2651.90), how should the bearish setup be marked?',
    questionPromptUr:
      'کینڈل 50 پر چارٹ B کو دیکھیں: P1 ہائی (2651.90) کے اوپر 2653.40 پر کلوز ہونے کے بعد اس بیرش سیٹ اپ کی حیثیت کیا ہے؟',
    timeframe: '15m',
    decisionBarIndex: 49,
    candidateBars: [47, 48, 49],
    quickPricePresets: [2645.1, 2651.9, 2653.4],
    chartA: {
      side: 'A',
      labelEn: 'Chart A · Controlled Zone Mitigation',
      labelUr: 'چارٹ A · زون میں درست ری ٹیسٹ',
      study: pair3ChartA,
    },
    chartB: {
      side: 'B',
      labelEn: 'Chart B · Close Above P1 Anchor',
      labelUr: 'چارٹ B · P1 ہائی کے اوپر کلوز',
      study: pair3ChartB,
    },
    sampleAnswer: {
      targetChart: 'B',
      verdict: 'Invalid',
      decidingBarIndex: 49,
      targetPriceRange: {
        label: '2651.50 – 2654.20 (P1 High Invalidation Threshold)',
        minPrice: 2651.5,
        maxPrice: 2654.2,
      },
      explanationEn:
        'Chart B at Bar 50 is Invalid: closing above the P1 high (2651.90) at 2653.40 invalidates the bearish Breaker retest thesis, unlike Chart A which respected the zone.',
      explanationUr:
        'کینڈل 50 پر چارٹ B غلط/منسوخ (Invalid) ہے کیونکہ قیمت P1 ہائی (2651.90) کے اوپر 2653.40 پر بند ہو گئی۔',
      reasoningKeywords: ['invalid', 'p1', 'above', 'break', '2651', '2653', 'anchor', 'خلاف', 'منسوخ'],
    },
    originalRubric: {
      version: 'v0.1-sample-not-approved',
      statusLabel: 'Sample · Not approved',
      title: 'P1 Anchor Structural Invalidation Rubric (Sample)',
      criteriaEn: [
        'A valid bearish P3 retest must remain capped beneath the swept P1 high anchor (2651.90).',
        'Any 15m body close above the P1 high invalidates the setup.',
      ],
      criteriaUr: [
        'درست بیرش P3 ری ٹیسٹ کے لیے قیمت کا P1 ہائی (2651.90) کے نیچے رہنا ضروری ہے۔',
        'P1 ہائی کے اوپر باڈی کلوز سیٹ اپ کو منسوخ (Invalid) کر دیتا ہے۔',
      ],
    },
  },
];

export const INITIAL_CALIBRATION_QUEUE: CalibrationQueueItem[] = [
  {
    id: 'cal-seed-01',
    createdAtUtc: '2026-12-13T14:20:00Z',
    pairId: 'twin-pair-01',
    pairCode: 'LAB-P1',
    pairTitleEn: 'Pair 1 · Wick Sweep vs Body Close Beyond Range High',
    pairTitleUr: 'جوڑا 1 · وک سوئپ بمقابلہ رینج ہائی کے باہر باڈی کلوز',
    frozenSnapshot: {
      timeframe: '15m',
      decisionBarIndex: 26,
      decisionBarNumber: 27,
      controlledFeatureEn:
        'Controlled change at Bar 27 (08:30 WET): Chart A only pierces 2649.80 with an upper wick and closes inside (2647.60); Chart B closes its full body above 2649.80 (2652.10).',
      targetChart: 'A',
      chartADecidingCandle: {
        open: 2648.1,
        high: 2651.9,
        low: 2647.2,
        close: 2647.6,
      },
      chartBDecidingCandle: {
        open: 2648.1,
        high: 2652.7,
        low: 2647.9,
        close: 2652.1,
      },
    },
    studentMarking: {
      studentDisplayName: 'Bilal R. (Demo)',
      verdict: 'Confirmed',
      decidingBarNumber: 27,
      markedPrice: 2651.9,
      explanation:
        'Heavy sweep rejection wick on Chart A at Bar 27 already looks like a confirmed liquidity reversal to me.',
      challengeReason:
        'Should an aggressive sweep wick alone count as Confirmed P1 reversal, or must we always wait for MSS displacement?',
      markedAsUnresolved: true,
    },
    appSampleAnswer: {
      targetChart: 'A',
      verdict: 'Wait',
      decidingBarNumber: 27,
      targetPriceLabel: '2649.20 – 2652.20 (Asian High Sweep Band)',
      explanationEn:
        'Chart A at Bar 27 is a Wait: an upper wick swept 2649.80 and closed back inside at 2647.60, but opposing MSS body displacement has not printed yet.',
    },
    originalRubric: {
      version: 'v0.1-sample-not-approved',
      statusLabel: 'Sample · Not approved',
      title: 'Sweep Touch vs Close Separation Rubric (Sample)',
      criteriaEn: [
        'Wick crossing a prior swing high without body acceptance outside is treated as a probe, not a confirmed breakout or confirmed entry.',
        'Without opposing 15m MSS body close, the action remains Wait.',
      ],
      criteriaUr: [
        'سابقہ ہائی کے اوپر صرف وک نکل کر باڈی اندر بند ہو تو اسے حتمی بریک آؤٹ یا کنفرم انٹری نہیں مانا جاتا۔',
        'مخالف 15 منٹ MSS باڈی کلوز سے پہلے فیصلہ انتظار (Wait) رہتا ہے۔',
      ],
    },
    teacherReview: null,
  },
];

