export type Timeframe = 'H1' | '15m';

export type ThemeMode = 'dark' | 'graphite' | 'light' | 'contrast';

export type RuleStatus = 'CONFIRMED' | 'DRAFT' | 'UNRESOLVED';

export type DisplayPreset = 'minimal' | 'structure' | 'complete' | 'research';

export type ChartLayoutMode = '1' | '2' | '4';

export type InspectorTab = 'structure' | 'watchlist' | 'overview';

export type ActivityTab = 'events' | 'setup' | 'drawings' | 'notes';

export type DrawingTool = 'cursor' | 'trendline' | 'hline' | 'zone' | 'text';

export interface ChartDrawingPoint {
  tfIndex: number;
  price: number;
}

export interface ChartDrawing {
  id: string;
  studyId: string;
  timeframe: Timeframe;
  tool: Exclude<DrawingTool, 'cursor'>;
  p1: ChartDrawingPoint;
  p2?: ChartDrawingPoint;
  label?: string;
  color: string;
  createdAtMs: number;
}

export type LayerKey =
  | 'signals'
  | 'qml'
  | 'doublePattern'
  | 'breaker'
  | 'fvg'
  | 'liquiditySweep'
  | 'structureLines'
  | 'points'
  | 'tpSl';

export type LayerVisibility = Record<LayerKey, boolean>;

