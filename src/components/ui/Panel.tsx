import React from 'react';

interface PanelProps {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
  as?: 'div' | 'section' | 'aside';
  ariaLabel?: string;
}

export const Panel: React.FC<PanelProps> = ({
  children,
  className = '',
  elevated = false,
  as: Tag = 'section',
  ariaLabel,
}) => {
  return (
    <Tag
      aria-label={ariaLabel}
      className={`rounded-2xl border border-[var(--zeela-border)] shadow-[var(--zeela-shadow)] ${
        elevated ? 'bg-[var(--zeela-surface-elevated)]' : 'bg-[var(--zeela-surface)]'
      } ${className}`}
    >
      {children}
    </Tag>
  );
};
