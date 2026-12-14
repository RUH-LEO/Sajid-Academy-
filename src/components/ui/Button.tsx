import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--zeela-accent-solid)] text-white border border-transparent hover:opacity-90 shadow-xs',
  secondary:
    'bg-[var(--zeela-accent-soft)] text-[var(--zeela-accent)] border border-[var(--zeela-accent)]/35 hover:border-[var(--zeela-accent)]/60',
  outline:
    'bg-[var(--zeela-surface-elevated)]/65 text-[var(--zeela-text)] border border-[var(--zeela-border)] hover:border-[var(--zeela-border-strong)] hover:bg-[var(--zeela-surface-elevated)]',
  ghost:
    'bg-transparent text-[var(--zeela-text-secondary)] border border-transparent hover:bg-[var(--zeela-surface-elevated)] hover:text-[var(--zeela-text)]',
  danger:
    'bg-transparent text-[var(--zeela-coral)] border border-[var(--zeela-coral)]/40 hover:bg-[var(--zeela-coral)]/10',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'min-h-[28px] px-2.5 py-1 text-[11.5px] rounded-lg gap-1.5',
  sm: 'min-h-[34px] px-3 py-1.5 text-[12px] rounded-lg gap-1.5',
  md: 'min-h-[40px] px-4 py-2 text-[13px] rounded-xl gap-2',
  lg: 'min-h-[44px] px-5 py-2.5 text-[13.5px] rounded-xl gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'outline',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  children,
  ...rest
}) => {
  return (
    <button
      type={rest.type ?? 'button'}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zeela-accent-solid)] disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
};
