import React from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (val: T) => void;
  options: Array<SegmentedOption<T>>;
  ariaLabel: string;
  size?: 'xs' | 'sm';
  className?: string;
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  size = 'xs',
  className = '',
}: SegmentedControlProps<T>) {
  const btnPadding =
    size === 'xs'
      ? 'min-h-[28px] px-2.5 py-0.5 text-[11.5px]'
      : 'min-h-[34px] px-3 py-1 text-[12px]';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex items-center rounded-lg border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/70 p-0.5 ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] ${btnPadding} ${
              active
                ? 'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] border border-[var(--zeela-accent)]/40 font-semibold'
                : 'text-[var(--zeela-text-secondary)] hover:text-[var(--zeela-text)] border border-transparent'
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
