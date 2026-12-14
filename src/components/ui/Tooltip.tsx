import React, { useState } from 'react';

interface TooltipProps {
  label: string;
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'right';
}

export const Tooltip: React.FC<TooltipProps> = ({
  label,
  children,
  side = 'top',
}) => {
  const [visible, setVisible] = useState(false);

  const posClass =
    side === 'right'
      ? 'left-full top-1/2 -translate-y-1/2 ml-2'
      : side === 'bottom'
      ? 'top-full left-1/2 -translate-x-1/2 mt-1.5'
      : 'bottom-full left-1/2 -translate-x-1/2 mb-1.5';

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-lg border border-[var(--zeela-border-strong)] bg-[var(--zeela-surface-elevated)] px-2 py-1 text-[11px] font-medium text-[var(--zeela-text)] shadow-lg ${posClass}`}
        >
          {label}
        </span>
      )}
    </span>
  );
};
