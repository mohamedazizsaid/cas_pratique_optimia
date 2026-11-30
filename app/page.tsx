'use client';
import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { useDossierStore } from '../lib/store/dossier.store';
import { BEATS } from '../lib/store/scenario';
import { STEPS } from '../lib/domain/steps';
import { getBeatContent } from '../lib/stage/beatContent';
import { gsap, useGSAP } from '../lib/gsap/register';
import { D, E } from '../lib/gsap/tokens';
import { TopBar } from '../components/stage/TopBar';
import { DeviceToggle } from '../components/stage/DeviceToggle';
import { PhoneShell } from '../components/stage/PhoneShell';
import { LaptopShell } from '../components/stage/LaptopShell';
import { ProgressTrack } from '../components/stage/ProgressTrack';
import { NarratorBar } from '../components/stage/NarratorBar';
import { StepController } from '../components/stage/StepController';
import { FlightLayerProvider } from '../components/stage/FlightLayer';
import { FlowGuideModal } from '../components/stage/FlowGuideModal';
import { GuidedTour } from '../components/stage/GuidedTour';
import { FinancementBadge } from '../components/ui/FinancementTag';
import { Skeleton } from '../components/ui/Skeleton';
import { Maximize2, Monitor, X } from 'lucide-react';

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
  const next = useDossierStore((s) => s.next);
  const back = useDossierStore((s) => s.back);
  const reducedMotion = useDossierStore((s) => s.reducedMotion);
  const setReducedMotion = useDossierStore((s) => s.setReducedMotion);
  const reset = useDossierStore((s) => s.reset);
  const goToBeat = useDossierStore((s) => s.goToBeat);
  const _hydrated = useDossierStore((s) => s._hydrated);
  const _setHydrated = useDossierStore((s) => s._setHydrated);

  const [mode, setMode] = useState<'demo' | 'explore'>('demo');
  const [showNotes, setShowNotes] = useState(false);
  const [showFlowGuide, setShowFlowGuide] = useState(false);

  // Device toggle state per side panel (default: phone as in reference photos)
  const [deviceApporteur, setDeviceApporteur] = useState<'phone' | 'web'>('phone');
  const [deviceClient, setDeviceClient] = useState<'phone' | 'web'>('phone');
  const [mobileModal, setMobileModal] = useState<'apporteur' | 'client' | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const apporteurRef = useRef<HTMLDivElement>(null);
  const courtierRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<HTMLDivElement>(null);
  const apporteurShellRef = useRef<HTMLDivElement>(null);
  const clientShellRef = useRef<HTMLDivElement>(null);
  const mobileModalRef = useRef<HTMLDivElement>(null);

  const currentBeat = BEATS[beat];
  const activeFocus = currentBeat?.focus ?? 'courtier';
  const beatCfg = getBeatContent(currentBeat?.id);
  const currentStepInfo = STEPS.find((s) => s.id === dossier.etape);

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

  // Keyboard shortcuts (arrows, space, P, M, R, 1/2/3, Esc)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'p' || e.key === 'P') setShowNotes((v) => !v);
      if (e.key === 'm' || e.key === 'M') setReducedMotion(!reducedMotion);
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        next();
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        back();
      }
      if (e.key === 'Escape') {
        setMobileModal(null);
        setFocus(null);
      }
      if (e.key === 'r' || e.key === 'R') reset();
      if (e.key === '1') setFocus('apporteur');
      if (e.key === '2') setFocus('courtier');
      if (e.key === '3') setFocus('client');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [reducedMotion, setReducedMotion, next, back, setFocus, reset]);

  // GSAP initial entrance of the 3 panels
  useGSAP(
    () => {
      if (!_hydrated || focus || reducedMotion) return;
      const panels = [apporteurRef.current, courtierRef.current, clientRef.current].filter(Boolean);
      if (panels.length === 0) return;

      gsap.fromTo(
        panels,
        { y: 20, opacity: 0, scale: 0.97 },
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
    },
    { scope: stageRef, dependencies: [_hydrated, Boolean(focus), reducedMotion] }
  );

  // GSAP active panel emphasis on beat change
  useGSAP(
    () => {
      if (!_hydrated || focus || reducedMotion) return;
      const map: Record<string, HTMLDivElement | null> = {
        apporteur: apporteurRef.current,
        courtier: courtierRef.current,
        client: clientRef.current,
      };
      Object.entries(map).forEach(([key, el]) => {
        if (!el) return;
        const isCurrent = key === activeFocus;
        gsap.to(el, {
          y: isCurrent ? -4 : 0,
          scale: isCurrent ? 1.01 : 0.99,
          opacity: isCurrent ? 1 : mode === 'demo' ? 0.9 : 1,
          duration: D.base,
          ease: E.out,
        });
      });
    },
    { scope: stageRef, dependencies: [activeFocus, mode, _hydrated, Boolean(focus), reducedMotion] }
  );

  // GSAP transition when toggling Apporteur phone <-> web
  useGSAP(
    () => {
      if (!apporteurShellRef.current || reducedMotion) return;
      gsap.fromTo(
        apporteurShellRef.current,
        { scale: 0.95, y: 8, opacity: 0.4 },
        { scale: 1, y: 0, opacity: 1, duration: D.base, ease: E.out, clearProps: 'transform,opacity' }
      );
    },
    { scope: apporteurRef, dependencies: [deviceApporteur, reducedMotion] }
  );

  // GSAP transition when toggling Client phone <-> web
  useGSAP(
    () => {
      if (!clientShellRef.current || reducedMotion) return;
      gsap.fromTo(
        clientShellRef.current,
        { scale: 0.95, y: 8, opacity: 0.4 },
        { scale: 1, y: 0, opacity: 1, duration: D.base, ease: E.out, clearProps: 'transform,opacity' }
      );
    },
    { scope: clientRef, dependencies: [deviceClient, reducedMotion] }
  );

  // GSAP transition when opening centered mobile simulation modal
  useGSAP(
    () => {
      if (!mobileModal || !mobileModalRef.current || reducedMotion) return;
      gsap.fromTo(
        mobileModalRef.current,
        { scale: 0.94, y: 16, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: D.base, ease: E.out, clearProps: 'transform,opacity' }
      );
    },
    { dependencies: [mobileModal, reducedMotion] }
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

  // Fullscreen focus mode for any workspace
  if (focus) {
    return (
      <FlightLayerProvider>
        <div className="fixed inset-0 bg-brume z-40 flex flex-col">
          <div className="flex items-center gap-3 px-4 py-3 bg-papier border-b border-trait shrink-0">
            <button
              onClick={() => setFocus(null)}
              className="flex items-center gap-1 text-sm text-lagon font-medium hover:underline cursor-pointer"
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
              {focus === 'courtier' && (
                <CourtierApp
                  initialView={beatCfg.courtierView}
                  initialDossierTab={beatCfg.courtierTab}
                />
              )}
              {focus === 'client' && <ClientApp initialTab={beatCfg.clientTab} />}
              {focus === 'apporteur' && <ApporteurApp initialTab={beatCfg.apporteurTab} />}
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
        <TopBar
          mode={mode}
          onModeChange={setMode}
          reducedMotion={reducedMotion}
          onToggleMotion={() => setReducedMotion(!reducedMotion)}
          onReset={reset}
          onOpenGuide={() => setShowFlowGuide(true)}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col gap-4">
          {/* Sequence Header */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-lagon-pale text-lagon text-[11px] font-semibold num">
                  Étape {String(dossier.etape).padStart(2, '0')}
                  {currentBeat.id === 'E02b' || currentBeat.id === 'E04' ? ' bis' : ''} / 15
                </span>
                <FinancementBadge type={dossier.typeFinancement} compact />
              </div>
              <h1 className="text-xl sm:text-2xl font-display font-bold text-encre tracking-tight">
                {beatCfg.headline}
              </h1>
              <p className="text-xs sm:text-sm text-encre-60 mt-0.5">
                {dossier.clients.join(' et ')} · {currentStepInfo?.label ?? 'Dossier'}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-encre-60">
              <span className="w-2 h-2 rounded-full bg-sauge" aria-hidden />
              <span>Données fictives · Démonstration privée</span>
            </div>
          </div>

          {/* 3-Panel Stage: Apporteur | Courtier (laptop) | Client */}
          <div
            className={clsx(
              'grid grid-cols-1 gap-4 items-stretch min-h-[480px] lg:h-[530px]',
              deviceApporteur === 'phone' && deviceClient === 'phone' && 'lg:grid-cols-[276px_minmax(0,1fr)_276px]',
              deviceApporteur === 'web' && deviceClient === 'phone' && 'lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.35fr)_276px]',
              deviceApporteur === 'phone' && deviceClient === 'web' && 'lg:grid-cols-[276px_minmax(0,1.35fr)_minmax(0,1.05fr)]',
              deviceApporteur === 'web' && deviceClient === 'web' && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)]'
            )}
          >
            {/* Left Panel: Apporteur */}
            <div ref={apporteurRef} className="flex flex-col gap-2 min-w-0 min-h-[440px] h-full overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-1 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <DeviceToggle
                    device={deviceApporteur}
                    onChange={setDeviceApporteur}
                    reducedMotion={reducedMotion}
                    label="Format Apporteur"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-encre truncate">L&apos;apporteur</p>
                    <p className="text-[11px] text-encre-60 truncate">Théo Marchetti</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    deviceApporteur === 'phone' ? setMobileModal('apporteur') : setFocus('apporteur')
                  }
                  title={
                    deviceApporteur === 'phone'
                      ? 'Simuler en vue mobile'
                      : 'Ouvrir en plein écran (touche 1)'
                  }
                  aria-label="Agrandir L'apporteur"
                  className="p-1.5 rounded-[var(--r-sm)] text-encre-60 hover:text-lagon hover:bg-papier transition-colors cursor-pointer shrink-0"
                >
                  <Maximize2 size={14} />
                </button>
              </div>

              <div
                ref={apporteurShellRef}
                onClick={() => {
                  if (deviceApporteur === 'phone') {
                    setMobileModal('apporteur');
                  } else if (mode === 'demo') {
                    setFocus('apporteur');
                  }
                }}
                className={clsx(
                  'flex-1 min-h-0 min-w-0',
                  (deviceApporteur === 'phone' || mode === 'demo') && 'cursor-pointer'
                )}
              >
                {deviceApporteur === 'phone' ? (
                  <PhoneShell isActive={activeFocus === 'apporteur'}>
                    <React.Suspense fallback={<PanelPlaceholder role="apporteur" label="A" />}>
                      <ApporteurApp compact initialTab={beatCfg.apporteurTab} />
                    </React.Suspense>
                  </PhoneShell>
                ) : (
                  <LaptopShell isActive={activeFocus === 'apporteur'}>
                    <React.Suspense fallback={<PanelPlaceholder role="apporteur" label="A" />}>
                      <ApporteurApp initialTab={beatCfg.apporteurTab} />
                    </React.Suspense>
                  </LaptopShell>
                )}
              </div>
            </div>

            {/* Center Panel: Courtier (always laptop) */}
            <div ref={courtierRef} className="flex flex-col gap-2 min-w-0 min-h-[460px] h-full overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-1 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-[var(--r-sm)] bg-lagon-pale text-lagon border border-lagon/20 flex items-center justify-center shrink-0">
                    <Monitor size={14} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-encre truncate">Le courtier</p>
                    <p className="text-[11px] text-encre-60 truncate">Nadia Benali</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFocus('courtier')}
                  title="Ouvrir en plein écran (touche 2)"
                  aria-label="Ouvrir Le courtier en plein écran"
                  className="p-1.5 rounded-[var(--r-sm)] text-encre-60 hover:text-lagon hover:bg-papier transition-colors cursor-pointer shrink-0"
                >
                  <Maximize2 size={14} />
                </button>
              </div>

              <div
                onClick={() => {
                  if (mode === 'demo') setFocus('courtier');
                }}
                className={clsx('flex-1 min-h-0 min-w-0', mode === 'demo' && 'cursor-pointer')}
              >
                <LaptopShell isActive={activeFocus === 'courtier'}>
                  <React.Suspense fallback={<PanelPlaceholder role="courtier" label="C" />}>
                    <CourtierApp
                      initialView={beatCfg.courtierView}
                      initialDossierTab={beatCfg.courtierTab}
                    />
                  </React.Suspense>
                </LaptopShell>
              </div>
            </div>

            {/* Right Panel: Client */}
            <div ref={clientRef} className="flex flex-col gap-2 min-w-0 min-h-[440px] h-full overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-1 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <DeviceToggle
                    device={deviceClient}
                    onChange={setDeviceClient}
                    reducedMotion={reducedMotion}
                    label="Format Client"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-encre truncate">Le client</p>
                    <p className="text-[11px] text-encre-60 truncate">
                      {dossier.clients[0] ?? 'Camille Lefèvre'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    deviceClient === 'phone' ? setMobileModal('client') : setFocus('client')
                  }
                  title={
                    deviceClient === 'phone'
                      ? 'Simuler en vue mobile'
                      : 'Ouvrir en plein écran (touche 3)'
                  }
                  aria-label="Agrandir Le client"
                  className="p-1.5 rounded-[var(--r-sm)] text-encre-60 hover:text-lagon hover:bg-papier transition-colors cursor-pointer shrink-0"
                >
                  <Maximize2 size={14} />
                </button>
              </div>

              <div
                ref={clientShellRef}
                onClick={() => {
                  if (deviceClient === 'phone') {
                    setMobileModal('client');
                  } else if (mode === 'demo') {
                    setFocus('client');
                  }
                }}
                className={clsx(
                  'flex-1 min-h-0 min-w-0',
                  (deviceClient === 'phone' || mode === 'demo') && 'cursor-pointer'
                )}
              >
                {deviceClient === 'phone' ? (
                  <PhoneShell isActive={activeFocus === 'client'}>
                    <React.Suspense fallback={<PanelPlaceholder role="client" label="C" />}>
                      <ClientApp compact initialTab={beatCfg.clientTab} />
                    </React.Suspense>
                  </PhoneShell>
                ) : (
                  <LaptopShell isActive={activeFocus === 'client'}>
                    <React.Suspense fallback={<PanelPlaceholder role="client" label="C" />}>
                      <ClientApp initialTab={beatCfg.clientTab} />
                    </React.Suspense>
                  </LaptopShell>
                )}
              </div>
            </div>
          </div>

          {/* 15-Step Progress Track */}
          <ProgressTrack etape={dossier.etape} reducedMotion={reducedMotion} />

          {/* Narrator Bar */}
          {currentBeat && (
            <NarratorBar
              beat={currentBeat}
              beatIndex={beat}
              totalBeats={BEATS.length}
              etape={dossier.etape}
              onPrev={back}
              onNext={next}
              showNotes={showNotes}
            />
          )}

          {/* Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-encre-60 pt-1 pb-2">
            <span>Aubépine Courtage · Prototype confidentiel</span>
            <span>L&apos;IA écrit au crayon. La courtière signe à l&apos;encre.</span>
          </footer>
        </main>

        <FlowGuideModal open={showFlowGuide} onClose={() => setShowFlowGuide(false)} />

        {/* Centered Mobile Simulation Modal (when clicking phone) */}
        {mobileModal && (
          <div
            onClick={() => setMobileModal(null)}
            className="fixed inset-0 z-50 bg-encre/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={mobileModal === 'apporteur' ? 'Simulation mobile Apporteur' : 'Simulation mobile Client'}
          >
            <div
              ref={mobileModalRef}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[390px] h-[84vh] max-h-[760px] rounded-[28px] bg-papier shadow-2xl border border-trait overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setMobileModal(null)}
                aria-label="Fermer la simulation mobile"
                className="absolute top-2.5 right-2.5 z-20 w-7 h-7 rounded-full bg-papier/90 border border-trait text-encre-60 hover:text-encre hover:bg-brume flex items-center justify-center shadow-xs cursor-pointer"
              >
                <X size={14} />
              </button>

              <div className="flex-1 min-h-0 pt-1">
                <React.Suspense fallback={<PanelPlaceholder role={mobileModal} label={mobileModal[0].toUpperCase()} />}>
                  {mobileModal === 'apporteur' ? (
                    <ApporteurApp compact initialTab={beatCfg.apporteurTab} />
                  ) : (
                    <ClientApp compact initialTab={beatCfg.clientTab} />
                  )}
                </React.Suspense>
              </div>
            </div>
          </div>
        )}
      </div>
    </FlightLayerProvider>
  );
}
