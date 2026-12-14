import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Columns2,
  Grid2x2,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  Candle,
  ChartDrawing,
  ChartDrawingPoint,
  ChartLayoutMode,
  DisplayPreset,
  DrawingTool,
  LayerVisibility,
  SimulatedSetup,
  ThemeMode,
  Timeframe,
} from '../types/zeela';
import {
  formatLisbonShortTime,
  map15mToTimeframeIndex,
  REPLAY_MIN_INDEX,
  resolveLabelPositions,
  VisibleStudyState,
} from '../utils/replayEngine';
import { FONT_STACKS, isLightTheme, THEME_PALETTES } from '../styles/tokens';
import { ChartDrawingToolbar } from './ChartDrawingToolbar';

interface ZeelaCandlestickChartProps {
  visibleState: VisibleStudyState;
  simulatedSetup: SimulatedSetup;
  displayPreset: DisplayPreset;
  timeframe: Timeframe;
  onSelectTimeframe: (tf: Timeframe) => void;
  theme: ThemeMode;
  layers: LayerVisibility;
  showGrid: boolean;
  showCrosshair: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  showLayers: boolean;
  onToggleLayers: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  studyCode: string;
  studyLabel?: string;
  selectedPointId: 'P1' | 'P2' | 'P3' | null;
  onSelectPoint: (id: 'P1' | 'P2' | 'P3') => void;
  replay15mIndex: number;
  max15mIndex: number;
  onChangeReplayIndex: (idx: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  replaySpeed: 1 | 2 | 4;
  onCycleReplaySpeed: () => void;
  chartLayout?: ChartLayoutMode;
  onSelectChartLayout?: (layout: ChartLayoutMode) => void;
  activeTool?: DrawingTool;
  onSelectTool?: (tool: DrawingTool) => void;
  drawings?: ChartDrawing[];
  onAddDrawing?: (drawing: Omit<ChartDrawing, 'id' | 'createdAtMs'>) => void;
  onClearDrawings?: () => void;
  showProjectedScenario?: boolean;
  onToggleProjectedScenario?: () => void;
  studyId?: string;
  compactPane?: boolean;
  paneTitle?: string;
  isFocusedPane?: boolean;
  onFocusPane?: () => void;
  maxAllowed15mIndex?: number;
  cutoffNotice?: string;
  studentMode?: boolean;
  onQuickChartMark?: (pt: ChartDrawingPoint) => void;
}

interface ViewWindow {
  barsVisible: number;
  offsetFromEnd: number;
}

function formatPrice(val: number): string {
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const ZeelaCandlestickChart: React.FC<ZeelaCandlestickChartProps> = ({
  visibleState,
  simulatedSetup,
  displayPreset,
  timeframe,
  onSelectTimeframe,
  theme,
  layers,
  showGrid,
  showCrosshair,
  isFullscreen,
  onToggleFullscreen,
  showLayers,
  onToggleLayers,
  isBookmarked,
  onToggleBookmark,
  studyCode,
  studyLabel,
  selectedPointId,
  onSelectPoint,
  replay15mIndex,
  max15mIndex,
  onChangeReplayIndex,
  isPlaying,
  onTogglePlay,
  replaySpeed,
  onCycleReplaySpeed,
  chartLayout = '1',
  onSelectChartLayout,
  activeTool = 'cursor',
  onSelectTool,
  drawings = [],
  onAddDrawing,
  onClearDrawings,
  showProjectedScenario = false,
  onToggleProjectedScenario,
  studyId = 'study-01',
  compactPane = false,
  paneTitle,
  isFocusedPane = true,
  onFocusPane,
  maxAllowed15mIndex,
  cutoffNotice,
  studentMode = false,
  onQuickChartMark,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState({ width: 920, height: 460 });
  const [view, setView] = useState<ViewWindow>({
    barsVisible: timeframe === 'H1' ? 24 : 64,
    offsetFromEnd: 0,
  });
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [draftDrawingPoint, setDraftDrawingPoint] =
    useState<ChartDrawingPoint | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startOffset: number;
  }>({ active: false, moved: false, startX: 0, startOffset: 0 });

  const candles = visibleState.candles;
  const stepDelta = timeframe === 'H1' ? 4 : 1;

  useEffect(() => {
    setDraftDrawingPoint(null);
  }, [activeTool, studyId, timeframe]);

  useEffect(() => {
    setView({
      barsVisible: timeframe === 'H1' ? 24 : 64,
      offsetFromEnd: 0,
    });
  }, [timeframe, studyCode]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({
          width: Math.floor(rect.width),
          height: Math.floor(rect.height),
        });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreen]);

  const sliceRange = useMemo(() => {
    const total = candles.length;
    const count = Math.max(12, Math.min(view.barsVisible, Math.max(12, total)));
    const maxOffset = Math.max(0, total - count);
    const offset = Math.max(0, Math.min(view.offsetFromEnd, maxOffset));
    const endIdx = total - offset;
    const startIdx = Math.max(0, endIdx - count);
    return { startIdx, endIdx, count };
  }, [candles.length, view]);

  const rightAirBars = useMemo(() => {
    if (view.offsetFromEnd > 0) return 0;
    if (displayPreset === 'research') return size.width < 520 ? 6 : 12;
    return size.width < 520 ? 3 : 6;
  }, [view.offsetFromEnd, displayPreset, size.width]);

  const hoveredCandle: Candle | null = useMemo(() => {
    if (!hoverPos || candles.length === 0) return null;
    const padLeft = 14;
    const padRight = 76;
    const plotW = Math.max(100, size.width - padLeft - padRight);
    const visibleCount = Math.max(1, sliceRange.endIdx - sliceRange.startIdx);
    const totalSlots = Math.max(visibleCount + rightAirBars, 16);
    const step = plotW / totalSlots;
    const rel = Math.floor((hoverPos.x - padLeft) / step);
    if (rel < 0 || rel >= visibleCount) return null;
    const idx = sliceRange.startIdx + rel;
    return candles[idx] ?? null;
  }, [hoverPos, candles, size.width, sliceRange, rightAirBars]);

  // Point screen coordinate lookup for click-to-select on canvas
  const pointPositionsRef = useRef<
    Array<{ id: 'P1' | 'P2' | 'P3'; x: number; y: number }>
  >([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = size.width;
    const h = size.height;
    if (!w || !h) return;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    const palette = THEME_PALETTES[theme];
    const isDark = !isLightTheme(theme);

    // Flat unified plot surface matching active theme palette
    ctx.fillStyle = palette.surface;
    ctx.fillRect(0, 0, w, h);

    const padLeft = compactPane ? 10 : 14;
    const padRight = compactPane ? 66 : 76;
    const padTop = compactPane ? 16 : 22;
    const padBottom = compactPane ? 24 : 30;
    const plotW = Math.max(100, w - padLeft - padRight);
    const plotH = Math.max(100, h - padTop - padBottom);

    const visibleCandles = candles.slice(sliceRange.startIdx, sliceRange.endIdx);
    if (visibleCandles.length === 0) {
      ctx.restore();
      return;
    }

    let minPrice = Infinity;
    let maxPrice = -Infinity;
    for (const c of visibleCandles) {
      if (c.low < minPrice) minPrice = c.low;
      if (c.high > maxPrice) maxPrice = c.high;
    }
    if (layers.tpSl) {
      for (const m of visibleState.visibleMarkings) {
        if (m.kind === 'TP' || m.kind === 'SL') {
          if (m.price < minPrice) minPrice = m.price;
          if (m.price > maxPrice) maxPrice = m.price;
        }
      }
      if (displayPreset === 'research' && visibleState.setupVisible) {
        minPrice = Math.min(minPrice, simulatedSetup.tp1, simulatedSetup.stopLoss);
        maxPrice = Math.max(maxPrice, simulatedSetup.tp1, simulatedSetup.stopLoss);
      }
    }

    const rawSpan = Math.max(4, maxPrice - minPrice);
    minPrice -= rawSpan * 0.14;
    maxPrice += rawSpan * 0.16;
    const priceSpan = maxPrice - minPrice;

    const priceToY = (price: number) =>
      padTop + ((maxPrice - price) / priceSpan) * plotH;
    const yToPrice = (y: number) =>
      maxPrice - ((y - padTop) / plotH) * priceSpan;

    const totalSlots = Math.max(visibleCandles.length + rightAirBars, 16);
    const stepX = plotW / totalSlots;
    const candleW = Math.max(3, Math.min(13, stepX * 0.56));

    const tfIdxToX = (tfIdx: number) => {
      const rel = tfIdx - sliceRange.startIdx;
      return padLeft + rel * stepX + stepX / 2;
    };
    const xToTfIdx = (x: number) =>
      sliceRange.startIdx + (x - padLeft - stepX / 2) / stepX;

    const lastTfIdx = candles.length - 1;
    const rightEdgeX = padLeft + plotW;

    // 1. Subtle Gridlines & Price Axis Labels
    const lastCandle = candles[candles.length - 1];
    const currentPricePillY = lastCandle
      ? Math.max(
          padTop + 10,
          Math.min(padTop + plotH - 10, priceToY(lastCandle.close))
        )
      : null;
    const hoverPricePillY =
      showCrosshair &&
      hoverPos &&
      hoverPos.y >= padTop &&
      hoverPos.y <= padTop + plotH
        ? hoverPos.y
        : null;

    ctx.font = `500 10.5px ${FONT_STACKS.mono}`;
    ctx.textBaseline = 'middle';
    const priceTicks = h < 340 ? 4 : 6;
    for (let i = 0; i <= priceTicks; i++) {
      const p = minPrice + (priceSpan * i) / priceTicks;
      const y = priceToY(p);
      if (showGrid) {
        ctx.strokeStyle = palette.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(rightEdgeX, y);
        ctx.stroke();
      }
      const collidesCurrent =
        currentPricePillY !== null && Math.abs(y - currentPricePillY) < 22;
      const collidesHover =
        hoverPricePillY !== null && Math.abs(y - hoverPricePillY) < 22;
      if (!collidesCurrent && !collidesHover) {
        ctx.fillStyle = palette.axisText;
        ctx.textAlign = 'left';
        ctx.fillText(formatPrice(p), rightEdgeX + 8, y);
      }
    }

    // Time ticks
    const maxTimeTicks = Math.max(4, Math.floor(plotW / 86));
    const timeStep = Math.max(1, Math.ceil(visibleCandles.length / maxTimeTicks));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 2; i < visibleCandles.length; i += timeStep) {
      const c = visibleCandles[i];
      const x = padLeft + i * stepX + stepX / 2;
      if (x < padLeft + 26 || x > rightEdgeX - 24) continue;
      if (showGrid) {
        ctx.strokeStyle = palette.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();
      }
      ctx.fillStyle = palette.axisText;
      ctx.fillText(formatLisbonShortTime(c.timestampMs), x, padTop + plotH + 9);
    }

    // Clip Plot Area
    ctx.save();
    ctx.beginPath();
    ctx.rect(padLeft, padTop, plotW, plotH);
    ctx.clip();

    // Research Detail subtle provenance caption
    if (displayPreset === 'research') {
      ctx.fillStyle = palette.textMuted;
      ctx.font = `400 10px ${FONT_STACKS.mono}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(
        `Simulated demo · ${timeframe} · Lisbon time`,
        padLeft + 6,
        padTop + 2
      );
    }

    const labelFont = `500 10px ${FONT_STACKS.mono}`;
    ctx.font = labelFont;

    const labelRequests: Array<{
      id: string;
      x: number;
      y: number;
      text: string;
      color: string;
      bg: string;
      borderColor: string;
      priority: number;
      boxed: boolean;
    }> = [];

    const reservedZones: Array<{ x: number; y: number; width: number; height: number }> =
      [];

    // Reserve current price line horizontal band so labels stay off it
    if (lastCandle) {
      const yLast = priceToY(lastCandle.close);
      reservedZones.push({
        x: padLeft,
        y: yLast - 10,
        width: plotW,
        height: 20,
      });
    }

    const addLabel = (
      id: string,
      cx: number,
      cy: number,
      text: string,
      color: string,
      borderColor: string,
      priority: number,
      boxed = true
    ) => {
      ctx.font = labelFont;
      const width = Math.ceil(ctx.measureText(text).width) + (boxed ? 12 : 4);
      const height = boxed ? 18 : 14;
      labelRequests.push({
        id,
        x: cx - width / 2,
        y: cy - height / 2,
        text,
        color,
        bg: palette.tagBg,
        borderColor,
        priority,
        boxed,
      });
    };

    // 2. Zones (FVG & Breaker) rendered behind candles
    for (const m of visibleState.visibleMarkings) {
      if (!layers[m.layer]) continue;

      const startTf = map15mToTimeframeIndex(m.start15mIndex, timeframe);
      const rawEndTf = m.extendsToReplayHead
        ? lastTfIdx
        : map15mToTimeframeIndex(m.end15mIndex ?? m.start15mIndex + 4, timeframe);
      const endTf = Math.min(lastTfIdx, Math.max(startTf + 1, rawEndTf));

      const x1 = tfIdxToX(startTf);
      const x2 = tfIdxToX(endTf);
      if (x2 < padLeft || x1 > rightEdgeX) continue;

      if (
        m.kind === 'FVG' &&
        m.priceTop !== undefined &&
        m.priceBottom !== undefined
      ) {
        const yTop = priceToY(m.priceTop);
        const yBot = priceToY(m.priceBottom);
        const boxH = Math.max(4, yBot - yTop);
        const boxW = Math.max(12, x2 - x1);

        ctx.fillStyle = palette.fvgFill;
        ctx.fillRect(x1, yTop, boxW, boxH);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x1, yTop, boxW, boxH);
        ctx.clip();
        ctx.strokeStyle = palette.fvgStroke;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 1;
        for (let hx = x1 - boxH; hx < x1 + boxW + boxH; hx += 8) {
          ctx.beginPath();
          ctx.moveTo(hx, yTop + boxH);
          ctx.lineTo(hx + boxH, yTop);
          ctx.stroke();
        }
        ctx.restore();

        ctx.strokeStyle = palette.fvgStroke;
        ctx.lineWidth = 0.9;
        ctx.strokeRect(x1, yTop, boxW, boxH);

        addLabel(
          m.id,
          x1 + boxW * 0.5,
          yTop + boxH * 0.5,
          `FVG · ${timeframe}`,
          palette.fvgStroke,
          palette.fvgStroke,
          6,
          false
        );
      } else if (
        m.kind === 'BREAKER' &&
        m.priceTop !== undefined &&
        m.priceBottom !== undefined
      ) {
        const yTop = priceToY(m.priceTop);
        const yBot = priceToY(m.priceBottom);
        const boxH = Math.max(6, yBot - yTop);
        const boxW = Math.max(16, x2 - x1);
        const bColor =
          m.direction === 'bullish' ? palette.breakerBull : palette.breakerBear;

        ctx.save();
        ctx.fillStyle =
          m.direction === 'bullish'
            ? isDark
              ? 'rgba(65, 214, 176, 0.08)'
              : 'rgba(0, 131, 111, 0.07)'
            : isDark
            ? 'rgba(255, 132, 125, 0.08)'
            : 'rgba(199, 66, 70, 0.07)';
        ctx.fillRect(x1, yTop, boxW, boxH);
        ctx.strokeStyle = bColor;
        ctx.globalAlpha = 0.55;
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1;
        ctx.strokeRect(x1, yTop, boxW, boxH);
        ctx.restore();

        // Route Breaker label through collision resolver so FVG/candles never collide with it
        addLabel(
          m.id,
          x1 + boxW / 2,
          boxH >= 16 && boxW >= 74 ? yTop + boxH / 2 : yBot + 11,
          `Breaker · ${timeframe}`,
          bColor,
          bColor,
          7,
          false
        );
      }
    }

    // 3. Highlight Selected Point Source Candle Column
    if (layers.points && selectedPointId) {
      const activePt = visibleState.visiblePoints.find((p) => p.id === selectedPointId);
      if (activePt) {
        const tfIdx = map15mToTimeframeIndex(activePt.candle15mIndex, timeframe);
        if (tfIdx >= sliceRange.startIdx && tfIdx < sliceRange.endIdx) {
          const x = tfIdxToX(tfIdx);
          ctx.save();
          ctx.fillStyle =
            selectedPointId === 'P3' ? palette.goldSoft : palette.accentSoft;
          ctx.fillRect(x - stepX * 0.6, padTop, stepX * 1.2, plotH);
          ctx.restore();
        }
      }
    }

    // 4. Render Candlesticks (and reserve candle regions against label collisions)
    for (let i = 0; i < visibleCandles.length; i++) {
      const c = visibleCandles[i];
      const x = padLeft + i * stepX + stepX / 2;
      const isBull = c.close >= c.open;
      const yHigh = priceToY(c.high);
      const yLow = priceToY(c.low);
      const yOpen = priceToY(c.open);
      const yClose = priceToY(c.close);

      const bodyTop = Math.min(yOpen, yClose);
      const bodyH = Math.max(1.8, Math.abs(yClose - yOpen));
      const color = isBull ? palette.bullCandle : palette.bearCandle;

      const isPartialBar =
        visibleState.isPartialH1Candle && i === visibleCandles.length - 1;

      ctx.save();
      if (isPartialBar) {
        ctx.globalAlpha = 0.55;
      }

      // Fine wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(x, yHigh);
      ctx.lineTo(x, yLow);
      ctx.stroke();

      // Clean body (dashed outline if forming partial H1 bar)
      ctx.fillStyle = color;
      ctx.fillRect(x - candleW / 2, bodyTop, candleW, bodyH);
      if (isPartialBar) {
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = palette.gold;
        ctx.setLineDash([2, 2]);
        ctx.lineWidth = 1;
        ctx.strokeRect(x - candleW / 2 - 0.5, bodyTop - 0.5, candleW + 1, bodyH + 1);
      }
      ctx.restore();

      reservedZones.push({
        x: x - candleW / 2 - 2,
        y: yHigh - 2,
        width: candleW + 4,
        height: Math.max(6, yLow - yHigh + 4),
      });
    }

    // 5. Render Structural Lines & Signals
    for (const m of visibleState.visibleMarkings) {
      if (!layers[m.layer]) continue;

      const startTf = map15mToTimeframeIndex(m.start15mIndex, timeframe);
      const rawEndTf = m.extendsToReplayHead
        ? lastTfIdx
        : map15mToTimeframeIndex(m.end15mIndex ?? m.start15mIndex + 4, timeframe);
      const endTf = Math.min(lastTfIdx, Math.max(startTf + 1, rawEndTf));

      const x1 = tfIdxToX(startTf);
      const x2 = tfIdxToX(endTf);
      const y = priceToY(m.price);

      if (m.kind === 'QML') {
        ctx.save();
        ctx.strokeStyle = palette.qml;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.restore();
        addLabel(m.id, (x1 + x2) / 2, y - 12, 'QML', palette.qml, palette.qml, 7);
      } else if (m.kind === 'DOUBLE_TOP' || m.kind === 'DOUBLE_BOTTOM') {
        const isTop = m.kind === 'DOUBLE_TOP';
        const bracketY = isTop ? y - 6 : y + 6;
        ctx.save();
        ctx.strokeStyle = palette.doublePattern;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x1, bracketY);
        ctx.lineTo(x2, bracketY);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.restore();
        addLabel(
          m.id,
          (x1 + x2) / 2,
          isTop ? bracketY - 12 : bracketY + 12,
          isTop ? 'Double top' : 'Double btm',
          palette.doublePattern,
          palette.doublePattern,
          6
        );
      } else if (m.kind === 'SWEEP') {
        // Touch / probe event: dotted line + hollow diamond marker
        ctx.save();
        ctx.strokeStyle = palette.gold;
        ctx.globalAlpha = 0.78;
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = palette.surface;
        ctx.beginPath();
        ctx.moveTo(x2, y - 4);
        ctx.lineTo(x2 + 4, y);
        ctx.lineTo(x2, y + 4);
        ctx.lineTo(x2 - 4, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        addLabel(
          m.id,
          x1 + (x2 - x1) * 0.36,
          y - 10,
          'Touch · Sweep',
          palette.gold,
          palette.gold,
          8,
          false
        );
      } else if (m.kind === 'MSS') {
        ctx.save();
        ctx.strokeStyle = palette.mss;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.restore();
        addLabel(m.id, x1 + (x2 - x1) * 0.4, y + 12, 'Confirmed · MSS', palette.mss, palette.mss, 8);
      } else if (m.kind === 'BOS') {
        ctx.save();
        ctx.strokeStyle = palette.bos;
        ctx.setLineDash([5, 3]);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.restore();
        addLabel(m.id, (x1 + x2) / 2, y - 12, 'Confirmed · BOS', palette.bos, palette.bos, 7);
      } else if (m.kind === 'TP' || m.kind === 'SL') {
        const isTp = m.kind === 'TP';
        const lineColor = isTp ? palette.mint : palette.coral;
        ctx.save();
        ctx.strokeStyle = lineColor;
        ctx.globalAlpha = studentMode ? 0.55 : 0.9;
        ctx.setLineDash(isTp ? [6, 4] : [3, 4]);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(rightEdgeX, y);
        ctx.stroke();
        ctx.restore();
        addLabel(
          m.id,
          Math.min(rightEdgeX - 48, Math.max(x2 - 20, x1 + 48)),
          y + (isTp ? -12 : 12),
          `Sim ${m.kind} ${formatPrice(m.price)}`,
          lineColor,
          lineColor,
          9
        );
      } else if (m.kind === 'BUY' || m.kind === 'SELL') {
        const isBuy = m.kind === 'BUY';
        const sigColor = studentMode
          ? palette.textSecondary
          : isBuy
          ? palette.mint
          : palette.coral;
        const markerY = isBuy ? y + 12 : y - 12;

        // Simulated fill uses a distinct double-ring square marker so it never mimics confirmed structure points
        ctx.save();
        ctx.strokeStyle = sigColor;
        ctx.fillStyle = palette.surface;
        ctx.lineWidth = 1.3;
        ctx.fillRect(x1 - 4.5, markerY - 4.5, 9, 9);
        ctx.strokeRect(x1 - 4.5, markerY - 4.5, 9, 9);
        ctx.restore();

        addLabel(
          m.id,
          x1 + 36,
          isBuy ? markerY + 14 : markerY - 14,
          studentMode
            ? `Study · ${isBuy ? 'Bullish' : 'Bearish'} Fill`
            : `Sim · ${isBuy ? 'BUY' : 'SELL'}`,
          sigColor,
          sigColor,
          10
        );
      }
    }

    // Research Detail mode: Replay Cutoff Line + Entry/TP1 reference lines
    if (displayPreset === 'research') {
      const cutoffX = tfIdxToX(lastTfIdx);
      if (cutoffX >= padLeft && cutoffX <= rightEdgeX) {
        ctx.save();
        ctx.strokeStyle = palette.accentBlue;
        ctx.globalAlpha = 0.48;
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cutoffX, padTop + 14);
        ctx.lineTo(cutoffX, padTop + plotH);
        ctx.stroke();

        ctx.globalAlpha = 0.88;
        ctx.fillStyle = palette.accentBlue;
        ctx.font = `500 10px ${FONT_STACKS.mono}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillText(
          `replay cutoff ${visibleState.lisbonTime}`,
          Math.max(padLeft + 115, cutoffX - 6),
          padTop + 2
        );
        ctx.restore();
      }
    }

    // 6. Render P1, P2, P3 Pill Badges with Anchor Stems & Dots
    const computedPoints: Array<{ id: 'P1' | 'P2' | 'P3'; x: number; y: number }> = [];
    if (layers.points) {
      for (const pt of visibleState.visiblePoints) {
        const tfIdx = map15mToTimeframeIndex(pt.candle15mIndex, timeframe);
        if (tfIdx < sliceRange.startIdx || tfIdx >= sliceRange.endIdx) continue;
        const x = tfIdxToX(tfIdx);
        const yBase = priceToY(pt.price);
        const isAbove = pt.position === 'above';
        const rawBadgeY = isAbove ? yBase - 28 : yBase + 28;
        const yBadge = Math.max(
          padTop + 13,
          Math.min(padTop + plotH - 13, rawBadgeY)
        );
        const badgeW = 28;
        const badgeH = 20;

        computedPoints.push({ id: pt.id, x, y: yBadge });
        reservedZones.push({
          x: x - badgeW / 2 - 2,
          y: Math.min(yBase, yBadge) - 12,
          width: badgeW + 4,
          height: Math.abs(yBadge - yBase) + 24,
        });

        const isSelected = selectedPointId
          ? selectedPointId === pt.id
          : pt.id === 'P3';
        const borderCol = isSelected ? palette.gold : palette.accentBlueSolid;
        const textCol = isSelected ? palette.gold : palette.accentBlue;

        ctx.save();
        // Anchor stem
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = isSelected ? 1.3 : 1;
        ctx.beginPath();
        ctx.moveTo(x, yBase);
        ctx.lineTo(x, isAbove ? yBadge + badgeH / 2 : yBadge - badgeH / 2);
        ctx.stroke();

        // Anchor dot at candle extreme
        ctx.fillStyle = borderCol;
        ctx.beginPath();
        ctx.arc(x, yBase, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Rounded rectangle badge
        ctx.fillStyle = palette.pointBg;
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = isSelected ? 1.4 : 1.1;
        ctx.beginPath();
        ctx.roundRect(
          x - badgeW / 2,
          yBadge - badgeH / 2,
          badgeW,
          badgeH,
          5
        );
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = textCol;
        ctx.font = `600 10.5px ${FONT_STACKS.mono}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pt.id, x, yBadge + 0.5);
        ctx.restore();
      }
    }
    pointPositionsRef.current = computedPoints;

    // 7. Resolve & Draw Collision-Free Labels
    ctx.font = labelFont;
    const resolved = resolveLabelPositions(
      labelRequests.map((r) => ({
        id: r.id,
        x: r.x,
        y: r.y,
        width: Math.ceil(ctx.measureText(r.text).width) + (r.boxed ? 12 : 4),
        height: r.boxed ? 18 : 14,
        priority: r.priority,
      })),
      {
        minX: padLeft + 4,
        maxX: rightEdgeX - 4,
        minY: padTop + 4,
        maxY: padTop + plotH - 4,
      },
      reservedZones
    );

    const reqMap = new Map(labelRequests.map((r) => [r.id, r]));
    for (const pos of resolved) {
      if (pos.hidden) continue;
      const req = reqMap.get(pos.id);
      if (!req) continue;

      ctx.save();
      if (req.boxed) {
        ctx.fillStyle = req.bg;
        ctx.strokeStyle = req.borderColor;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.roundRect(pos.x, pos.y, pos.width, pos.height, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = req.color;
      ctx.font = labelFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(req.text, pos.x + pos.width / 2, pos.y + pos.height / 2 + 0.5);
      ctx.restore();
    }

    // 8. Current Replay Price Dotted Line
    if (lastCandle) {
      const yLast = priceToY(lastCandle.close);
      if (yLast >= padTop && yLast <= padTop + plotH) {
        ctx.save();
        ctx.strokeStyle =
          visibleState.changeFromStart >= 0 ? palette.mint : palette.coral;
        ctx.globalAlpha = 0.58;
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(padLeft, yLast);
        ctx.lineTo(rightEdgeX, yLast);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 8b. Hypothetical Scenario Projection Path (Visual Demo Only)
    if (showProjectedScenario && lastCandle && view.offsetFromEnd === 0) {
      const lookback = visibleCandles.slice(-4);
      const drift =
        lookback.length >= 2
          ? (lookback[lookback.length - 1].close - lookback[0].open) /
            lookback.length
          : 0;
      const stepDeltaPrice = Math.max(-2.2, Math.min(2.2, drift * 0.72));
      const xStart = tfIdxToX(lastTfIdx);
      const yStart = priceToY(lastCandle.close);
      const pts: Array<{ x: number; y: number }> = [{ x: xStart, y: yStart }];
      for (let step = 1; step <= 4; step++) {
        const px = tfIdxToX(lastTfIdx + step);
        const wave = step % 2 === 1 ? stepDeltaPrice * 0.6 : stepDeltaPrice * 1.15;
        const py = priceToY(lastCandle.close + wave * step * 0.55);
        pts.push({ x: Math.min(rightEdgeX - 8, px), y: Math.max(padTop + 8, Math.min(padTop + plotH - 8, py)) });
      }
      ctx.save();
      ctx.strokeStyle = palette.projected;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      pts.slice(1).forEach((pt, idx) => {
        ctx.fillStyle = palette.projected;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, idx === pts.length - 2 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      });

      const lastPt = pts[pts.length - 1];
      ctx.font = `500 9.5px ${FONT_STACKS.mono}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = palette.projected;
      ctx.fillText('Hypothetical', Math.min(rightEdgeX - 4, lastPt.x), Math.max(padTop + 14, lastPt.y - 6));
      ctx.restore();
    }

    // 8c. User Chart Drawings & Live Draft Preview
    const paneDrawings = drawings.filter((d) => d.studyId === studyId);
    for (const d of paneDrawings) {
      ctx.save();
      ctx.strokeStyle = d.color || palette.accentBlueSolid;
      ctx.fillStyle = d.color || palette.accentBlueSolid;
      ctx.lineWidth = 1.4;
      const y1 = priceToY(d.p1.price);
      const x1 = tfIdxToX(d.p1.tfIndex);

      if (d.tool === 'hline') {
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(padLeft, y1);
        ctx.lineTo(rightEdgeX, y1);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = `500 10px ${FONT_STACKS.mono}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(
          d.label ? `${d.label} · ${formatPrice(d.p1.price)}` : `LVL ${formatPrice(d.p1.price)}`,
          padLeft + 6,
          y1 - 3
        );
      } else if (d.tool === 'trendline' && d.p2) {
        const x2 = tfIdxToX(d.p2.tfIndex);
        const y2 = priceToY(d.p2.price);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x1, y1, 3, 0, Math.PI * 2);
        ctx.arc(x2, y2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.tool === 'zone' && d.p2) {
        const x2 = tfIdxToX(d.p2.tfIndex);
        const y2 = priceToY(d.p2.price);
        const rx = Math.min(x1, x2);
        const ry = Math.min(y1, y2);
        const rw = Math.max(8, Math.abs(x2 - x1));
        const rh = Math.max(6, Math.abs(y2 - y1));
        ctx.globalAlpha = 0.14;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.globalAlpha = 0.85;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(rx, ry, rw, rh);
      } else if (d.tool === 'text') {
        ctx.beginPath();
        ctx.arc(x1, y1, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = `600 10.5px ${FONT_STACKS.sans}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.label || 'Note', x1 + 7, y1);
      }
      ctx.restore();
    }

    if (
      draftDrawingPoint &&
      hoverPos &&
      (activeTool === 'trendline' || activeTool === 'zone')
    ) {
      const x1 = tfIdxToX(draftDrawingPoint.tfIndex);
      const y1 = priceToY(draftDrawingPoint.price);
      const x2 = hoverPos.x;
      const y2 = hoverPos.y;
      ctx.save();
      ctx.strokeStyle = palette.gold;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.2;
      if (activeTool === 'trendline') {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      } else {
        ctx.strokeRect(
          Math.min(x1, x2),
          Math.min(y1, y2),
          Math.abs(x2 - x1),
          Math.abs(y2 - y1)
        );
      }
      ctx.restore();
    }

    // 9. Hover Crosshair
    if (
      showCrosshair &&
      hoverPos &&
      hoverPos.x >= padLeft &&
      hoverPos.x <= rightEdgeX &&
      hoverPos.y >= padTop &&
      hoverPos.y <= padTop + plotH
    ) {
      ctx.save();
      ctx.strokeStyle = palette.crosshair;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hoverPos.x, padTop);
      ctx.lineTo(hoverPos.x, padTop + plotH);
      ctx.moveTo(padLeft, hoverPos.y);
      ctx.lineTo(rightEdgeX, hoverPos.y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // unclip plot area

    void xToTfIdx;

    // Right Price Axis Pill (Current Replay Price)
    if (lastCandle) {
      const yLast = Math.max(
        padTop + 10,
        Math.min(padTop + plotH - 10, priceToY(lastCandle.close))
      );
      const pillColor =
        visibleState.changeFromStart >= 0 ? palette.mint : palette.coral;
      ctx.save();
      ctx.fillStyle = pillColor;
      ctx.beginPath();
      ctx.roundRect(rightEdgeX + 4, yLast - 10, padRight - 10, 20, 4);
      ctx.fill();
      ctx.fillStyle = isDark ? '#060F20' : '#FFFFFF';
      ctx.font = `600 10.5px ${FONT_STACKS.mono}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        formatPrice(lastCandle.close),
        rightEdgeX + 4 + (padRight - 10) / 2,
        yLast + 0.5
      );
      ctx.restore();
    }

    // Hover Y-Axis Price Pill
    if (
      showCrosshair &&
      hoverPos &&
      hoverPos.y >= padTop &&
      hoverPos.y <= padTop + plotH
    ) {
      const hp = yToPrice(hoverPos.y);
      ctx.save();
      ctx.fillStyle = palette.surfaceElevated;
      ctx.strokeStyle = palette.borderStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(rightEdgeX + 4, hoverPos.y - 9, padRight - 10, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = palette.text;
      ctx.font = `500 10px ${FONT_STACKS.mono}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        formatPrice(hp),
        rightEdgeX + 4 + (padRight - 10) / 2,
        hoverPos.y + 0.5
      );
      ctx.restore();
    }

    ctx.restore();
  }, [
    size,
    candles,
    sliceRange,
    rightAirBars,
    theme,
    layers,
    showGrid,
    showCrosshair,
    hoverPos,
    visibleState,
    simulatedSetup,
    displayPreset,
    timeframe,
    selectedPointId,
    drawings,
    draftDrawingPoint,
    activeTool,
    showProjectedScenario,
    studyId,
    compactPane,
  ]);

