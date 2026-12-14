import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Info,
  Layers,
  Lock,
  Sparkles,
} from 'lucide-react';
import { ThemeMode } from '../types/zeela';
import {
  BRAND_CONFIG,
  THEME_META_LIST,
  THEME_PALETTES,
} from '../styles/tokens';
import { ZeelaEmblem } from './ZeelaEmblem';
import { EtchedPanorama } from './EtchedPanorama';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Modal,
  Panel,
  SegmentedControl,
  SkeletonBlock,
  Tooltip,
} from './ui';

interface DesignSystemViewProps {
  theme: ThemeMode;
  brandName: string;
  onSelectTheme: (theme: ThemeMode) => void;
  onSelectBrandName: (name: string) => void;
  onBackToSettings: () => void;
}

export const DesignSystemView: React.FC<DesignSystemViewProps> = ({
  theme,
  brandName,
  onSelectTheme,
  onSelectBrandName,
  onBackToSettings,
}) => {
  const activePalette = THEME_PALETTES[theme];
  const [demoSegment, setDemoSegment] = useState<'active' | 'pending' | 'hypothetical'>(
    'active'
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const activeTokens = [
    { name: 'Primary Canvas', hex: activePalette.canvas, role: 'Main Viewport Background' },
    { name: 'Surface Card', hex: activePalette.surface, role: 'Chart, Header & Inspector Cards' },
    {
      name: 'Elevated Control',
      hex: activePalette.surfaceElevated,
      role: 'Toolbars, Inputs & Selected Rows',
    },
    { name: 'Hairline Border', hex: activePalette.border, role: '1px Structural Containment' },
    { name: 'Primary Accent', hex: activePalette.accentBlueSolid, role: 'Active Tabs, Focus & CTAs' },
    { name: 'Signature Gold', hex: activePalette.gold, role: 'Emblem, Italic Emphasis & P3' },
    {
      name: 'Bull / Bear Candles',
      hex: `${activePalette.bullCandle} / ${activePalette.bearCandle}`,
      swatch: activePalette.bullCandle,
      role: 'High-Clarity Mint Bull & Coral Bear',
    },
    {
      name: 'Hypothetical Path',
      hex: activePalette.projected,
      role: 'Dashed Non-Live Scenario Line',
    },
  ];

  const markingSpecs = [
    {
      label: 'P1 / P2 / P3 Nodes',
      visual: 'Pill badges + stems',
      hex: activePalette.gold,
      rule: 'Anchored strictly to source candles',
    },
    {
      label: 'Liquidity Sweep',
      visual: '⋯ Dotted Reference',
      hex: activePalette.sweep,
      rule: 'Stop-run excursion beyond swing',
    },
    {
      label: 'Breaker Block',
      visual: '▭ Directional Dashed',
      hex: activePalette.breakerBear,
      rule: 'Failed swing mitigation zone',
    },
    {
      label: 'Fair Value Gap (FVG)',
      visual: '▤ Hatched Imbalance',
      hex: activePalette.fvgStroke,
      rule: 'Three-candle structural gap',
    },
    {
      label: 'QML Level',
      visual: '— Solid Violet',
      hex: activePalette.qml,
      rule: 'Quasimodo structural shoulder',
    },
    {
      label: 'Double Top / Bottom',
      visual: '⊓ ⊔ Sapphire Bracket',
      hex: activePalette.doublePattern,
      rule: 'Equal high or low liquidity cluster',
    },
    {
      label: 'MSS / BOS Lines',
      visual: '— Solid / -- Dashed',
      hex: activePalette.mss,
      rule: 'Market Structure Shift & Break of Structure',
    },
    {
      label: 'Hypothetical Scenario',
      visual: '┄ Dashed Cyan Trajectory',
      hex: activePalette.projected,
      rule: 'Visual-only forward projection toggle',
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToSettings}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--zeela-accent)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Preferences</span>
        </button>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-3 py-1.5 text-[12px] text-[var(--zeela-text-secondary)]">
          <Lock className="h-3.5 w-3.5 text-[var(--zeela-text-muted)]" />
          <span>Reusable UI Kit · GitHub-ready tokens & primitives</span>
        </div>
      </div>

      {/* Live Brand & Panorama Preview + Interactive Theme & Brand Switcher */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-6 shadow-[var(--zeela-shadow)]">
        <div className="pointer-events-none absolute inset-0 opacity-90">
          <EtchedPanorama mode={theme} />
        </div>
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zeela-gold)]">
              Reusable Financial Workstation Kit
            </p>
            <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--zeela-text)] text-balance">
              {brandName} Design <em className="italic text-[var(--zeela-gold)]">System</em>
            </h1>
            <p className="mt-1 max-w-2xl text-[14px] text-[var(--zeela-text-secondary)]">
              Decoupled tokens, four switchable themes, configurable brand presets, and accessible UI primitives designed for portability across trading applications.
            </p>

            {/* Quick Theme & Brand Switchers */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)]/90 p-1 backdrop-blur-md">
                {THEME_META_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTheme(t.id)}
                    aria-pressed={theme === t.id}
                    className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors ${
                      theme === t.id
                        ? 'bg-[var(--zeela-accent-solid)] text-white'
                        : 'text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)]/90 p-1 backdrop-blur-md">
                {BRAND_CONFIG.presets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => onSelectBrandName(preset.name)}
                    aria-pressed={brandName === preset.name}
                    className={`rounded-lg px-2.5 py-1 font-mono-tabular text-[11.5px] font-medium transition-colors ${
                      brandName === preset.name
                        ? 'bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                        : 'text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-center rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)]/90 px-4 py-3 backdrop-blur-md">
            <ZeelaEmblem className="h-9 w-9 text-[var(--zeela-gold)]" />
            <div>
              <div className="font-editorial text-xl tracking-[0.22em] text-[var(--zeela-text)]">
                {brandName}
              </div>
              <div className="text-[11px] text-[var(--zeela-text-secondary)]">
                Configurable Brand Mark
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Theme Presets & Live Active Tokens */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Panel className="p-5 lg:col-span-5" ariaLabel="Four Theme Atmospheres">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Four Theme Atmospheres
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--zeela-text-secondary)]">
            Shared semantic CSS variables and synchronized chart canvas tokens.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {THEME_META_LIST.map((item) => {
              const active = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTheme(item.id)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    active
                      ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)]'
                      : 'border-[var(--zeela-border)] hover:border-[var(--zeela-border-strong)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-[var(--zeela-text)]">
                        {item.name}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[var(--zeela-text-secondary)]">
                      {item.subtitle}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {item.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="h-5 w-3.5 rounded-sm border border-[var(--zeela-border-strong)]"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel className="p-5 lg:col-span-7" ariaLabel="Active Token Inspector">
          <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
            Active Token Inspector ·{' '}
            {THEME_META_LIST.find((m) => m.id === theme)?.name ?? theme}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--zeela-text-secondary)]">
            Live CSS & canvas variables currently driving the workspace.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {activeTokens.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between gap-1.5 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/45 px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-5 w-5 shrink-0 rounded-md border border-[var(--zeela-border-strong)]"
                      style={{ backgroundColor: t.swatch ?? t.hex }}
                    />
                    <div className="truncate text-[12.5px] font-semibold text-[var(--zeela-text)]">
                      {t.name}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)] shrink-0">
                    {t.hex}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--zeela-text-secondary)]">
                  {t.role}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </section>

      {/* Reusable UI Components Showcase */}
      <section className="mt-6">
        <Panel className="p-5" ariaLabel="Reusable UI Primitives">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
                Reusable UI Primitives
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[var(--zeela-text-secondary)]">
                Portable components under src/components/ui/ ready for export to external applications.
              </p>
            </div>
            <Tooltip label="Every primitive respects theme tokens & keyboard focus">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--zeela-border)] px-2.5 py-1 text-[11.5px] text-[var(--zeela-text-secondary)]">
                <Info className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
                <span>Hover tooltip demo</span>
              </span>
            </Tooltip>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Buttons, Segmented Control & Modals */}
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-secondary)]">
                  Buttons & Interactive Triggers
                </h3>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <Button variant="primary" size="sm" leftIcon={<Sparkles className="h-3.5 w-3.5" />}>
                    Primary Action
                  </Button>
                  <Button variant="secondary" size="sm">
                    Secondary
                  </Button>
                  <Button variant="outline" size="sm">
                    Outline
                  </Button>
                  <Button variant="ghost" size="sm">
                    Ghost
                  </Button>
                  <Button variant="danger" size="sm">
                    Danger
                  </Button>
                  <Button variant="primary" size="sm" loading>
                    Loading
                  </Button>
                </div>
              </div>

              <div>
                <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-secondary)]">
                  Segmented Control & Visual State Selector
                </h3>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <SegmentedControl
                    ariaLabel="Visual State Preview"
                    value={demoSegment}
                    onChange={setDemoSegment}
                    options={[
                      { value: 'active', label: 'Active' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'hypothetical', label: 'Hypothetical' },
                    ]}
                  />
                  <span className="font-mono-tabular text-[12px] text-[var(--zeela-text-secondary)]">
                    Selected: <strong className="text-[var(--zeela-text)]">{demoSegment}</strong>
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-secondary)]">
                  Modals & Confirmation Dialogs
                </h3>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setModalOpen(true)}>
                    Open Modal Preview
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setConfirmOpen(true)}>
                    Open Confirm Dialog
                  </Button>
                </div>
              </div>
            </div>

            {/* Loading, Empty & Error States */}
            <div className="flex flex-col gap-3">
              <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-secondary)]">
                Loading, Empty & Error States
              </h3>
              <div className="rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/35 p-3">
                <div className="text-[11px] font-medium text-[var(--zeela-text-muted)] mb-2">
                  Skeleton Loader
                </div>
                <div className="flex flex-col gap-2">
                  <SkeletonBlock className="h-4 w-2/3" />
                  <SkeletonBlock className="h-3 w-full" />
                  <SkeletonBlock className="h-3 w-4/5" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <EmptyState
                  title="Empty Study Drawer"
                  description="Clear placeholder state when no annotations match."
                  icon={<Layers className="h-4 w-4" />}
                />
                <ErrorState
                  title="Feed Disconnected (Demo)"
                  description={`Design demonstration retry count: ${retryCount}`}
                  onRetry={() => setRetryCount((c) => c + 1)}
                />
              </div>
            </div>
          </div>
        </Panel>
      </section>

      {/* Typography Scale */}
      <section className="mt-6 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
        <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
          Typography & Tabular Precision
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[var(--zeela-border)] p-4">
            <span className="text-[11.5px] font-medium text-[var(--zeela-text-secondary)]">
              Display Serif — Newsreader
            </span>
            <p className="mt-2 font-editorial text-3xl font-medium text-[var(--zeela-text)]">
              London <em className="italic text-[var(--zeela-gold)]">open</em>
            </p>
            <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
              Used for the brand wordmark, view titles, and italic session emphasis.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--zeela-border)] p-4">
            <span className="text-[11.5px] font-medium text-[var(--zeela-text-secondary)]">
              Interface Sans — DM Sans
            </span>
            <p className="mt-2 text-lg font-semibold text-[var(--zeela-text)]">
              Structure map & notes
            </p>
            <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
              Clean readability across workspace controls, rulebook criteria, and journal entries.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--zeela-border)] p-4">
            <span className="text-[11.5px] font-medium text-[var(--zeela-text-secondary)]">
              Market Telemetry — IBM Plex Mono
            </span>
            <p className="mt-2 font-mono-tabular text-lg font-semibold text-[var(--zeela-text)]">
              2,632.93 · 17:45 Lisbon
            </p>
            <p className="mt-1 text-[12.5px] text-[var(--zeela-text-secondary)]">
              Tabular numerals keep quotes, axes, and counters steady during candle replay.
            </p>
          </div>
        </div>
      </section>

      {/* Chart Visual Grammar */}
      <section className="mt-6 rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-5 shadow-[var(--zeela-shadow)]">
        <h2 className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
          Chart Marking Grammar (Active Theme Tokens)
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--zeela-border)] text-[var(--zeela-text-secondary)]">
                <th className="py-2.5 pr-4 font-semibold">Marking</th>
                <th className="py-2.5 pr-4 font-semibold">Visual Encoding</th>
                <th className="py-2.5 pr-4 font-semibold">Active Token</th>
                <th className="py-2.5 font-semibold">Structural Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--zeela-border)]">
              {markingSpecs.map((spec) => (
                <tr key={spec.label}>
                  <td className="py-2.5 pr-4 font-semibold text-[var(--zeela-text)]">
                    {spec.label}
                  </td>
                  <td className="py-2.5 pr-4 font-mono-tabular text-[var(--zeela-text)]">
                    {spec.visual}
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="inline-flex items-center gap-2 font-mono-tabular text-[var(--zeela-text-secondary)]">
                      <span
                        className="h-3 w-3 rounded-sm"
                        style={{ backgroundColor: spec.hex }}
                      />
                      <span>{spec.hex}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-[var(--zeela-text-secondary)]">{spec.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Reusable Modal Container"
        subtitle="Keyboard Escape, backdrop click, and accessible dialog semantics."
        footer={
          <Button variant="primary" size="sm" onClick={() => setModalOpen(false)}>
            Close Preview
          </Button>
        }
      >
        <p className="text-[13px] leading-relaxed text-[var(--zeela-text-secondary)]">
          This modal uses shared CSS tokens (<code className="font-mono-tabular">--zeela-surface</code> and{' '}
          <code className="font-mono-tabular">--zeela-border</code>) so it adapts immediately across Midnight, Graphite, Royal Pearl, and High-Contrast themes.
        </p>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
        title="Confirm Dialog Preview"
        message="This confirmation primitive replaces browser-native alert/confirm dialogs across the workstation."
        confirmLabel="Confirm Action"
      />
    </div>
  );
};
