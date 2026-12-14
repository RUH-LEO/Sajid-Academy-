import {
  ArchivedStudy,
  Candle,
  ChartMarking,
  ComparisonReading,
  StructurePoint,
} from '../types/zeela';

/**
 * Deterministic pseudo-random generator for reproducible simulated XAUUSD candle shapes.
 * All six studies are synthetic/simulated examples for interface demonstration.
 */
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PathKeyframe {
  idx: number;
  price: number;
}

function interpolatePrice(keyframes: PathKeyframe[], idx: number): number {
  if (idx <= keyframes[0].idx) return keyframes[0].price;
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (idx >= a.idx && idx <= b.idx) {
      const t = (idx - a.idx) / Math.max(1, b.idx - a.idx);
      return a.price + (b.price - a.price) * t;
    }
  }
  return keyframes[keyframes.length - 1].price;
}

function generateStudyCandles(
  seed: number,
  startUtcMs: number,
  count: number,
  keyframes: PathKeyframe[],
  volatility: number,
  sweepIdx: number,
  sweepWickPrice: number,
  sweepDirection: 'up' | 'down'
): Candle[] {
  const rand = mulberry32(seed);
  const candles: Candle[] = [];
  let prevClose = keyframes[0].price;

  for (let i = 0; i < count; i++) {
    const target = interpolatePrice(keyframes, i);
    const open = prevClose;
    const jitter = (rand() - 0.5) * volatility * 0.65;
    let close = Number((target + jitter).toFixed(2));

    if (Math.abs(close - open) < 0.25) {
      close = Number((open + (close >= open ? 0.35 : -0.35)).toFixed(2));
    }

    const upperWick = 0.4 + rand() * volatility * 0.85;
    const lowerWick = 0.4 + rand() * volatility * 0.85;

    let high = Number((Math.max(open, close) + upperWick).toFixed(2));
    let low = Number((Math.min(open, close) - lowerWick).toFixed(2));

    if (i === sweepIdx) {
      if (sweepDirection === 'up') {
        high = Number(Math.max(high, sweepWickPrice).toFixed(2));
        close = Number(Math.min(close, open - 0.8).toFixed(2));
      } else {
        low = Number(Math.min(low, sweepWickPrice).toFixed(2));
        close = Number(Math.max(close, open + 0.8).toFixed(2));
      }
    }

    const volume = Math.round(
      1150 +
        rand() * 900 +
        (Math.abs(close - open) / Math.max(0.5, volatility)) * 1200 +
        (i === sweepIdx ? 1850 : 0)
    );

    candles.push({
      index: i,
      timestampMs: startUtcMs + i * 15 * 60 * 1000,
      open: Number(open.toFixed(2)),
      high,
      low,
      close,
      volume,
    });

    prevClose = close;
  }

  return candles;
}

