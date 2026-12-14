import { RulebookEntry } from '../types/zeela';

/**
 * Simulated demo rule entries for ZEELA Signature Edition.
 * Note: These ZR entries illustrate the UI classification system (CONFIRMED / DRAFT / UNRESOLVED)
 * and are kept strictly separate from verified v002 research registers or live execution policy.
 */
export const ZEELA_RULEBOOK: RulebookEntry[] = [
  {
    id: 'rule-01',
    code: 'ZR-01',
    title: 'External Range Liquidity Sweep Prior to Displacement',
    status: 'CONFIRMED',
    sourceLabel: 'Demo Rulebook · Liquidity',
    scope: 'XAUUSD · 15m / H1',
    category: 'Liquidity',
    summary:
      'A directional setup example becomes eligible only after price pierces an established session high or low and closes back inside the reference boundary on the 15m timeframe.',
    criteria: [
      'Wick extension exceeds prior structural swing by at least 1.20 USD/oz on XAUUSD.',
      '15m candle body closes back inside the swept liquidity level.',
      'P1 marker is anchored strictly at the sweep extreme.',
    ],
    linkedStudyIds: ['study-01', 'study-02', 'study-04', 'study-06'],
    updatedLisbon: '04 Nov 2025, 09:15 WET',
  },
  {
    id: 'rule-02',
    code: 'ZR-02',
    title: 'Market Structure Shift (MSS) Body-Close Validation',
    status: 'CONFIRMED',
    sourceLabel: 'Demo Rulebook · Structure',
    scope: 'XAUUSD · 15m',
    category: 'Market Structure',
    summary:
      'Displacement requires a decisive candle body close beyond the opposing internal swing that created the P1 sweep extreme. Wick-only violations remain classified as liquidity probes.',
    criteria: [
      'Minimum 15m body close past the opposing internal pivot.',
      'Displacement leg leaves an observable Fair Value Gap (FVG) in its wake.',
      'P2 / MSS anchor records the confirmed structural break.',
    ],
    linkedStudyIds: ['study-01', 'study-03', 'study-05', 'study-06'],
    updatedLisbon: '12 Nov 2025, 15:40 WET',
  },
  {
    id: 'rule-03',
    code: 'ZR-03',
    title: 'Champagne FVG & QML Structural Overlap',
    status: 'CONFIRMED',
    sourceLabel: 'Demo Rulebook · Inefficiency',
    scope: 'XAUUSD · 15m / H1',
    category: 'Inefficiency',
    summary:
      'Clearer retracement examples occur when a 15m or H1 Fair Value Gap overlaps a Quasimodo Level (QML) shoulder or Breaker Block within the 50%–78.6% premium/discount band.',
    criteria: [
      'Three-candle imbalance remains unmitigated until the P3 pullback.',
      'QML neckline aligns within 2.50 points of the FVG equilibrium.',
      'Directional Breaker Block serves as secondary structural reference.',
    ],
    linkedStudyIds: ['study-01', 'study-02', 'study-03', 'study-05'],
    updatedLisbon: '19 Nov 2025, 11:05 WET',
  },
  {
    id: 'rule-04',
    code: 'ZR-04',
    title: 'H1 vs 15m Double Top / Double Bottom Divergence',
    status: 'DRAFT',
    sourceLabel: 'Demo Hypothesis · Structure',
    scope: 'XAUUSD · Multi-TF',
    category: 'Market Structure',
    summary:
      'Working demo hypothesis examining whether equal highs or equal lows on 15m that appear as single rejection wicks on H1 offer cleaner continuation behavior.',
    criteria: [
      'Equal pivots separated by 6 to 18 candles on the 15m chart.',
      'Variance between the two swing extremes does not exceed 0.85 points.',
      'Requires clean BOS confirmation before marking P3.',
    ],
    linkedStudyIds: ['study-02', 'study-04'],
    updatedLisbon: '24 Nov 2025, 16:20 WET',
  },
  {
    id: 'rule-05',
    code: 'ZR-05',
    title: 'London–New York Overlap Re-Accumulation Window',
    status: 'DRAFT',
    sourceLabel: 'Demo Hypothesis · Timing',
    scope: 'XAUUSD · 13:00–15:30 Lisbon',
    category: 'Execution Timing',
    summary:
      'Preliminary framework evaluating 13:00–15:30 Lisbon overlap rotations where an initial London BOS pauses into a shallow breaker block prior to NY liquidity injection.',
    criteria: [
      'Prior London session displays an unambiguous BOS.',
      'Midday retracement holds above the H1 Breaker mid-point.',
    ],
    linkedStudyIds: ['study-03', 'study-06'],
    updatedLisbon: '28 Nov 2025, 13:50 WET',
  },
  {
    id: 'rule-06',
    code: 'ZR-06',
    title: 'Secondary Mitigation After Full TP1 Structural Reach',
    status: 'UNRESOLVED',
    sourceLabel: 'Open Question · Edge Case',
    scope: 'XAUUSD · Post-TP1',
    category: 'Execution Timing',
    summary:
      'Open research question on whether a deep return into the original QML after an initial BOS continuation invalidates the primary sequence or constitutes an independent cycle.',
    criteria: [
      'Observe candle speed returning into the origin FVG after TP1 reach.',
      'Compare H1 close behavior against initial P1 sweep volume.',
    ],
    unresolvedQuestion:
      'Does a post-TP return to the QML belong to the same structural sequence or require resetting P1?',
    linkedStudyIds: ['study-04', 'study-05'],
    updatedLisbon: '02 Dec 2025, 18:10 WET',
  },
  {
    id: 'rule-07',
    code: 'ZR-07',
    title: 'Spread Expansion Threshold During High-Impact Releases',
    status: 'UNRESOLVED',
    sourceLabel: 'Open Question · Volatility',
    scope: 'XAUUSD · News Bars',
    category: 'Liquidity',
    summary:
      'Unresolved classification rule for XAUUSD candles formed during major US macro releases where instantaneous wick distortion exceeds 8.00 points inside a single 15m bar.',
    criteria: [
      'Flag 15m bars with range > 3.2x trailing 16-bar ATR.',
      'Evaluate whether FVG boundaries formed inside news bars hold structural validity.',
    ],
    unresolvedQuestion:
      'Should FVG zones formed inside news-volatility spikes be discounted when QML levels remain intact?',
    linkedStudyIds: ['study-05', 'study-06'],
    updatedLisbon: '06 Dec 2025, 14:30 WET',
  },
];
