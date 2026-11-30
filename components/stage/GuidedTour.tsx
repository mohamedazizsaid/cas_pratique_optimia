'use client';
import React, { useRef } from 'react';
import { useDossierStore } from '../../lib/store/dossier.store';
import { BEATS } from '../../lib/store/scenario';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { Button } from '../ui/Button';
import { Compass, MousePointerClick, ArrowRight } from 'lucide-react';

export function GuidedTour() {
  const beatIndex = useDossierStore((s) => s.beat);
  const next = useDossierStore((s) => s.next);
  const setFocus = useDossierStore((s) => s.setFocus);
  const focus = useDossierStore((s) => s.focus);
  const reducedMotion = useDossierStore((s) => s.reducedMotion);

  const currentBeat = BEATS[beatIndex];
  const cardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!cardRef.current || reducedMotion) return;
      gsap.fromTo(
        cardRef.current,
        { y: 6, opacity: 0.7 },
        { y: 0, opacity: 1, duration: D.base, ease: E.out }
      );
    },
    { dependencies: [beatIndex, reducedMotion] }
  );

  if (!currentBeat) return null;

  const isLast = beatIndex === BEATS.length - 1;

  return (
    <div
      ref={cardRef}
      className="bg-lagon-pale/55 border border-lagon/30 rounded-[var(--r-md)] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 flex-1 min-w-[260px]">
        <div className="w-7 h-7 rounded-full bg-lagon text-white flex items-center justify-center shrink-0 mt-0.5">
          <Compass size={14} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-lagon">
              Guide pas à pas · {currentBeat.id}
            </span>
            <span className="text-[11px] text-encre-60 font-medium">
              {currentBeat.tour.onglet}
            </span>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-red-50 text-brique border border-brique/25">
              Refus / abandon possible → Courtier → Dossiers → Archivés
            </span>
          </div>
          <p className="text-xs text-encre font-medium mt-0.5 flex items-start gap-1.5">
            <MousePointerClick size={13} className="text-lagon shrink-0 mt-0.5" />
            <span>{currentBeat.tour.ouCliquer}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {focus !== currentBeat.tour.cible && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => setFocus(currentBeat.tour.cible)}
          >
            {currentBeat.tour.actionLabel}
          </Button>
        )}
        {!isLast && (
          <Button variant="secondary" size="sm" onClick={next}>
            Étape suivante <ArrowRight size={13} className="ml-1" />
          </Button>
        )}
      </div>
    </div>
  );
}