function buildStudy01(): ArchivedStudy {
  const startMs = Date.UTC(2025, 10, 4, 2, 0, 0);
  const keyframes: PathKeyframe[] = [
    { idx: 0, price: 2641.2 },
    { idx: 8, price: 2645.8 },
    { idx: 16, price: 2642.4 },
    { idx: 22, price: 2646.9 },
    { idx: 26, price: 2649.8 },
    { idx: 31, price: 2643.5 },
    { idx: 35, price: 2639.2 },
    { idx: 39, price: 2634.8 },
    { idx: 44, price: 2641.6 },
    { idx: 49, price: 2645.4 },
    { idx: 56, price: 2638.0 },
    { idx: 64, price: 2632.5 },
    { idx: 74, price: 2626.4 },
    { idx: 84, price: 2623.0 },
    { idx: 95, price: 2625.8 },
  ];

  const candles15m = generateStudyCandles(101, startMs, 96, keyframes, 1.45, 26, 2651.9, 'up');

  const p1Price = candles15m[26].high;
  const mssLevel = Number((candles15m[22].low - 0.4).toFixed(2));
  const qmlPrice = candles15m[22].high;
  const fvgTop = Number(candles15m[32].low.toFixed(2));
  const fvgBottom = Number(candles15m[34].high.toFixed(2));
  const normalizedFvgTop = Math.max(fvgTop, fvgBottom, 2646.2);
  const normalizedFvgBot = Math.min(fvgTop, fvgBottom, 2643.4);
  const p3Price = candles15m[49].high;
  const entryPrice = Number((p3Price - 0.7).toFixed(2));
  const slPrice = Number((p1Price + 1.4).toFixed(2));
  const tp1Price = 2630.5;
  const tp2Price = 2623.0;

  const points: StructurePoint[] = [
    {
      id: 'P1',
      label: 'P1 · Sweep high',
      shortMeaning: 'Sweep high',
      description: 'Asian session high swept by 2.10 pts at London pre-open before rejecting back inside.',
      candle15mIndex: 26,
      confirmation15mIndex: 26,
      price: p1Price,
      position: 'above',
      demoRuleCode: 'ZR-01',
      demoRuleStatus: 'CONFIRMED',
      evidenceSummary: 'Upper wick pierced 2649.80 prior swing and closed back below 2648.40 on 15m.',
    },
    {
      id: 'P2',
      label: 'P2 · Pivot low',
      shortMeaning: 'Pivot low',
      description: 'Impulsive bearish displacement closes decisively below internal pivot, printing MSS.',
      candle15mIndex: 35,
      confirmation15mIndex: 36,
      price: candles15m[35].low,
      position: 'below',
      demoRuleCode: 'ZR-02',
      demoRuleStatus: 'CONFIRMED',
      evidenceSummary: 'Two consecutive 15m candle bodies closed beneath the 2642.00 internal pivot.',
    },
    {
      id: 'P3',
      label: 'P3 · Retest',
      shortMeaning: 'Retest',
      description: 'Price returned to the marked zone at 14:15. Did the body reach the zone, or only the wick?',
      candle15mIndex: 49,
      confirmation15mIndex: 50,
      price: p3Price,
      position: 'above',
      demoRuleCode: 'ZR-03',
      demoRuleStatus: 'CONFIRMED',
      evidenceSummary: '15m wick mitigated the Breaker upper boundary while candle close stayed beneath QML.',
    },
  ];

  const markings: ChartMarking[] = [
    {
      id: 's1-sweep',
      kind: 'SWEEP',
      layer: 'liquiditySweep',
      label: 'Sweep',
      reveal15mIndex: 26,
      start15mIndex: 18,
      end15mIndex: 26,
      price: Number((p1Price - 1.2).toFixed(2)),
    },
    {
      id: 's1-qml',
      kind: 'QML',
      layer: 'qml',
      label: 'QML',
      reveal15mIndex: 35,
      start15mIndex: 22,
      end15mIndex: 54,
      price: qmlPrice,
    },
    {
      id: 's1-mss',
      kind: 'MSS',
      layer: 'structureLines',
      label: 'MSS',
      reveal15mIndex: 35,
      start15mIndex: 22,
      end15mIndex: 38,
      price: mssLevel,
    },
    {
      id: 's1-fvg',
      kind: 'FVG',
      layer: 'fvg',
      label: 'FVG',
      reveal15mIndex: 36,
      start15mIndex: 32,
      end15mIndex: 55,
      price: (normalizedFvgTop + normalizedFvgBot) / 2,
      priceTop: normalizedFvgTop,
      priceBottom: normalizedFvgBot,
    },
    {
      id: 's1-breaker',
      kind: 'BREAKER',
      layer: 'breaker',
      label: 'Breaker · 15m',
      reveal15mIndex: 36,
      start15mIndex: 24,
      end15mIndex: 54,
      price: qmlPrice - 1.1,
      priceTop: qmlPrice + 0.5,
      priceBottom: qmlPrice - 2.2,
      direction: 'bearish',
    },
    {
      id: 's1-sell',
      kind: 'SELL',
      layer: 'signals',
      label: 'SELL',
      reveal15mIndex: 49,
      start15mIndex: 49,
      price: p3Price,
      direction: 'bearish',
    },
    {
      id: 's1-sl',
      kind: 'SL',
      layer: 'tpSl',
      label: 'SL',
      reveal15mIndex: 49,
      start15mIndex: 49,
      extendsToReplayHead: true,
      price: slPrice,
    },
    {
      id: 's1-tp',
      kind: 'TP',
      layer: 'tpSl',
      label: 'TP',
      reveal15mIndex: 49,
      start15mIndex: 49,
      extendsToReplayHead: true,
      price: tp2Price,
    },
    {
      id: 's1-bos',
      kind: 'BOS',
      layer: 'structureLines',
      label: 'BOS',
      reveal15mIndex: 64,
      start15mIndex: 39,
      end15mIndex: 66,
      price: candles15m[39].low,
    },
  ];

  const comparisonReadings: ComparisonReading[] = [
    {
      id: 'c1-1',
      metric: 'Session High Integrity',
      h1Reading: 'Upper wick rejection at 2651.90',
      m15Reading: 'Swept Asian High + closed below',
      alignment: 'Aligned',
      reveal15mIndex: 26,
    },
    {
      id: 'c1-2',
      metric: 'Displacement Leg',
      h1Reading: 'Bearish engulfing close',
      m15Reading: 'Confirmed MSS + 2.80pt FVG',
      alignment: 'Aligned',
      reveal15mIndex: 36,
    },
    {
      id: 'c1-3',
      metric: 'Pullback Mitigation',
      h1Reading: 'Retest into H1 Breaker upper third',
      m15Reading: 'Touched FVG & QML shoulder (P3)',
      alignment: 'Aligned',
      reveal15mIndex: 49,
    },
    {
      id: 'c1-4',
      metric: 'Continuation Objective',
      h1Reading: 'Clean expansion toward 2623.00',
      m15Reading: 'BOS printed at 2634.00',
      alignment: 'Aligned',
      reveal15mIndex: 64,
    },
  ];

  return {
    id: 'study-01',
    code: 'ZLA-01',
    shortSessionName: 'London open',
    neutralTitle: 'London Open Session · XAUUSD Simulated Study',
    title: 'London Asian-High Sweep & Bearish QML Sequence',
    pair: 'XAUUSD',
    session: 'London Open',
    dateLabel: '04 Nov 2025',
    bias: 'Bearish',
    summary:
      'Simulated London open session: Asian range highs were probed before a 15m structural shift and controlled pullback into the marked breaker zone.',
    outcomeNote:
      'Simulated sequence broke the morning structural low (BOS) and reached the 2623.00 target zone without touching SL.',
    outcomeReveal15mIndex: 82,
    relatedRuleIds: ['rule-01', 'rule-02', 'rule-03'],
    candles15m,
    points,
    markings,
    comparisonReadings,
    simulatedSetup: {
      direction: 'SELL',
      entry: entryPrice,
      stopLoss: slPrice,
      tp1: tp1Price,
      tp2: tp2Price,
      grossR: '3.29R',
      estimatedNetUsd: '+$14.80 · +3.04R',
      marginUsd: 100,
      leverage: '20x',
      contractOz: 0.75,
      spreadCostUsd: 0.24,
      commissionUsd: 0.18,
      runnerA: 'R08 Runner A (primary): half at TP1 -> stop to breakeven after costs -> trail behind new P2.',
      runnerB: 'R08 Runner B (alternative): fixed exit 100% at TP1 with zero runner exposure.',
      reveal15mIndex: 36,
      confirmed15mIndex: 49,
      tp1Hit15mIndex: 70,
    },
  };
}

