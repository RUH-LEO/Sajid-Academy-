import type { PilotTwinVerdict } from './pilotTypes.ts';

export interface ServerCandle {
  index: number;
  timestampMs: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ServerTwinChartFixture {
  id: string;
  code: string;
  titleEn: string;
  titleUr: string;
  controlledFeatureEn: string;
  controlledFeatureUr: string;
  questionPromptEn: string;
  questionPromptUr: string;
  timeframe: '15m';
  decisionBarIndex: number;
  candidateBars: number[];
  quickPricePresets: number[];
  chartALabelEn: string;
  chartALabelUr: string;
  chartBLabelEn: string;
  chartBLabelUr: string;
  candlesAFull: ServerCandle[];
  candlesBFull: ServerCandle[];
  // Server-only protected fields (NEVER returned before sealed submission)
  hiddenSampleAnswer: {
    targetChart: 'A' | 'B';
    verdict: PilotTwinVerdict;
    decidingBarIndex: number;
    targetPriceRange: {
      label: string;
      minPrice: number;
      maxPrice: number;
    };
    explanationEn: string;
    explanationUr: string;
    reasoningKeywords: string[];
  };
  hiddenRubric: {
    version: string;
    title: string;
    criteriaEn: string[];
    criteriaUr: string[];
  };
}

function buildSyntheticPilotCandles(
  startUtcIso: string,
  baseSeries: Array<[number, number, number, number, number]>
): ServerCandle[] {
  const startMs = Date.parse(startUtcIso);
  return baseSeries.map(([open, high, low, close, volume], index) => ({
    index,
    timestampMs: startMs + index * 15 * 60 * 1000,
    open: Number(open.toFixed(2)),
    high: Number(high.toFixed(2)),
    low: Number(low.toFixed(2)),
    close: Number(close.toFixed(2)),
    volume,
  }));
}

// 36 synthetic 15m bars (Bars 1..36); Bar 27 (index 26) is the frozen cutoff for pilot-twin-wait-01
// Future bars 28..36 exist strictly on the server and are withheld before submission.
const PAIR1_BASE_SERIES: Array<[number, number, number, number, number]> = [
  [2641.2, 2642.8, 2640.5, 2642.1, 110],
  [2642.1, 2643.5, 2641.6, 2642.9, 118],
  [2642.9, 2644.1, 2642.2, 2643.4, 125],
  [2643.4, 2644.0, 2642.0, 2642.5, 130],
  [2642.5, 2643.7, 2641.9, 2643.1, 122],
  [2643.1, 2645.2, 2642.8, 2644.8, 145],
  [2644.8, 2646.3, 2644.0, 2645.7, 152],
  [2645.7, 2647.1, 2644.9, 2646.4, 148],
  [2646.4, 2648.0, 2645.8, 2647.2, 160],
  [2647.2, 2649.4, 2646.6, 2648.9, 175], // Bar 10
  [2648.9, 2649.8, 2647.1, 2647.8, 168],
  [2647.8, 2648.6, 2646.2, 2646.9, 140],
  [2646.9, 2647.9, 2645.4, 2645.8, 135],
  [2645.8, 2646.7, 2644.8, 2646.2, 129],
  [2646.2, 2647.5, 2645.6, 2647.0, 144],
  [2647.0, 2648.4, 2646.5, 2647.9, 150],
  [2647.9, 2649.6, 2647.4, 2648.5, 162], // Bar 17
  [2648.5, 2649.2, 2646.8, 2647.1, 138],
  [2647.1, 2647.9, 2645.9, 2646.4, 131],
  [2646.4, 2647.2, 2645.2, 2646.8, 127], // Bar 20
  [2646.8, 2648.1, 2646.1, 2647.5, 141],
  [2647.5, 2648.9, 2646.9, 2648.2, 154],
  [2648.2, 2649.1, 2647.2, 2647.7, 149], // Bar 23
  [2647.7, 2648.7, 2646.7, 2648.0, 146],
  [2648.0, 2649.3, 2647.5, 2648.6, 158], // Bar 25
  [2648.6, 2649.5, 2647.8, 2648.1, 163], // Bar 26
  // Index 26 (Bar 27) — overridden separately for A vs B
  [2648.1, 2651.9, 2647.2, 2647.6, 240],
  // Post-cutoff future bars (Index 27..35) withheld before submission
  [2647.6, 2648.3, 2645.0, 2645.4, 210],
  [2645.4, 2646.1, 2643.2, 2643.7, 198],
  [2643.7, 2644.8, 2642.5, 2643.1, 184],
  [2643.1, 2644.0, 2641.8, 2642.2, 195],
  [2642.2, 2643.1, 2640.4, 2640.9, 205],
  [2640.9, 2642.0, 2639.1, 2639.6, 215],
  [2639.6, 2641.2, 2638.5, 2638.9, 222],
  [2638.9, 2640.4, 2637.8, 2638.4, 230],
  [2638.4, 2639.8, 2637.1, 2637.7, 218],
];

const pair1CandlesA = buildSyntheticPilotCandles(
  '2026-12-01T02:00:00Z',
  PAIR1_BASE_SERIES
);

const pair1CandlesB = buildSyntheticPilotCandles(
  '2026-12-01T02:00:00Z',
  PAIR1_BASE_SERIES.map((bar, idx) => {
    if (idx === 26) {
      return [2648.1, 2652.7, 2647.9, 2652.1, 260];
    }
    if (idx > 26) {
      return [2652.1 + (idx - 27) * 0.4, 2653.4 + (idx - 27) * 0.4, 2651.2, 2652.9 + (idx - 27) * 0.4, 190];
    }
    return bar;
  })
);

// Fixture 2: Bar 37 (index 36) cutoff — Completed 15m Body Close MSS (Confirmed)
const pair2CandlesA = buildSyntheticPilotCandles(
  '2026-12-02T02:00:00Z',
  [
    ...PAIR1_BASE_SERIES,
    [2642.8, 2643.1, 2637.6, 2638.4, 265], // Index 36 (Bar 37) body close below 2642.00 pivot
    [2638.4, 2640.1, 2637.2, 2639.0, 210],
    [2639.0, 2641.5, 2638.6, 2640.8, 195],
    [2640.8, 2642.2, 2639.7, 2640.1, 188],
  ]
);

const pair2CandlesB = buildSyntheticPilotCandles(
  '2026-12-02T02:00:00Z',
  [
    ...PAIR1_BASE_SERIES,
    [2642.8, 2643.4, 2638.9, 2642.9, 240], // Index 36 (Bar 37) wick poke only, snap-back close above 2642.00
    [2642.9, 2644.6, 2642.1, 2644.2, 185],
    [2644.2, 2645.8, 2643.4, 2645.1, 178],
    [2645.1, 2646.5, 2644.0, 2645.9, 172],
  ]
);

export const SERVER_PILOT_FIXTURES: Record<string, ServerTwinChartFixture> = {
  'pilot-fx-twin-wait-01': {
    id: 'pilot-fx-twin-wait-01',
    code: 'PILOT-P1',
    titleEn: 'Pilot Exercise 1 · Wick Sweep vs Body Close Beyond Range High',
    titleUr: 'پائلٹ مشق 1 · وک سوئپ بمقابلہ رینج ہائی کے باہر باڈی کلوز',
    controlledFeatureEn:
      'Controlled change at Bar 27: Chart A pierces 2649.80 with an upper wick and closes back inside (2647.60); Chart B closes its full 15m body above 2649.80 (2652.10).',
    controlledFeatureUr:
      'کینڈل 27 پر واحد تبدیلی: چارٹ A میں صرف وک 2649.80 سے اوپر جا کر باڈی اندر (2647.60) بند ہوتی ہے، جبکہ چارٹ B کی مکمل باڈی 2649.80 کے اوپر (2652.10) بند ہوتی ہے۔',
    questionPromptEn:
      'Inspect Chart A up to frozen Bar 27: after the upper wick probes 2651.90 and closes inside at 2647.60 with no opposing MSS close yet, what is your decision?',
    questionPromptUr:
      'منجمد کینڈل 27 تک چارٹ A دیکھیں: 2651.90 تک وک سوئپ اور 2647.60 پر اندر کلوز (بغیر مخالف MSS کے) کے بعد آپ کا فیصلہ کیا ہے؟',
    timeframe: '15m',
    decisionBarIndex: 26,
    candidateBars: [22, 24, 26],
    quickPricePresets: [2647.6, 2649.8, 2651.9],
    chartALabelEn: 'Chart A · Wick Sweep & Inside Close',
    chartALabelUr: 'چارٹ A · وک سوئپ اور اندر کلوز',
    chartBLabelEn: 'Chart B · Body Close Above Level',
    chartBLabelUr: 'چارٹ B · لیول کے اوپر باڈی کلوز',
    candlesAFull: pair1CandlesA,
    candlesBFull: pair1CandlesB,
    hiddenSampleAnswer: {
      targetChart: 'A',
      verdict: 'Wait',
      decidingBarIndex: 26,
      targetPriceRange: {
        label: '2649.20 – 2652.20 (Asian High Sweep Band)',
        minPrice: 2649.2,
        maxPrice: 2652.2,
      },
      explanationEn:
        'Chart A at Bar 27 requires Wait: the upper wick swept 2649.80 and closed back inside at 2647.60, but opposing MSS body displacement has not printed yet. Chart B closed cleanly above the range high.',
      explanationUr:
        'کینڈل 27 پر چارٹ A کا درست فیصلہ انتظار (Wait) ہے: وک نے 2649.80 کو سوئپ کر کے رینج کے اندر کلوز کیا، مگر مخالف MSS باڈی کلوز ابھی باقی ہے۔',
      reasoningKeywords: [
        'wick',
        'wait',
        'inside',
        'sweep',
        'mss',
        'displacement',
        'close',
        'وک',
        'انتظار',
      ],
    },
    hiddenRubric: {
      version: 'v1.0-pilot-rubric',
      title: 'Pilot Sweep Touch vs Body Close Separation Rubric',
      criteriaEn: [
        'Wick crossing a prior swing high without body acceptance outside is treated as a probe, not a confirmed shift.',
        'Without opposing 15m MSS body close, the correct structural action is Wait.',
      ],
      criteriaUr: [
        'سابقہ ہائی کے اوپر صرف وک نکل کر باڈی اندر بند ہو تو اسے حتمی بریک آؤٹ نہیں مانا جاتا۔',
        'مخالف 15 منٹ MSS باڈی کلوز سے پہلے فیصلہ انتظار (Wait) رہتا ہے۔',
      ],
    },
  },
  'pilot-fx-twin-confirm-02': {
    id: 'pilot-fx-twin-confirm-02',
    code: 'PILOT-P2',
    titleEn: 'Pilot Exercise 2 · Completed 15m Body-Close MSS vs Wick Probe',
    titleUr: 'پائلٹ مشق 2 · مکمل 15 منٹ باڈی کلوز MSS بمقابلہ وک ٹچ',
    controlledFeatureEn:
      'Controlled change at Bar 37: Chart A closes a full 15m body below the 2642.00 pivot (2638.40); Chart B pokes only a lower wick below 2642.00 and snaps back to 2642.90.',
    controlledFeatureUr:
      'کینڈل 37 پر واحد تبدیلی: چارٹ A میں 15 منٹ باڈی 2642.00 کے نیچے (2638.40) بند ہوتی ہے، جبکہ چارٹ B میں صرف وک نیچے جا کر باڈی 2642.90 پر اوپر بند ہوتی ہے۔',
    questionPromptEn:
      'Focus on Chart A up to frozen Bar 37: does the 2638.40 close beneath the 2642.00 internal pivot confirm the bearish MSS?',
    questionPromptUr:
      'کینڈل 37 پر چارٹ A دیکھیں: کیا 2642.00 پیوٹ کے نیچے 2638.40 پر باڈی کلوز بیرش MSS کی تصدیق کرتا ہے؟',
    timeframe: '15m',
    decisionBarIndex: 36,
    candidateBars: [34, 35, 36],
    quickPricePresets: [2638.4, 2642.0, 2642.9],
    chartALabelEn: 'Chart A · 15m Body Close Below Pivot',
    chartALabelUr: 'چارٹ A · پیوٹ کے نیچے باڈی کلوز',
    chartBLabelEn: 'Chart B · Wick Poke Only (Snap-Back)',
    chartBLabelUr: 'چارٹ B · صرف وک ٹچ اور اوپر کلوز',
    candlesAFull: pair2CandlesA,
    candlesBFull: pair2CandlesB,
    hiddenSampleAnswer: {
      targetChart: 'A',
      verdict: 'Confirmed',
      decidingBarIndex: 36,
      targetPriceRange: {
        label: '2638.00 – 2642.50 (MSS Pivot & Close Zone)',
        minPrice: 2638.0,
        maxPrice: 2642.5,
      },
      explanationEn:
        'Chart A at Bar 37 is Confirmed: the completed 15m body closed decisively below 2642.00 at 2638.40. Chart B poked with a lower wick and snapped back above 2642.00.',
      explanationUr:
        'کینڈل 37 پر چارٹ A کی تصدیق (Confirmed) ہو گئی ہے کیونکہ مکمل 15 منٹ باڈی 2642.00 کے نیچے بند ہوئی۔',
      reasoningKeywords: [
        'body',
        'close',
        'confirmed',
        'mss',
        'pivot',
        '2642',
        'displacement',
        'باڈی',
        'تصدیق',
      ],
    },
    hiddenRubric: {
      version: 'v1.0-pilot-rubric',
      title: 'Pilot Body-Close Displacement Rubric',
      criteriaEn: [
        'Confirmed Market Structure Shift requires a completed 15m candle body close beyond the opposing pivot.',
        'A wick poke that closes back inside the pivot does not confirm MSS.',
      ],
      criteriaUr: [
        'تصدیق شدہ MSS کے لیے مخالف پیوٹ کے باہر مکمل 15 منٹ باڈی کلوز ضروری ہے۔',
        'ایسی وک جو واپس اندر کلوز ہو جائے MSS کی تصدیق نہیں کرتی۔',
      ],
    },
  },
};
