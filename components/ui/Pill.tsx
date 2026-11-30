import React from 'react';
import clsx from 'clsx';

export type PillVariant = 'neutre' | 'en-cours' | 'ok' | 'attention' | 'bloque' | 'ia';

interface PillProps {
  variant?: PillVariant;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<PillVariant, string> = {
  neutre: 'bg-brume text-encre-60 border border-trait',
  'en-cours': 'bg-lagon-pale text-lagon border border-lagon/30',
  ok: 'bg-green-50 text-sauge border border-sauge/30',
  attention: 'bg-amber-50 text-ambre border border-ambre/30',
  bloque: 'bg-red-50 text-brique border border-brique/30',
  ia: 'bg-surligneur text-crayon border border-crayon/30',
};

export function Pill({ variant = 'neutre', icon, children, className }: PillProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--r-pill)] text-xs font-medium',
        variantStyles[variant],
        className
      )}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
