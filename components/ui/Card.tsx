import React from 'react';
import clsx from 'clsx';

export type CardVariant = 'flat' | 'raised' | 'interactive';

interface CardProps {
  variant?: CardVariant;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

const variantBase: Record<CardVariant, string> = {
  flat: 'bg-papier border border-trait rounded-[var(--r-lg)]',
  raised: 'bg-papier rounded-[var(--r-lg)] shadow-[var(--shadow-1)]',
  interactive:
    'bg-papier border border-trait rounded-[var(--r-lg)] cursor-pointer transition-all duration-200 hover:shadow-[var(--shadow-2)] hover:-translate-y-0.5',
};

export function Card({ variant = 'flat', children, className, onClick, style }: CardProps) {
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
      style={style}
      className={clsx(variantBase[variant], className)}
    >
      {children}
    </div>
  );
}
