import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultNotifications,
  createSeedJournalEntries,
  DEFAULT_LAYERS,
  DEFAULT_PREFERENCES,
  loadDrawings,
  loadNotifications,
  toggleBookmarkId,
} from './storage';
import { PRESET_LAYERS } from './replayEngine';

test('toggleBookmarkId adds and removes study IDs cleanly', () => {
  const initial = ['study-01'];
  const added = toggleBookmarkId(initial, 'study-03');
  assert.deepEqual(added, ['study-01', 'study-03']);

  const removed = toggleBookmarkId(added, 'study-01');
  assert.deepEqual(removed, ['study-03']);
});

test('default preferences include workstation defaults and seed data', () => {
  assert.equal(DEFAULT_PREFERENCES.theme, 'dark');
  assert.equal(DEFAULT_PREFERENCES.defaultTimeframe, '15m');
  assert.equal(DEFAULT_PREFERENCES.displayPreset, 'structure');
  assert.equal(DEFAULT_PREFERENCES.chartLayout, '1');
  assert.equal(DEFAULT_PREFERENCES.sidebarCollapsed, true);
  assert.equal(DEFAULT_PREFERENCES.brandName, 'Sajid Academy');
  assert.equal(DEFAULT_PREFERENCES.showProjectedScenario, false);
  assert.deepEqual(DEFAULT_LAYERS, PRESET_LAYERS.structure);

  const seeds = createSeedJournalEntries();
  assert.equal(seeds.length >= 2, true);
  assert.equal(seeds[0].studyId, 'study-01');
  assert.equal(seeds.every((s) => s.isSeedExample === true), true);
});

test('safe SSR storage fallbacks return valid notifications and drawings arrays', () => {
  const defaults = createDefaultNotifications();
  assert.equal(defaults.length >= 2, true);
  assert.equal(defaults.some((n) => n.read === false), true);
  assert.deepEqual(loadDrawings(), []);
  assert.equal(loadNotifications().length, defaults.length);
});
