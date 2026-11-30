import React from 'react';
import clsx from 'clsx';

interface KbdProps {
  children: React.ReactNode;
  className?: string;
}

export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd
      className={clsx(
        'inline-flex items-center justify-center px-1.5 py-0.5 rounded border border-trait',
        'bg-brume text-encre-60 text-xs font-mono leading-none',
        className
      )}
    >
      {children}
    </kbd>
  );
}
