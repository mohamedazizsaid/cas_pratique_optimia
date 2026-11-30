'use client';
import React, { useRef, useState } from 'react';
import { useDossierStore } from '../../lib/store/dossier.store';
import { PHASES, STEPS } from '../../lib/domain/steps';
import { FINANCEMENT_META, FINANCEMENT_TYPES } from '../../lib/domain/financement';
import { formatEuros } from '../../lib/format';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { useReducedMotion } from '../../lib/gsap/useReducedMotion';
import { Pill } from '../ui/Pill';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { FinancementBadge } from '../ui/FinancementTag';
import { selectProchaineAction } from '../../lib/store/selectors';
import {
  AlertTriangle,
  Clock,
  FileText,
  Home,
  Folder,
  ShieldCheck,
  Search,
  Bell,
  ChevronDown,
  Plus,
  ArrowRight,
  Sparkles,
  HelpCircle,
  BarChart3,
  TrendingUp,
  Archive,
} from 'lucide-react';
import { DossierPage } from './DossierPage';
import { RelancerModal } from './RelancerModal';
import type { Dossier, FinancementType } from '../../lib/domain/types';

// ---- Sidebar ----
function Sidebar({
  active,
  todoCount,
  onSelect,
}: {
  active: string;
  todoCount: number;
  onSelect: (v: string) => void;
}) {
  const items = [
    { id: 'dashboard', label: "Aujourd'hui", icon: <Home size={16} />, badge: todoCount },
    { id: 'dossiers', label: 'Dossiers', icon: <Folder size={16} /> },
    { id: 'pilotage', label: 'Pilotage KPI', icon: <TrendingUp size={16} /> },
    { id: 'regles', label: 'Règles du cabinet', icon: <ShieldCheck size={16} /> },
  ];

  return (
    <nav className="w-40 xl:w-52 shrink-0 bg-papier border-r border-trait flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 pt-5 pb-4 flex items-center gap-2">
        <span className="text-lagon">
          <BarChart3 size={20} strokeWidth={2.4} />
        </span>
        <span className="text-lg font-display font-bold text-encre tracking-tight">
          seuil <span className="text-lagon">.</span>
        </span>
      </div>

      {/* Cabinet selector */}
      <div className="px-4 pb-4">
        <button
          type="button"
          className="w-full flex items-center justify-between px-3 py-2 rounded-[var(--r-md)] border border-trait bg-papier text-xs font-medium text-encre hover:bg-brume/60 transition-colors"
        >
          <span className="truncate">Aubépine Courtage</span>
          <ChevronDown size={14} className="text-encre-60 shrink-0" />
        </button>
      </div>

      {/* Navigation */}
      <ul className="flex-1 px-3 flex flex-col gap-1">
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--r-md)] text-sm text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-lagon-pale text-lagon font-medium'
                    : 'text-encre-80 hover:bg-brume hover:text-encre'
                }`}
              >
                <span className={isActive ? 'text-lagon' : 'text-encre-60'}>{item.icon}</span>
                <span className="flex-1 truncate">{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-lagon text-papier num">
                    {item.badge}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// ---- TopBar ----
function TopBar({
  sectionLabel,
  onSearchClick,
}: {
  sectionLabel: string;
  onSearchClick?: () => void;
}) {
  return (
    <header className="bg-papier border-b border-trait px-6 py-2.5 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-2 text-xs text-encre-60">
        <Home size={14} className="text-encre-60" />
        <span>/</span>
        <span className="text-encre font-medium">{sectionLabel}</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSearchClick}
          className="p-2 rounded-[var(--r-sm)] text-encre-60 hover:text-encre hover:bg-brume transition-colors cursor-pointer"
          aria-label="Rechercher"
        >
          <Search size={16} />
        </button>
        <button
          type="button"
          className="p-2 rounded-[var(--r-sm)] text-encre-60 hover:text-encre hover:bg-brume transition-colors cursor-pointer relative"
          aria-label="Notifications"
        >
          <Bell size={16} />
        </button>
        <div
          className="w-8 h-8 rounded-full bg-lagon-pale text-lagon font-semibold text-xs flex items-center justify-center ml-1"
          title="Nadia Benali"
        >
          NB
        </div>
      </div>
    </header>
  );
}

// ---- DossierCard (Kanban) ----
function DossierCard({
  dossier,
  onClick,
  detailed = false,
}: {
  dossier: Dossier;
  onClick: () => void;
  detailed?: boolean;
}) {
  const hasAlert = dossier.vigilances.length >= 3;
  const stepInfo = STEPS.find((s) => s.id === dossier.etape);
  const jours = dossier.id === 'nguyen' ? 6 : dossier.id === 'benoit' ? 8 : dossier.id === 'girard' ? 0 : (dossier.etape % 4) + 1;

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className="gsap-pipeline-card bg-papier rounded-[var(--r-md)] border border-trait p-3 shadow-xs hover:border-lagon/50 hover:shadow-sm transition-all cursor-pointer flex flex-col gap-1.5"
    >
      <div className="flex items-start justify-between gap-1.5">
        <p className="text-xs font-semibold text-encre leading-snug truncate">
          {dossier.clients[0]}
        </p>
        {hasAlert && <AlertTriangle size={13} className="text-ambre shrink-0 mt-0.5" />}
      </div>
      <p className="text-xs font-bold text-encre num">{formatEuros(dossier.montant)}</p>
      {detailed && (
        <span className="text-[10px] text-encre-80 bg-brume border border-trait rounded-[var(--r-sm)] px-2 py-0.5 w-fit">
          {dossier.etape} · {stepInfo?.label}
        </span>
      )}
      <div className="pt-0.5">
        <FinancementBadge type={dossier.typeFinancement} compact />
      </div>
      {detailed && (
        <div className="flex items-center justify-between pt-1.5 mt-0.5 border-t border-trait/50">
          <span
            className={`text-[10px] flex items-center gap-1 ${
              jours >= 5 ? 'text-ambre font-medium' : 'text-encre-60'
            }`}
          >
            <Clock size={10} />
            {jours === 0 ? "Aujourd'hui" : `${jours} j dans l'étape`}
          </span>
          <span className="w-5 h-5 rounded-full bg-lagon-pale text-lagon text-[9px] font-bold flex items-center justify-center">
            TM
          </span>
        </div>
      )}
    </div>
  );
}

