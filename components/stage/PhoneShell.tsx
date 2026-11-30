'use client';
import React from 'react';
import clsx from 'clsx';

interface PhoneShellProps {
  children: React.ReactNode;
  isActive?: boolean;
  className?: string;
}

export function PhoneShell({ children, isActive, className }: PhoneShellProps) {
  return (
    <div
      className={clsx(
        'relative flex flex-col w-full max-w-[300px] mx-auto h-full rounded-[32px] p-[7px] bg-encre transition-shadow duration-300',
        isActive
          ? 'ring-2 ring-lagon/50 shadow-[0_20px_44px_-10px_rgba(14,124,134,0.35)]'
          : 'shadow-[0_18px_36px_-12px_rgba(18,38,63,0.28)]',
        className
      )}
    >
      <div className="flex-1 min-h-0 flex flex-col rounded-[25px] bg-papier overflow-hidden">
        {/* iOS-style status bar */}
        <div className="h-6 px-4 flex items-center justify-between bg-papier shrink-0 select-none">
          <span className="text-[10px] font-semibold text-encre num">9:41</span>
          <span className="w-14 h-3.5 rounded-full bg-encre" aria-hidden />
          <span className="flex items-center gap-1 text-encre" aria-hidden>
            <svg width="12" height="8" viewBox="0 0 12 8" fill="currentColor">
              <rect x="0" y="5" width="2" height="3" rx="0.5" />
              <rect x="3" y="3.5" width="2" height="4.5" rx="0.5" />
              <rect x="6" y="2" width="2" height="6" rx="0.5" />
              <rect x="9" y="0" width="2" height="8" rx="0.5" />
            </svg>
            <svg width="14" height="8" viewBox="0 0 16 9" fill="none">
              <rect x="0.5" y="0.5" width="13" height="8" rx="2" stroke="currentColor" strokeWidth="1" />
              <rect x="2" y="2" width="9" height="5" rx="1" fill="currentColor" />
              <rect x="14.5" y="2.5" width="1.5" height="4" rx="0.5" fill="currentColor" />
            </svg>
          </span>
        </div>

        {/* App content */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
}
