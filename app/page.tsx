'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useDossierStore } from '../lib/store/dossier.store';
import { BEATS } from '../lib/store/scenario';
import { gsap, useGSAP } from '../lib/gsap/register';
import { D, E } from '../lib/gsap/tokens';
import { DeviceFrame } from '../components/stage/DeviceFrame';
import { Ribbon } from '../components/stage/Ribbon';
import { StepController } from '../components/stage/StepController';
import { Narration } from '../components/stage/Narration';
import { FlightLayerProvider } from '../components/stage/FlightLayer';
import { FlowGuideModal } from '../components/stage/FlowGuideModal';
import { GuidedTour } from '../components/stage/GuidedTour';
import { Skeleton } from '../components/ui/Skeleton';
import { RotateCcw, Map } from 'lucide-react';

// Lazy-load full apps to avoid SSR issues
const CourtierApp = React.lazy(() =>
  import('../components/courtier/CourtierApp').then((m) => ({ default: m.CourtierApp }))
);
const ClientApp = React.lazy(() =>
  import('../components/client/ClientApp').then((m) => ({ default: m.ClientApp }))
);
const ApporteurApp = React.lazy(() =>
  import('../components/apporteur/ApporteurApp').then((m) => ({ default: m.ApporteurApp }))
);

function PanelPlaceholder({ role, label }: { role: string; label: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-brume">
      <div className="w-10 h-10 rounded-full bg-lagon-pale flex items-center justify-center">
        <span className="text-lagon font-bold text-base">{label[0]}</span>
      </div>
      <span className="text-xs font-medium text-encre-60 capitalize">{role}</span>
    </div>
  );
}

