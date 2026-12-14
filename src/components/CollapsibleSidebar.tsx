import React from 'react';
import {
  Activity,
  Award,
  BookOpen,
  CalendarClock,
  CandlestickChart,
  ClipboardCheck,
  Columns2,
  FileEdit,
  GraduationCap,
  Grid2x2,
  Home,
  LayoutList,
  Library,
  NotebookPen,
  Palette,
  PanelBottom,
  ShieldCheck,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import {
  AcademyRole,
  AppView,
  ChartLayoutMode,
  InspectorTab,
} from '../types/zeela';

interface CollapsibleSidebarProps {
  collapsed: boolean;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  activeRole: AcademyRole;
  appMode: 'demo' | 'pilot';
  pilotStatusLabel?: string;
  chartLayout: ChartLayoutMode;
  onSelectChartLayout: (layout: ChartLayoutMode) => void;
  activeInspectorTab: InspectorTab;
  showInspector: boolean;
  onOpenInspectorTab: (tab: InspectorTab) => void;
  activityOpen: boolean;
  onToggleActivityDrawer: () => void;
}

const ACADEMY_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'academy-home', label: 'Student Home', icon: Home },
  { id: 'courses', label: 'Course Library', icon: GraduationCap },
  { id: 'lesson', label: 'Lesson & Replay', icon: BookOpen },
  { id: 'practice', label: 'Blind Practice', icon: ClipboardCheck },
  { id: 'progress', label: 'Progress', icon: Award },
  { id: 'classroom', label: 'Live Classroom', icon: CalendarClock },
  { id: 'studio', label: 'Teacher Studio', icon: FileEdit },
  { id: 'admin', label: 'Admin & Roles', icon: ShieldCheck },
];

const ZEELA_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'workspace', label: 'Replay Workspace', icon: CandlestickChart },
  { id: 'library', label: 'Study Library', icon: Library },
  { id: 'rulebook', label: 'Sample Rulebook', icon: BookOpen },
  { id: 'journal', label: 'Journal', icon: NotebookPen },
  { id: 'design-system', label: 'Design Kit', icon: Palette },
  { id: 'settings', label: 'Preferences', icon: SlidersHorizontal },
];

export const CollapsibleSidebar: React.FC<CollapsibleSidebarProps> = ({
  collapsed,
  activeView,
  onSelectView,
  activeRole,
  appMode,
  pilotStatusLabel,
  chartLayout,
  onSelectChartLayout,
  activeInspectorTab,
  showInspector,
  onOpenInspectorTab,
  activityOpen,
  onToggleActivityDrawer,
}) => {
  return (
    <aside
      aria-label="Workspace Navigation Sidebar"
      className={`hidden lg:flex shrink-0 flex-col justify-between border-r border-[var(--zeela-border)] bg-[var(--zeela-surface)]/80 py-3 transition-[width] duration-200 ${
        collapsed ? 'w-[54px] px-1.5' : 'w-[218px] px-3'
      }`}
    >
      <div className="flex flex-col gap-4">
        {/* Sajid Academy Views */}
        <nav aria-label="Academy Views" className="flex flex-col gap-1">
          {!collapsed && (
            <div className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-gold)]">
              Sajid Academy
            </div>
          )}
          {ACADEMY_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`flex h-8.5 items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                } ${
                  active
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] font-semibold'
                    : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && (
                  <span className="truncate text-[12.5px]">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ZEELA Tools */}
        <nav
          aria-label="ZEELA Tools"
          className="flex flex-col gap-1 border-t border-[var(--zeela-border)] pt-3"
        >
          {!collapsed && (
            <div className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-muted)]">
              ZEELA Tools
            </div>
          )}
          {ZEELA_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`flex h-8.5 items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                } ${
                  active
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] font-semibold'
                    : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && (
                  <span className="truncate text-[12.5px]">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Workspace Controls (Chart Grid + Panels) */}
        {activeView === 'workspace' && (
          <div className="flex flex-col gap-1 border-t border-[var(--zeela-border)] pt-3">
            {!collapsed && (
              <div className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-muted)]">
                Chart Grid
              </div>
            )}
            {(
              [
                { id: '1', label: 'Single Chart', icon: Square },
                { id: '2', label: 'Dual Split', icon: Columns2 },
                { id: '4', label: 'Four-Chart Grid', icon: Grid2x2 },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = chartLayout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectChartLayout(opt.id)}
                  title={opt.label}
                  aria-label={opt.label}
                  aria-pressed={active}
                  className={`flex h-8.5 items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                    collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                  } ${
                    active
                      ? 'bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)] font-semibold'
                      : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && (
                    <span className="truncate text-[12px]">{opt.label}</span>
                  )}
                </button>
              );
            })}

            <div className="mt-2 border-t border-[var(--zeela-border)] pt-3 flex flex-col gap-1">
              {!collapsed && (
                <div className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--zeela-text-muted)]">
                  Panels
                </div>
              )}
              <button
                type="button"
                onClick={() => onOpenInspectorTab('watchlist')}
                title="Watchlist & Studies"
                aria-label="Open Watchlist Panel"
                aria-pressed={showInspector && activeInspectorTab === 'watchlist'}
                className={`flex h-8.5 items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                } ${
                  showInspector && activeInspectorTab === 'watchlist'
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] font-semibold'
                    : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                }`}
              >
                <LayoutList className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate text-[12px]">Watchlist</span>}
              </button>

              <button
                type="button"
                onClick={() => onOpenInspectorTab('overview')}
                title="Market Overview"
                aria-label="Open Market Overview Panel"
                aria-pressed={showInspector && activeInspectorTab === 'overview'}
                className={`flex h-8.5 items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                } ${
                  showInspector && activeInspectorTab === 'overview'
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] font-semibold'
                    : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                }`}
              >
                <Activity className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate text-[12px]">Overview</span>}
              </button>

              <button
                type="button"
                onClick={onToggleActivityDrawer}
                title="Toggle Activity Drawer"
                aria-label="Toggle Bottom Activity Drawer"
                aria-pressed={activityOpen}
                className={`flex h-8.5 items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                } ${
                  activityOpen
                    ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] font-semibold'
                    : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
                }`}
              >
                <PanelBottom className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate text-[12px]">Activity Drawer</span>}
              </button>
            </div>
          </div>
        )}
      </div>

      {!collapsed && (
        <div className="mt-4 rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/55 p-2.5 text-[11px] text-[var(--zeela-text-secondary)]">
          {appMode === 'pilot' ? (
            <>
              <div className="font-semibold text-[var(--zeela-mint)]">
                {pilotStatusLabel || 'Pilot (Server RBAC)'}
              </div>
              <div className="mt-0.5 leading-snug text-[var(--zeela-text-muted)]">
                Server sessions · Offline Demo isolated
              </div>
            </>
          ) : (
            <>
              <div className="font-semibold text-[var(--zeela-text)]">
                Role: {activeRole.toUpperCase()} (Demo)
              </div>
              <div className="mt-0.5 leading-snug text-[var(--zeela-text-muted)]">
                Offline preview · No network sync
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
};
