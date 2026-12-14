# ZEELA — The Signature Edition

**ZEELA — The Signature Edition** is an interactive, client-side XAUUSD (Gold / US Dollar) market structure replay and research workspace designed around two bespoke visual themes: **Imperial Blue** (midnight navy & champagne gold) and **Royal Pearl** (porcelain white & burnished bronze).

This offline application requires **no API keys, no server runtime, and no broker connection**. Execution controls (`Build`, `Backtest`, `Paper`, `Live`) remain permanently locked off.

---

## Quick Start & Commands

- **Tested Runtime**: Node.js `v22.23.5` (requires Node `>= 20.0.0`) and npm `10.9.9`.

```bash
# Clean install from lockfile
npm ci

# Start local development server on port 3000
npm run dev

# TypeScript type-check
npm run lint

# Run unit tests (node:test via tsx)
npm test

# Build production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

---

## Data Provenance & Research Boundaries

- **Simulated Studies (`src/data/studies.ts`)**: All six studies (`ZLA-01` through `ZLA-06`) and their 96-bar `15m` candle histories, `P1–P3` structure nodes, chart markings, and `SimulatedSetup` risk/reward figures are **synthetic demonstration data**. They exist to demonstrate non-spoiler replay mechanics (`getVisibleStudyState`) and must not be interpreted as historical market records, verified trade results, or investment signals.
- **Demo Rulebook (`src/data/rulebook.ts`)**: The seven `ZR-01` through `ZR-07` entries illustrate how ZEELA separates `CONFIRMED`, `DRAFT`, and `UNRESOLVED` criteria. They are demo examples kept strictly separate from verified v002 research registers and live execution policy.
- **Lisbon Timezone Formatting (`src/utils/replayEngine.ts`)**: All replay timestamps format in `Europe/Lisbon` with dynamic seasonal offset awareness (`WET` in winter, `WEST` in summer).
- **Browser-Local Storage (`src/utils/storage.ts`)**: User preferences, layer presets, study bookmarks, and journal notes persist strictly in `window.localStorage` under `zeela.signature.*.v1` keys. Clearing browser storage removes user notes unless exported via **Preferences → Export Journal JSON**.

---

## Reusing ZEELA Components & Tokens

All core visual primitives live in clean, modular TypeScript files with zero dependency on AI Studio runtime paths:

- **Color & Font Tokens (`src/styles/tokens.ts` & `src/index.css`)**: Import `THEME_PALETTES` (`dark` / `light`) and `FONT_STACKS` (`Newsreader`, `DM Sans`, `IBM Plex Mono`) to share exact colors across React DOM, Canvas renderers, and SVG previews.
- **Geometric Emblem (`src/components/ZeelaEmblem.tsx`)**: Renders the custom vector Z mark (`viewBox="0 0 40 40"`), inheriting CSS `currentColor` for seamless gold/bronze theme switching.
- **Etched Panorama (`src/components/EtchedPanorama.tsx`)**: Deterministic DPR-aware HTML5 `<canvas>` backdrop (`mode="dark" | "light"`) that redraws only on theme change or debounced `ResizeObserver` events.
- **Candlestick Replay Chart (`src/components/ZeelaCandlestickChart.tsx`)**: Responsive `ResizeObserver`-driven candlestick viewport with `1H` / `15m` aggregation, collision-resolved overlays, `P1–P3` candle pin synchronization, zoom/pan, and integrated replay transport dock.

---

## Project Structure

```text
src/
├── App.tsx                       # Root state, replay loop, and view routing
├── index.css                     # Tailwind v4 tokens, @custom-variant dark, scrubber styles
├── styles/tokens.ts              # Shared THEME_PALETTES & FONT_STACKS
├── types/zeela.ts                # Core TypeScript domain models
├── data/
│   ├── studies.ts                # 6 deterministic simulated XAUUSD studies (96x 15m bars each)
│   └── rulebook.ts               # 7 illustrative demo rulebook entries (ZR-01..ZR-07)
├── utils/
│   ├── replayEngine.ts           # Non-spoiler replay slicer, H1 aggregator, Lisbon formatter, label resolver
│   ├── replayEngine.test.ts      # node:test suite for replay & formatting logic
│   ├── storage.ts                # localStorage persistence (zeela.signature.*.v1)
│   └── storage.test.ts           # node:test suite for storage defaults & bookmarks
└── components/
    ├── PanoramicHeader.tsx       # 56px navigation header
    ├── EtchedPanorama.tsx        # Etched mountain ridge & sun canvas
    ├── ZeelaEmblem.tsx           # Original ZEELA geometric mark
    ├── WorkspaceView.tsx         # Panorama study header + 2-surface replay workspace
    ├── ZeelaCandlestickChart.tsx # Canvas candlestick plot, header & transport dock
    ├── LayerControlsPanel.tsx    # 4 display presets + individual overlay toggles
    ├── AnalysisPanel.tsx         # Connected P1-P3 Structure map + evidence disclosure
    ├── ResearchSetupCard.tsx     # Simulated setup R:R & sizing breakdown
    ├── StudyLibraryView.tsx      # 6 simulated studies with theme-aware mini-charts
    ├── RulebookView.tsx          # Searchable demo rule governance register
    ├── JournalView.tsx           # Candle-anchored research notes CRUD
    ├── SettingsView.tsx          # Preferences, theme selector, JSON export & reset
    ├── DesignSystemView.tsx      # Live token, typography & component reference
    ├── MobileBottomNav.tsx       # Safe-area mobile navigation bar
    └── IntroSplash.tsx           # First-launch skippable emblem intro
```
