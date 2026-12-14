import { ArchivedStudy, ChartLayoutMode, Timeframe } from '../types/zeela';

export interface ChartPaneConfig {
  paneId: string;
  study: ArchivedStudy;
  timeframe: Timeframe;
  label: string;
  isPrimary: boolean;
}

/**
 * Computes pure multi-chart pane assignments for 1, 2, or 4 chart layouts
 * without modifying any underlying study data or replay calculations.
 */
export function getChartPaneConfigs(
  layout: ChartLayoutMode,
  studies: ArchivedStudy[],
  activeStudyId: string,
  primaryTimeframe: Timeframe
): ChartPaneConfig[] {
  if (studies.length === 0) return [];
  const primary = studies.find((s) => s.id === activeStudyId) ?? studies[0];
  const secondaryTf: Timeframe = primaryTimeframe === '15m' ? 'H1' : '15m';

  if (layout === '1') {
    return [
      {
        paneId: 'pane-primary',
        study: primary,
        timeframe: primaryTimeframe,
        label: 'Primary',
        isPrimary: true,
      },
    ];
  }

  if (layout === '2') {
    return [
      {
        paneId: 'pane-primary',
        study: primary,
        timeframe: primaryTimeframe,
        label: `Primary · ${primaryTimeframe === 'H1' ? '1H' : '15m'}`,
        isPrimary: true,
      },
      {
        paneId: 'pane-htf',
        study: primary,
        timeframe: secondaryTf,
        label: `Context · ${secondaryTf === 'H1' ? '1H' : '15m'}`,
        isPrimary: false,
      },
    ];
  }

  // 4-chart layout: Primary + HTF context + next 2 studies for side-by-side comparison
  const others = studies.filter((s) => s.id !== primary.id);
  const s2 = others[0] ?? primary;
  const s3 = others[1] ?? primary;

  return [
    {
      paneId: 'pane-primary',
      study: primary,
      timeframe: primaryTimeframe,
      label: `Primary · ${primaryTimeframe === 'H1' ? '1H' : '15m'}`,
      isPrimary: true,
    },
    {
      paneId: 'pane-htf',
      study: primary,
      timeframe: secondaryTf,
      label: `Context · ${secondaryTf === 'H1' ? '1H' : '15m'}`,
      isPrimary: false,
    },
    {
      paneId: 'pane-peer-1',
      study: s2,
      timeframe: primaryTimeframe,
      label: `${s2.code} · ${s2.shortSessionName}`,
      isPrimary: false,
    },
    {
      paneId: 'pane-peer-2',
      study: s3,
      timeframe: primaryTimeframe,
      label: `${s3.code} · ${s3.shortSessionName}`,
      isPrimary: false,
    },
  ];
}

export interface WatchlistInstrumentDemo {
  symbol: string;
  name: string;
  price: string;
  changePct: string;
  positive: boolean;
  session: string;
}

/**
 * Pure visual showcase instruments for the reusable Watchlist component.
 * Clearly tagged as Design Demonstration; zero live broker feed or trading signals.
 */
export const WATCHLIST_DEMO_INSTRUMENTS: WatchlistInstrumentDemo[] = [
  {
    symbol: 'EURUSD',
    name: 'Euro / US Dollar',
    price: '1.0842',
    changePct: '+0.18%',
    positive: true,
    session: 'Design demo',
  },
  {
    symbol: 'GBPUSD',
    name: 'British Pound / USD',
    price: '1.2914',
    changePct: '-0.12%',
    positive: false,
    session: 'Design demo',
  },
  {
    symbol: 'DXY',
    name: 'US Dollar Index',
    price: '104.26',
    changePct: '+0.09%',
    positive: true,
    session: 'Design demo',
  },
  {
    symbol: 'US10Y',
    name: '10Y Treasury Yield',
    price: '4.285%',
    changePct: '-0.46%',
    positive: false,
    session: 'Design demo',
  },
];
