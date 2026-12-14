import {
  ArchivedStudy,
  Candle,
  ChartMarking,
  ComparisonReading,
  DisplayPreset,
  LayerVisibility,
  StructurePoint,
  Timeframe,
} from '../types/zeela';

export const REPLAY_MIN_INDEX = 0;
export const DEFAULT_REPLAY_INDEX = 63; // 64 / 96 bars

export const PRESET_LAYERS: Record<DisplayPreset, LayerVisibility> = {
  minimal: {
    signals: false,
    qml: false,
    doublePattern: false,
    breaker: false,
    fvg: false,
    liquiditySweep: false,
    structureLines: false,
    points: true,
    tpSl: false,
  },
  structure: {
    signals: false,
    qml: false,
    doublePattern: false,
    breaker: true,
    fvg: false,
    liquiditySweep: true,
    structureLines: false,
    points: true,
    tpSl: false,
  },
  complete: {
    signals: true,
    qml: true,
    doublePattern: true,
    breaker: true,
    fvg: true,
    liquiditySweep: true,
    structureLines: true,
    points: true,
    tpSl: true,
  },
  research: {
    signals: true,
    qml: true,
    doublePattern: true,
    breaker: true,
    fvg: true,
    liquiditySweep: true,
    structureLines: true,
    points: true,
    tpSl: true,
  },
};

/**
 * Returns the true seasonal Europe/Lisbon timezone abbreviation (WET in winter, WEST in summer).
 */
export function getLisbonTzAbbreviation(timestampMs: number): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Lisbon',
    timeZoneName: 'short',
  }).formatToParts(new Date(timestampMs));
  const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value;
  if (tzPart === 'WEST' || tzPart === 'WET') return tzPart;
  // Fallback: compute UTC offset in minutes for Europe/Lisbon
  const utcDate = new Date(
    new Date(timestampMs).toLocaleString('en-US', { timeZone: 'UTC' })
  );
  const lisbonDate = new Date(
    new Date(timestampMs).toLocaleString('en-US', { timeZone: 'Europe/Lisbon' })
  );
  const diffHours = Math.round((lisbonDate.getTime() - utcDate.getTime()) / 3600000);
  return diffHours === 1 ? 'WEST' : 'WET';
}

export function formatLisbonDate(timestampMs: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Lisbon',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestampMs));
}

export function formatLisbonShortTime(timestampMs: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Lisbon',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(timestampMs));
}

/**
 * Formats an epoch millisecond timestamp in Europe/Lisbon time with accurate seasonal offset.
 */
export function formatLisbonTimestamp(
  timestampMs: number,
  options: { includeDate?: boolean; includeSeconds?: boolean; style?: 'tz' | 'city' } = {}
): string {
  const { includeDate = true, includeSeconds = false, style = 'tz' } = options;
  const date = new Date(timestampMs);
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Lisbon',
    ...(includeDate
      ? { day: '2-digit', month: 'short', year: 'numeric' }
      : {}),
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds ? { second: '2-digit' } : {}),
    hour12: false,
  });
  const suffix = style === 'city' ? 'Lisbon' : getLisbonTzAbbreviation(timestampMs);
  return `${formatter.format(date)} ${suffix}`;
}

/**
 * Aggregates 15m candles into H1 candles strictly up to the visible 15m index.
 * Never peeks beyond `max15mIndex`, ensuring zero future leakage during replay.
 */
export function buildVisibleCandles(
  candles15m: Candle[],
  timeframe: Timeframe,
  max15mIndex: number
): Candle[] {
  const clampedMax = Math.max(0, Math.min(max15mIndex, candles15m.length - 1));
  const sliced15m = candles15m.slice(0, clampedMax + 1);

  if (timeframe === '15m') {
    return sliced15m;
  }

  const h1Candles: Candle[] = [];
  for (let i = 0; i < sliced15m.length; i += 4) {
    const group = sliced15m.slice(i, Math.min(i + 4, sliced15m.length));
    if (group.length === 0) continue;
    let high = -Infinity;
    let low = Infinity;
    let volume = 0;
    for (const c of group) {
      if (c.high > high) high = c.high;
      if (c.low < low) low = c.low;
      volume += c.volume;
    }
    h1Candles.push({
      index: Math.floor(i / 4),
      timestampMs: group[0].timestampMs,
      open: group[0].open,
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: group[group.length - 1].close,
      volume,
    });
  }
  return h1Candles;
}

export function map15mToTimeframeIndex(index15m: number, timeframe: Timeframe): number {
  if (timeframe === '15m') return index15m;
  return Math.floor(index15m / 4);
}

export type SetupReplayStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Concealed';

export interface VisibleStudyState {
  candles: Candle[];
  visiblePoints: StructurePoint[];
  lockedPointIds: Array<'P1' | 'P2' | 'P3'>;
  visibleMarkings: ChartMarking[];
  visibleComparisons: ComparisonReading[];
  outcomeVisible: boolean;
  setupVisible: boolean;
  setupStatus: SetupReplayStatus;
  currentCandle: Candle;
  firstOpenPrice: number;
  changeFromStart: number;
  changeFromStartPct: number;
  replayProgress: number;
  lisbonDate: string;
  lisbonTime: string;
  lisbonTimestamp: string;
  isPartialH1Candle: boolean;
}