function buildStudy02(): ArchivedStudy {
  const startMs = Date.UTC(2025, 10, 11, 8, 0, 0);
  const keyframes: PathKeyframe[] = [
    { idx: 0, price: 2671.5 },
    { idx: 10, price: 2663.2 },
    { idx: 16, price: 2668.4 },
    { idx: 22, price: 2662.9 },
    { idx: 28, price: 2666.0 },
    { idx: 32, price: 2660.2 },
    { idx: 38, price: 2667.8 },
    { idx: 42, price: 2672.6 },
    { idx: 50, price: 2666.8 },
    { idx: 58, price: 2674.5 },
    { idx: 66, price: 2679.8 },
    { idx: 78, price: 2685.6 },
    { idx: 95, price: 2684.1 },
  ];

  const candles15m = generateStudyCandles(202, startMs, 96, keyframes, 1.5, 32, 2658.4, 'down');
  const p1Price = candles15m[32].low;
  const dbPrice = Number(Math.min(candles15m[10].low, candles15m[22].low).toFixed(2));
  const mssPrice = candles15m[28].high;
  const p3Price = candles15m[50].low;
  const slPrice = Number((p1Price - 1.5).toFixed(2));
  const entryPrice = Number((p3Price + 0.6).toFixed(2));

  return {
    id: 'study-02',
    code: 'ZLA-02',
    shortSessionName: 'New York open',
    neutralTitle: 'New York Open Session · XAUUSD Simulated Study',
    title: 'Double Bottom Sweep & NY Open Bullish Expansion',
    pair: 'XAUUSD',
    session: 'New York AM',
    dateLabel: '11 Nov 2025',
    bias: 'Bullish',
    summary:
      'Simulated NY AM session: equal lows near 2662.10 preceded a sell-side liquidity sweep, upward MSS, and retracement into the bullish breaker zone.',
    outcomeNote:
      'Simulated expansion cleared the morning high (BOS) and reached 2685.50.',
    outcomeReveal15mIndex: 78,
    relatedRuleIds: ['rule-01', 'rule-03', 'rule-04'],
    candles15m,
    points: [
      {
        id: 'P1',
        label: 'P1 · Sweep low',
        shortMeaning: 'Sweep low',
        description: 'Sweep below twin Double Bottom lows captures resting stop liquidity.',
        candle15mIndex: 32,
        confirmation15mIndex: 32,
        price: p1Price,
        position: 'below',
        demoRuleCode: 'ZR-01',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Wick pierced equal lows at 2662.10 and closed back inside the range.',
      },
      {
        id: 'P2',
        label: 'P2 · Pivot high',
        shortMeaning: 'Pivot high',
        description: 'Strong upward displacement closes above prior lower high.',
        candle15mIndex: 42,
        confirmation15mIndex: 42,
        price: candles15m[42].high,
        position: 'above',
        demoRuleCode: 'ZR-02',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: '15m body closed firmly above the 2669.00 pivot crest.',
      },
      {
        id: 'P3',
        label: 'P3 · Retest',
        shortMeaning: 'Retest',
        description: 'Discount retracement taps the champagne FVG above the bullish breaker.',
        candle15mIndex: 50,
        confirmation15mIndex: 51,
        price: p3Price,
        position: 'below',
        demoRuleCode: 'ZR-03',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Controlled pullback respected the overlapping Breaker and FVG equilibrium.',
      },
    ],
    markings: [
      {
        id: 's2-db',
        kind: 'DOUBLE_BOTTOM',
        layer: 'doublePattern',
        label: 'Double bottom',
        reveal15mIndex: 23,
        start15mIndex: 10,
        end15mIndex: 24,
        price: dbPrice,
      },
      {
        id: 's2-sweep',
        kind: 'SWEEP',
        layer: 'liquiditySweep',
        label: 'Sweep',
        reveal15mIndex: 32,
        start15mIndex: 22,
        end15mIndex: 32,
        price: Number((p1Price + 0.9).toFixed(2)),
      },
      {
        id: 's2-mss',
        kind: 'MSS',
        layer: 'structureLines',
        label: 'MSS',
        reveal15mIndex: 42,
        start15mIndex: 28,
        end15mIndex: 44,
        price: mssPrice,
      },
      {
        id: 's2-fvg',
        kind: 'FVG',
        layer: 'fvg',
        label: 'FVG',
        reveal15mIndex: 43,
        start15mIndex: 36,
        end15mIndex: 56,
        price: 2667.0,
        priceTop: 2668.4,
        priceBottom: 2665.5,
      },
      {
        id: 's2-breaker',
        kind: 'BREAKER',
        layer: 'breaker',
        label: 'Breaker · 15m',
        reveal15mIndex: 43,
        start15mIndex: 27,
        end15mIndex: 55,
        price: 2666.0,
        priceTop: 2667.4,
        priceBottom: 2664.8,
        direction: 'bullish',
      },
      {
        id: 's2-buy',
        kind: 'BUY',
        layer: 'signals',
        label: 'BUY',
        reveal15mIndex: 50,
        start15mIndex: 50,
        price: p3Price,
        direction: 'bullish',
      },
      {
        id: 's2-sl',
        kind: 'SL',
        layer: 'tpSl',
        label: 'SL',
        reveal15mIndex: 50,
        start15mIndex: 50,
        extendsToReplayHead: true,
        price: slPrice,
      },
      {
        id: 's2-tp',
        kind: 'TP',
        layer: 'tpSl',
        label: 'TP',
        reveal15mIndex: 50,
        start15mIndex: 50,
        extendsToReplayHead: true,
        price: 2685.5,
      },
      {
        id: 's2-bos',
        kind: 'BOS',
        layer: 'structureLines',
        label: 'BOS',
        reveal15mIndex: 66,
        start15mIndex: 42,
        end15mIndex: 68,
        price: candles15m[42].high,
      },
    ],
    comparisonReadings: [
      {
        id: 'c2-1',
        metric: 'Equal Lows Liquidity',
        h1Reading: 'Single H1 consolidation shelf',
        m15Reading: 'Twin equal lows at 2662.10',
        alignment: 'Divergent',
        reveal15mIndex: 23,
      },
      {
        id: 'c2-2',
        metric: 'Sweep & Reclaim',
        h1Reading: 'Long lower tail on 13:00 bar',
        m15Reading: '2658.40 sweep + rapid close inside',
        alignment: 'Aligned',
        reveal15mIndex: 33,
      },
      {
        id: 'c2-3',
        metric: 'Discount Retest',
        h1Reading: 'Higher-low support hold',
        m15Reading: 'Clean P3 touch inside FVG + Breaker',
        alignment: 'Aligned',
        reveal15mIndex: 50,
      },
    ],
    simulatedSetup: {
      direction: 'BUY',
      entry: entryPrice,
      stopLoss: slPrice,
      tp1: 2678.5,
      tp2: 2685.5,
      grossR: '2.92R',
      estimatedNetUsd: '+$12.40 · +2.68R',
      marginUsd: 100,
      leverage: '20x',
      contractOz: 0.72,
      spreadCostUsd: 0.22,
      commissionUsd: 0.16,
      runnerA: 'R08 Runner A (primary): half at TP1 -> stop to breakeven after costs -> trail behind P2.',
      runnerB: 'R08 Runner B (alternative): fixed exit 100% at TP1.',
      reveal15mIndex: 43,
      confirmed15mIndex: 50,
      tp1Hit15mIndex: 66,
    },
  };
}

