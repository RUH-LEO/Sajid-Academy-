import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarClock,
  CandlestickChart,
  Check,
  CheckCheck,
  ChevronDown,
  GraduationCap,
  Home,
  Layers,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
  UserCheck,
} from 'lucide-react';
import {
  AcademyRole,
  AppNotification,
  AppView,
  ThemeMode,
} from '../types/zeela';
import { THEME_META_LIST } from '../styles/tokens';
import { ZeelaEmblem } from './ZeelaEmblem';

interface PanoramicHeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  theme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  brandName: string;
  activeRole: AcademyRole;
  appMode: 'demo' | 'pilot';
  onChangeAppMode: (mode: 'demo' | 'pilot') => void;
  pilotConfigured: boolean;
  pilotUserLabel?: string | null;
  onPilotLogout?: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onDismissNotification: (id: string) => void;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'academy-home', label: 'Home', icon: Home },
  { id: 'courses', label: 'Courses', icon: GraduationCap },
  { id: 'lesson', label: 'Lesson', icon: BookOpen },
  { id: 'classroom', label: 'Classroom', icon: CalendarClock },
  { id: 'workspace', label: 'Replay', icon: CandlestickChart },
];

export const PanoramicHeader: React.FC<PanoramicHeaderProps> = ({
  activeView,
  onSelectView,
  theme,
  onSelectTheme,
  brandName,
  activeRole,
  appMode,
  onChangeAppMode,
  pilotConfigured,
  pilotUserLabel,
  onPilotLogout,
  sidebarCollapsed,
  onToggleSidebar,
  notifications,
  onMarkAllRead,
  onDismissNotification,
}) => {
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeThemeMeta =
    THEME_META_LIST.find((t) => t.id === theme) ?? THEME_META_LIST[0];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        themeMenuRef.current &&
        !themeMenuRef.current.contains(e.target as Node)
      ) {
        setThemeMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setThemeMenuOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const isSettingsActive = activeView === 'settings';

  return (
    <header className="relative z-30 h-[56px] border-b border-[var(--zeela-border)] bg-[var(--zeela-surface)]/92 backdrop-blur-md">
      <div className="flex h-full w-full items-center justify-between gap-2 sm:gap-3 px-2.5 sm:px-5 lg:px-6">
        {/* Left: Desktop Sidebar Toggle + Brand + Demo / Pilot Boundary Switch */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={
              sidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'
            }
            aria-expanded={!sidebarCollapsed}
            title={
              sidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'
            }
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--zeela-text-secondary)] transition-colors hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectView('academy-home')}
            className="flex min-w-0 sm:shrink-0 items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)]"
            aria-label={`${brandName} Home`}
          >
            <ZeelaEmblem className="h-[20px] w-[20px] sm:h-[26px] sm:w-[26px] md:h-7 md:w-7 shrink-0 text-[var(--zeela-gold)] transition-colors duration-200" />
            <span className="truncate font-editorial text-[12.5px] sm:text-[16px] lg:text-[17px] font-medium tracking-[0.04em] sm:tracking-[0.08em] xl:tracking-[0.11em] text-[var(--zeela-text)]">
              {brandName}
            </span>
          </button>

          <div
            role="group"
            aria-label="Workspace Environment Mode"
            className="inline-flex items-center rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/70 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeAppMode('demo')}
              aria-pressed={appMode === 'demo'}
              title="Offline Demo using synthetic fixtures only"
              className={`rounded-md px-1.5 sm:px-2 py-0.5 font-mono-tabular text-[9px] sm:text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                appMode === 'demo'
                  ? 'bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)] border border-[var(--zeela-gold)]/45'
                  : 'text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]'
              }`}
            >
              <span className="sm:hidden">Demo · Sample</span>
              <span className="hidden sm:inline">Demo · Sample data</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeAppMode('pilot')}
              aria-pressed={appMode === 'pilot'}
              title="Server-backed Invite-Only Pilot (isolated from offline Demo)"
              className={`rounded-md px-1.5 sm:px-2 py-0.5 font-mono-tabular text-[9px] sm:text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                appMode === 'pilot'
                  ? pilotConfigured
                    ? 'bg-[var(--zeela-mint)]/15 text-[var(--zeela-mint)] border border-[var(--zeela-mint)]/45'
                    : 'bg-[var(--zeela-coral)]/15 text-[var(--zeela-coral)] border border-[var(--zeela-coral)]/45'
                  : 'text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]'
              }`}
            >
              Pilot
            </button>
          </div>
        </div>

        {/* Center: Primary Desktop & Tablet Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex h-full items-center gap-2.5 lg:gap-4 text-[12.5px] lg:text-[13px] font-medium shrink-0"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative inline-flex h-full items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                  isActive
                    ? 'text-[var(--zeela-text)] font-semibold'
                    : 'text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive
                      ? 'text-[var(--zeela-accent)]'
                      : 'text-[var(--zeela-text-muted)]'
                  }`}
                />
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-t-full bg-[var(--zeela-accent)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Role/Pilot Status, Live locked indicator, Notifications, Theme Switcher, Preferences */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {appMode === 'demo' ? (
            <button
              type="button"
              onClick={() => onSelectView('admin')}
              title="Switch UI preview role (Student / Teacher / Admin)"
              className={`hidden xl:inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono-tabular text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'admin'
                  ? 'border-[var(--zeela-accent)] bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                  : 'border-[var(--zeela-border)] text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)]'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Role: {activeRole}</span>
            </button>
          ) : (
            <div className="hidden xl:inline-flex items-center gap-1.5">
              <span className="inline-flex h-8 max-w-[210px] items-center gap-1.5 rounded-lg border border-[var(--zeela-border)] px-2 font-mono-tabular text-[11px] font-semibold text-[var(--zeela-text)] whitespace-nowrap shrink-0">
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-[var(--zeela-mint)]" />
                <span className="truncate">{pilotUserLabel || (pilotConfigured ? 'Pilot: Signed out' : 'Pilot: Fail-Closed')}</span>
              </span>
              {pilotUserLabel && onPilotLogout && (
                <button
                  type="button"
                  onClick={onPilotLogout}
                  className="h-8 rounded-lg border border-[var(--zeela-border)] px-2 font-mono-tabular text-[10.5px] font-semibold text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)] whitespace-nowrap"
                >
                  Sign out
                </button>
              )}
            </div>
          )}

          {appMode === 'demo' && (
            <div
              title="Live broker execution and real-money order routing are permanently locked off"
              className="hidden xl:inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--zeela-text-secondary)] whitespace-nowrap shrink-0 pr-1"
            >
              <Lock className="h-3.5 w-3.5 text-[var(--zeela-text-muted)]" />
              <span>Live locked</span>
            </div>
          )}

          <span
            aria-hidden="true"
            className="hidden xl:inline-block h-4 w-px bg-[var(--zeela-border)]"
          />

          {/* Notifications Bell Popover */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setThemeMenuOpen(false);
              }}
              aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
              aria-expanded={notifOpen}
              title="Notifications"
              className={`relative inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
                notifOpen
                  ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                  : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
              }`}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--zeela-accent-solid)]"
                />
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Workspace notifications"
                className="absolute right-0 top-full z-50 mt-2 w-[310px] sm:w-[340px] rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-3 shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--zeela-border)] pb-2.5">
                  <div>
                    <h3 className="text-[13px] font-semibold text-[var(--zeela-text)]">
                      Notifications
                    </h3>
                    <p className="text-[11px] text-[var(--zeela-text-secondary)]">
                      {unreadCount} unread workspace event{unreadCount === 1 ? '' : 's'}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-[var(--zeela-accent)] hover:bg-[var(--zeela-accent-soft)]"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>Mark read</span>
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-[12.5px] text-[var(--zeela-text-secondary)]">
                    No active workspace alerts.
                  </p>
                ) : (
                  <ul className="mt-2 flex max-h-[260px] flex-col gap-1.5 overflow-y-auto">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className={`rounded-xl border px-3 py-2 text-[12px] transition-colors ${
                          n.read
                            ? 'border-[var(--zeela-border)] bg-transparent opacity-75'
                            : 'border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)]/65'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-[var(--zeela-text)]">
                            {n.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDismissNotification(n.id)}
                            aria-label={`Dismiss ${n.title}`}
                            className="text-[11px] text-[var(--zeela-text-muted)] hover:text-[var(--zeela-text)]"
                          >
                            Clear
                          </button>
                        </div>
                        <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--zeela-text-secondary)]">
                          {n.detail}
                        </p>
                        <div className="mt-1 font-mono-tabular text-[10.5px] text-[var(--zeela-text-muted)]">
                          {n.timestampLabel}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* 4-Theme Selector Menu */}
          <div ref={themeMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setThemeMenuOpen((v) => !v);
                setNotifOpen(false);
              }}
              aria-label={`Switch theme, current ${activeThemeMeta.name}`}
              aria-expanded={themeMenuOpen}
              title={`Theme: ${activeThemeMeta.name}`}
              className="inline-flex h-8 w-8 sm:h-9 sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/60 sm:px-2.5 text-[12px] font-medium text-[var(--zeela-text)] transition-colors hover:border-[var(--zeela-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5 text-[var(--zeela-accent)]" />
              <span className="hidden lg:inline">{activeThemeMeta.name}</span>
              <ChevronDown className="hidden sm:inline h-3 w-3 text-[var(--zeela-text-muted)]" />
            </button>

            {themeMenuOpen && (
              <div
                role="menu"
                aria-label="Select application theme"
                className="absolute right-0 top-full z-50 mt-2 w-[250px] rounded-2xl border border-[var(--zeela-border)] bg-[var(--zeela-surface)] p-1.5 shadow-2xl"
              >
                {THEME_META_LIST.map((item) => {
                  const active = item.id === theme;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        onSelectTheme(item.id);
                        setThemeMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'bg-[var(--zeela-accent-soft)]'
                          : 'hover:bg-[var(--zeela-surface-elevated)]/70'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-flex h-5 w-5 shrink-0 overflow-hidden rounded-md border border-[var(--zeela-border-strong)]">
                          <span
                            className="h-full w-1/2"
                            style={{ backgroundColor: item.swatches[0] }}
                          />
                          <span
                            className="h-full w-1/2"
                            style={{ backgroundColor: item.swatches[2] }}
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[12.5px] font-semibold text-[var(--zeela-text)]">
                            {item.name}
                          </div>
                          <div className="truncate text-[10.5px] text-[var(--zeela-text-secondary)]">
                            {item.id === 'dark'
                              ? 'Midnight navy'
                              : item.id === 'graphite'
                              ? 'Slate & teal'
                              : item.id === 'light'
                              ? 'Porcelain daylight'
                              : 'WCAG AAA contrast'}
                          </div>
                        </div>
                      </div>
                      {active && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--zeela-accent)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectView('settings')}
            title="Preferences & Settings"
            aria-label="Open Preferences and Settings"
            className={`hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
              isSettingsActive
                ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)]'
                : 'text-[var(--zeela-text-secondary)] hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