/**
 * Produces the exact non-spoiler research state for a study at a given replay cursor.
 * Future candles, future P1/P2/P3 points, future markings, future comparison rows,
 * future setup confirmations, and final study outcomes are strictly withheld until `replay15mIndex` reaches them.
 */
export function getVisibleStudyState(
  study: ArchivedStudy,
  timeframe: Timeframe,
  replay15mIndex: number
): VisibleStudyState {
  const maxIndex = study.candles15m.length - 1;
  const clamped = Math.max(0, Math.min(replay15mIndex, maxIndex));

  const candles = buildVisibleCandles(study.candles15m, timeframe, clamped);
  const visiblePoints = study.points.filter((pt) => pt.candle15mIndex <= clamped);
  const lockedPointIds = study.points
    .filter((pt) => pt.candle15mIndex > clamped)
    .map((pt) => pt.id);

  const visibleMarkings = study.markings.filter((m) => m.reveal15mIndex <= clamped);
  const visibleComparisons = study.comparisonReadings.filter(
    (r) => r.reveal15mIndex <= clamped
  );
  const outcomeVisible = clamped >= study.outcomeReveal15mIndex;
  const currentCandle = study.candles15m[clamped];
  const firstOpenPrice = study.candles15m[0].open;
  const changeFromStart = Number((currentCandle.close - firstOpenPrice).toFixed(2));
  const changeFromStartPct = Number(
    ((changeFromStart / firstOpenPrice) * 100).toFixed(2)
  );

  const setup = study.simulatedSetup;
  const setupVisible = clamped >= setup.reveal15mIndex;
  let setupStatus: SetupReplayStatus = 'Concealed';
  if (setupVisible) {
    if (clamped >= setup.tp1Hit15mIndex) {
      setupStatus = 'Completed';
    } else if (clamped >= setup.confirmed15mIndex) {
      setupStatus = 'Confirmed';
    } else {
      setupStatus = 'Pending';
    }
  }

  return {
    candles,
    visiblePoints,
    lockedPointIds,
    visibleMarkings,
    visibleComparisons,
    outcomeVisible,
    setupVisible,
    setupStatus,
    currentCandle,
    firstOpenPrice,
    changeFromStart,
    changeFromStartPct,
    replayProgress: maxIndex > 0 ? clamped / maxIndex : 1,
    lisbonDate: formatLisbonDate(currentCandle.timestampMs),
    lisbonTime: formatLisbonShortTime(currentCandle.timestampMs),
    lisbonTimestamp: formatLisbonTimestamp(currentCandle.timestampMs),
    isPartialH1Candle: timeframe === 'H1' && (clamped + 1) % 4 !== 0,
  };
}

export interface LabelInput {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  priority: number;
}

export interface ResolvedLabel {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hidden: boolean;
}

/**
 * Deterministic 2D label collision resolver.
 * Shifts overlapping labels within chart bounds while avoiding candles/markers/axes.
 */
export function resolveLabelPositions(
  labels: LabelInput[],
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  reservedZones: Array<{ x: number; y: number; width: number; height: number }> = []
): ResolvedLabel[] {
  const sorted = [...labels].sort((a, b) => b.priority - a.priority);
  const placed: ResolvedLabel[] = [];

  const overlaps = (
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ) => {
    const pad = 5;
    return (
      ax < bx + bw + pad &&
      ax + aw + pad > bx &&
      ay < by + bh + pad &&
      ay + ah + pad > by
    );
  };

  const offsets: Array<[number, number]> = [
    [0, 0],
    [0, -24],
    [0, 24],
    [32, -20],
    [-32, -20],
    [0, -44],
    [0, 44],
    [40, 20],
    [-40, 20],
    [0, -64],
    [0, 64],
  ];

  for (const item of sorted) {
    let chosenX = Math.max(bounds.minX, Math.min(item.x, bounds.maxX - item.width));
    let chosenY = Math.max(bounds.minY, Math.min(item.y, bounds.maxY - item.height));
    let foundSpot = false;

    for (const [dx, dy] of offsets) {
      const candidateX = Math.max(
        bounds.minX,
        Math.min(item.x + dx, bounds.maxX - item.width)
      );
      const candidateY = Math.max(
        bounds.minY,
        Math.min(item.y + dy, bounds.maxY - item.height)
      );

      const hitsPlaced = placed.some(
        (p) =>
          !p.hidden &&
          overlaps(
            candidateX,
            candidateY,
            item.width,
            item.height,
            p.x,
            p.y,
            p.width,
            p.height
          )
      );

      const hitsReserved = reservedZones.some((z) =>
        overlaps(
          candidateX,
          candidateY,
          item.width,
          item.height,
          z.x,
          z.y,
          z.width,
          z.height
        )
      );

      if (!hitsPlaced && !hitsReserved) {
        chosenX = candidateX;
        chosenY = candidateY;
        foundSpot = true;
        break;
      }
    }

    placed.push({
      id: item.id,
      x: chosenX,
      y: chosenY,
      width: item.width,
      height: item.height,
      hidden: !foundSpot,
    });
  }

  return placed;
}
