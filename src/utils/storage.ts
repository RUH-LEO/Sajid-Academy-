import {
  AppNotification,
  ChartDrawing,
  DisplayPreset,
  JournalEntry,
  LayerVisibility,
  ZeelaPreferences,
} from '../types/zeela';
import { PRESET_LAYERS } from './replayEngine';

const STORAGE_KEYS = {
  PREFERENCES: 'zeela.signature.preferences.v1',
  BOOKMARKS: 'zeela.signature.bookmarks.v1',
  JOURNAL: 'zeela.signature.journal.v1',
  LAYERS: 'zeela.signature.layers.v1',
  INTRO_SEEN: 'zeela.signature.introSeen.v1',
  DRAWINGS: 'zeela.signature.drawings.v1',
  NOTIFICATIONS: 'zeela.signature.notifications.v1',
} as const;

export const DEFAULT_PREFERENCES: ZeelaPreferences = {
  theme: 'dark',
  reducedMotion: false,
  showGrid: true,
  showCrosshair: true,
  defaultReplaySpeed: 1,
  showIntroOnLaunch: true,
  defaultTimeframe: '15m',
  displayPreset: 'structure',
  chartLayout: '1',
  sidebarCollapsed: true,
  brandName: 'Sajid Academy',
  showProjectedScenario: false,
};

export const DEFAULT_LAYERS: LayerVisibility = { ...PRESET_LAYERS.structure };

export function createDefaultNotifications(): AppNotification[] {
  return [
    {
      id: 'notif-1',
      title: 'ZLA-01 London Open replay ready',
      detail: 'Bar 64 / 96 active · P1–P3 structure points unlocked for review.',
      timestampLabel: '17:45 Lisbon',
      category: 'replay',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Rulebook provenance guard',
      detail: 'ZR-03 & ZR-06 remain marked UNRESOLVED pending clean demo boundary review.',
      timestampLabel: 'Rulebook',
      category: 'rulebook',
      read: false,
    },
    {
      id: 'notif-3',
      title: 'Design workstation workspace active',
      detail: 'Midnight, Graphite, Royal Pearl, and High-Contrast themes available.',
      timestampLabel: 'System',
      category: 'system',
      read: true,
    },
  ];
}

export function createSeedJournalEntries(): JournalEntry[] {
  return [
    {
      id: 'jr-seed-1',
      studyId: 'study-01',
      studyCode: 'ZLA-01',
      title: 'Example · Asian high sweep preceding London displacement',
      body: 'Simulated observation: price pierced 2649.80 before closing back inside the Asian equilibrium. Wait for 15m MSS body close before validating the Breaker origin.',
      tag: 'Observation',
      timeframe: '15m',
      replay15mIndex: 38,
      createdAtMs: Date.UTC(2025, 10, 4, 8, 45, 0),
      updatedAtMs: Date.UTC(2025, 10, 4, 8, 45, 0),
      bookmarked: true,
      isSeedExample: true,
    },
    {
      id: 'jr-seed-2',
      studyId: 'study-02',
      studyCode: 'ZLA-02',
      title: 'Example · Double bottom confluence with H1 Breaker',
      body: 'Simulated observation: equal lows at 2662.10 absorbed sell-side stops at NY Open. The resulting H1 breaker aligned with the champagne FVG zone.',
      tag: 'Rule Check',
      timeframe: 'H1',
      replay15mIndex: 63,
      createdAtMs: Date.UTC(2025, 10, 11, 14, 15, 0),
      updatedAtMs: Date.UTC(2025, 10, 11, 14, 15, 0),
      bookmarked: false,
      isSeedExample: true,
    },
  ];
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadPreferences(): ZeelaPreferences {
  const storage = getSafeStorage();
  if (!storage) return DEFAULT_PREFERENCES;
  try {
    const raw = storage.getItem(STORAGE_KEYS.PREFERENCES);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<ZeelaPreferences>;
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: ZeelaPreferences): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function hasSeenIntro(): boolean {
  const storage = getSafeStorage();
  if (!storage) return false;
  return storage.getItem(STORAGE_KEYS.INTRO_SEEN) === '1';
}

export function markIntroSeen(): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.INTRO_SEEN, '1');
  } catch {
    // Ignore
  }
}

export function loadBookmarks(): string[] {
  const storage = getSafeStorage();
  if (!storage) return ['study-01', 'study-04'];
  try {
    const raw = storage.getItem(STORAGE_KEYS.BOOKMARKS);
    if (!raw) return ['study-01', 'study-04'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return ['study-01', 'study-04'];
  }
}

export function saveBookmarks(ids: string[]): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleBookmarkId(current: string[], studyId: string): string[] {
  if (current.includes(studyId)) {
    return current.filter((id) => id !== studyId);
  }
  return [...current, studyId];
}

export function loadJournalEntries(): JournalEntry[] {
  const storage = getSafeStorage();
  if (!storage) return createSeedJournalEntries();
  try {
    const raw = storage.getItem(STORAGE_KEYS.JOURNAL);
    if (!raw) return createSeedJournalEntries();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createSeedJournalEntries();
  } catch {
    return createSeedJournalEntries();
  }
}

export function saveJournalEntries(entries: JournalEntry[]): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLayerVisibility(preset: DisplayPreset = 'structure'): LayerVisibility {
  const storage = getSafeStorage();
  if (!storage) return { ...PRESET_LAYERS[preset] };
  try {
    const raw = storage.getItem(STORAGE_KEYS.LAYERS);
    if (!raw) return { ...PRESET_LAYERS[preset] };
    return { ...PRESET_LAYERS[preset], ...(JSON.parse(raw) as Partial<LayerVisibility>) };
  } catch {
    return { ...PRESET_LAYERS[preset] };
  }
}

export function saveLayerVisibility(layers: LayerVisibility): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.LAYERS, JSON.stringify(layers));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDrawings(): ChartDrawing[] {
  const storage = getSafeStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.DRAWINGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDrawings(drawings: ChartDrawing[]): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.DRAWINGS, JSON.stringify(drawings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadNotifications(): AppNotification[] {
  const storage = getSafeStorage();
  if (!storage) return createDefaultNotifications();
  try {
    const raw = storage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (!raw) return createDefaultNotifications();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createDefaultNotifications();
  } catch {
    return createDefaultNotifications();
  }
}

export function saveNotifications(notifications: AppNotification[]): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  } catch {
    // Ignore
  }
}

export function resetAllLocalData(): {
  preferences: ZeelaPreferences;
  bookmarks: string[];
  journal: JournalEntry[];
  layers: LayerVisibility;
  drawings: ChartDrawing[];
  notifications: AppNotification[];
} {
  const storage = getSafeStorage();
  if (storage) {
    Object.values(STORAGE_KEYS).forEach((k) => storage.removeItem(k));
  }
  return {
    preferences: { ...DEFAULT_PREFERENCES },
    bookmarks: ['study-01', 'study-04'],
    journal: createSeedJournalEntries(),
    layers: { ...DEFAULT_LAYERS },
    drawings: [],
    notifications: createDefaultNotifications(),
  };
}
