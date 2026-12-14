import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIVED_STUDIES } from '../data/studies';
import { ZEELA_RULEBOOK } from '../data/rulebook';
import {
  buildVisibleCandles,
  DEFAULT_REPLAY_INDEX,
  formatLisbonTimestamp,
  getLisbonTzAbbreviation,
  getVisibleStudyState,
  map15mToTimeframeIndex,
  PRESET_LAYERS,
  resolveLabelPositions,
} from './replayEngine';

test('six simulated studies exist with 96 15m candles and simulated setups', () => {
  assert.equal(ARCHIVED_STUDIES.length, 6);
  for (const study of ARCHIVED_STUDIES) {
    assert.equal(study.candles15m.length, 96);
    assert.equal(study.pair, 'XAUUSD');
    assert.equal(study.points.length, 3);
    assert.ok(study.shortSessionName.length > 0);
    assert.ok(study.neutralTitle.length > 0);
    assert.ok(study.simulatedSetup.entry > 0);
  }
});

test('rulebook distinguishes CONFIRMED, DRAFT, and UNRESOLVED rules with demo provenance', () => {
  const statuses = new Set(ZEELA_RULEBOOK.map((r) => r.status));
  assert.equal(statuses.has('CONFIRMED'), true);
  assert.equal(statuses.has('DRAFT'), true);
  assert.equal(statuses.has('UNRESOLVED'), true);
  for (const rule of ZEELA_RULEBOOK) {
    assert.ok(rule.sourceLabel.length > 0);
    assert.ok(rule.scope.length > 0);
  }
});

test('non-spoiler replay hides future candles, points, markings, setups, and outcomes', () => {
  const study = ARCHIVED_STUDIES[0];
  // Replay cursor at index 20: before P1 (26), P2 (35), P3 (49), setup (36), and outcome (82)
  const earlyState = getVisibleStudyState(study, '15m', 20);
  assert.equal(earlyState.candles.length, 21);
  assert.equal(earlyState.visiblePoints.length, 0);
  assert.deepEqual(earlyState.lockedPointIds, ['P1', 'P2', 'P3']);
  assert.equal(earlyState.visibleMarkings.length, 0);
  assert.equal(earlyState.outcomeVisible, false);
  assert.equal(earlyState.setupVisible, false);
  assert.equal(earlyState.setupStatus, 'Concealed');

  // Replay cursor at index 36: P1 and P2 unlocked, setup Pending, P3 still locked, outcome still locked
  const midState = getVisibleStudyState(study, '15m', 36);
  assert.deepEqual(
    midState.visiblePoints.map((p) => p.id),
    ['P1', 'P2']
  );
  assert.deepEqual(midState.lockedPointIds, ['P3']);
  assert.equal(midState.outcomeVisible, false);
  assert.equal(midState.setupVisible, true);
  assert.equal(midState.setupStatus, 'Pending');
  assert.equal(
    midState.visibleMarkings.some((m) => m.kind === 'SELL'),
    false
  );

  // Default replay cursor index 63 (64 / 96): P1-P3 visible, setup Confirmed
  const defaultState = getVisibleStudyState(study, '15m', DEFAULT_REPLAY_INDEX);
  assert.equal(defaultState.candles.length, 64);
  assert.equal(defaultState.visiblePoints.length, 3);
  assert.equal(defaultState.setupStatus, 'Confirmed');
  assert.equal(defaultState.outcomeVisible, false);

  // Replay cursor at index 95: full study visible, setup Completed
  const endState = getVisibleStudyState(study, '15m', 95);
  assert.equal(endState.candles.length, 96);
  assert.equal(endState.visiblePoints.length, 3);
  assert.equal(endState.lockedPointIds.length, 0);
  assert.equal(endState.outcomeVisible, true);
  assert.equal(endState.setupStatus, 'Completed');
});

test('H1 aggregation strictly matches constituent 15m candles and marks partial candle', () => {
  const study = ARCHIVED_STUDIES[0];
  // At 15m index 5 (candles 0..5 = 6 candles): 1 complete H1 bar (0..3) + 1 partial H1 bar (4..5)
  const h1State = getVisibleStudyState(study, 'H1', 5);
  assert.equal(h1State.candles.length, 2);
  assert.equal(h1State.isPartialH1Candle, true);

  const completeH1State = getVisibleStudyState(study, 'H1', 3);
  assert.equal(completeH1State.isPartialH1Candle, false);

  const h1Candles = buildVisibleCandles(study.candles15m, 'H1', 5);
  const firstFour = study.candles15m.slice(0, 4);
  assert.equal(h1Candles[0].open, firstFour[0].open);
  assert.equal(h1Candles[0].close, firstFour[3].close);
  assert.equal(
    h1Candles[0].high,
    Math.max(...firstFour.map((c) => c.high))
  );
  assert.equal(
    h1Candles[0].low,
    Math.min(...firstFour.map((c) => c.low))
  );

  const partialTwo = study.candles15m.slice(4, 6);
  assert.equal(h1Candles[1].open, partialTwo[0].open);
  assert.equal(h1Candles[1].close, partialTwo[1].close);
  assert.equal(map15mToTimeframeIndex(9, 'H1'), 2);
});