export default function TriptychPage() {
  const beat = useDossierStore((s) => s.beat);
  const dossier = useDossierStore((s) => s.dossier);
  const focus = useDossierStore((s) => s.focus);
  const setFocus = useDossierStore((s) => s.setFocus);
  const reducedMotion = useDossierStore((s) => s.reducedMotion);
  const setReducedMotion = useDossierStore((s) => s.setReducedMotion);
  const reset = useDossierStore((s) => s.reset);
  const goToBeat = useDossierStore((s) => s.goToBeat);
  const _hydrated = useDossierStore((s) => s._hydrated);
  const _setHydrated = useDossierStore((s) => s._setHydrated);

  const [mode, setMode] = useState<'demo' | 'explore'>('demo');
  const [showNotes, setShowNotes] = useState(false);
  const [showFlowGuide, setShowFlowGuide] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const apporteurRef = useRef<HTMLDivElement>(null);
  const courtierRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<HTMLDivElement>(null);

  const currentBeat = BEATS[beat];
  const activeFocus = currentBeat?.focus ?? 'courtier';

  // Hydrate localStorage + handle ?beat=N
  useEffect(() => {
    useDossierStore.persist.rehydrate();
    _setHydrated();

    const params = new URLSearchParams(window.location.search);
    const beatParam = params.get('beat');
    if (beatParam !== null) {
      const n = parseInt(beatParam, 10);
      if (!isNaN(n)) goToBeat(n);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // P key for notes, M for reduced motion
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === 'p' || e.key === 'P') setShowNotes((v) => !v);
      if (e.key === 'm' || e.key === 'M') setReducedMotion(!reducedMotion);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [reducedMotion, setReducedMotion]);

  // GSAP initial entrance of the 3 responsive web panels
  useGSAP(
    () => {
      if (!_hydrated || focus) return;
      const panels = [apporteurRef.current, courtierRef.current, clientRef.current].filter(Boolean);
      if (panels.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (reducedMotion) return;
        gsap.fromTo(
          panels,
          { y: 24, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: D.enter,
            ease: E.out,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          }
        );
      });
      return () => mm.revert();
    },
    { scope: stageRef, dependencies: [_hydrated, Boolean(focus), reducedMotion] }
  );

  // GSAP active panel emphasis on beat change
  useGSAP(
    () => {
      if (!_hydrated || focus) return;
      const map: Record<string, HTMLDivElement | null> = {
        apporteur: apporteurRef.current,
        courtier: courtierRef.current,
        client: clientRef.current,
      };

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (reducedMotion) return;
        Object.entries(map).forEach(([key, el]) => {
          if (!el) return;
          const isCurrent = key === activeFocus;
          gsap.to(el, {
            y: isCurrent ? -4 : 0,
            scale: isCurrent ? 1.01 : 0.985,
            opacity: isCurrent ? 1 : 0.88,
            duration: D.base,
            ease: E.out,
          });
        });
      });

      if (reducedMotion) {
        Object.entries(map).forEach(([key, el]) => {
          if (!el) return;
          gsap.set(el, { y: 0, scale: 1, opacity: key === activeFocus ? 1 : 0.9 });
        });
      }

      return () => mm.revert();
    },
    { scope: stageRef, dependencies: [activeFocus, _hydrated, Boolean(focus), reducedMotion] }
  );

  if (!_hydrated) {
    return (
      <div className="min-h-screen bg-scene flex items-center justify-center">
        <div className="flex flex-col gap-3 w-64">
          <Skeleton variant="block" className="h-8" />
          <Skeleton variant="line" />
          <Skeleton variant="line" width="80%" />
        </div>
      </div>
    );
  }

  // Fullscreen focus mode for any web workspace
  if (focus) {
    return (
      <FlightLayerProvider>
        <div className="fixed inset-0 bg-brume z-40 flex flex-col">
          <div className="flex items-center gap-3 px-4 py-3 bg-papier border-b border-trait shrink-0">
            <button
              onClick={() => setFocus(null)}
              className="flex items-center gap-1 text-sm text-lagon font-medium hover:underline"
              aria-label="Revenir à la vue d'ensemble (Échap)"
            >
              ← Vue d&apos;ensemble
            </button>
            <span className="text-sm text-encre-60 capitalize">/ {focus}</span>
            <div className="ml-auto flex items-center gap-2">
              <StepController />
            </div>
          </div>
          <div className="px-4 py-2 bg-papier border-b border-trait shrink-0">
            <GuidedTour />
          </div>
          <div className="flex-1 overflow-hidden">
            <React.Suspense fallback={<div className="p-8"><Skeleton variant="block" className="h-32" /></div>}>
              {focus === 'courtier' && <CourtierApp />}
              {focus === 'client' && <ClientApp />}
              {focus === 'apporteur' && <ApporteurApp />}
            </React.Suspense>
          </div>
        </div>
      </FlightLayerProvider>
    );
  }

  return (
    <FlightLayerProvider>
      <div
        ref={stageRef}
        className="min-h-screen bg-scene flex flex-col overflow-x-hidden"
        data-motion={reducedMotion ? 'reduced' : undefined}
      >
        {/* Top bar */}
        <header className="flex flex-wrap items-center gap-3 px-4 sm:px-6 py-3 bg-papier/90 backdrop-blur border-b border-trait shrink-0 z-10">
          <span className="text-lg font-display font-bold text-encre">Seuil</span>
          <span className="text-sm text-encre-60 font-medium flex-1 truncate">
            {currentBeat?.titre ?? 'Tableau de bord'}
          </span>

          {/* Flow & Data Guide button */}
          <button
            onClick={() => setShowFlowGuide(true)}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-[var(--r-sm)] bg-lagon-pale text-lagon border border-lagon/20 hover:bg-lagon hover:text-white transition-colors"
          >
            <Map size={13} />
            Comprendre le flux
          </button>

          {/* Mode toggle */}
          <div className="flex items-center rounded-[var(--r-sm)] border border-trait overflow-hidden text-xs font-medium">
            <button
              onClick={() => setMode('demo')}
              className={`px-3 py-1.5 transition-colors ${mode === 'demo' ? 'bg-lagon text-white' : 'text-encre-60 hover:bg-brume'}`}
            >
              Démo
            </button>
            <button
              onClick={() => setMode('explore')}
              className={`px-3 py-1.5 transition-colors ${mode === 'explore' ? 'bg-lagon text-white' : 'text-encre-60 hover:bg-brume'}`}
            >
              Explorer
            </button>
          </div>

          {/* Motion toggle */}
          <button
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`text-xs px-2.5 py-1.5 rounded-[var(--r-sm)] border transition-colors ${reducedMotion ? 'border-ambre text-ambre' : 'border-trait text-encre-60 hover:bg-brume'}`}
            aria-pressed={reducedMotion}
          >
            {reducedMotion ? 'Animations réduites' : 'Mouvement'} (M)
          </button>

          {/* Reset */}
          <button
            onClick={reset}
            aria-label="Réinitialiser (R)"
            className="p-1.5 rounded-[var(--r-sm)] border border-trait text-encre-60 hover:bg-brume transition-colors"
          >
            <RotateCcw size={14} />
          </button>

          {/* Nav links */}
          <div className="hidden lg:flex items-center gap-3">
            <a href="/courtier" className="text-xs text-encre-60 hover:text-lagon transition-colors">Courtier ↗</a>
            <a href="/client" className="text-xs text-encre-60 hover:text-lagon transition-colors">Client ↗</a>
            <a href="/apporteur" className="text-xs text-encre-60 hover:text-lagon transition-colors">Apporteur ↗</a>
            <a href="/choix" className="text-xs text-lagon hover:underline">Mes choix ↗</a>
          </div>
        </header>

        {/* Responsive 3-Panel Web Stage */}
        <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex items-stretch">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Apporteur web panel */}
            <div ref={apporteurRef} className="lg:col-span-3 min-h-[260px] lg:min-h-[380px]">
              <DeviceFrame
                type="web"
                label="Apporteur — Théo Marchetti"
                roleBadge="1"
                isActive={activeFocus === 'apporteur'}
                onClick={() => setFocus('apporteur')}
              >
                <React.Suspense fallback={<PanelPlaceholder role="apporteur" label="A" />}>
                  <ApporteurApp compact />
                </React.Suspense>
              </DeviceFrame>
            </div>

            {/* Courtier web panel */}
            <div ref={courtierRef} className="lg:col-span-6 min-h-[300px] lg:min-h-[380px]">
              <DeviceFrame
                type="web"
                label="Courtier — Nadia Benali"
                roleBadge="2"
                isActive={activeFocus === 'courtier'}
                onClick={() => setFocus('courtier')}
              >
                <React.Suspense fallback={<PanelPlaceholder role="courtier" label="C" />}>
                  <CourtierApp compact />
                </React.Suspense>
              </DeviceFrame>
            </div>

            {/* Client web panel */}
            <div ref={clientRef} className="lg:col-span-3 min-h-[260px] lg:min-h-[380px]">
              <DeviceFrame
                type="web"
                label="Client — Camille Lefèvre"
                roleBadge="3"
                isActive={activeFocus === 'client'}
                onClick={() => setFocus('client')}
              >
                <React.Suspense fallback={<PanelPlaceholder role="client" label="C" />}>
                  <ClientApp compact />
                </React.Suspense>
              </DeviceFrame>
            </div>
          </div>
        </div>

        {/* Ribbon */}
        <div className="shrink-0 bg-papier/60 backdrop-blur border-t border-trait overflow-hidden" style={{ height: 112 }}>
          <Ribbon currentStep={dossier.etape} />
        </div>

        {/* Guided Tour + Controls + Narration */}
        <div className="shrink-0 bg-papier border-t border-trait px-4 sm:px-6 py-3 flex flex-col gap-3">
          <GuidedTour />
          <div className="flex flex-wrap items-start gap-4 sm:gap-6">
            <div className="shrink-0">
              <StepController />
            </div>
            <div className="flex-1 min-w-[240px]">
              {currentBeat && <Narration beat={currentBeat} showNotes={showNotes} />}
            </div>
            <div className="shrink-0 text-xs text-encre-60 text-right hidden xl:block">
              <p>Cliquer sur un espace pour l&apos;ouvrir</p>
              <p className="mt-0.5">P = notes · M = mouvement</p>
            </div>
          </div>
        </div>

        <FlowGuideModal open={showFlowGuide} onClose={() => setShowFlowGuide(false)} />
      </div>
    </FlightLayerProvider>
  );
}
