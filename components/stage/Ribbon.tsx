'use client';
import React, { useRef, useEffect } from 'react';
import clsx from 'clsx';
import { gsap } from '../../lib/gsap/register';
import { STEPS } from '../../lib/domain/steps';
import { useReducedMotion } from '../../lib/gsap/useReducedMotion';
import type { StepId } from '../../lib/domain/types';

interface RibbonProps {
  currentStep: StepId;
  onStepClick?: (step: StepId) => void;
  compact?: boolean;
}

function ribbonPose(i: number, c: number) {
  const d = i - c;
  const a = Math.abs(d);
  return {
    x: d * 132,
    z: d === 0 ? 40 : -a * 36,
    rotationY: Math.max(-24, Math.min(24, -d * 6)),
    scale: d === 0 ? 1.15 : Math.max(0.62, 1 - a * 0.07),
    autoAlpha: Math.max(0.25, 1 - a * 0.14),
  };
}

export function Ribbon({ currentStep, onStepClick, compact }: RibbonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();
  const prevStep = useRef(currentStep);

  useEffect(() => {
    const els = itemRefs.current;
    if (!els.length) return;
    const ci = currentStep - 1; // 0-based index

    if (reduced) {
      els.forEach((el, i) => {
        if (!el) return;
        const pose = ribbonPose(i, ci);
        gsap.set(el, pose);
      });
    } else {
      els.forEach((el, i) => {
        if (!el) return;
        const pose = ribbonPose(i, ci);
        gsap.to(el, {
          ...pose,
          duration: 0.5,
          ease: 'power3.out',
          delay: Math.abs(i - ci) * 0.03,
        });
      });
    }
    prevStep.current = currentStep;
  }, [currentStep, reduced]);

  // Set initial positions on mount
  useEffect(() => {
    const els = itemRefs.current;
    const ci = currentStep - 1;
    els.forEach((el, i) => {
      if (!el) return;
      const pose = ribbonPose(i, ci);
      gsap.set(el, pose);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className={clsx(
        'relative overflow-visible flex items-center justify-center',
        compact ? 'h-20' : 'h-28'
      )}
      style={{ perspective: 900 }}
      aria-label="Ruban des 15 étapes"
    >
      <div
        className="relative flex items-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {STEPS.map((step, i) => {
          const ci = currentStep - 1;
          const isCurrent = i === ci;
          const isPast = i < ci;

          return (
            <div
              key={step.id}
              ref={(el) => { itemRefs.current[i] = el; }}
              onClick={() => onStepClick?.(step.id)}
              title={`${step.label} — ${step.acteur}${step.condition ? ` — ${step.condition}` : ''}`}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') onStepClick?.(step.id); }}
              className={clsx(
                'absolute cursor-pointer select-none transition-shadow',
                compact ? 'w-24' : 'w-28',
                'rounded-[var(--r-sm)]'
              )}
              style={{
                transformStyle: 'preserve-3d',
                left: '50%',
                top: '50%',
                marginLeft: compact ? '-48px' : '-56px',
                marginTop: compact ? '-32px' : '-36px',
              }}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div
                className={clsx(
                  'flex flex-col items-center justify-center gap-1 rounded-[var(--r-sm)] border',
                  compact ? 'py-2 px-2' : 'py-3 px-2',
                  isCurrent
                    ? 'bg-lagon-pale border-lagon shadow-[0_0_0_2px_var(--lagon)]'
                    : isPast
                    ? 'bg-papier border-sauge'
                    : 'bg-papier border-trait'
                )}
              >
                <div className="flex items-center justify-center gap-1">
                  {isPast && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <circle cx="6" cy="6" r="6" fill="var(--sauge)" />
                      <path d="M3.5 6L5 7.5L8.5 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                  <span
                    className={clsx(
                      'text-xs font-semibold',
                      isCurrent ? 'text-lagon' : isPast ? 'text-sauge' : 'text-encre-60'
                    )}
                  >
                    {step.id}
                  </span>
                </div>
                <span
                  className={clsx(
                    'text-center leading-tight',
                    compact ? 'text-[9px]' : 'text-[10px]',
                    isCurrent ? 'text-encre font-semibold' : 'text-encre-60'
                  )}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
