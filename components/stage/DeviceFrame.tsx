'use client';
import React from 'react';
import clsx from 'clsx';

interface DeviceFrameProps {
  type?: 'laptop' | 'phone' | 'web';
  label: string;
  roleBadge?: string;
  children: React.ReactNode;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}

export function DeviceFrame({
  label,
  roleBadge,
  children,
  isActive,
  onClick,
  className,
}: DeviceFrameProps) {
  return (
    <div
      role="button"
      aria-label={label}
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={clsx(
        'group relative w-full h-full flex flex-col overflow-hidden rounded-[var(--r-lg)] bg-papier border select-none cursor-pointer outline-none transition-shadow duration-300',
        isActive
          ? 'border-lagon ring-2 ring-lagon/30 shadow-[0_12px_36px_-8px_rgba(14,124,134,0.28)]'
          : 'border-trait hover:border-lagon/50 shadow-sm hover:shadow-md',
        className
      )}
    >
      {/* Responsive Web App Header Bar */}
      <div
        className={clsx(
          'flex items-center justify-between px-3.5 py-2 border-b shrink-0 transition-colors',
          isActive ? 'bg-lagon-pale/70 border-lagon/20' : 'bg-brume/80 border-trait'
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={clsx(
              'w-2 h-2 rounded-full shrink-0',
              isActive ? 'bg-lagon animate-pulse' : 'bg-encre-60/40'
            )}
          />
          <span className="text-xs font-medium text-encre truncate">{label}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {isActive && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-lagon text-white">
              Cliquer ici
            </span>
          )}
          {roleBadge && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-papier border border-trait text-encre-60">
              {roleBadge}
            </span>
          )}
        </div>
      </div>

      {/* Responsive Content Area */}
      <div className="flex-1 min-h-0 overflow-hidden bg-brume">
        {children}
      </div>
    </div>
  );
}
