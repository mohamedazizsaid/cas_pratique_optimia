'use client';
import React, { useState } from 'react';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import type { Beat } from '../../lib/store/scenario';

const RULES_TEXT: Record<string, { titre: string; explication: string }> = {
  R1: {
    titre: 'R1 — Mandat après avis',
    explication:
      "Le mandat ne peut être envoyé qu'une fois l'avis de faisabilité validé.",
  },
  R2: {
    titre: 'R2 — Valeurs validées uniquement',
    explication:
      'Seules les valeurs validées (ou corrigées) par le courtier alimentent les calculs.',
  },
  R3: {
    titre: 'R3 — Commission après paiement',
    explication:
      "La rémunération de l'apporteur n'est versée qu'après encaissement des honoraires.",
  },
};

interface NarratorBarProps {
  beat: Beat;
  beatIndex: number;
  totalBeats: number;
  etape: number;
  onPrev: () => void;
  onNext: () => void;
  showNotes?: boolean;
}

const ROLE_AVATAR: Record<string, { initials: string; style: string }> = {
  apporteur: { initials: 'TM', style: 'bg-amber-50 text-ambre border border-amber-200/70' },
  courtier: { initials: 'NB', style: 'bg-lagon-pale text-lagon border border-lagon/20' },
  client: { initials: 'CL', style: 'bg-emerald-50 text-sauge border border-sauge/20' },
};

export function NarratorBar({
  beat,
  beatIndex,
  totalBeats,
  etape,
  onPrev,
  onNext,
  showNotes,
}: NarratorBarProps) {
  const [ruleOpen, setRuleOpen] = useState(false);
  const avatar = ROLE_AVATAR[beat.focus] ?? ROLE_AVATAR.courtier;
  const regle = beat.narration.regle;
  const ruleInfo = regle ? RULES_TEXT[regle] : null;
  const isFirst = beatIndex === 0;
  const isLast = beatIndex === totalBeats - 1;

  return (
    <div className="bg-papier border border-trait rounded-[var(--r-lg)] px-5 py-3.5 shadow-xs flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Avatar + Narration */}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div
            className={clsx(
              'w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
              avatar.style
            )}
          >
            {avatar.initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-lagon truncate">{beat.narration.qui}</p>
            <p className="text-sm sm:text-base font-display font-semibold text-encre leading-snug">
              {beat.narration.quoi}
            </p>
            <p className="text-xs text-encre-60 mt-0.5 line-clamp-1">
              {beat.narration.pourquoi}
            </p>
          </div>
        </div>

        {/* Right: Rule pill + Stepper */}
        <div className="flex items-center gap-2.5 shrink-0">
          {regle && ruleInfo && (
            <button
              type="button"
              onClick={() => setRuleOpen((v) => !v)}
              className={clsx(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--r-md)] border text-xs font-medium transition-colors cursor-pointer',
                ruleOpen
                  ? 'bg-lagon text-white border-lagon'
                  : 'bg-brume/70 text-encre border-trait hover:border-lagon/50'
              )}
              title={ruleInfo.explication}
            >
              <Lock size={12} />
              Règle {regle}
            </button>
          )}

          <button
            type="button"
            onClick={onPrev}
            disabled={isFirst}
            aria-label="Séquence précédente"
            className="p-2 rounded-[var(--r-md)] border border-trait bg-brume/60 text-encre hover:bg-brume disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft size={15} />
          </button>

          <span className="text-xs font-semibold text-encre num px-1 whitespace-nowrap">
            Étape {String(etape).padStart(2, '0')}
            {beat.id === 'E02b' || beat.id === 'E04' ? ' bis' : ''}{' '}
            <span className="text-encre-60 font-normal">/ 15</span>
          </span>

          <button
            type="button"
            onClick={onNext}
            disabled={isLast}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--r-md)] bg-lagon hover:bg-lagon-fonce text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Suivant
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {ruleOpen && ruleInfo && (
        <div className="mt-1 pt-2 border-t border-trait text-xs text-encre-80 flex items-center gap-2">
          <span className="font-semibold text-lagon">{ruleInfo.titre} :</span>
          <span>{ruleInfo.explication}</span>
        </div>
      )}

      {showNotes && (
        <div className="mt-1 pt-2 border-t border-trait text-xs text-encre-60 italic">
          Notes démo ({beat.id}) : {beat.notes}
        </div>
      )}
    </div>
  );
}
