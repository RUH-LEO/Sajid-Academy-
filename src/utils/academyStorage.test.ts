import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACADEMY_STORAGE_KEYS,
  createInitialAcademyState,
  loadAcademyState,
  resetAcademyDemoData,
  saveAcademyState,
} from './academyStorage';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
  (globalThis as unknown as { window: { localStorage: Storage } }).window = {
    localStorage: mockStorage,
  };
  return store;
}

test('resetAcademyDemoData resets only sajid.academy.* keys and preserves ZEELA journal & drawings', () => {
  const store = installMockLocalStorage();

  // Seed existing ZEELA user data
  store.set('zeela.signature.journal.v1', JSON.stringify([{ id: 'custom-note', title: 'Keep me' }]));
  store.set('zeela.signature.drawings.v1', JSON.stringify([{ id: 'custom-drawing' }]));

  // Save modified Sajid Academy demo state
  const modified = createInitialAcademyState();
  modified.role = 'teacher';
  modified.completedLessonIds = ['lesson-saj-01'];
  saveAcademyState(modified);

  assert.equal(loadAcademyState().role, 'teacher');
  assert.equal(store.has(ACADEMY_STORAGE_KEYS.STATE), true);

  // Reset only Academy demo data
  const reset = resetAcademyDemoData();
  assert.equal(reset.role, 'student');
  assert.deepEqual(reset.completedLessonIds, []);
  assert.equal(store.has(ACADEMY_STORAGE_KEYS.STATE), false);

  // Existing ZEELA data remains completely intact
  assert.match(store.get('zeela.signature.journal.v1') ?? '', /Keep me/);
  assert.match(store.get('zeela.signature.drawings.v1') ?? '', /custom-drawing/);
});

test('loadAcademyState preserves backward compatibility when Stage 4 fields are absent in prior localStorage', () => {
  const store = installMockLocalStorage();
  store.set(
    ACADEMY_STORAGE_KEYS.STATE,
    JSON.stringify({
      role: 'student',
      completedLessonIds: ['lesson-saj-01'],
    })
  );

  const loaded = loadAcademyState();
  assert.deepEqual(loaded.completedLessonIds, ['lesson-saj-01']);
  assert.deepEqual(loaded.twinLabSubmissions, {});
  assert.ok(Array.isArray(loaded.calibrationQueue) && loaded.calibrationQueue.length >= 1);
});

