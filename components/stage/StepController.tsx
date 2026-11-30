'use client';
import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useDossierStore } from '../../lib/store/dossier.store';
import { BEATS } from '../../lib/store/scenario';

export function StepController() {
  const beat = useDossierStore((s) => s.beat);
  const next = useDossierStore((s) => s.next);
  const back = useDossierStore((s) => s.back);
  const reset = useDossierStore((s) => s.reset);
  const setFocus = useDossierStore((s) => s.setFocus);

  const currentBeat = BEATS[beat];
  const isFirst = beat === 0;
  const isLast = beat === BEATS.length - 1;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch (e.key) {
        case 'ArrowRight':
        case ' ':
          e.preventDefault();
          next();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          back();
          break;
        case 'Escape':
          setFocus(null);
          break;
        case 'r':
        case 'R':
          reset();
          break;
        case '1':
          setFocus('apporteur');
          break;
        case '2':
          setFocus('courtier');
          break;
        case '3':
          setFocus('client');
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [next, back, reset, setFocus]);

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={back}
        disabled={isFirst}
        aria-label="Beat précédent (←)"
        className="p-1.5 rounded-[var(--r-sm)] border border-trait hover:bg-brume disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={16} />
      </button>

      <div className="flex flex-col items-center min-w-[80px]">
        <span className="text-xs text-encre-60">
          {beat + 1} / {BEATS.length}
        </span>
        <span className="text-xs font-semibold text-encre truncate max-w-[120px] text-center">
          {currentBeat?.id ?? '—'}
        </span>
      </div>

      <button
        onClick={next}
        disabled={isLast}
        aria-label="Beat suivant (→)"
        className="p-1.5 rounded-[var(--r-sm)] border border-trait hover:bg-brume disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight size={16} />
      </button>

      <button
        onClick={reset}
        aria-label="Réinitialiser (R)"
        className="p-1.5 rounded-[var(--r-sm)] border border-trait hover:bg-brume transition-colors text-encre-60"
      >
        <RotateCcw size={14} />
      </button>
    </div>
  );
}