// ---- Pipeline Board ----
function PipelineBoard({
  dossiers,
  onOpenDossier,
  animKey,
  detailed = false,
}: {
  dossiers: Dossier[];
  onOpenDossier: (id: string) => void;
  animKey: string;
  detailed?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const boardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!boardRef.current || reducedMotion) return;
      const cards = boardRef.current.querySelectorAll('.gsap-pipeline-card');
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        { y: 8, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: D.base,
          ease: E.out,
          stagger: 0.025,
          clearProps: 'transform,opacity',
        }
      );
    },
    { scope: boardRef, dependencies: [animKey, reducedMotion] }
  );

  return (
    <div ref={boardRef} className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 @6xl:grid-cols-6 gap-3">
      {PHASES.map((phase, idx) => {
        const cards = dossiers.filter((d) => phase.steps.includes(d.etape));
        const dotColor = idx === 4 ? 'bg-ambre' : 'bg-lagon';

        return (
          <div
            key={phase.label}
            className="bg-brume/60 rounded-[var(--r-md)] border border-trait/70 p-2.5 flex flex-col gap-2 min-h-[140px]"
          >
            <div className="flex items-center justify-between gap-1.5 px-0.5 pb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                <span className="text-xs font-semibold text-encre truncate">{phase.label}</span>
              </div>
              <span className="text-[11px] font-medium text-encre-60 num shrink-0">
                {cards.length}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {cards.length === 0 ? (
                <p className="text-[11px] text-encre-60 py-6 text-center">Aucun dossier</p>
              ) : (
                cards.map((d) => (
                  <DossierCard
                    key={d.id}
                    dossier={d}
                    onClick={() => onOpenDossier(d.id)}
                    detailed={detailed}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---- ArchivedDossiersGrid (partagé Dashboard + DossiersListView) ----
function ArchivedDossiersGrid({ dossiers }: { dossiers: Dossier[] }) {
  if (dossiers.length === 0) {
    return <EmptyState message="Aucun dossier archivé ne correspond à ce filtre." />;
  }
  return (
    <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-4 pt-1">
      {dossiers.map((d) => {
        const stepInfo = STEPS.find((s) => s.id === d.etape);
        const isRefus =
          d.id.includes('refuse') ||
          d.vigilances.some((v) => v.toLowerCase().includes('refus'));
        return (
          <div
            key={d.id}
            className="rounded-[var(--r-md)] border border-trait bg-brume/40 p-4 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-encre">{d.clients.join(' & ')}</p>
                <p className="text-xs text-encre-60 mt-0.5">
                  {formatEuros(d.montant)} · Apport {formatEuros(d.apport)}
                </p>
              </div>
              <Pill variant="bloque" className="text-[10px] shrink-0">
                {isRefus ? 'Refusé' : 'Abandonné'}
              </Pill>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <FinancementBadge type={d.typeFinancement} compact />
              <span className="text-[11px] bg-papier border border-trait rounded-[var(--r-sm)] px-2 py-0.5 text-encre-80">
                Dernière étape : {d.etape} · {stepInfo?.label}
              </span>
            </div>

            {d.vigilances.length > 0 && (
              <div className="flex flex-col gap-1 pt-2 border-t border-trait/60">
                <span className="text-[10px] font-semibold text-encre-60 uppercase tracking-wide">
                  Motifs enregistrés
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {d.vigilances.map((v) => (
                    <span
                      key={v}
                      className="text-[11px] bg-red-50 border border-brique/25 text-brique px-2 py-0.5 rounded-[var(--r-sm)]"
                    >
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---- Radar de vigilance ----
function VigilanceRadar({ onOpenDossier }: { onOpenDossier: (id: string) => void }) {
  const dossier = useDossierStore((s) => s.dossier);
  const portfolio = useDossierStore((s) => s.portfolio);
  const allDossiers = [dossier, ...portfolio];
  const watchList = allDossiers.filter((d) => d.vigilances.length >= 3);

  return (
    <Card variant="raised" className="p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-semibold text-encre flex items-center gap-2">
            <AlertTriangle size={15} className="text-ambre" />
            Radar de vigilance
          </h2>
          <span className="w-2 h-2 rounded-full bg-ambre" />
        </div>
        <p className="text-xs text-encre-60 mb-4">
          {watchList.length === 0
            ? 'Aucun dossier sous surveillance.'
            : watchList.length === 1
            ? 'Un dossier demande votre attention.'
            : `${watchList.length} dossiers demandent votre attention.`}
        </p>

        {watchList.length === 0 ? (
          <EmptyState message="Aucune alerte active." />
        ) : (
          <div className="flex flex-col gap-3">
            {watchList.map((d) => (
              <div key={d.id} className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenDossier(d.id)}
                  className="w-full rounded-[var(--r-md)] border border-trait bg-brume/40 hover:border-lagon/50 hover:bg-brume/80 transition-colors p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="text-xs font-semibold text-encre truncate">
                      {d.clients[0]}
                    </span>
                    <span className="text-[11px] font-medium bg-amber-100/80 text-ambre px-2 py-0.5 rounded-full whitespace-nowrap">
                      {d.vigilances.length} points de vigilance
                    </span>
                  </div>
                  <ArrowRight size={14} className="text-encre-60 shrink-0" />
                </button>

                <div className="flex flex-wrap gap-1.5 items-center">
                  <FinancementBadge type={d.typeFinancement} compact />
                  {d.vigilances.slice(0, 3).map((v) => (
                    <span
                      key={v}
                      className="text-[11px] bg-brume border border-trait text-encre-80 px-2 py-0.5 rounded-[var(--r-sm)]"
                    >
                      {v.length > 18 ? `${v.substring(0, 18)}…` : v}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-[11px] text-encre-60 flex items-center gap-1.5 mt-4 pt-3 border-t border-trait/60">
        <HelpCircle size={12} className="shrink-0" />
        Alerte à partir de 3 points
      </p>
    </Card>
  );
}

// ---- Todo List ----
function TodoList({
  onOpenDossier,
  onRelancer,
}: {
  onOpenDossier: (id: string) => void;
  onRelancer: (destinataire: string) => void;
}) {
  const store = useDossierStore();
  const prochaineAction = selectProchaineAction(store);
  const dossier = store.dossier;
  // Lire les dossiers du portfolio depuis le store pour refléter le type de financement enregistré
  const portfolio = store.portfolio;
  const nguyenD = portfolio.find((d) => d.id === 'nguyen');
  const moreauD = portfolio.find((d) => d.id === 'moreau');
  const okaforD = portfolio.find((d) => d.id === 'okafor');

  const items: {
    id: string;
    client: string;
    typeFinancement: FinancementType;
    action: string;
    cta: string;
    primary?: boolean;
    iconBg: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'lefevre',
      client: dossier.clients.join(' et '),
      typeFinancement: dossier.typeFinancement ?? 'immobilier',
      action: prochaineAction.blocked ? prochaineAction.blocked : prochaineAction.label,
      cta: prochaineAction.label.includes('Valider')
        ? 'Valider'
        : prochaineAction.label.includes('Relancer')
        ? 'Relancer'
        : 'Ouvrir',
      primary: true,
      iconBg: 'bg-amber-50 text-ambre border border-amber-200/70',
      icon: <Sparkles size={15} />,
    },
    {
      id: 'nguyen',
      client: nguyenD ? nguyenD.clients.join(' et ') : 'Minh et Lan Nguyen',
      typeFinancement: nguyenD?.typeFinancement ?? 'immobilier',
      action: 'Pièce manquante depuis 6 jours',
      cta: 'Relancer',
      iconBg: 'bg-amber-50/80 text-ambre',
      icon: <Clock size={15} />,
    },
    {
      id: 'moreau',
      client: moreauD ? moreauD.clients.join(' et ') : 'Sophie et David Moreau',
      typeFinancement: moreauD?.typeFinancement ?? 'immobilier',
      action: 'Avis de faisabilité à valider',
      cta: 'Ouvrir',
      iconBg: 'bg-lagon-pale text-lagon',
      icon: <ShieldCheck size={15} />,
    },
    {
      id: 'okafor',
      client: okaforD ? okaforD.clients[0] : 'Marcus Okafor',
      typeFinancement: okaforD?.typeFinancement ?? 'professionnel',
      action: 'Financement professionnel à qualifier',
      cta: 'Ouvrir',
      iconBg: 'bg-brume text-encre-60',
      icon: <FileText size={15} />,
    },
  ];

  return (
    <div className="flex flex-col divide-y divide-trait">
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-3.5 py-3 first:pt-1 last:pb-1">
          <div className={`w-9 h-9 rounded-[var(--r-md)] flex items-center justify-center shrink-0 ${item.iconBg}`}>
            {item.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-encre truncate">{item.client}</span>
              <FinancementBadge type={item.typeFinancement} compact />
            </div>
            <p className="text-xs text-encre-60 mt-0.5 truncate">{item.action}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (item.cta === 'Relancer') {
                onRelancer(item.client.split(' ')[0]);
              } else {
                onOpenDossier(item.id);
              }
            }}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-[var(--r-md)] transition-colors shrink-0 cursor-pointer ${
              item.primary
                ? 'border border-trait bg-papier text-encre hover:bg-brume shadow-xs'
                : 'text-encre-80 hover:text-lagon hover:bg-brume/60'
            }`}
          >
            {item.cta}
            <ArrowRight size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}

// ---- Dashboard ----
function Dashboard({ onOpenDossier }: { onOpenDossier: (id: string) => void }) {
  const dossier = useDossierStore((s) => s.dossier);
  const portfolio = useDossierStore((s) => s.portfolio);
  const archives = useDossierStore((s) => s.archives);
  const [archiveMode, setArchiveMode] = useState<'actifs' | 'archives'>('actifs');
  const [finFilter, setFinFilter] = useState<FinancementType | 'tous'>('tous');
  const [search, setSearch] = useState('');
  const [relancerOpen, setRelancerOpen] = useState(false);
  const [relancerDest, setRelancerDest] = useState('Minh');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const allDossiers = [dossier, ...portfolio];
  const actifs = allDossiers.length;
  const aTraiter = allDossiers.filter((d) => d.vigilances.length > 0 || d.etape <= 4).length;
  const aSurveiller = allDossiers.filter((d) => d.vigilances.length >= 3).length;

  const sourceList = archiveMode === 'archives' ? archives : allDossiers;
  const filteredDossiers = sourceList.filter((d) => {
    const matchType = finFilter === 'tous' || d.typeFinancement === finFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || d.clients.some((c) => c.toLowerCase().includes(q));
    return matchType && matchSearch;
  });

  const hydrated = useDossierStore((s) => s._hydrated);
  const formattedDate = hydrated
    ? (() => {
        const d = new Intl.DateTimeFormat('fr-FR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date());
        return d.charAt(0).toUpperCase() + d.slice(1);
      })()
    : 'Vendredi 27 novembre 2026';

  useGSAP(
    () => {
      if (!containerRef.current || reducedMotion) return;
      const blocks = containerRef.current.querySelectorAll('.gsap-block');
      if (!blocks.length) return;
      gsap.fromTo(
        blocks,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: D.base,
          ease: E.out,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        }
      );
    },
    { scope: containerRef, dependencies: [reducedMotion] }
  );

  return (
    <div className="flex flex-col h-full overflow-hidden bg-brume">
      <TopBar
        sectionLabel="Aujourd'hui"
        onSearchClick={() => searchInputRef.current?.focus()}
      />

      <div ref={containerRef} className="flex-1 overflow-y-auto px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col gap-6">
          {/* Greeting Header */}
          <div className="gsap-block flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-encre-60 mb-1">{formattedDate}</p>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-encre leading-tight">
                Bonjour Nadia.
              </h1>
              <p className="text-xs sm:text-sm text-encre-60 mt-1">
                <span className="font-semibold text-encre">{actifs} dossiers actifs</span> ·{' '}
                <span>{aTraiter} à traiter</span> ·{' '}
                <span className="font-medium text-ambre">{aSurveiller} à surveiller</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenDossier('lefevre')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--r-md)] border border-trait bg-papier text-xs font-medium text-encre shadow-xs hover:bg-brume/60 transition-colors cursor-pointer"
            >
              <Plus size={14} />
              Nouveau dossier
            </button>
          </div>

          {/* Top Grid: À faire maintenant + Radar de vigilance */}
          <div className="gsap-block grid grid-cols-1 @2xl:grid-cols-12 gap-5 items-stretch">
            <Card variant="raised" className="@2xl:col-span-7 @4xl:col-span-8 p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-encre">À faire maintenant</h2>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-lagon-pale text-lagon num">
                    4
                  </span>
                </div>
                <span className="text-xs text-encre-60">Par ordre de priorité</span>
              </div>
              <TodoList
                onOpenDossier={onOpenDossier}
                onRelancer={(dest) => { setRelancerDest(dest); setRelancerOpen(true); }}
              />
            </Card>

            <div className="@2xl:col-span-5 @4xl:col-span-4">
              <VigilanceRadar onOpenDossier={onOpenDossier} />
            </div>
          </div>

          {/* Bottom: Vos dossiers, en mouvement */}
          <Card variant="raised" className="gsap-block p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-sm font-semibold text-encre">Vos dossiers, en mouvement</h2>

                <div className="inline-flex items-center p-0.5 rounded-[var(--r-md)] bg-brume border border-trait">
                  <button
                    type="button"
                    onClick={() => setArchiveMode('actifs')}
                    className={`px-2.5 py-1 rounded-[var(--r-sm)] text-[11px] font-medium transition-colors cursor-pointer ${
                      archiveMode === 'actifs'
                        ? 'bg-papier text-encre shadow-xs'
                        : 'text-encre-60 hover:text-encre'
                    }`}
                  >
                    Actifs ({allDossiers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchiveMode('archives')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--r-sm)] text-[11px] font-medium transition-colors cursor-pointer ${
                      archiveMode === 'archives'
                        ? 'bg-papier text-brique shadow-xs'
                        : 'text-encre-60 hover:text-encre'
                    }`}
                  >
                    <Archive size={11} />
                    Archivés ({archives.length})
                  </button>
                </div>

                {/* Filtre par tag financement */}
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Filtrer par financement"
                >
                  <button
                    type="button"
                    onClick={() => setFinFilter('tous')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                      finFilter === 'tous'
                        ? 'bg-encre text-papier border-encre'
                        : 'bg-papier text-encre-60 border-trait hover:text-encre'
                    }`}
                  >
                    Tous ({sourceList.length})
                  </button>
                  {FINANCEMENT_TYPES.map((t) => {
                    const count = sourceList.filter((d) => d.typeFinancement === t).length;
                    const active = finFilter === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFinFilter(t)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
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

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search
                    size={13}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-encre-60 pointer-events-none"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher un dossier"
                    className="pl-8 pr-3 py-1.5 text-xs border border-trait rounded-[var(--r-md)] bg-brume/50 text-encre placeholder:text-encre-60 focus:outline-none focus:ring-2 focus:ring-lagon/30 w-44 sm:w-52"
                  />
                </div>
                <span className="px-2.5 py-1.5 rounded-[var(--r-md)] border border-trait bg-papier text-xs font-medium text-encre num whitespace-nowrap">
                  {filteredDossiers.length} {archiveMode === 'archives' ? 'archivés' : 'actifs'}
                </span>
              </div>
            </div>

            {archiveMode === 'archives' ? (
              <ArchivedDossiersGrid dossiers={filteredDossiers} />
            ) : (
              <PipelineBoard
                dossiers={filteredDossiers}
                onOpenDossier={onOpenDossier}
                animKey={`${finFilter}-${search}`}
              />
            )}
          </Card>
        </div>
      </div>

      <RelancerModal
        open={relancerOpen}
        onOpenChange={setRelancerOpen}
        destinataire={relancerDest}
      />
    </div>
  );
}

// ---- DossiersListView (onglet Dossiers) — Kanban full page ----
function DossiersListView({ onOpenDossier }: { onOpenDossier: (id: string) => void }) {
  const dossier = useDossierStore((s) => s.dossier);
  const portfolio = useDossierStore((s) => s.portfolio);
  const archives = useDossierStore((s) => s.archives);
  const [archiveMode, setArchiveMode] = useState<'actifs' | 'archives'>('actifs');
  const [finFilter, setFinFilter] = useState<FinancementType | 'tous'>('tous');
  const [search, setSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const allDossiers = [dossier, ...portfolio];
  const actifs = allDossiers.length;
  const aTraiter = allDossiers.filter((d) => d.vigilances.length > 0 || d.etape <= 4).length;
  const aSurveiller = allDossiers.filter((d) => d.vigilances.length >= 3).length;

  const sourceList = archiveMode === 'archives' ? archives : allDossiers;
  const filteredDossiers = sourceList.filter((d) => {
    const matchType = finFilter === 'tous' || d.typeFinancement === finFilter;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || d.clients.some((c) => c.toLowerCase().includes(q));
    return matchType && matchSearch;
  });

  const hydrated = useDossierStore((s) => s._hydrated);
  const formattedDate = hydrated
    ? (() => {
        const d = new Intl.DateTimeFormat('fr-FR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date());
        return d.charAt(0).toUpperCase() + d.slice(1);
      })()
    : 'Vendredi 27 novembre 2026';

  useGSAP(
    () => {
      if (!containerRef.current || reducedMotion) return;
      const cards = containerRef.current.querySelectorAll('.gsap-pipeline-card');
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: D.base, ease: E.out, stagger: 0.025, clearProps: 'transform,opacity' }
      );
    },
    { scope: containerRef, dependencies: [`${finFilter}-${search}`, reducedMotion] }
  );

  return (
    <div className="flex flex-col h-full overflow-hidden bg-brume">
      <TopBar
        sectionLabel="Dossiers"
        onSearchClick={() => searchInputRef.current?.focus()}
      />

      <div ref={containerRef} className="flex-1 overflow-y-auto px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col gap-6">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-encre-60 mb-1">{formattedDate}</p>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-encre leading-tight">
                Vos dossiers
              </h1>
              <p className="text-xs sm:text-sm text-encre-60 mt-1">
                <span className="font-semibold text-encre">{actifs} dossiers actifs</span> ·{' '}
                <span>{aTraiter} à traiter</span> ·{' '}
                <span className="font-medium text-ambre">{aSurveiller} à surveiller</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenDossier('lefevre')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--r-md)] border border-trait bg-papier text-xs font-medium text-encre shadow-xs hover:bg-brume/60 transition-colors cursor-pointer"
            >
              <Plus size={14} />
              Nouveau dossier
            </button>
          </div>

          {/* Filter + Search bar */}
          <Card variant="raised" className="p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center p-0.5 rounded-[var(--r-md)] bg-brume border border-trait">
                  <button
                    type="button"
                    onClick={() => setArchiveMode('actifs')}
                    className={`px-3 py-1 rounded-[var(--r-sm)] text-xs font-medium transition-colors cursor-pointer ${
                      archiveMode === 'actifs'
                        ? 'bg-papier text-encre shadow-xs'
                        : 'text-encre-60 hover:text-encre'
                    }`}
                  >
                    Actifs ({allDossiers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchiveMode('archives')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--r-sm)] text-xs font-medium transition-colors cursor-pointer ${
                      archiveMode === 'archives'
                        ? 'bg-papier text-brique shadow-xs'
                        : 'text-encre-60 hover:text-encre'
                    }`}
                  >
                    <Archive size={12} />
                    Archivés ({archives.length})
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrer par financement">
                  <button
                    type="button"
                    onClick={() => setFinFilter('tous')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                      finFilter === 'tous'
                        ? 'bg-encre text-papier border-encre'
                        : 'bg-papier text-encre-60 border-trait hover:text-encre'
                    }`}
                  >
                    Tous ({sourceList.length})
                  </button>
                  {FINANCEMENT_TYPES.map((t) => {
                    const count = sourceList.filter((d) => d.typeFinancement === t).length;
                    const active = finFilter === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFinFilter(t)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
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

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-encre-60 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher un dossier"
                    className="pl-8 pr-3 py-1.5 text-xs border border-trait rounded-[var(--r-md)] bg-brume/50 text-encre placeholder:text-encre-60 focus:outline-none focus:ring-2 focus:ring-lagon/30 w-44 sm:w-52"
                  />
                </div>
                <span className="px-2.5 py-1.5 rounded-[var(--r-md)] border border-trait bg-papier text-xs font-medium text-encre num whitespace-nowrap">
                  {filteredDossiers.length} {archiveMode === 'archives' ? 'archivés' : 'actifs'}
                </span>
              </div>
            </div>

            {archiveMode === 'archives' ? (
              <ArchivedDossiersGrid dossiers={filteredDossiers} />
            ) : (
              <PipelineBoard
                dossiers={filteredDossiers}
                onOpenDossier={onOpenDossier}
                animKey={`dossiers-${finFilter}-${search}`}
                detailed
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ---- PilotageView (Vue Dirigeant KPI) ----
function PilotageView() {
  const dossier = useDossierStore((s) => s.dossier);
  const portfolio = useDossierStore((s) => s.portfolio);
  const archives = useDossierStore((s) => s.archives);

  const allActive = [dossier, ...portfolio];
  const volumeTotal = allActive.reduce((sum, d) => sum + d.montant, 0);

  const honorairesEncaisses = allActive
    .filter((d) => d.facture?.payeParCabinet)
    .reduce((sum, d) => sum + (d.facture?.montant ?? 0), 0);
  const honorairesAttente = allActive
    .filter((d) => d.facture && !d.facture.payeParCabinet)
    .reduce((sum, d) => sum + (d.facture?.montant ?? 0), 0);

  const commissionsVersees = allActive
    .filter((d) => d.commission?.etat === 'versee')
    .reduce((sum, d) => sum + (d.commission?.montant ?? 0), 0);
  const commissionsDues = allActive
    .filter((d) => d.commission && d.commission.etat !== 'versee')
    .reduce((sum, d) => sum + (d.commission?.montant ?? 0), 0);

  const delaiMoyenJours = Math.round(
    allActive.reduce((sum, d) => sum + d.etape * 5, 0) / Math.max(1, allActive.length)
  );
  const tauxConversion = Math.round(
    (allActive.length / Math.max(1, allActive.length + archives.length)) * 100
  );

  const buckets = [
    { label: 'Qualification & Pièces (Étapes 1–5)', count: allActive.filter((d) => d.etape <= 5).length },
    { label: 'Montage & Banques (Étapes 6–10)', count: allActive.filter((d) => d.etape >= 6 && d.etape <= 10).length },
    { label: 'Offres & Clôture (Étapes 11–15)', count: allActive.filter((d) => d.etape >= 11).length },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden bg-brume">
      <TopBar sectionLabel="Pilotage KPI" />
      <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-lagon font-semibold uppercase tracking-wide mb-1">
                Vue Dirigeant · Aubépine Courtage
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-encre leading-tight">
                Pilotage du cabinet
              </h1>
              <p className="text-xs sm:text-sm text-encre-60 mt-1">
                Chiffre d&apos;affaires, délais moyens et rémunérations apporteurs calculés en direct.
              </p>
            </div>
            <Pill variant="ok" className="text-xs">
              Transformation : {tauxConversion} % ({allActive.length} actifs / {archives.length} archivés)
            </Pill>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card variant="raised" className="p-4 flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-encre-60 uppercase tracking-wide">
                Volume financé actif
              </span>
              <span className="text-2xl font-display font-bold text-encre num">
                {formatEuros(volumeTotal)}
              </span>
              <span className="text-[11px] text-encre-60">
                Sur {allActive.length} dossiers en cours
              </span>
            </Card>

            <Card variant="raised" className="p-4 flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-encre-60 uppercase tracking-wide">
                Honoraires cabinet
              </span>
              <span className="text-2xl font-display font-bold text-lagon num">
                {formatEuros(honorairesEncaisses)}
              </span>
              <span className="text-[11px] text-encre-60 num">
                Encaissés · {formatEuros(honorairesAttente)} en attente
              </span>
            </Card>

            <Card variant="raised" className="p-4 flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-encre-60 uppercase tracking-wide">
                Rémunérations apporteurs
              </span>
              <span className="text-2xl font-display font-bold text-encre num">
                {formatEuros(commissionsDues + commissionsVersees)}
              </span>
              <span className="text-[11px] text-encre-60 num">
                {formatEuros(commissionsVersees)} versées · {formatEuros(commissionsDues)} dues/est.
              </span>
            </Card>

            <Card variant="raised" className="p-4 flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-encre-60 uppercase tracking-wide">
                Délai moyen simulé
              </span>
              <span className="text-2xl font-display font-bold text-encre num">
                {delaiMoyenJours} jours
              </span>
              <span className="text-[11px] text-encre-60">
                Avancement moyen du pipeline
              </span>
            </Card>
          </div>

          {/* Répartition par phase & Financement */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card variant="raised" className="p-5 flex flex-col gap-4">
              <h2 className="text-sm font-semibold text-encre">Dossiers actifs par tranche d&apos;étapes</h2>
              <div className="flex flex-col gap-3">
                {buckets.map((b) => {
                  const pct = Math.round((b.count / Math.max(1, allActive.length)) * 100);
                  return (
                    <div key={b.label} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-encre-80 font-medium">{b.label}</span>
                        <span className="font-bold text-encre num">
                          {b.count} ({pct} %)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-brume overflow-hidden">
                        <div className="h-full bg-lagon rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card variant="raised" className="p-5 flex flex-col gap-4">
              <h2 className="text-sm font-semibold text-encre">Répartition par nature de financement</h2>
              <div className="flex flex-col gap-3">
                {FINANCEMENT_TYPES.map((t) => {
                  const list = allActive.filter((d) => d.typeFinancement === t);
                  const vol = list.reduce((s, d) => s + d.montant, 0);
                  return (
                    <div
                      key={t}
                      className="flex items-center justify-between p-3 rounded-[var(--r-md)] bg-brume/50 border border-trait"
                    >
                      <div className="flex items-center gap-2.5">
                        <FinancementBadge type={t} compact />
                        <span className="text-xs text-encre-60 num">{list.length} dossiers</span>
                      </div>
                      <span className="text-sm font-bold text-encre num">{formatEuros(vol)}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- ReglesView (onglet Règles du cabinet) ----
function ReglesView() {
  return (
    <div className="flex flex-col h-full overflow-hidden bg-brume">
      <TopBar sectionLabel="Règles du cabinet" />
      <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          <h1 className="text-2xl font-display font-bold text-encre">Règles du cabinet</h1>
          <Card variant="raised" className="p-5 flex flex-col gap-3">
            <div className="p-3.5 rounded-[var(--r-md)] bg-lagon-pale/60 border border-lagon/20">
              <p className="text-sm font-semibold text-lagon">R1 — Mandat après avis</p>
              <p className="text-xs text-encre-80 mt-1">
                Le mandat de courtage ne peut être envoyé qu&apos;après validation de l&apos;avis de faisabilité.
              </p>
            </div>
            <div className="p-3.5 rounded-[var(--r-md)] bg-surligneur/25 border border-ambre/20">
              <p className="text-sm font-semibold text-encre">R2 — Validation des lectures IA</p>
              <p className="text-xs text-encre-80 mt-1">
                Seules les lectures validées ou corrigées par le courtier alimentent le calcul d&apos;endettement.
              </p>
            </div>
            <div className="p-3.5 rounded-[var(--r-md)] bg-brume border border-trait">
              <p className="text-sm font-semibold text-encre">R3 — Commission apporteur due</p>
              <p className="text-xs text-encre-80 mt-1">
                La rémunération de l&apos;apporteur est due uniquement après encaissement des honoraires par le cabinet.
              </p>
            </div>
          </Card>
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
      <div className="bg-papier border-b border-trait px-3 py-2 flex items-center justify-between gap-2">
        <span className="font-bold text-encre text-sm">seuil <span className="text-lagon">.</span></span>
        <span className="w-6 h-6 rounded-full bg-lagon-pale text-lagon text-[10px] font-semibold flex items-center justify-center">
          NB
        </span>
      </div>
      <div className="flex-1 p-3 overflow-hidden flex flex-col gap-2">
        <p className="text-encre font-semibold">Bonjour Nadia.</p>
        <Card variant="raised" className="p-2.5 flex flex-col gap-1.5">
          <p className="font-semibold text-encre">{dossier.clients.join(' & ')}</p>
          <FinancementBadge type={dossier.typeFinancement} compact />
          <p className="text-encre-60">Étape {dossier.etape} · {formatEuros(dossier.montant)}</p>
        </Card>
        <p className="mt-auto text-lagon text-[11px] font-medium">Cliquer pour explorer →</p>
      </div>
    </div>
  );
}

// ---- CourtierApp (coquille) ----
interface CourtierAppProps {
  compact?: boolean;
  initialView?: 'dashboard' | 'dossiers' | 'pilotage' | 'regles' | 'dossier';
  initialDossierTab?: 'synthese' | 'pieces' | 'analyse' | 'banques' | 'historique';
}

export function CourtierApp({
  compact,
  initialView = 'dashboard',
  initialDossierTab = 'analyse',
}: CourtierAppProps) {
  const setOpenDossierInStore = useDossierStore((s) => s.setOpenDossier);
  const [view, setView] = useState<'dashboard' | 'dossiers' | 'pilotage' | 'regles' | 'dossier'>(initialView);
  const [openDossierId, setOpenDossierId] = useState<string | null>(
    initialView === 'dossier' ? 'lefevre' : null
  );
  const [prevInitialView, setPrevInitialView] = useState(initialView);
  const [prevInitialTab, setPrevInitialTab] = useState(initialDossierTab);
  if (initialView !== prevInitialView || initialDossierTab !== prevInitialTab) {
    setPrevInitialView(initialView);
    setPrevInitialTab(initialDossierTab);
    setView(initialView);
    if (initialView === 'dossier') {
      setOpenDossierId((prev) => prev ?? 'lefevre');
    } else {
      setOpenDossierId(null);
    }
  }

  const handleOpenDossier = (id: string) => {
    setOpenDossierInStore(id);
    setOpenDossierId(id);
    setView('dossier');
  };

  if (compact) return <CourtierCompact />;

  return (
    <div className="flex h-full bg-brume">
      <Sidebar
        active={view === 'dossier' ? 'dossiers' : view}
        todoCount={4}
        onSelect={(v) => setView(v as 'dashboard' | 'dossiers' | 'pilotage' | 'regles')}
      />
      <main className="@container flex-1 min-w-0 overflow-hidden">
        {view === 'dossier' && openDossierId ? (
          <DossierPage
            dossierId={openDossierId}
            initialTab={initialDossierTab}
            onBack={() => {
              setOpenDossierInStore(null);
              setView('dashboard');
              setOpenDossierId(null);
            }}
          />
        ) : view === 'dossiers' ? (
          <DossiersListView onOpenDossier={handleOpenDossier} />
        ) : view === 'pilotage' ? (
          <PilotageView />
        ) : view === 'regles' ? (
          <ReglesView />
        ) : (
          <Dashboard onOpenDossier={handleOpenDossier} />
        )}
      </main>
    </div>
  );
}