function buildStudy03(): ArchivedStudy {
  const startMs = Date.UTC(2025, 10, 18, 7, 0, 0);
  const keyframes: PathKeyframe[] = [
    { idx: 0, price: 2692.0 },
    { idx: 12, price: 2697.4 },
    { idx: 20, price: 2691.2 },
    { idx: 28, price: 2687.8 },
    { idx: 36, price: 2696.5 },
    { idx: 42, price: 2701.4 },
    { idx: 52, price: 2693.6 },
    { idx: 64, price: 2704.8 },
    { idx: 78, price: 2712.5 },
    { idx: 95, price: 2710.2 },
  ];
  const candles15m = generateStudyCandles(303, startMs, 96, keyframes, 1.55, 28, 2685.6, 'down');
  const p1Price = candles15m[28].low;
  const qmlPrice = candles15m[20].low;
  const p3Price = candles15m[52].low;

  return {
    id: 'study-03',
    code: 'ZLA-03',
    shortSessionName: 'Overlap session',
    neutralTitle: 'London–NY Overlap · XAUUSD Simulated Study',
    title: 'Overlap Re-Accumulation & Violet QML Alignment',
    pair: 'XAUUSD',
    session: 'London-NY Overlap',
    dateLabel: '18 Nov 2025',
    bias: 'Bullish',
    summary:
      'Simulated overlap rotation: an initial Quasimodo shoulder formed before an internal stop run and retest onto the QML neckline.',
    outcomeNote:
      'Simulated continuation broke above 2701.40 (BOS) to satisfy the 2712.50 target zone.',
    outcomeReveal15mIndex: 78,
    relatedRuleIds: ['rule-02', 'rule-03', 'rule-05'],
    candles15m,
    points: [
      {
        id: 'P1',
        label: 'P1 · Low sweep',
        shortMeaning: 'Low sweep',
        description: 'Stop run below morning support establishes structural demand origin.',
        candle15mIndex: 28,
        confirmation15mIndex: 28,
        price: p1Price,
        position: 'below',
        demoRuleCode: 'ZR-01',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Wick cleared 2687.80 before reclaiming prior consolidation shelf.',
      },
      {
        id: 'P2',
        label: 'P2 · MSS high',
        shortMeaning: 'MSS high',
        description: 'Displacement clears pre-NY lower high with clean imbalance.',
        candle15mIndex: 42,
        confirmation15mIndex: 42,
        price: candles15m[42].high,
        position: 'above',
        demoRuleCode: 'ZR-02',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Full-bodied break above 2697.40 leaving an open 15m FVG.',
      },
      {
        id: 'P3',
        label: 'P3 · QML retest',
        shortMeaning: 'QML retest',
        description: 'Price returns directly onto the violet QML neckline.',
        candle15mIndex: 52,
        confirmation15mIndex: 53,
        price: p3Price,
        position: 'below',
        demoRuleCode: 'ZR-03',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Retest touched QML level at 2691.20 inside the champagne FVG.',
      },
    ],
    markings: [
      {
        id: 's3-qml',
        kind: 'QML',
        layer: 'qml',
        label: 'QML',
        reveal15mIndex: 42,
        start15mIndex: 20,
        end15mIndex: 56,
        price: qmlPrice,
      },
      {
        id: 's3-sweep',
        kind: 'SWEEP',
        layer: 'liquiditySweep',
        label: 'Sweep',
        reveal15mIndex: 28,
        start15mIndex: 20,
        end15mIndex: 28,
        price: p1Price + 0.8,
      },
      {
        id: 's3-mss',
        kind: 'MSS',
        layer: 'structureLines',
        label: 'MSS',
        reveal15mIndex: 42,
        start15mIndex: 12,
        end15mIndex: 44,
        price: candles15m[12].high,
      },
      {
        id: 's3-fvg',
        kind: 'FVG',
        layer: 'fvg',
        label: 'FVG',
        reveal15mIndex: 43,
        start15mIndex: 35,
        end15mIndex: 56,
        price: 2694.0,
        priceTop: 2695.4,
        priceBottom: 2692.6,
      },
      {
        id: 's3-buy',
        kind: 'BUY',
        layer: 'signals',
        label: 'BUY',
        reveal15mIndex: 52,
        start15mIndex: 52,
        price: p3Price,
        direction: 'bullish',
      },
      {
        id: 's3-sl',
        kind: 'SL',
        layer: 'tpSl',
        label: 'SL',
        reveal15mIndex: 52,
        start15mIndex: 52,
        extendsToReplayHead: true,
        price: Number((p1Price - 1.4).toFixed(2)),
      },
      {
        id: 's3-tp',
        kind: 'TP',
        layer: 'tpSl',
        label: 'TP',
        reveal15mIndex: 52,
        start15mIndex: 52,
        extendsToReplayHead: true,
        price: 2712.5,
      },
      {
        id: 's3-bos',
        kind: 'BOS',
        layer: 'structureLines',
        label: 'BOS',
        reveal15mIndex: 64,
        start15mIndex: 42,
        end15mIndex: 66,
        price: candles15m[42].high,
      },
    ],
    comparisonReadings: [
      {
        id: 'c3-1',
        metric: 'QML Shoulder Depth',
        h1Reading: 'Nested inside H1 demand wick',
        m15Reading: 'Precision shelf at 2691.20',
        alignment: 'Aligned',
        reveal15mIndex: 42,
      },
      {
        id: 'c3-2',
        metric: 'Overlap Volume Pulse',
        h1Reading: 'Sustained bullish body expansion',
        m15Reading: 'Above-average tick velocity at P3',
        alignment: 'Aligned',
        reveal15mIndex: 54,
      },
    ],
    simulatedSetup: {
      direction: 'BUY',
      entry: Number((p3Price + 0.5).toFixed(2)),
      stopLoss: Number((p1Price - 1.4).toFixed(2)),
      tp1: 2706.0,
      tp2: 2712.5,
      grossR: '2.42R',
      estimatedNetUsd: '+$10.90 · +2.21R',
      marginUsd: 100,
      leverage: '20x',
      contractOz: 0.72,
      spreadCostUsd: 0.22,
      commissionUsd: 0.16,
      runnerA: 'R08 Runner A (primary): half at TP1 -> stop to breakeven after costs -> trail behind P2.',
      runnerB: 'R08 Runner B (alternative): fixed exit 100% at TP1.',
      reveal15mIndex: 42,
      confirmed15mIndex: 52,
      tp1Hit15mIndex: 68,
    },
  };
}

