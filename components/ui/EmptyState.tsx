import React from 'react';
import clsx from 'clsx';
import { Button } from './Button';

interface EmptyStateProps {
  message: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}

export function EmptyState({ message, action, className }: EmptyStateProps) {
  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3 py-10 text-center', className)}>
      <p className="text-sm text-encre-60">{message}</p>
      {action && (
        <Button variant="secondary" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
