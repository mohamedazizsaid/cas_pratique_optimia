'use client';
import React, { useRef } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { STEPS } from '../../lib/domain/steps';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import type { StepId } from '../../lib/domain/types';

interface ProgressTrackProps {
  etape: StepId;
  reducedMotion?: boolean;
}

export function ProgressTrack({ etape, reducedMotion = false }: ProgressTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!trackRef.current || reducedMotion) return;
      const activeNode = trackRef.current.querySelector('.gsap-active-step');
      if (!activeNode) return;
      gsap.fromTo(
        activeNode,
        { scale: 0.78 },
        { scale: 1, duration: D.base, ease: E.confirm, clearProps: 'transform' }
      );
    },
    { scope: trackRef, dependencies: [etape, reducedMotion] }
  );

  return (
    <div
      ref={trackRef}
      className="bg-papier border border-trait rounded-[var(--r-lg)] px-5 py-4 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold text-encre">Le chemin du dossier</span>
        <span className="text-xs font-medium text-encre-60 num">{etape} / 15 étapes</span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[820px] grid grid-cols-15 items-start gap-1" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}>
          {STEPS.map((step, idx) => {
            const isPast = step.id < etape;
            const isCurrent = step.id === etape;

            return (
              <div key={step.id} className="relative flex flex-col items-center text-center">
                {/* Connector line */}
                {idx < STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className={clsx(
                      'absolute top-3.5 left-1/2 w-full h-[2px] z-0 transition-colors',
                      isPast ? 'bg-sauge/50' : 'bg-trait'
                    )}
                  />
                )}

                {/* Step circle */}
                <div
                  className={clsx(
                    'relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold num transition-colors',
                    isPast && 'bg-sauge text-white',
                    isCurrent && 'gsap-active-step bg-lagon text-white ring-4 ring-lagon-pale',
                    !isPast && !isCurrent && 'bg-papier border border-trait text-encre-60'
                  )}
                  title={`${step.id}. ${step.label} (${step.acteur})`}
                >
                  {isPast ? (
                    <Check size={13} strokeWidth={2.5} />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  ) : (
                    String(step.id).padStart(2, '0')
                  )}
                </div>

                {/* Label */}
                <span
                  className={clsx(
                    'mt-1.5 text-[10px] leading-tight px-0.5 line-clamp-2',
                    isCurrent ? 'font-semibold text-encre' : 'text-encre-60'
                  )}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