export interface Candle {
  index: number;
  timestampMs: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StructurePoint {
  id: 'P1' | 'P2' | 'P3';
  label: string;
  shortMeaning: string;
  description: string;
  candle15mIndex: number;
  confirmation15mIndex: number;
  price: number;
  position: 'above' | 'below';
  demoRuleCode: string;
  demoRuleStatus: RuleStatus;
  evidenceSummary: string;
}

export type MarkingKind =
  | 'BUY'
  | 'SELL'
  | 'QML'
  | 'DOUBLE_TOP'
  | 'DOUBLE_BOTTOM'
  | 'BREAKER'
  | 'FVG'
  | 'SWEEP'
  | 'MSS'
  | 'BOS'
  | 'TP'
  | 'SL';

export interface ChartMarking {
  id: string;
  kind: MarkingKind;
  layer: LayerKey;
  label: string;
  /** Earliest 15m candle index where this marking becomes observable without future hindsight */
  reveal15mIndex: number;
  /** Primary anchor candle index in 15m timeline */
  start15mIndex: number;
  /** End candle index for zones/lines */
  end15mIndex?: number;
  extendsToReplayHead?: boolean;
  price: number;
  priceTop?: number;
  priceBottom?: number;
  direction?: 'bullish' | 'bearish';
  notes?: string;
}

export interface ComparisonReading {
  id: string;
  metric: string;
  h1Reading: string;
  m15Reading: string;
  alignment: 'Aligned' | 'Divergent' | 'Pending';
  reveal15mIndex: number;
}

export interface SimulatedSetup {
  direction: 'BUY' | 'SELL';
  entry: number;
  stopLoss: number;
  tp1: number;
  tp2?: number;
  grossR: string;
  estimatedNetUsd: string;
  marginUsd: number;
  leverage: string;
  contractOz: number;
  spreadCostUsd: number;
  commissionUsd: number;
  runnerA: string;
  runnerB: string;
  reveal15mIndex: number;
  confirmed15mIndex: number;
  tp1Hit15mIndex: number;
}

export interface ArchivedStudy {
  id: string;
  code: string;
  /** Short neutral session name shown in the panoramic header (e.g. "London open") */
  shortSessionName: string;
  /** Neutral non-spoiler descriptor for study picker */
  neutralTitle: string;
  /** Full retrospective title revealed only once outcomeReveal15mIndex is reached */
  title: string;
  pair: 'XAUUSD';
  session: 'London Open' | 'New York AM' | 'London-NY Overlap' | 'Asian Range Sweep';
  dateLabel: string;
  bias: 'Bullish' | 'Bearish';
  summary: string;
  outcomeNote: string;
  outcomeReveal15mIndex: number;
  relatedRuleIds: string[];
  candles15m: Candle[];
  points: StructurePoint[];
  markings: ChartMarking[];
  comparisonReadings: ComparisonReading[];
  simulatedSetup: SimulatedSetup;
}

export interface RulebookEntry {
  id: string;
  code: string;
  title: string;
  status: RuleStatus;
  sourceLabel: string;
  scope: string;
  category: 'Liquidity' | 'Market Structure' | 'Inefficiency' | 'Execution Timing';
  summary: string;
  criteria: string[];
  unresolvedQuestion?: string;
  linkedStudyIds: string[];
  updatedLisbon: string;
}

export type JournalTag = 'Observation' | 'Hypothesis' | 'Execution Review' | 'Rule Check';

export interface JournalEntry {
  id: string;
  studyId: string;
  studyCode: string;
  title: string;
  body: string;
  tag: JournalTag;
  timeframe: Timeframe;
  replay15mIndex: number;
  createdAtMs: number;
  updatedAtMs: number;
  bookmarked: boolean;
  isSeedExample?: boolean;
}

export interface ZeelaPreferences {
  theme: ThemeMode;
  reducedMotion: boolean;
  showGrid: boolean;
  showCrosshair: boolean;
  defaultReplaySpeed: 1 | 2 | 4;
  showIntroOnLaunch: boolean;
  defaultTimeframe: Timeframe;
  displayPreset: DisplayPreset;
  chartLayout: ChartLayoutMode;
  sidebarCollapsed: boolean;
  brandName: string;
  showProjectedScenario: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  timestampLabel: string;
  category: 'replay' | 'system' | 'rulebook';
  read: boolean;
}

export type AppView =
  | 'academy-home'
  | 'courses'
  | 'lesson'
  | 'practice'
  | 'progress'
  | 'classroom'
  | 'studio'
  | 'admin'
  | 'workspace'
  | 'library'
  | 'rulebook'
  | 'journal'
  | 'design-system'
  | 'settings';

export type AcademyRole = 'student' | 'teacher' | 'admin';

export type EventClassification =
  | 'scenario'
  | 'touch'
  | 'confirmed'
  | 'simulated_fill';

export type LessonLanguage = 'en' | 'ur' | 'bilingual';

export type DraftWorkflowStatus =
  | 'draft'
  | 'review'
  | 'approved'
  | 'preview_published';

export interface TutorStep {
  id: string;
  stepNumber: number;
  titleEn: string;
  titleUr: string;
  boardDiagramLabel: string;
  boardHighlightNode: 'INTRO' | 'P1' | 'P2' | 'P3' | 'PRACTICE';
  replay15mIndex: number;
  englishCaption: string;
  urduCaption: string;
  romanUrduFallback: string;
  pointerTarget: { x: number; y: number };
}

export interface PracticeQuestion {
  id: string;
  prompt: string;
  promptUr: string;
  options: Array<{
    id: string;
    label: string;
    barHint?: string;
  }>;
  correctOptionId: string;
  explanationEn: string;
  explanationUr: string;
}

export interface PracticeExercise {
  id: string;
  lessonId: string;
  studyId: string;
  cutoff15mIndex: number;
  title: string;
  instructions: string;
  instructionsUr: string;
  targetPriceZone: {
    label: string;
    minPrice: number;
    maxPrice: number;
  };
  questions: PracticeQuestion[];
}

export interface AcademyLesson {
  id: string;
  code: string;
  title: string;
  summary: string;
  language: LessonLanguage;
  sourceReference: string;
  studyId: string;
  chartCutoff15mIndex: number;
  statusLabel: 'Sample · Not approved' | 'Teacher Preview Draft · Local Only';
  isTeacherPublishedPreview?: boolean;
  introNote: string;
  introNoteUr: string;
  tutorSteps: TutorStep[];
  exerciseId: string;
}

export interface PracticeAttempt {
  id: string;
  lessonId: string;
  exerciseId: string;
  submittedAtMs: number;
  selectedAnswers: Record<string, string>;
  markedZonePrice: number | null;
  score: number;
  totalQuestions: number;
  zoneAccurate: boolean;
}

export interface ClassroomSession {
  id: string;
  title: string;
  presenterName: string;
  presenterNote: string;
  startUtcIso: string;
  durationMinutes: number;
  enrolledSeats: number;
  plannedSeatCap: number;
  agenda: string[];
  linkedLessonId: string;
}

export interface TeacherDraftPermissions {
  mediaCleared: boolean;
  dataCleared: boolean;
  voiceCleared: boolean;
}

export interface TeacherDraft {
  id: string;
  title: string;
  summary: string;
  language: LessonLanguage;
  sourceReference: string;
  studyId: string;
  chartCutoff15mIndex: number;
  scheduleUtcIso: string;
  answerKeySummary: string;
  p1CorrectOption: string;
  p2CorrectOption: string;
  p3CorrectOption: string;
  status: DraftWorkflowStatus;
  permissions: TeacherDraftPermissions;
  updatedAtMs: number;
}

export interface ApprovalLogEntry {
  id: string;
  draftId: string;
  draftTitle: string;
  fromStatus: DraftWorkflowStatus | 'new';
  toStatus: DraftWorkflowStatus;
  actorLabel: string;
  timestampUtcIso: string;
  note: string;
}

export interface CohortStudent {
  id: string;
  displayName: string;
  cityLabel: string;
  timeZone: string;
  preferredLanguage: LessonLanguage;
  lessonCompleted: boolean;
  practiceBestScore: string;
  enrollmentType: 'Demo sample';
}

export interface TeacherDemoTourState {
  active: boolean;
  stepIndex: number;
  hasStarted: boolean;
  completedStepIndices: number[];
}

export type TwinVerdict = 'Confirmed' | 'Wait' | 'Invalid';

export interface TwinChartRubric {
  version: string;
  statusLabel: 'Sample · Not approved';
  title: string;
  criteriaEn: string[];
  criteriaUr: string[];
}

export interface TwinChartSide {
  side: 'A' | 'B';
  labelEn: string;
  labelUr: string;
  study: ArchivedStudy;
}

export interface TwinChartSampleAnswer {
  targetChart: 'A' | 'B';
  verdict: TwinVerdict;
  decidingBarIndex: number;
  targetPriceRange: {
    label: string;
    minPrice: number;
    maxPrice: number;
  };
  explanationEn: string;
  explanationUr: string;
  reasoningKeywords: string[];
}

export interface TwinChartPair {
  id: string;
  code: string;
  titleEn: string;
  titleUr: string;
  controlledFeatureEn: string;
  controlledFeatureUr: string;
  questionPromptEn: string;
  questionPromptUr: string;
  timeframe: Timeframe;
  decisionBarIndex: number;
  candidateBars: number[];
  quickPricePresets: number[];
  chartA: TwinChartSide;
  chartB: TwinChartSide;
  sampleAnswer: TwinChartSampleAnswer;
  originalRubric: TwinChartRubric;
}

export type TwinSubmissionStatus = 'graded' | 'unresolved_sent_to_sajid';

export interface TwinLabSubmission {
  id: string;
  pairId: string;
  submittedAtMs: number;
  verdict: TwinVerdict;
  decidingBarIndex: number;
  markedPrice: number | null;
  explanation: string;
  status: TwinSubmissionStatus;
  verdictMatched: boolean;
  candleMatched: boolean;
  priceMarkedInZone: boolean;
  reasoningMatched: boolean;
  reasoningSummaryEn: string;
  reasoningSummaryUr: string;
}

export interface TeacherCalibrationReview {
  decision: 'accepted_alternative' | 'explained_correction';
  noteEn: string;
  noteUr?: string;
  reviewedAtUtc: string;
  reviewerLabel: string;
  rubricModifiedAutomatically: false;
}

export interface CalibrationQueueItem {
  id: string;
  createdAtUtc: string;
  pairId: string;
  pairCode: string;
  pairTitleEn: string;
  pairTitleUr: string;
  frozenSnapshot: {
    timeframe: Timeframe;
    decisionBarIndex: number;
    decisionBarNumber: number;
    controlledFeatureEn: string;
    targetChart: 'A' | 'B';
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
    studentDisplayName: string;
    verdict: TwinVerdict;
    decidingBarNumber: number;
    markedPrice: number | null;
    explanation: string;
    challengeReason: string;
    markedAsUnresolved: boolean;
  };
  appSampleAnswer: {
    targetChart: 'A' | 'B';
    verdict: TwinVerdict;
    decidingBarNumber: number;
    targetPriceLabel: string;
    explanationEn: string;
  };
  originalRubric: TwinChartRubric;
  teacherReview: TeacherCalibrationReview | null;
}

export interface AcademyDemoState {
  role: AcademyRole;
  completedTutorStepIds: string[];
  completedLessonIds: string[];
  practiceAttempts: PracticeAttempt[];
  classroomRsvpIds: string[];
  preferredLanguage: LessonLanguage;
  voicePreviewEnabled: boolean;
  viewerTimeZoneOverride: string | 'auto';
  teacherDrafts: TeacherDraft[];
  approvalHistory: ApprovalLogEntry[];
  checklistAck: Record<string, boolean>;
  teacherDemoTour: TeacherDemoTourState;
  twinLabSubmissions: Record<string, TwinLabSubmission>;
  calibrationQueue: CalibrationQueueItem[];
}


