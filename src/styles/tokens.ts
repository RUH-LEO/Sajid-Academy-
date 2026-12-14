import { ThemeMode } from '../types/zeela';

export interface ThemePalette {
  canvas: string;
  surface: string;
  surfaceElevated: string;
  surfaceGlass: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accentBlue: string;
  accentBlueSolid: string;
  accentSoft: string;
  gold: string;
  goldSoft: string;
  bullCandle: string;
  bearCandle: string;
  mint: string;
  coral: string;
  qml: string;
  doublePattern: string;
  breakerBull: string;
  breakerBear: string;
  fvgStroke: string;
  fvgFill: string;
  sweep: string;
  mss: string;
  bos: string;
  grid: string;
  axisText: string;
  crosshair: string;
  tagBg: string;
  pointBg: string;
  pointText: string;
  projected: string;
}

export interface ThemeMeta {
  id: ThemeMode;
  name: string;
  subtitle: string;
  isLight: boolean;
  swatches: [string, string, string, string];
}

export const THEME_META_LIST: ThemeMeta[] = [
  {
    id: 'dark',
    name: 'Midnight',
    subtitle: 'Imperial Blue · deep midnight navy, sapphire & champagne',
    isLight: false,
    swatches: ['#060F20', '#0C192E', '#579DFF', '#EDCA89'],
  },
  {
    id: 'graphite',
    name: 'Graphite',
    subtitle: 'Obsidian carbon slate, emerald, teal & electric blue',
    isLight: false,
    swatches: ['#0B0F14', '#131922', '#38BDF8', '#2DD4BF'],
  },
  {
    id: 'light',
    name: 'Royal Pearl',
    subtitle: 'Porcelain daylight, royal blue & burnished bronze',
    isLight: true,
    swatches: ['#F4F7FC', '#FFFFFF', '#215EC4', '#92611D'],
  },
  {
    id: 'contrast',
    name: 'High-Contrast',
    subtitle: 'Pure obsidian contrast, WCAG AAA ink & crisp borders',
    isLight: false,
    swatches: ['#000000', '#0A0E14', '#60A5FA', '#4ADE80'],
  },
];

