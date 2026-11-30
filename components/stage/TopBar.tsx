'use client';
import React from 'react';
import clsx from 'clsx';
import { BarChart3, Play, Compass, Volume2, VolumeX, RotateCcw, ArrowRight, Map } from 'lucide-react';

interface TopBarProps {
  mode: 'demo' | 'explore';
  onModeChange: (m: 'demo' | 'explore') => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
  onReset: () => void;
  onOpenGuide: () => void;
}

export function TopBar({
  mode,
  onModeChange,
  reducedMotion,
  onToggleMotion,
  onReset,
  onOpenGuide,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 bg-papier/95 backdrop-blur border-b border-trait px-4 sm:px-6 h-14 flex items-center justify-between gap-3 shrink-0">
      {/* Left: Brand + Tagline */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <BarChart3 size={20} strokeWidth={2.4} className="text-lagon" />
          <span className="text-lg font-display font-bold text-encre tracking-tight">
            seuil <span className="text-lagon">.</span>
          </span>
        </div>
        <span className="hidden md:inline-block h-4 w-px bg-trait" aria-hidden />
        <span className="hidden md:inline-block text-xs sm:text-sm text-encre-60 truncate">
          Le dossier avance. Chacun le voit.
        </span>
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-[var(--r-md)] bg-lagon-pale/70 text-lagon border border-lagon/20 hover:bg-lagon hover:text-white transition-colors cursor-pointer"
          title="Comprendre le flux et les données"
        >
          <Map size={13} />
          <span className="hidden sm:inline">Guide du flux</span>
        </button>

        {/* Démo / Explorer segmented control */}
        <div className="inline-flex items-center rounded-[var(--r-md)] border border-trait bg-brume/60 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => onModeChange('demo')}
            className={clsx(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--r-sm)] transition-colors cursor-pointer',
              mode === 'demo' ? 'bg-papier text-encre shadow-xs' : 'text-encre-60 hover:text-encre'
            )}
          >
            <Play size={11} />
            Démo
          </button>
          <button
            type="button"
            onClick={() => onModeChange('explore')}
            className={clsx(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--r-sm)] transition-colors cursor-pointer',
              mode === 'explore' ? 'bg-papier text-encre shadow-xs' : 'text-encre-60 hover:text-encre'
            )}
          >
            <Compass size={12} />
            Explorer
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMotion}
          aria-pressed={reducedMotion}
          title={reducedMotion ? 'Activer les animations (M)' : 'Réduire les animations (M)'}
          className={clsx(
            'p-2 rounded-[var(--r-md)] border transition-colors cursor-pointer',
            reducedMotion
              ? 'border-ambre/40 bg-amber-50 text-ambre'
              : 'border-trait bg-papier text-encre-60 hover:text-encre hover:bg-brume'
          )}
        >
          {reducedMotion ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Réinitialiser (R)"
          title="Réinitialiser la démo (R)"
          className="p-2 rounded-[var(--r-md)] border border-trait bg-papier text-encre-60 hover:text-encre hover:bg-brume transition-colors cursor-pointer"
        >
          <RotateCcw size={14} />
        </button>

        <a
          href="/choix"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--r-md)] border border-trait bg-papier text-xs font-medium text-encre hover:border-lagon hover:text-lagon transition-colors"
        >
          Mes choix
          <ArrowRight size={13} />
        </a>
      </div>
    </header>
  );
}
