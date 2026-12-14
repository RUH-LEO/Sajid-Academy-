import React from 'react';
import {
  Minus,
  MousePointer2,
  Spline,
  SquareDashed,
  Trash2,
  TrendingUp,
  Type,
} from 'lucide-react';
import { DrawingTool } from '../types/zeela';

interface ChartDrawingToolbarProps {
  activeTool: DrawingTool;
  onSelectTool: (tool: DrawingTool) => void;
  showProjectedScenario: boolean;
  onToggleProjectedScenario: () => void;
  drawingCount: number;
  onClearDrawings: () => void;
  orientation?: 'vertical' | 'horizontal';
}

const TOOLS: Array<{
  id: DrawingTool;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'cursor', label: 'Crosshair', hint: 'Inspect candles & click P1–P3', icon: MousePointer2 },
  { id: 'trendline', label: 'Trendline', hint: 'Click 2 chart points', icon: TrendingUp },
  { id: 'hline', label: 'Price Level', hint: 'Click to mark horizontal level', icon: Minus },
  { id: 'zone', label: 'Study Zone', hint: 'Click 2 corners for shaded box', icon: SquareDashed },
  { id: 'text', label: 'Text Tag', hint: 'Click chart to drop note pin', icon: Type },
];

export const ChartDrawingToolbar: React.FC<ChartDrawingToolbarProps> = ({
  activeTool,
  onSelectTool,
  showProjectedScenario,
  onToggleProjectedScenario,
  drawingCount,
  onClearDrawings,
  orientation = 'vertical',
}) => {
  const isVertical = orientation === 'vertical';

  return (
    <div
      role="toolbar"
      aria-label="Chart Drawing and Scenario Tools"
      className={
        isVertical
          ? 'hidden sm:flex w-[40px] shrink-0 flex-col items-center justify-between border-r border-[var(--zeela-border)] bg-[var(--zeela-surface)] py-2 px-1'
          : 'flex sm:hidden items-center justify-between gap-1 border-t border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-2.5 py-1.5 overflow-x-auto'
      }
    >
      <div
        className={
          isVertical ? 'flex flex-col items-center gap-1' : 'flex items-center gap-1'
        }
      >
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onSelectTool(tool.id)}
              title={`${tool.label} — ${tool.hint}`}
              aria-label={tool.label}
              aria-pressed={active}
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                active
                  ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                  : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
              }`}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}

        <span
          aria-hidden="true"
          className={
            isVertical
              ? 'my-1 h-px w-5 bg-[var(--zeela-border)]'
              : 'mx-1 h-4 w-px bg-[var(--zeela-border)]'
          }
        />

        <button
          type="button"
          onClick={onToggleProjectedScenario}
          title="Toggle hypothetical scenario projection curve (visual demo)"
          aria-label="Toggle Projected Scenario Path"
          aria-pressed={showProjectedScenario}
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
            showProjectedScenario
              ? 'bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
              : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
          }`}
        >
          <Spline className="h-4 w-4" />
        </button>
      </div>

      {drawingCount > 0 && (
        <button
          type="button"
          onClick={onClearDrawings}
          title={`Clear ${drawingCount} drawing${drawingCount === 1 ? '' : 's'}`}
          aria-label="Clear All Chart Drawings"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--zeela-text-muted)] transition-colors hover:bg-[var(--zeela-coral)]/12 hover:text-[var(--zeela-coral)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};