export const THEME_PALETTES: Record<ThemeMode, ThemePalette> = {
  dark: {
    canvas: '#060F20',
    surface: '#0C192E',
    surfaceElevated: '#13233D',
    surfaceGlass: 'rgba(12, 25, 46, 0.86)',
    border: '#223451',
    borderStrong: '#334E78',
    text: '#F2F5FC',
    textSecondary: '#99ACC8',
    textMuted: '#788EAE',
    accentBlue: '#8EB8FF',
    accentBlueSolid: '#579DFF',
    accentSoft: 'rgba(87, 157, 255, 0.14)',
    gold: '#EDCA89',
    goldSoft: 'rgba(237, 202, 137, 0.14)',
    bullCandle: '#3ED2B4',
    bearCandle: '#FF897C',
    mint: '#41D6B0',
    coral: '#FF847D',
    qml: '#A78BFA',
    doublePattern: '#579DFF',
    breakerBull: '#41D6B0',
    breakerBear: '#FF847D',
    fvgStroke: '#EDCA89',
    fvgFill: 'rgba(237, 202, 137, 0.12)',
    sweep: '#E879F9',
    mss: '#F2F5FC',
    bos: '#99ACC8',
    grid: 'rgba(153, 172, 200, 0.08)',
    axisText: '#8AA0C0',
    crosshair: 'rgba(169, 212, 255, 0.42)',
    tagBg: 'rgba(6, 15, 32, 0.94)',
    pointBg: '#0D1A30',
    pointText: '#F2F5FC',
    projected: '#7DD3FC',
  },
  graphite: {
    canvas: '#0B0F14',
    surface: '#121820',
    surfaceElevated: '#1A222D',
    surfaceGlass: 'rgba(18, 24, 32, 0.88)',
    border: '#26303D',
    borderStrong: '#384658',
    text: '#F1F5F9',
    textSecondary: '#9CA8B8',
    textMuted: '#7A889B',
    accentBlue: '#38BDF8',
    accentBlueSolid: '#0EA5E9',
    accentSoft: 'rgba(56, 189, 248, 0.14)',
    gold: '#E5C07B',
    goldSoft: 'rgba(229, 192, 123, 0.14)',
    bullCandle: '#2DD4BF',
    bearCandle: '#F87171',
    mint: '#10B981',
    coral: '#F87171',
    qml: '#C084FC',
    doublePattern: '#38BDF8',
    breakerBull: '#2DD4BF',
    breakerBear: '#F87171',
    fvgStroke: '#E5C07B',
    fvgFill: 'rgba(229, 192, 123, 0.11)',
    sweep: '#F472B6',
    mss: '#F1F5F9',
    bos: '#9CA8B8',
    grid: 'rgba(156, 168, 184, 0.08)',
    axisText: '#8C9AB0',
    crosshair: 'rgba(56, 189, 248, 0.44)',
    tagBg: 'rgba(11, 15, 20, 0.94)',
    pointBg: '#121820',
    pointText: '#F1F5F9',
    projected: '#2DD4BF',
  },
  light: {
    canvas: '#F4F7FC',
    surface: '#FFFFFF',
    surfaceElevated: '#EEF3FA',
    surfaceGlass: 'rgba(255, 255, 255, 0.9)',
    border: '#D5DFED',
    borderStrong: '#B6C6DF',
    text: '#0C2343',
    textSecondary: '#556881',
    textMuted: '#687C97',
    accentBlue: '#215EC4',
    accentBlueSolid: '#215EC4',
    accentSoft: 'rgba(33, 94, 196, 0.09)',
    gold: '#92611D',
    goldSoft: 'rgba(146, 97, 29, 0.10)',
    bullCandle: '#00836F',
    bearCandle: '#C74246',
    mint: '#00836F',
    coral: '#C74246',
    qml: '#7C3AED',
    doublePattern: '#215EC4',
    breakerBull: '#00836F',
    breakerBear: '#C74246',
    fvgStroke: '#92611D',
    fvgFill: 'rgba(146, 97, 29, 0.11)',
    sweep: '#C026D3',
    mss: '#0C2343',
    bos: '#556881',
    grid: 'rgba(12, 35, 67, 0.06)',
    axisText: '#556881',
    crosshair: 'rgba(33, 94, 196, 0.32)',
    tagBg: 'rgba(255, 255, 255, 0.96)',
    pointBg: '#FFFFFF',
    pointText: '#0C2343',
    projected: '#0284C7',
  },
  contrast: {
    canvas: '#000000',
    surface: '#0A0E14',
    surfaceElevated: '#141B26',
    surfaceGlass: 'rgba(10, 14, 20, 0.95)',
    border: '#475569',
    borderStrong: '#94A3B8',
    text: '#FFFFFF',
    textSecondary: '#E2E8F0',
    textMuted: '#CBD5E1',
    accentBlue: '#93C5FD',
    accentBlueSolid: '#60A5FA',
    accentSoft: 'rgba(96, 165, 250, 0.22)',
    gold: '#FCD34D',
    goldSoft: 'rgba(252, 211, 77, 0.20)',
    bullCandle: '#4ADE80',
    bearCandle: '#FB7185',
    mint: '#4ADE80',
    coral: '#FB7185',
    qml: '#DDD6FE',
    doublePattern: '#93C5FD',
    breakerBull: '#4ADE80',
    breakerBear: '#FB7185',
    fvgStroke: '#FCD34D',
    fvgFill: 'rgba(252, 211, 77, 0.16)',
    sweep: '#F0ABFC',
    mss: '#FFFFFF',
    bos: '#E2E8F0',
    grid: 'rgba(226, 232, 240, 0.14)',
    axisText: '#E2E8F0',
    crosshair: 'rgba(147, 197, 253, 0.65)',
    tagBg: 'rgba(0, 0, 0, 0.98)',
    pointBg: '#000000',
    pointText: '#FFFFFF',
    projected: '#67E8F9',
  },
};

export interface BrandConfig {
  defaultName: string;
  tagline: string;
  presets: Array<{ name: string; tagline: string }>;
}

export const BRAND_CONFIG: BrandConfig = {
  defaultName: 'Sajid Academy',
  tagline: 'Market Structure Preview',
  presets: [
    { name: 'Sajid Academy', tagline: 'Teacher Preview Edition' },
    { name: 'ZEELA', tagline: 'The Signature Edition' },
    { name: 'AURUM DESK', tagline: 'Institutional Research Terminal' },
    { name: 'VERIDIAN', tagline: 'Design System Kit' },
  ],
};

export const FONT_STACKS = {
  serif: 'Georgia, "Palatino Linotype", "Book Antiqua", Palatino, "Times New Roman", serif',
  sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans Arabic", "Noto Naskh Arabic", Arial, system-ui, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
} as const;

export function isLightTheme(theme: ThemeMode): boolean {
  return theme === 'light';
}
