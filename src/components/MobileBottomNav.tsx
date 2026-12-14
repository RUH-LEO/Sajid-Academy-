import React from 'react';
import {
  BookOpen,
  CandlestickChart,
  Library,
  NotebookPen,
  SlidersHorizontal,
} from 'lucide-react';
import { AppView } from '../types/zeela';

interface MobileBottomNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
}

const MOBILE_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'workspace', label: 'Workspace', icon: CandlestickChart },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'rulebook', label: 'Rulebook', icon: BookOpen },
  { id: 'journal', label: 'Journal', icon: NotebookPen },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onSelectView,
}) => {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex min-h-[60px] items-center justify-around border-t border-[var(--zeela-border)] bg-[var(--zeela-surface)]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      {MOBILE_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          activeView === item.id ||
          (item.id === 'settings' && activeView === 'design-system');
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectView(item.id)}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${
              active
                ? 'text-[var(--zeela-accent)]'
                : 'text-[var(--zeela-text-secondary)]'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
