'use client';
import React, { useRef, useState } from 'react';
import { useDossierStore } from '../../lib/store/dossier.store';
import { DOSSIERS_PIPELINE, DOSSIERS_ARCHIVES, DOSSIER_LEFEVRE_INITIAL } from '../../lib/data/dossiers';
import { PHASES, STEPS } from '../../lib/domain/steps';
import { FINANCEMENT_META, FINANCEMENT_TYPES } from '../../lib/domain/financement';
import { formatEuros } from '../../lib/format';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { useReducedMotion } from '../../lib/gsap/useReducedMotion';
import { Avatar } from '../ui/Avatar';
import { Pill } from '../ui/Pill';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';
import { FinancementBadge } from '../ui/FinancementTag';
import { selectProchaineAction } from '../../lib/store/selectors';
import {
  AlertTriangle, Clock, FileText, ChevronRight, Settings,
  Home, Users, BookOpen, BarChart2, Zap
} from 'lucide-react';
import { DossierPage } from './DossierPage';
import type { Dossier, FinancementType } from '../../lib/domain/types';

// ---- Sidebar ----
function Sidebar({ active, onSelect }: { active: string; onSelect: (v: string) => void }) {
  const items = [
    { id: 'dashboard', label: "Aujourd'hui", icon: <Home size={16} /> },
    { id: 'dossiers', label: 'Dossiers', icon: <FileText size={16} /> },
    { id: 'apporteurs', label: 'Apporteurs', icon: <Users size={16} /> },
    { id: 'regles', label: 'Règles du cabinet', icon: <BookOpen size={16} /> },
    { id: 'pilotage', label: 'Pilotage', icon: <BarChart2 size={16} />, disabled: true },
  ];
  return (
    <nav className="w-44 shrink-0 bg-papier border-r border-trait flex flex-col h-full">
      <div className="p-4 border-b border-trait">
        <span className="text-base font-display font-bold text-encre">Seuil</span>
        <span className="ml-1 text-xs text-encre-60">Courtier</span>
      </div>
      <ul className="flex-1 py-2">
        {items.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => !item.disabled && onSelect(item.id)}
              disabled={item.disabled}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors
                ${active === item.id ? 'bg-lagon-pale text-lagon font-medium' : 'text-encre-60 hover:bg-brume hover:text-encre'}
                ${item.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.disabled && <span className="ml-auto text-[10px] text-encre-60">bientôt</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="p-4 border-t border-trait">
        <div className="flex items-center gap-2">
          <Avatar name="Nadia Benali" size="sm" />
          <div>
            <p className="text-xs font-medium text-encre">Nadia Benali</p>
            <p className="text-[10px] text-encre-60">Courtière</p>
          </div>
        </div>
      </div>
    </nav>
  );
}

// ---- DossierCard ----
function DossierCard({ dossier, onClick }: { dossier: Dossier; onClick: () => void }) {
  const stepInfo = STEPS.find((s) => s.id === dossier.etape);
  const hasVigilance = dossier.vigilances.length >= 3;

  return (
    <Card
      variant="interactive"
      onClick={onClick}
      className="gsap-pipeline-card p-3 w-44 shrink-0 flex flex-col gap-1.5"
    >
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold text-encre leading-tight truncate max-w-[100px]">
          {dossier.clients[0].split(' ')[1]}
        </p>
        {dossier.vigilances.length > 0 && (
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${hasVigilance ? 'bg-red-50 text-brique' : 'bg-amber-50 text-ambre'}`}>
            {dossier.vigilances.length}
          </span>
        )}
      </div>
      <div>
        <FinancementBadge type={dossier.typeFinancement} compact />
      </div>
      <p className="text-xs text-encre-60 num">{formatEuros(dossier.montant)}</p>
      <Pill variant={dossier.etape <= 2 ? 'neutre' : dossier.etape <= 4 ? 'attention' : 'en-cours'} className="text-[9px] px-1.5 w-fit">
        {dossier.etape}. {stepInfo?.label.substring(0, 10)}
      </Pill>
    </Card>
  );
}

// ---- Pipeline Board ----
function PipelineBoard({
  onOpenDossier,
  finFilter,
}: {
  onOpenDossier: (id: string) => void;
  finFilter: FinancementType | 'tous';
}) {
  const dossier = useDossierStore((s) => s.dossier);
  const reducedMotion = useReducedMotion();
  const boardRef = useRef<HTMLDivElement>(null);
  const allDossiers = [dossier, ...DOSSIERS_PIPELINE].filter(
    (d) => finFilter === 'tous' || d.typeFinancement === finFilter
  );

  useGSAP(
    () => {
      if (!boardRef.current || reducedMotion) return;
      const cards = boardRef.current.querySelectorAll('.gsap-pipeline-card');
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        { y: 10, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: D.base,
          ease: E.out,
          stagger: 0.03,
          clearProps: 'transform,opacity',
        }
      );
    },
    { scope: boardRef, dependencies: [finFilter, reducedMotion] }
  );

  return (
    <div ref={boardRef} className="flex gap-4 overflow-x-auto pb-2">
      {PHASES.map((phase) => {
        const cards = allDossiers.filter((d) => phase.steps.includes(d.etape));
        return (
          <div key={phase.label} className="shrink-0 w-48">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-encre-80">{phase.label}</span>
              <span className="text-[10px] text-encre-60 bg-brume rounded-full px-1.5 py-0.5">{cards.length}</span>
            </div>
            <div className="flex flex-col gap-2 min-h-[80px]">
              {cards.length === 0 ? (
                <p className="text-xs text-encre-60 py-4 text-center">Aucun dossier</p>
              ) : (
                cards.map((d) => (
                  <DossierCard key={d.id} dossier={d} onClick={() => onOpenDossier(d.id)} />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---- Radar de vigilance ----
function VigilanceRadar({ onOpenDossier }: { onOpenDossier: (id: string) => void }) {
  const dossier = useDossierStore((s) => s.dossier);
  const allDossiers = [dossier, ...DOSSIERS_PIPELINE];
  const watchList = allDossiers.filter((d) => d.vigilances.length >= 3);

  if (watchList.length === 0) {
    return <EmptyState message="Aucun dossier sous surveillance." />;
  }
  return (
    <div className="flex flex-col gap-2">
      {watchList.map((d) => (
        <Card key={d.id} variant="flat" className="p-3 cursor-pointer hover:bg-brume" onClick={() => onOpenDossier(d.id)}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-encre">{d.clients[0].split(' ')[1]}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {d.vigilances.slice(0, 3).map((v) => (
                  <span key={v} className="text-[10px] bg-amber-50 text-ambre px-1.5 py-0.5 rounded-full">{v.substring(0, 20)}…</span>
                ))}
                {d.vigilances.length > 3 && <span className="text-[10px] text-encre-60">+{d.vigilances.length - 3}</span>}
              </div>
            </div>
            <AlertTriangle size={14} className="text-ambre shrink-0 mt-0.5" />
          </div>
        </Card>
      ))}
    </div>
  );
}

// ---- Todo List ----
function TodoList({ onOpenDossier }: { onOpenDossier: (id: string) => void }) {
  const store = useDossierStore();
  const prochaineAction = selectProchaineAction(store);
  const dossier = store.dossier;

  const items: {
    id: string;
    client: string;
    typeFinancement: FinancementType;
    action: string;
    blocked?: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'lefevre',
      client: `${dossier.clients[0].split(' ')[1]} & ${dossier.clients[1].split(' ')[1]}`,
      typeFinancement: dossier.typeFinancement ?? 'immobilier',
      action: prochaineAction.label,
      blocked: prochaineAction.blocked,
      icon: prochaineAction.blocked ? <Clock size={14} className="text-ambre" /> : <Zap size={14} className="text-lagon" />,
    },
    { id: 'nguyen', client: 'Nguyen', typeFinancement: 'immobilier', action: 'Pièce manquante depuis 6 j — Relancer', icon: <AlertTriangle size={14} className="text-brique" /> },
    { id: 'moreau', client: 'Moreau', typeFinancement: 'immobilier', action: 'Avis de faisabilité à valider', icon: <Zap size={14} className="text-lagon" /> },
    { id: 'okafor', client: 'Okafor', typeFinancement: 'professionnel', action: 'Opportunité pro à qualifier', icon: <Zap size={14} className="text-lagon" /> },
    { id: 'rossi', client: 'Rossi', typeFinancement: 'consommation', action: 'Justificatifs conso à vérifier', icon: <Clock size={14} className="text-ambre" /> },
  ];

  return (
    <div className="flex flex-col divide-y divide-trait">
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-3 py-3">
          <span className="shrink-0">{item.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-encre">{item.client}</span>
              <FinancementBadge type={item.typeFinancement} compact />
            </div>
            <p className="text-xs text-encre-60 mt-0.5">{item.action}</p>
            {item.blocked && <p className="text-xs text-ambre mt-0.5">{item.blocked}</p>}
          </div>
          <Button variant="secondary" size="sm" onClick={() => onOpenDossier(item.id)}>
            Ouvrir
          </Button>
        </div>
      ))}
    </div>
  );
}

// ---- Dashboard ----
function Dashboard({ onOpenDossier }: { onOpenDossier: (id: string) => void }) {
  const dossier = useDossierStore((s) => s.dossier);
  const [finFilter, setFinFilter] = useState<FinancementType | 'tous'>('tous');
  const allDossiers = [dossier, ...DOSSIERS_PIPELINE];
  const actifs = allDossiers.length;
  const aTraiter = allDossiers.filter((d) => d.vigilances.length > 0 || d.etape <= 4).length;
  const aSurveiller = allDossiers.filter((d) => d.vigilances.length >= 3).length;

  return (
    <div className="flex flex-col h-full overflow-auto bg-brume">
      {/* Header */}
      <div className="bg-papier border-b border-trait px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-encre">
          Bonjour Nadia. <span className="font-semibold">{actifs} dossiers actifs</span>,{' '}
          <span className="font-semibold text-lagon">{aTraiter} à traiter</span>,{' '}
          <span className="font-semibold text-ambre">{aSurveiller} à surveiller</span>.
        </p>

        {/* Filtre par tag financement */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrer par financement">
          <button
            onClick={() => setFinFilter('tous')}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              finFilter === 'tous'
                ? 'bg-encre text-papier border-encre'
                : 'bg-papier text-encre-60 border-trait hover:text-encre'
            }`}
          >
            Tous ({allDossiers.length})
          </button>
          {FINANCEMENT_TYPES.map((t) => {
            const count = allDossiers.filter((d) => d.typeFinancement === t).length;
            const active = finFilter === t;
            return (
              <button
                key={t}
                onClick={() => setFinFilter(t)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-lagon-pale text-lagon border-lagon/40'
                    : 'bg-papier text-encre-60 border-trait hover:text-encre'
                }`}
              >
                {FINANCEMENT_META[t].shortLabel} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-6 p-6 flex-1 overflow-hidden">
        {/* Left column */}
        <div className="flex-1 min-w-0 flex flex-col gap-6 overflow-auto">
          {/* À faire */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-encre">À faire maintenant</h2>
              <button className="text-xs text-lagon hover:underline">Tout voir</button>
            </div>
            <Card variant="raised" className="px-4 py-1">
              <TodoList onOpenDossier={onOpenDossier} />
            </Card>
          </div>

          {/* Pipeline */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-encre">Pipeline</h2>
            </div>
            <PipelineBoard onOpenDossier={onOpenDossier} finFilter={finFilter} />
          </div>
        </div>

        {/* Right column — Radar */}
        <div className="w-56 shrink-0">
          <h2 className="text-sm font-semibold text-encre mb-3 flex items-center gap-1.5">
            <AlertTriangle size={14} className="text-ambre" />
            Radar de vigilance
          </h2>
          <VigilanceRadar onOpenDossier={onOpenDossier} />
        </div>
      </div>
    </div>
  );
}

// ---- CourtierCompact (hook-safe compact view) ----
function CourtierCompact() {
  const dossier = useDossierStore((s) => s.dossier);
  return (
    <div className="h-full flex flex-col bg-brume text-xs overflow-hidden">
      <div className="bg-papier border-b border-trait px-3 py-2 flex items-center gap-2">
        <span className="font-bold text-encre text-sm">Seuil</span>
        <span className="text-encre-60">— Courtier</span>
      </div>
      <div className="flex-1 p-3 overflow-hidden">
        <p className="text-encre-60 mb-2">Bonjour Nadia · {new Date().toLocaleDateString('fr-FR')}</p>
        <Card variant="raised" className="p-2 mb-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-1">
            <p className="font-semibold text-encre">{dossier.clients[0].split(' ')[1]} &amp; {dossier.clients[1]?.split(' ')[1]}</p>
          </div>
          <FinancementBadge type={dossier.typeFinancement} compact />
          <p className="text-encre-60">Étape {dossier.etape} · {formatEuros(dossier.montant)}</p>
        </Card>
        <p className="text-encre-60 text-[10px]">Cliquer pour explorer →</p>
      </div>
    </div>
  );
}

// ---- CourtierApp (coquille) ----
interface CourtierAppProps { compact?: boolean }

export function CourtierApp({ compact }: CourtierAppProps) {
  const [view, setView] = useState<'dashboard' | string>('dashboard');
  const [openDossierId, setOpenDossierId] = useState<string | null>(null);

  const handleOpenDossier = (id: string) => {
    setOpenDossierId(id);
    setView('dossier');
  };

  if (compact) return <CourtierCompact />;

  return (
    <div className="flex h-full bg-brume">
      <Sidebar active={view === 'dossier' ? 'dossiers' : view} onSelect={setView} />
      <main className="flex-1 overflow-hidden">
        {view === 'dossier' && openDossierId ? (
          <DossierPage
            dossierId={openDossierId}
            onBack={() => { setView('dashboard'); setOpenDossierId(null); }}
          />
        ) : (
          <Dashboard onOpenDossier={handleOpenDossier} />
        )}
      </main>
    </div>
  );
}
