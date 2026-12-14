import React from 'react';
import { Check, Eye, EyeOff, RotateCcw, X } from 'lucide-react';
import {
  DisplayPreset,
  LayerKey,
  LayerVisibility,
  ThemeMode,
} from '../types/zeela';
import { THEME_PALETTES } from '../styles/tokens';

interface LayerControlsPanelProps {
  theme: ThemeMode;
  displayPreset: DisplayPreset;
  layers: LayerVisibility;
  onSelectPreset: (preset: DisplayPreset) => void;
  onToggleLayer: (key: LayerKey) => void;
  onResetLayers: () => void;
  onClose: () => void;
}

const PRESET_META: Array<{
  id: DisplayPreset;
  label: string;
  hint: string;
}> = [
  { id: 'minimal', label: 'Minimal', hint: 'Candles & P1–P3 only' },
  { id: 'structure', label: 'Structure', hint: 'P1–P3, Sweep & Breaker' },
  { id: 'complete', label: 'Complete Marking', hint: 'All chart markings' },
  { id: 'research', label: 'Research Detail', hint: 'Cutoff + Setup card' },
];

export const LayerControlsPanel: React.FC<LayerControlsPanelProps> = ({
  theme,
  displayPreset,
  layers,
  onSelectPreset,
  onToggleLayer,
  onResetLayers,
  onClose,
}) => {
  const palette = THEME_PALETTES[theme];

  const layerMeta: Array<{
    key: LayerKey;
    label: string;
    swatch: string;
    symbol: string;
    description: string;
  }> = [
    {
      key: 'points',
      label: 'Structure Points (P1–P3)',
      swatch: palette.gold,
      symbol: 'P1–P3',
      description: 'Numbered sequence anchors',
    },
    {
      key: 'liquiditySweep',
      label: 'Liquidity Sweeps',
      swatch: palette.sweep,
      symbol: '⋯',
      description: 'Stop-run excursion line',
    },
    {
      key: 'breaker',
      label: 'Breaker Blocks',
      swatch: palette.breakerBear,
      symbol: '▭',
      description: 'Mitigation reference zone',
    },
    {
      key: 'fvg',
      label: 'Fair Value Gaps (FVG)',
      swatch: palette.fvgStroke,
      symbol: '▤',
      description: 'Hatched 3-candle imbalance',
    },
    {
      key: 'qml',
      label: 'QML Levels',
      swatch: palette.qml,
      symbol: '—',
      description: 'Quasimodo shoulder level',
    },
    {
      key: 'doublePattern',
      label: 'Double Top & Bottom',
      swatch: palette.doublePattern,
      symbol: '⊓ / ⊔',
      description: 'Equal liquidity cluster',
    },
    {
      key: 'structureLines',
      label: 'MSS & BOS Lines',
      swatch: palette.mss,
      symbol: '— / --',
      description: 'Shift & continuation lines',
    },
    {
      key: 'signals',
      label: 'BUY / SELL Signals',
      swatch: palette.bullCandle,
      symbol: '▲ / ▼',
      description: 'Simulated trigger markers',
    },
    {
      key: 'tpSl',
      label: 'TP & SL Levels',
      swatch: palette.bearCandle,
      symbol: 'TP / SL',
      description: 'Target & invalidation lines',
    },
  ];

  return (
    <div
      role="region"
      aria-label="Chart Presets and Layer Overlays"
      className="rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-4 shadow-[var(--zeela-shadow)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--zeela-border)] pb-3">
        <div>
          <h3 className="text-[13px] font-semibold text-[var(--zeela-text)]">
            Display Presets & Chart Layers
          </h3>
          <p className="text-[12px] text-[var(--zeela-text-secondary)]">
            Switch density presets or toggle individual simulated chart markings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetLayers}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--zeela-border)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--zeela-text-secondary)] transition-colors hover:border-[var(--zeela-border-strong)] hover:text-[var(--zeela-text)] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset to Structure</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Layers Panel"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 4 Presets */}
      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {PRESET_META.map((preset) => {
          const active = displayPreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              aria-pressed={active}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                active
                  ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)]'
                  : 'border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 hover:border-[var(--zeela-border-strong)]'
              }`}
            >
              <div className="min-w-0">
                <div className="truncate text-[12px] font-semibold text-[var(--zeela-text)]">
                  {preset.label}
                </div>
                <div className="truncate text-[11px] text-[var(--zeela-text-secondary)]">
                  {preset.hint}
                </div>
              </div>
              {active && (
                <Check className="h-3.5 w-3.5 shrink-0 text-[var(--zeela-accent)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Individual Layer Toggles */}
      <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
        {layerMeta.map((item) => {
          const active = layers[item.key];
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onToggleLayer(item.key)}
              aria-pressed={active}
              className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                active
                  ? 'border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/80'
                  : 'border-[var(--zeela-border)] opacity-60 hover:opacity-90'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: item.swatch }}
                />
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium text-[var(--zeela-text)]">
                    {item.label}
                  </div>
                  <div className="truncate text-[11px] text-[var(--zeela-text-muted)]">
                    {item.description}
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="font-mono-tabular text-[10px] text-[var(--zeela-text-muted)]">
                  {item.symbol}
                </span>
                {active ? (
                  <Eye className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-[var(--zeela-text-muted)]" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