function buildStudy04(): ArchivedStudy {
  const startMs = Date.UTC(2025, 10, 24, 1, 0, 0);
  const keyframes: PathKeyframe[] = [
    { idx: 0, price: 2724.0 },
    { idx: 11, price: 2731.8 },
    { idx: 17, price: 2725.4 },
    { idx: 23, price: 2732.0 },
    { idx: 29, price: 2728.0 },
    { idx: 33, price: 2734.6 },
    { idx: 41, price: 2723.5 },
    { idx: 50, price: 2729.4 },
    { idx: 62, price: 2719.2 },
    { idx: 76, price: 2711.4 },
    { idx: 95, price: 2714.0 },
  ];
  const candles15m = generateStudyCandles(404, startMs, 96, keyframes, 1.5, 33, 2736.8, 'up');
  const p1Price = candles15m[33].high;
  const dtPrice = Number(Math.max(candles15m[11].high, candles15m[23].high).toFixed(2));
  const p3Price = candles15m[50].high;

  return {
    id: 'study-04',
    code: 'ZLA-04',
    shortSessionName: 'Asian range',
    neutralTitle: 'Asian Range Session · XAUUSD Simulated Study',
    title: 'Asian Range Double-Top Trap & Bearish Breaker',
    pair: 'XAUUSD',
    session: 'Asian Range Sweep',
    dateLabel: '24 Nov 2025',
    bias: 'Bearish',
    summary:
      'Simulated Asian range study: repeated highs near 2732.00 preceded a buy-side sweep and breakdown through the neckline.',
    outcomeNote:
      'Simulated retest of the bearish breaker block and FVG reached 2711.40.',
    outcomeReveal15mIndex: 76,
    relatedRuleIds: ['rule-01', 'rule-04', 'rule-06'],
    candles15m,
    points: [
      {
        id: 'P1',
        label: 'P1 · Sweep high',
        shortMeaning: 'Sweep high',
        description: 'Spike above twin Asian highs clears resting buy-side liquidity.',
        candle15mIndex: 33,
        confirmation15mIndex: 33,
        price: p1Price,
        position: 'above',
        demoRuleCode: 'ZR-01',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Wick pierced 2732.00 double top and reversed inside Asian equilibrium.',
      },
      {
        id: 'P2',
        label: 'P2 · Neckline low',
        shortMeaning: 'Neckline low',
        description: 'Bearish displacement closes cleanly beneath the 2725.00 neckline.',
        candle15mIndex: 41,
        confirmation15mIndex: 41,
        price: candles15m[41].low,
        position: 'below',
        demoRuleCode: 'ZR-04',
        demoRuleStatus: 'DRAFT',
        evidenceSummary: 'Neckline break observed; ZR-04 hypothesis remains in DRAFT review.',
      },
      {
        id: 'P3',
        label: 'P3 · Breaker retest',
        shortMeaning: 'Breaker retest',
        description: 'Lower-high mitigation taps the bearish breaker & FVG zone.',
        candle15mIndex: 50,
        confirmation15mIndex: 51,
        price: p3Price,
        position: 'above',
        demoRuleCode: 'ZR-06',
        demoRuleStatus: 'UNRESOLVED',
        evidenceSummary: 'Retest occurred cleanly inside Breaker; post-TP return edge case noted under ZR-06.',
      },
    ],
    markings: [
      {
        id: 's4-dt',
        kind: 'DOUBLE_TOP',
        layer: 'doublePattern',
        label: 'Double top',
        reveal15mIndex: 24,
        start15mIndex: 11,
        end15mIndex: 24,
        price: dtPrice,
      },
      {
        id: 's4-sweep',
        kind: 'SWEEP',
        layer: 'liquiditySweep',
        label: 'Sweep',
        reveal15mIndex: 33,
        start15mIndex: 23,
        end15mIndex: 33,
        price: p1Price - 1.1,
      },
      {
        id: 's4-mss',
        kind: 'MSS',
        layer: 'structureLines',
        label: 'MSS',
        reveal15mIndex: 41,
        start15mIndex: 17,
        end15mIndex: 43,
        price: candles15m[17].low,
      },
      {
        id: 's4-breaker',
        kind: 'BREAKER',
        layer: 'breaker',
        label: 'Breaker · 15m',
        reveal15mIndex: 42,
        start15mIndex: 28,
        end15mIndex: 55,
        price: 2729.5,
        priceTop: 2731.0,
        priceBottom: 2728.0,
        direction: 'bearish',
      },
      {
        id: 's4-fvg',
        kind: 'FVG',
        layer: 'fvg',
        label: 'FVG',
        reveal15mIndex: 42,
        start15mIndex: 36,
        end15mIndex: 55,
        price: 2728.4,
        priceTop: 2729.8,
        priceBottom: 2727.0,
      },
      {
        id: 's4-sell',
        kind: 'SELL',
        layer: 'signals',
        label: 'SELL',
        reveal15mIndex: 50,
        start15mIndex: 50,
        price: p3Price,
        direction: 'bearish',
      },
      {
        id: 's4-sl',
        kind: 'SL',
        layer: 'tpSl',
        label: 'SL',
        reveal15mIndex: 50,
        start15mIndex: 50,
        extendsToReplayHead: true,
        price: Number((p1Price + 1.3).toFixed(2)),
      },
      {
        id: 's4-tp',
        kind: 'TP',
        layer: 'tpSl',
        label: 'TP',
        reveal15mIndex: 50,
        start15mIndex: 50,
        extendsToReplayHead: true,
        price: 2711.4,
      },
      {
        id: 's4-bos',
        kind: 'BOS',
        layer: 'structureLines',
        label: 'BOS',
        reveal15mIndex: 62,
        start15mIndex: 41,
        end15mIndex: 64,
        price: candles15m[41].low,
      },
    ],
    comparisonReadings: [
      {
        id: 'c4-1',
        metric: 'Double Top Symmetry',
        h1Reading: 'Flat resistance cluster',
        m15Reading: '0.20pt variance between peaks',
        alignment: 'Aligned',
        reveal15mIndex: 24,
      },
      {
        id: 'c4-2',
        metric: 'Post-MSS Breaker Hold',
        h1Reading: 'Upper wick rejection inside zone',
        m15Reading: 'Clean P3 rejection candle',
        alignment: 'Aligned',
        reveal15mIndex: 50,
      },
    ],
    simulatedSetup: {
      direction: 'SELL',
      entry: Number((p3Price - 0.6).toFixed(2)),
      stopLoss: Number((p1Price + 1.3).toFixed(2)),
      tp1: 2718.0,
      tp2: 2711.4,
      grossR: '2.05R',
      estimatedNetUsd: '+$9.10 · +1.84R',
      marginUsd: 100,
      leverage: '20x',
      contractOz: 0.7,
      spreadCostUsd: 0.21,
      commissionUsd: 0.16,
      runnerA: 'R08 Runner A (primary): half at TP1 -> stop to breakeven after costs -> trail behind P2.',
      runnerB: 'R08 Runner B (alternative): fixed exit 100% at TP1.',
      reveal15mIndex: 42,
      confirmed15mIndex: 50,
      tp1Hit15mIndex: 64,
    },
  };
}

