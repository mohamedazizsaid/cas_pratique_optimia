'use client';
import React, { useState } from 'react';
import clsx from 'clsx';
import type { Beat } from '../../lib/store/scenario';
import { REGLES_CABINET } from '../../lib/domain/rules';

const RULE_EXPLANATIONS: Record<string, { titre: string; explication: string }> = {
  R1: {
    titre: 'R1 — Mandat après avis',
    explication:
      "Le mandat ne peut être envoyé qu'une fois l'avis de faisabilité validé. Cette règle garantit que le cabinet ne s'engage pas sans avoir vérifié la viabilité du projet.",
  },
  R2: {
    titre: 'R2 — Valeurs validées uniquement',
    explication:
      'Seules les valeurs validées (ou corrigées) par le courtier alimentent les calculs financiers. Les lectures au crayon ne peuvent pas engager un calcul définitif.',
  },
  R3: {
    titre: 'R3 — Commission après paiement',
    explication:
      "La rémunération de l'apporteur n'est versée qu'une fois le cabinet payé par le client. Cette règle protège le cabinet contre les impayés.",
  },
};

interface NarrationProps {
  beat: Beat;
  showNotes?: boolean;
}

export function Narration({ beat, showNotes }: NarrationProps) {
  const [openRule, setOpenRule] = useState<string | null>(null);
  const rule = beat.narration.regle;
  const ruleInfo = rule ? RULE_EXPLANATIONS[rule] : null;

  return (
    <div className="bg-papier border border-trait rounded-[var(--r-md)] p-4 max-w-2xl mx-auto">
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div>
          <span className="text-xs font-semibold text-encre-60 uppercase tracking-wider">Qui</span>
          <p className="mt-1 text-encre font-medium">{beat.narration.qui}</p>
        </div>
        <div>
          <span className="text-xs font-semibold text-encre-60 uppercase tracking-wider">Quoi</span>
          <p className="mt-1 text-encre">{beat.narration.quoi}</p>
        </div>
        <div>
          <span className="text-xs font-semibold text-encre-60 uppercase tracking-wider">Pourquoi</span>
          <p className="mt-1 text-encre">{beat.narration.pourquoi}</p>
        </div>
      </div>

      {rule && ruleInfo && (
        <div className="mt-3 pt-3 border-t border-trait flex items-start gap-3">
          <button
            onClick={() => setOpenRule(openRule === rule ? null : rule)}
            className={clsx(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors',
              openRule === rule
                ? 'bg-lagon text-white border-lagon'
                : 'bg-lagon-pale text-lagon border-lagon'
            )}
          >
            {rule}
          </button>
          {openRule === rule && (
            <div className="flex-1">
              <p className="text-xs font-semibold text-encre">{ruleInfo.titre}</p>
              <p className="text-xs text-encre-80 mt-0.5">{ruleInfo.explication}</p>
            </div>
          )}
          {openRule !== rule && (
            <span className="text-xs text-encre-60 self-center">
              {ruleInfo.titre} — cliquer pour l&apos;explication
            </span>
          )}
        </div>
      )}

      {showNotes && (
        <div className="mt-3 pt-3 border-t border-trait">
          <span className="text-xs font-semibold text-encre-60 uppercase tracking-wider">Notes démo</span>
          <p className="mt-1 text-xs text-encre-60 italic">{beat.notes}</p>
        </div>
      )}

      <div className="mt-2 text-right">
        <span className="text-xs text-encre-60 font-mono">{beat.id}</span>
      </div>
    </div>
  );
}

export { REGLES_CABINET };
