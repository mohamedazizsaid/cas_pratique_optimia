'use client';
import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';

interface LaptopShellProps {
  children: React.ReactNode;
  isActive?: boolean;
  virtualWidth?: number;
  className?: string;
}

export function LaptopShell({
  children,
  isActive,
  virtualWidth = 1100,
  className,
}: LaptopShellProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = size.width > 0 ? Math.min(1, size.width / virtualWidth) : 0.5;
  const scaledHeight = size.height > 0 ? size.height / scale : 720;

  return (
    <div className={clsx('relative flex flex-col w-full min-w-0 h-full px-1.5 pb-1', className)}>
      {/* Screen lid & dark obsidian bezel */}
      <div
        className={clsx(
          'relative flex-1 min-h-0 min-w-0 flex flex-col rounded-t-[16px] rounded-b-[4px] pt-3.5 px-2 pb-2 bg-[#111c2d] border border-[#243650] transition-shadow duration-300',
          isActive
            ? 'ring-2 ring-lagon/45 shadow-[0_22px_48px_-12px_rgba(14,124,134,0.35)]'
            : 'shadow-[0_20px_42px_-14px_rgba(18,38,63,0.28)]'
        )}
      >
        {/* Webcam dot */}
        <div
          aria-hidden
          className="absolute top-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#2b3f5c] ring-1 ring-[#3d567a]/50 flex items-center justify-center">
            <span className="w-0.5 h-0.5 rounded-full bg-[#4f9da6]/70" />
          </span>
        </div>

        {/* Display glass viewport */}
        <div
          ref={screenRef}
          className="relative flex-1 min-h-0 min-w-0 rounded-[7px] bg-papier overflow-hidden ring-1 ring-white/10"
        >
          <div
            style={{
              width: `${virtualWidth}px`,
              height: `${scaledHeight}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="overflow-hidden flex flex-col"
          >
            {children}
          </div>
        </div>
      </div>

      {/* Hinge shadow strip */}
      <div
        aria-hidden
        className="h-[3px] w-full bg-gradient-to-b from-[#0b1320] to-[#23344d] shrink-0"
      />

      {/* Realistic aluminum laptop base */}
      <div
        aria-hidden
        className="relative h-3 w-[103%] -ml-[1.5%] rounded-b-[10px] bg-gradient-to-b from-[#dde4ec] via-[#c2ccd8] to-[#9aa7b6] border-t border-white/60 shadow-[0_8px_18px_-4px_rgba(18,38,63,0.28)] flex items-start justify-center shrink-0"
      >
        {/* Thumb opening notch */}
        <span className="w-14 h-1 rounded-b-full bg-gradient-to-b from-[#8b98a8] to-[#a7b3c2] border-x border-b border-black/10" />
      </div>
    </div>
  );
}