function buildStudy05(): ArchivedStudy {
  const startMs = Date.UTC(2025, 11, 1, 9, 0, 0);
  const keyframes: PathKeyframe[] = [
    { idx: 0, price: 2758.0 },
    { idx: 14, price: 2763.5 },
    { idx: 22, price: 2756.2 },
    { idx: 29, price: 2766.8 },
    { idx: 37, price: 2753.4 },
    { idx: 48, price: 2761.2 },
    { idx: 60, price: 2748.5 },
    { idx: 74, price: 2741.0 },
    { idx: 95, price: 2744.5 },
  ];
  const candles15m = generateStudyCandles(505, startMs, 96, keyframes, 1.75, 29, 2769.4, 'up');
  const p1Price = candles15m[29].high;
  const qmlPrice = candles15m[14].high;
  const p3Price = candles15m[48].high;

  return {
    id: 'study-05',
    code: 'ZLA-05',
    shortSessionName: 'Macro release',
    neutralTitle: 'NY Macro Release · XAUUSD Simulated Study',
    title: 'NY Macro Volatility Sweep & Deep FVG Re-Entry',
    pair: 'XAUUSD',
    session: 'New York AM',
    dateLabel: '01 Dec 2025',
    bias: 'Bearish',
    summary:
      'Simulated NY macro volatility spike: rapid sweep above 2768 preceded displacement and deep FVG/QML retest.',
    outcomeNote:
      'Simulated QML + FVG mitigation at P3 rotated toward 2741.00.',
    outcomeReveal15mIndex: 74,
    relatedRuleIds: ['rule-02', 'rule-03', 'rule-06', 'rule-07'],
    candles15m,
    points: [
      {
        id: 'P1',
        label: 'P1 · Macro sweep',
        shortMeaning: 'Macro sweep',
        description: 'High-velocity spike clears London high and reverses within the same 15m bar.',
        candle15mIndex: 29,
        confirmation15mIndex: 29,
        price: p1Price,
        position: 'above',
        demoRuleCode: 'ZR-07',
        demoRuleStatus: 'UNRESOLVED',
        evidenceSummary: 'Spread spike exceeded 3.2x ATR; logged under unresolved release rule ZR-07.',
      },
      {
        id: 'P2',
        label: 'P2 · Pivot low',
        shortMeaning: 'Pivot low',
        description: 'Expansive bearish leg violates morning support at 2756.00.',
        candle15mIndex: 37,
        confirmation15mIndex: 37,
        price: candles15m[37].low,
        position: 'below',
        demoRuleCode: 'ZR-02',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Decisive 15m close beneath 2756.00 printed structural shift.',
      },
      {
        id: 'P3',
        label: 'P3 · FVG retest',
        shortMeaning: 'FVG retest',
        description: 'Deep retracement tests the upper FVG boundary and QML shelf.',
        candle15mIndex: 48,
        confirmation15mIndex: 49,
        price: p3Price,
        position: 'above',
        demoRuleCode: 'ZR-03',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Wick tapped upper FVG boundary while closing below QML.',
      },
    ],
    markings: [
      {
        id: 's5-sweep',
        kind: 'SWEEP',
        layer: 'liquiditySweep',
        label: 'Sweep',
        reveal15mIndex: 29,
        start15mIndex: 14,
        end15mIndex: 29,
        price: p1Price - 1.2,
      },
      {
        id: 's5-qml',
        kind: 'QML',
        layer: 'qml',
        label: 'QML',
        reveal15mIndex: 37,
        start15mIndex: 14,
        end15mIndex: 52,
        price: qmlPrice,
      },
      {
        id: 's5-mss',
        kind: 'MSS',
        layer: 'structureLines',
        label: 'MSS',
        reveal15mIndex: 37,
        start15mIndex: 22,
        end15mIndex: 39,
        price: candles15m[22].low,
      },
      {
        id: 's5-fvg',
        kind: 'FVG',
        layer: 'fvg',
        label: 'FVG',
        reveal15mIndex: 38,
        start15mIndex: 32,
        end15mIndex: 52,
        price: 2761.0,
        priceTop: 2762.8,
        priceBottom: 2759.2,
      },
      {
        id: 's5-sell',
        kind: 'SELL',
        layer: 'signals',
        label: 'SELL',
        reveal15mIndex: 48,
        start15mIndex: 48,
        price: p3Price,
        direction: 'bearish',
      },
      {
        id: 's5-sl',
        kind: 'SL',
        layer: 'tpSl',
        label: 'SL',
        reveal15mIndex: 48,
        start15mIndex: 48,
        extendsToReplayHead: true,
        price: Number((p1Price + 1.5).toFixed(2)),
      },
      {
        id: 's5-tp',
        kind: 'TP',
        layer: 'tpSl',
        label: 'TP',
        reveal15mIndex: 48,
        start15mIndex: 48,
        extendsToReplayHead: true,
        price: 2741.0,
      },
      {
        id: 's5-bos',
        kind: 'BOS',
        layer: 'structureLines',
        label: 'BOS',
        reveal15mIndex: 60,
        start15mIndex: 37,
        end15mIndex: 62,
        price: candles15m[37].low,
      },
    ],
    comparisonReadings: [
      {
        id: 'c5-1',
        metric: 'Macro Wick Distortion',
        h1Reading: 'H1 closed firmly bearish',
        m15Reading: '8.2pt spike inside single 15m bar',
        alignment: 'Divergent',
        reveal15mIndex: 30,
      },
      {
        id: 'c5-2',
        metric: 'FVG Equilibrium Hold',
        h1Reading: 'Respects 61.8% retracement',
        m15Reading: 'Wicked mid-FVG at P3 without close above',
        alignment: 'Aligned',
        reveal15mIndex: 48,
      },
    ],
    simulatedSetup: {
      direction: 'SELL',
      entry: Number((p3Price - 0.5).toFixed(2)),
      stopLoss: Number((p1Price + 1.5).toFixed(2)),
      tp1: 2748.5,
      tp2: 2741.0,
      grossR: '2.18R',
      estimatedNetUsd: '+$9.70 · +1.96R',
      marginUsd: 100,
      leverage: '20x',
      contractOz: 0.7,
      spreadCostUsd: 0.25,
      commissionUsd: 0.17,
      runnerA: 'R08 Runner A (primary): half at TP1 -> stop to breakeven after costs -> trail behind P2.',
      runnerB: 'R08 Runner B (alternative): fixed exit 100% at TP1.',
      reveal15mIndex: 38,
      confirmed15mIndex: 48,
      tp1Hit15mIndex: 62,
    },
  };
}