  const coordsToChartPoint = (x: number, y: number): ChartDrawingPoint | null => {
    if (candles.length === 0) return null;
    const padLeft = compactPane ? 10 : 14;
    const padRight = compactPane ? 66 : 76;
    const padTop = compactPane ? 16 : 22;
    const padBottom = compactPane ? 24 : 30;
    const plotW = Math.max(100, size.width - padLeft - padRight);
    const plotH = Math.max(100, size.height - padTop - padBottom);
    const visibleCandles = candles.slice(sliceRange.startIdx, sliceRange.endIdx);
    if (visibleCandles.length === 0) return null;

    let minP = Infinity;
    let maxP = -Infinity;
    for (const c of visibleCandles) {
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
    }
    if (layers.tpSl) {
      for (const m of visibleState.visibleMarkings) {
        if (m.kind === 'TP' || m.kind === 'SL') {
          if (m.price < minP) minP = m.price;
          if (m.price > maxP) maxP = m.price;
        }
      }
      if (displayPreset === 'research' && visibleState.setupVisible) {
        minP = Math.min(minP, simulatedSetup.tp1, simulatedSetup.stopLoss);
        maxP = Math.max(maxP, simulatedSetup.tp1, simulatedSetup.stopLoss);
      }
    }
    const rawSpan = Math.max(4, maxP - minP);
    minP -= rawSpan * 0.14;
    maxP += rawSpan * 0.16;
    const span = maxP - minP;
    const price = Number((maxP - ((y - padTop) / plotH) * span).toFixed(2));
    const totalSlots = Math.max(visibleCandles.length + rightAirBars, 16);
    const stepX = plotW / totalSlots;
    const tfIndex = Math.round(
      sliceRange.startIdx + (x - padLeft - stepX / 2) / stepX
    );
    return { tfIndex: Math.max(0, tfIndex), price };
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 4 : -4;
    setView((prev) => ({
      ...prev,
      barsVisible: Math.max(12, Math.min(96, prev.barsVisible + delta)),
    }));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startOffset: view.offsetFromEnd,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setHoverPos({ x, y });

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 4) {
        dragRef.current.moved = true;
      }
      const plotW = Math.max(120, size.width - 90);
      const barPx = plotW / Math.max(12, view.barsVisible);
      const deltaBars = Math.round(dx / Math.max(4, barPx));
      const maxOffset = Math.max(
        0,
        candles.length - Math.min(view.barsVisible, candles.length)
      );
      setView((prev) => ({
        ...prev,
        offsetFromEnd: Math.max(
          0,
          Math.min(maxOffset, dragRef.current.startOffset + deltaBars)
        ),
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasClick = !dragRef.current.moved;
    dragRef.current.active = false;
    if (wasClick) {
      if (onFocusPane) onFocusPane();
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (activeTool !== 'cursor' && onAddDrawing && !compactPane) {
        const pt = coordsToChartPoint(x, y);
        if (pt) {
          const palette = THEME_PALETTES[theme];
          if (activeTool === 'hline' || activeTool === 'text') {
            onAddDrawing({
              studyId,
              timeframe,
              tool: activeTool,
              p1: pt,
              label:
                activeTool === 'text'
                  ? `Note ${formatPrice(pt.price)}`
                  : undefined,
              color:
                activeTool === 'text' ? palette.gold : palette.accentBlueSolid,
            });
            onSelectTool?.('cursor');
            return;
          }
          if (!draftDrawingPoint) {
            setDraftDrawingPoint(pt);
            return;
          }
          onAddDrawing({
            studyId,
            timeframe,
            tool: activeTool,
            p1: draftDrawingPoint,
            p2: pt,
            color:
              activeTool === 'zone' ? palette.gold : palette.accentBlueSolid,
          });
          setDraftDrawingPoint(null);
          onSelectTool?.('cursor');
          return;
        }
      }

      if (onQuickChartMark) {
        const pt = coordsToChartPoint(x, y);
        if (pt) {
          onQuickChartMark(pt);
          return;
        }
      }

      for (const pt of pointPositionsRef.current) {
        if (Math.abs(x - pt.x) <= 18 && Math.abs(y - pt.y) <= 16) {
          onSelectPoint(pt.id);
          break;
        }
      }
    }
  };

  const isPositive = visibleState.changeFromStart >= 0;
  const deltaSign = isPositive ? '+' : '';
  const isCustomZoom =
    view.offsetFromEnd > 0 ||
    view.barsVisible !== (timeframe === 'H1' ? 24 : 64);

  return (
    <section
      aria-label={paneTitle ?? 'XAUUSD Interactive Candlestick Chart'}
      className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-[var(--zeela-surface)] shadow-[var(--zeela-shadow)] ${
        compactPane && isFocusedPane
          ? 'border-[var(--zeela-accent)]'
          : 'border-[var(--zeela-border)]'
      }`}
    >
      {/* Consolidated Plot Header */}
      <div
        className={`flex flex-col gap-1 px-4 sm:px-5 ${
          compactPane ? 'pt-2.5 pb-1' : 'pt-2.5 pb-1.5 sm:pt-3'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
          {/* Left: XAUUSD Badge + Name */}
          <div className="flex min-w-0 items-center gap-2 overflow-hidden">
            <span
              aria-hidden="true"
              className="inline-flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full border border-[var(--zeela-gold)]/35 bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]"
            >
              <svg
                viewBox="0 0 20 20"
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M5 13h10l-1.2-3.5H6.2L5 13zm1.8-5h6.4L12.1 5H7.9L6.8 8zM3.5 16h13l-1-2.2H4.5L3.5 16z" />
              </svg>
            </span>
            <div className="flex min-w-0 items-baseline gap-2 overflow-hidden">
              <span className="truncate text-[12.5px] sm:text-[13px] font-bold tracking-wide text-[var(--zeela-text)]">
                {paneTitle ?? 'XAUUSD'}
              </span>
              {!compactPane && chartLayout === '1' && (
                <span className="hidden sm:inline truncate text-[12px] text-[var(--zeela-text-secondary)]">
                  {studyLabel ?? 'Gold / US Dollar'}
                </span>
              )}
              {visibleState.isPartialH1Candle && (
                <span
                  data-testid="partial-h1-badge"
                  className="font-mono-tabular text-[11px] text-[var(--zeela-gold)] whitespace-nowrap shrink-0"
                >
                  · H1 forming (partial — not a confirmed close)
                </span>
              )}
            </div>
          </div>

          {/* Right: Multi-Chart Layout Switch + Timeframe Switch + Plot Controls */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {!compactPane && onSelectChartLayout && (
              <div
                role="group"
                aria-label="Multi-Chart Layout"
                className="hidden md:inline-flex items-center rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/70 p-0.5 mr-1"
              >
                {(
                  [
                    { id: '1', label: 'Single chart layout', icon: Square },
                    { id: '2', label: 'Dual chart layout', icon: Columns2 },
                    { id: '4', label: 'Four-chart grid layout', icon: Grid2x2 },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = chartLayout === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectChartLayout(item.id)}
                      title={item.label}
                      aria-label={item.label}
                      aria-pressed={active}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                        active
                          ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                          : 'text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>
            )}

            <div
              role="group"
              aria-label="Chart Timeframe"
              className="inline-flex items-center rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/70 p-0.5"
            >
              {(['H1', '15m'] as const).map((tf) => {
                const active = timeframe === tf;
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => onSelectTimeframe(tf)}
                    aria-pressed={active}
                    className={`min-h-[26px] rounded-md px-2 py-0.5 font-mono-tabular text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                      active
                        ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] border border-[var(--zeela-accent)]/40'
                        : 'text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)] border border-transparent'
                    }`}
                  >
                    {tf === 'H1' ? '1H' : '15m'}
                  </button>
                );
              })}
            </div>

            {!compactPane && (
              <>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-4 w-px bg-[var(--zeela-border)] mx-0.5"
                />

                <button
                  type="button"
                  onClick={() =>
                    setView((p) => ({
                      ...p,
                      barsVisible: Math.max(12, p.barsVisible - 10),
                    }))
                  }
                  title="Zoom in chart"
                  aria-label="Zoom In Chart"
                  className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>

                {isCustomZoom && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setView((p) => ({
                          ...p,
                          barsVisible: Math.min(96, p.barsVisible + 10),
                        }))
                      }
                      title="Zoom out chart"
                      aria-label="Zoom Out Chart"
                      className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
                    >
                      <ZoomOut className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setView({
                          barsVisible: timeframe === 'H1' ? 24 : 64,
                          offsetFromEnd: 0,
                        })
                      }
                      title="Reset zoom and pan"
                      aria-label="Reset Chart Zoom"
                      className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onToggleLayers}
                  aria-expanded={showLayers}
                  title="Chart display presets & layers"
                  aria-label="Toggle Display Presets and Layers"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                    showLayers
                      ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                      : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                  }`}
                >
                  <Layers className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onToggleBookmark}
                  aria-pressed={isBookmarked}
                  title={isBookmarked ? 'Remove bookmark' : 'Bookmark study'}
                  aria-label={isBookmarked ? 'Remove Study Bookmark' : 'Bookmark Study'}
                  className={`hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                    isBookmarked
                      ? 'bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                      : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
                  />
                </button>

                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  title={isFullscreen ? 'Exit focus mode (Esc)' : 'Focus mode'}
                  aria-label={
                    isFullscreen ? 'Exit Fullscreen Chart' : 'Enter Fullscreen Chart'
                  }
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                    isFullscreen
                      ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                      : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                  }`}
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quote Row: Prominent Replay Price + Since Start Delta + Hovered Bar OHLC */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span
              data-testid={compactPane ? undefined : 'replay-quote-price'}
              className={`font-mono-tabular font-semibold tracking-tight text-[var(--zeela-text)] leading-none ${
                compactPane ? 'text-[18px]' : 'text-[22px] sm:text-[25px]'
              }`}
            >
              {formatPrice(visibleState.currentCandle.close)}
            </span>
            <span
              className="font-mono-tabular text-[11.5px] font-medium"
              style={{
                color: isPositive
                  ? 'var(--zeela-mint)'
                  : 'var(--zeela-coral)',
              }}
            >
              {deltaSign}
              {visibleState.changeFromStart.toFixed(2)} ({deltaSign}
              {visibleState.changeFromStartPct.toFixed(2)}%)
            </span>
            {!compactPane && (
              <span className="text-[11.5px] text-[var(--zeela-text-secondary)]">
                Since start
              </span>
            )}
          </div>

          {!compactPane && activeTool !== 'cursor' && (
            <span className="font-mono-tabular text-[11px] font-medium text-[var(--zeela-gold)]">
              {activeTool === 'hline'
                ? 'Click chart to place Price Level'
                : activeTool === 'text'
                ? 'Click chart to pin Text Tag'
                : draftDrawingPoint
                ? 'Click second point to finish'
                : `Click first point for ${activeTool}`}
            </span>
          )}

          {!compactPane && hoveredCandle && activeTool === 'cursor' && (
            <div
              data-testid="hovered-candle-ohlc"
              className="hidden md:flex items-center gap-2 rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/65 px-2.5 py-0.5 font-mono-tabular text-[11px] text-[var(--zeela-text-secondary)]"
            >
              <span className="text-[var(--zeela-text-muted)]">
                Bar {formatLisbonShortTime(hoveredCandle.timestampMs)}
              </span>
              <span>O {formatPrice(hoveredCandle.open)}</span>
              <span>H {formatPrice(hoveredCandle.high)}</span>
              <span>L {formatPrice(hoveredCandle.low)}</span>
              <span
                className="font-semibold"
                style={{
                  color:
                    hoveredCandle.close >= hoveredCandle.open
                      ? 'var(--zeela-mint)'
                      : 'var(--zeela-coral)',
                }}
              >
                C {formatPrice(hoveredCandle.close)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Left Compact Drawing Rail + Flexible Canvas Viewport */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!compactPane && onSelectTool && onToggleProjectedScenario && onClearDrawings && (
          <ChartDrawingToolbar
            activeTool={activeTool}
            onSelectTool={onSelectTool}
            showProjectedScenario={showProjectedScenario}
            onToggleProjectedScenario={onToggleProjectedScenario}
            drawingCount={drawings.filter((d) => d.studyId === studyId).length}
            onClearDrawings={onClearDrawings}
            orientation="vertical"
          />
        )}

        <div
          ref={containerRef}
          className={`relative flex-1 w-full ${
            compactPane ? 'min-h-[180px]' : 'min-h-[240px]'
          }`}
        >
          <canvas
            ref={canvasRef}
            data-testid={compactPane ? undefined : 'zeela-chart-canvas'}
            aria-label={`Interactive XAUUSD ${timeframe} candlestick chart for ${studyCode}`}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              dragRef.current.active = false;
              setHoverPos(null);
            }}
            className="block h-full w-full cursor-crosshair touch-none"
          />
        </div>
      </div>

      {/* Mobile Horizontal Drawing Strip */}
      {!compactPane && onSelectTool && onToggleProjectedScenario && onClearDrawings && (
        <ChartDrawingToolbar
          activeTool={activeTool}
          onSelectTool={onSelectTool}
          showProjectedScenario={showProjectedScenario}
          onToggleProjectedScenario={onToggleProjectedScenario}
          drawingCount={drawings.filter((d) => d.studyId === studyId).length}
          onClearDrawings={onClearDrawings}
          orientation="horizontal"
        />
      )}

      {/* Pinned Bottom Replay Transport Dock (shown on primary chart) */}
      {!compactPane && (
        <div
          role="region"
          aria-label="Market Replay Controls"
          className="flex items-center gap-2.5 sm:gap-3.5 border-t border-[var(--zeela-border)] px-3.5 py-2 sm:px-5"
        >
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => onChangeReplayIndex(REPLAY_MIN_INDEX)}
            title="Reset replay to first candle"
            aria-label="Reset Replay to Start"
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeReplayIndex(
                Math.max(REPLAY_MIN_INDEX, replay15mIndex - stepDelta)
              )
            }
            title="Step back (Left Arrow)"
            aria-label="Step Backward"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            title={isPlaying ? 'Pause replay (Space)' : 'Play replay (Space)'}
            aria-label={isPlaying ? 'Pause Replay' : 'Play Replay'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--zeela-accent)] text-white dark:text-[#060F20] shadow-sm transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current translate-x-[1px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              const cap =
                maxAllowed15mIndex !== undefined
                  ? Math.min(max15mIndex, maxAllowed15mIndex)
                  : max15mIndex;
              onChangeReplayIndex(Math.min(cap, replay15mIndex + stepDelta));
            }}
            title="Step forward (Right Arrow)"
            aria-label="Step Forward"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <label htmlFor="replay-timeline" className="sr-only">
            Replay Timeline Position
          </label>
          <input
            id="replay-timeline"
            type="range"
            min={REPLAY_MIN_INDEX}
            max={
              maxAllowed15mIndex !== undefined
                ? Math.min(max15mIndex, maxAllowed15mIndex)
                : max15mIndex
            }
            value={Math.min(
              replay15mIndex,
              maxAllowed15mIndex !== undefined ? maxAllowed15mIndex : max15mIndex
            )}
            onChange={(e) => onChangeReplayIndex(Number(e.target.value))}
            className="zeela-scrubber w-full"
          />
          {cutoffNotice && (
            <span className="hidden xl:inline font-mono-tabular text-[10.5px] text-[var(--zeela-gold)] whitespace-nowrap shrink-0">
              {cutoffNotice}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span
            data-testid="replay-candle-counter"
            className="font-mono-tabular text-[12px] text-[var(--zeela-text-secondary)] whitespace-nowrap"
          >
            <strong className="font-semibold text-[var(--zeela-text)]">
              {replay15mIndex + 1}
            </strong>{' '}
            /{' '}
            {maxAllowed15mIndex !== undefined
              ? `${Math.min(max15mIndex, maxAllowed15mIndex) + 1} cutoff`
              : max15mIndex + 1}
          </span>

          <button
            type="button"
            onClick={onCycleReplaySpeed}
            title="Replay playback speed (click to cycle 1x / 2x / 4x)"
            aria-label={`Replay speed ${replaySpeed}x, click to change`}
            className="inline-flex h-7 min-w-[34px] items-center justify-center rounded-md border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/70 px-2 font-mono-tabular text-[11.5px] font-medium text-[var(--zeela-text)] transition-colors hover:border-[var(--zeela-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
          >
            {replaySpeed}x
          </button>
        </div>
      </div>
      )}
    </section>
  );
};