test('Lisbon timestamp formats dynamically in WET (winter) and WEST (summer)', () => {
  const winterTs = Date.UTC(2025, 10, 4, 8, 30, 0); // November -> WET
  assert.equal(getLisbonTzAbbreviation(winterTs), 'WET');
  const winterFormatted = formatLisbonTimestamp(winterTs);
  assert.match(winterFormatted, /08:30 WET$/);
  assert.match(winterFormatted, /04 Nov 2025/);

  const summerTs = Date.UTC(2025, 6, 15, 13, 30, 0); // July -> WEST (+1h => 14:30)
  assert.equal(getLisbonTzAbbreviation(summerTs), 'WEST');
  const summerFormatted = formatLisbonTimestamp(summerTs);
  assert.match(summerFormatted, /14:30 WEST$/);
  assert.match(summerFormatted, /15 Jul 2025/);
});

test('display presets configure expected default layers', () => {
  assert.equal(PRESET_LAYERS.minimal.points, true);
  assert.equal(PRESET_LAYERS.minimal.breaker, false);
  assert.equal(PRESET_LAYERS.structure.points, true);
  assert.equal(PRESET_LAYERS.structure.breaker, true);
  assert.equal(PRESET_LAYERS.structure.liquiditySweep, true);
  assert.equal(PRESET_LAYERS.structure.tpSl, false);
  assert.equal(Object.values(PRESET_LAYERS.complete).every(Boolean), true);
  assert.equal(Object.values(PRESET_LAYERS.research).every(Boolean), true);
});

test('label collision resolver separates overlapping chart labels and avoids reserved P1-P3 zones', () => {
  const reserved = [{ x: 90, y: 90, width: 28, height: 28 }];
  const resolved = resolveLabelPositions(
    [
      { id: 'A', x: 96, y: 96, width: 60, height: 18, priority: 10 },
      { id: 'B', x: 105, y: 102, width: 60, height: 18, priority: 8 },
      { id: 'C', x: 102, y: 100, width: 60, height: 18, priority: 6 },
    ],
    { minX: 0, maxX: 600, minY: 0, maxY: 400 },
    reserved
  );

  const visible = resolved.filter((r) => !r.hidden);
  assert.equal(visible.length, 3);
  for (const label of visible) {
    const hitsReserved =
      label.x < reserved[0].x + reserved[0].width &&
      label.x + label.width > reserved[0].x &&
      label.y < reserved[0].y + reserved[0].height &&
      label.y + label.height > reserved[0].y;
    assert.equal(hitsReserved, false, `Label ${label.id} must not overlap reserved P1-P3 zone`);
  }
  for (let i = 0; i < visible.length; i++) {
    for (let j = i + 1; j < visible.length; j++) {
      const a = visible[i];
      const b = visible[j];
      const overlaps =
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
      assert.equal(overlaps, false, `Labels ${a.id} and ${b.id} must not overlap`);
    }
  }
});

test('multi-chart layout helper builds 1, 2, and 4 pane assignments cleanly', async () => {
  const { getChartPaneConfigs, WATCHLIST_DEMO_INSTRUMENTS } = await import('./layoutHelpers');
  const { isLightTheme, THEME_META_LIST, THEME_PALETTES } = await import('../styles/tokens');

  const single = getChartPaneConfigs('1', ARCHIVED_STUDIES, 'study-01', '15m');
  assert.equal(single.length, 1);
  assert.equal(single[0].isPrimary, true);
  assert.equal(single[0].timeframe, '15m');

  const dual = getChartPaneConfigs('2', ARCHIVED_STUDIES, 'study-01', '15m');
  assert.equal(dual.length, 2);
  assert.equal(dual[0].timeframe, '15m');
  assert.equal(dual[1].timeframe, 'H1');
  assert.equal(dual[1].study.id, 'study-01');

  const quad = getChartPaneConfigs('4', ARCHIVED_STUDIES, 'study-01', 'H1');
  assert.equal(quad.length, 4);
  assert.equal(quad[0].timeframe, 'H1');
  assert.equal(quad[1].timeframe, '15m');
  assert.notEqual(quad[2].study.id, 'study-01');
  assert.notEqual(quad[3].study.id, quad[2].study.id);

  assert.equal(THEME_META_LIST.length, 4);
  for (const meta of THEME_META_LIST) {
    assert.ok(THEME_PALETTES[meta.id].projected);
  }
  assert.equal(isLightTheme('light'), true);
  assert.equal(isLightTheme('graphite'), false);
  assert.equal(isLightTheme('contrast'), false);
  assert.equal(WATCHLIST_DEMO_INSTRUMENTS.every((w) => w.session === 'Design demo'), true);
});