function buildStudy06(): ArchivedStudy {
  const startMs = Date.UTC(2025, 11, 5, 3, 0, 0);
  const keyframes: PathKeyframe[] = [
    { idx: 0, price: 2769.5 },
    { idx: 12, price: 2765.0 },
    { idx: 20, price: 2770.2 },
    { idx: 27, price: 2761.8 },
    { idx: 36, price: 2772.4 },
    { idx: 47, price: 2766.9 },
    { idx: 59, price: 2776.8 },
    { idx: 74, price: 2784.5 },
    { idx: 95, price: 2782.9 },
  ];
  const candles15m = generateStudyCandles(606, startMs, 96, keyframes, 1.45, 27, 2759.6, 'down');
  const p1Price = candles15m[27].low;
  const p3Price = candles15m[47].low;

  return {
    id: 'study-06',
    code: 'ZLA-06',
    shortSessionName: 'Frankfurt open',
    neutralTitle: 'Frankfurt Handover · XAUUSD Simulated Study',
    title: 'London Pre-Open Stop Run & Bullish Breaker Continuation',
    pair: 'XAUUSD',
    session: 'London Open',
    dateLabel: '05 Dec 2025',
    bias: 'Bullish',
    summary:
      'Simulated Frankfurt handover: Asian lows were swept prior to London open, followed by upward MSS and Breaker retest.',
    outcomeNote:
      'Simulated overlap bid carried XAUUSD past 2776.80 (BOS) into 2784.50.',
    outcomeReveal15mIndex: 74,
    relatedRuleIds: ['rule-01', 'rule-02', 'rule-05', 'rule-07'],
    candles15m,
    points: [
      {
        id: 'P1',
        label: 'P1 · Low purge',
        shortMeaning: 'Low purge',
        description: 'Sell-side stops cleared below 2762.00 prior to Frankfurt open.',
        candle15mIndex: 27,
        confirmation15mIndex: 27,
        price: p1Price,
        position: 'below',
        demoRuleCode: 'ZR-01',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: 'Wick probed 2759.60 and closed firmly back inside Asian low.',
      },
      {
        id: 'P2',
        label: 'P2 · Pivot high',
        shortMeaning: 'Pivot high',
        description: 'Strong bullish displacement breaks the Asian ceiling.',
        candle15mIndex: 36,
        confirmation15mIndex: 36,
        price: candles15m[36].high,
        position: 'above',
        demoRuleCode: 'ZR-02',
        demoRuleStatus: 'CONFIRMED',
        evidenceSummary: '15m body closed above 2770.20 Asian ceiling.',
      },
      {
        id: 'P3',
        label: 'P3 · Breaker tap',
        shortMeaning: 'Breaker tap',
        description: 'Measured pullback mitigates the imbalance and bullish breaker.',
        candle15mIndex: 47,
        confirmation15mIndex: 48,
        price: p3Price,
        position: 'below',
        demoRuleCode: 'ZR-05',
        demoRuleStatus: 'DRAFT',
        evidenceSummary: 'Pullback respected H1 Breaker mid-point during overlap.',
      },
    ],
    markings: [
      {
        id: 's6-sweep',
        kind: 'SWEEP',
        layer: 'liquiditySweep',
        label: 'Sweep',
        reveal15mIndex: 27,
        start15mIndex: 12,
        end15mIndex: 27,
        price: p1Price + 1.0,
      },
      {
        id: 's6-mss',
        kind: 'MSS',
        layer: 'structureLines',
        label: 'MSS',
        reveal15mIndex: 36,
        start15mIndex: 20,
        end15mIndex: 38,
        price: candles15m[20].high,
      },
      {
        id: 's6-breaker',
        kind: 'BREAKER',
        layer: 'breaker',
        label: 'Breaker · 15m',
        reveal15mIndex: 37,
        start15mIndex: 24,
        end15mIndex: 52,
        price: 2767.0,
        priceTop: 2768.2,
        priceBottom: 2765.6,
        direction: 'bullish',
      },
      {
        id: 's6-fvg',
        kind: 'FVG',
        layer: 'fvg',
        label: 'FVG',
        reveal15mIndex: 37,
        start15mIndex: 31,
        end15mIndex: 52,
        price: 2767.2,
        priceTop: 2768.8,
        priceBottom: 2765.8,
      },
      {
        id: 's6-buy',
        kind: 'BUY',
        layer: 'signals',
        label: 'BUY',
        reveal15mIndex: 47,
        start15mIndex: 47,
        price: p3Price,
        direction: 'bullish',
      },
      {
        id: 's6-sl',
        kind: 'SL',
        layer: 'tpSl',
        label: 'SL',
        reveal15mIndex: 47,
        start15mIndex: 47,
        extendsToReplayHead: true,
        price: Number((p1Price - 1.4).toFixed(2)),
      },
      {
        id: 's6-tp',
        kind: 'TP',
        layer: 'tpSl',
        label: 'TP',
        reveal15mIndex: 47,
        start15mIndex: 47,
        extendsToReplayHead: true,
        price: 2784.5,
      },
      {
        id: 's6-bos',
        kind: 'BOS',
        layer: 'structureLines',
        label: 'BOS',
        reveal15mIndex: 59,
        start15mIndex: 36,
        end15mIndex: 61,
        price: candles15m[36].high,
      },
    ],
    comparisonReadings: [
      {
        id: 'c6-1',
        metric: 'Frankfurt Liquidity Sweep',
        h1Reading: 'Hammer rejection at 2759.60',
        m15Reading: 'Swept Asian low and reclaimed in 1 bar',
        alignment: 'Aligned',
        reveal15mIndex: 28,
      },
      {
        id: 'c6-2',
        metric: 'Overlap Follow-Through',
        h1Reading: 'BOS above 2773.00',
        m15Reading: 'Clean higher-low staircase from P3',
        alignment: 'Aligned',
        reveal15mIndex: 59,
      },
    ],
    simulatedSetup: {
      direction: 'BUY',
      entry: Number((p3Price + 0.5).toFixed(2)),
      stopLoss: Number((p1Price - 1.4).toFixed(2)),
      tp1: 2777.0,
      tp2: 2784.5,
      grossR: '2.35R',
      estimatedNetUsd: '+$10.40 · +2.14R',
      marginUsd: 100,
      leverage: '20x',
      contractOz: 0.72,
      spreadCostUsd: 0.22,
      commissionUsd: 0.16,
      runnerA: 'R08 Runner A (primary): half at TP1 -> stop to breakeven after costs -> trail behind P2.',
      runnerB: 'R08 Runner B (alternative): fixed exit 100% at TP1.',
      reveal15mIndex: 37,
      confirmed15mIndex: 47,
      tp1Hit15mIndex: 62,
    },
  };
}

export const ARCHIVED_STUDIES: ArchivedStudy[] = [
  buildStudy01(),
  buildStudy02(),
  buildStudy03(),
  buildStudy04(),
  buildStudy05(),
  buildStudy06(),
];
