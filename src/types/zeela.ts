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
  | 'workspace'
  | 'library'
  | 'rulebook'
  | 'journal'
  | 'design-system'
  | 'settings';
