import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export const SkeletonBlock: React.FC<{
  className?: string;
  lines?: number;
}> = ({ className = '', lines = 3 }) => {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className={`flex flex-col gap-2.5 ${className}`}
    >
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="h-3.5 animate-pulse rounded-md bg-[var(--zeela-surface-elevated)]"
          style={{ width: idx === lines - 1 ? '62%' : idx === 0 ? '88%' : '100%' }}
        />
      ))}
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}> = ({ title, description, actionLabel, onAction, icon }) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--zeela-border)] bg-[var(--zeela-surface)] px-6 py-10 text-center">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)] text-[var(--zeela-text-muted)]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <p className="font-editorial text-xl font-medium text-[var(--zeela-text)]">
        {title}
      </p>
      <p className="mt-1 max-w-md text-[13px] text-[var(--zeela-text-secondary)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export const ErrorState: React.FC<{
  title?: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
}> = ({
  title = 'Unable to render state',
  description,
  retryLabel = 'Retry view',
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--zeela-coral)]/40 bg-[var(--zeela-surface)] p-5"
    >
      <div className="flex items-center gap-2.5">
        <span
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--zeela-coral)]/12"
          style={{ color: 'var(--zeela-coral)' }}
        >
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13.5px] font-semibold text-[var(--zeela-text)]">{title}</p>
          <p className="text-[12.5px] text-[var(--zeela-text-secondary)]">{description}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="xs"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3 w-3" />}
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
};
