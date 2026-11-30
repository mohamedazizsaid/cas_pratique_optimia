import React from 'react';
import clsx from 'clsx';

interface SkeletonProps {
  variant?: 'block' | 'line';
  className?: string;
  width?: string;
  height?: string;
}

export function Skeleton({ variant = 'block', className, width, height }: SkeletonProps) {
  return (
    <div
      aria-hidden
      style={{ width, height }}
      className={clsx(
        'animate-pulse bg-trait rounded-[var(--r-sm)]',
        variant === 'line' && 'h-4 rounded-full',
        variant === 'block' && 'h-16',
        className
      )}
    />
  );
}
