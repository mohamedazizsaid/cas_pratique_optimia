'use client';
import React, { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { useDossierStore } from '../../lib/store/dossier.store';
import { STEPS } from '../../lib/domain/steps';
import { BANKS } from '../../lib/data/banks';
import { TRANSACTIONS_CAMILLE_OCT } from '../../lib/data/statements';
import { mensualite, assuranceMensuelle, coutTotalCredit } from '../../lib/domain/finance';
import { R1_peutEnvoyerMandat } from '../../lib/domain/rules';
import { selectTauxEndettement, selectCalculComplet, selectLecturesImpactEnAttente } from '../../lib/store/selectors';
import { formatEuros, formatPct } from '../../lib/format';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Pill } from '../ui/Pill';
import { FinancementBadge, FinancementSelector } from '../ui/FinancementTag';
import { RelancerModal } from './RelancerModal';
import {
  AlertTriangle,
  Lock,
  ChevronLeft,
  FileText,
  Mail,
  Sparkles,
  Check,
  X,
  Building2,
  Send,
  Archive,
} from 'lucide-react';
import type { Lecture } from '../../lib/domain/types';

// ---- AiValue ----
interface AiValueProps {
  lecture: Lecture;
  onValider: () => void;
  onCorriger: () => void;
  onEcarter: () => void;
  onRedemander?: () => void;
  onSourceClick?: () => void;
}

export function AiValue({
  lecture,
  onValider,
  onCorriger,
  onEcarter,
  onRedemander,
  onSourceClick,
}: AiValueProps) {
  const ref = useRef<HTMLDivElement>(null);
  const checkRef = useRef<SVGSVGElement>(null);
  const prevStatus = useRef(lecture.status);

  useGSAP(() => {
    if (!ref.current) return;
    if (prevStatus.current !== lecture.status && lecture.status === 'validee') {
      gsap.fromTo(ref.current, { scale: 1 }, { scale: 1.02, duration: 0.1, yoyo: true, repeat: 1, ease: 'none' });
      if (checkRef.current) {
        gsap.fromTo(checkRef.current, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: D.base, ease: E.confirm });
      }
    }
    prevStatus.current = lecture.status;
  }, [lecture.status]);

  const isLow = lecture.confiance < 0.6;
  const isPending = lecture.status === 'en_attente';
  const isValidated = lecture.status === 'validee' || lecture.status === 'corrigee';
  const isRejected = lecture.status === 'ecartee';

  const valeurStr =
    typeof lecture.valeur === 'number' ? formatEuros(lecture.valeur) : String(lecture.valeur);

  const sourceOwner = lecture.source.pieceId.includes('yanis') ? 'Yanis' : 'Camille';

  return (
    <div
      ref={ref}
      className={clsx(
        'rounded-[var(--r-md)] p-3.5 transition-all bg-papier',
        isPending && !isLow && 'border-dashed border border-crayon/60',
        isLow && 'border border-dashed border-brique/50 bg-red-50/30',
        isValidated && 'border-l-[3px] border-l-lagon border border-trait bg-green-50/20',
        isRejected && 'opacity-45 border border-trait line-through'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-encre">{lecture.champ}</p>
        <Sparkles size={13} className="text-encre-60 shrink-0" />
      </div>

      <div className="flex items-baseline justify-between gap-2 mt-1.5">
        <div className="flex items-center gap-2">
          {isLow ? (
            <span className="text-sm font-semibold text-brique">Lecture impossible</span>
          ) : (
            <span
              className={clsx(
                'text-base font-bold num px-1 rounded',
                isPending ? 'bg-surligneur/60 text-encre' : 'text-encre'
              )}
            >
              {valeurStr}
            </span>
          )}
          {isValidated && (
            <svg ref={checkRef} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <circle cx="7" cy="7" r="7" fill="var(--sauge)" />
              <path d="M4 7L6 9L10 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <span className="text-xs text-encre-60 num">{Math.round(lecture.confiance * 100)}&nbsp;%</span>
      </div>

      <button
        type="button"
        onClick={onSourceClick}
        className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-lagon hover:underline cursor-pointer"
      >
        <FileText size={11} />
        <span>Relevé {sourceOwner} · p.{lecture.source.page} · ligne 2</span>
      </button>

      {isPending && !isLow && (
        <div className="flex items-center gap-2 mt-3">
          <button
            type="button"
            onClick={onValider}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--r-sm)] border border-trait bg-brume/60 hover:bg-lagon-pale hover:text-lagon hover:border-lagon/30 text-xs font-medium text-encre transition-colors cursor-pointer"
          >
            <Check size={12} />
            Valider
          </button>
          <button
            type="button"
            onClick={onCorriger}
            className="px-2.5 py-1.5 rounded-[var(--r-sm)] text-xs font-medium text-encre-80 hover:bg-brume transition-colors cursor-pointer"
          >
            Corriger
          </button>
          <button
            type="button"
            onClick={onEcarter}
            className="p-1.5 rounded-[var(--r-sm)] text-encre-60 hover:text-brique hover:bg-red-50 transition-colors cursor-pointer"
            aria-label="Écarter"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {isLow && (
        <div className="mt-3">
          <button
            type="button"
            onClick={onRedemander}
            className="w-full py-1.5 px-3 rounded-[var(--r-sm)] border border-trait bg-papier hover:bg-brume text-xs font-medium text-encre transition-colors cursor-pointer"
          >
            Redemander la pièce
          </button>
        </div>
      )}

      {isValidated && (
        <p className="text-[11px] text-sauge mt-2">
          {lecture.status === 'corrigee' ? 'Corrigé' : 'Validé'} par {lecture.validePar} · {lecture.valideA}
        </p>
      )}
    </div>
  );
}

// ---- StatementViewer ----
function StatementViewer({ activeRef, clients }: { activeRef?: string; clients: string[] }) {
  const firstName0 = clients[0]?.split(' ')[0] ?? 'Client';
  const firstName1 = clients[1]?.split(' ')[0];
  const lastName = clients[0]?.split(' ')[1] ?? '';

  const [owner, setOwner] = useState(firstName0);

  return (
    <Card variant="raised" className="p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-trait">
        <div className="flex items-center gap-2 text-xs font-semibold text-encre">
          <FileText size={14} className="text-encre-60" />
          <span>Relevé d&apos;octobre 2026</span>
        </div>
        <select
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
          className="text-xs border border-trait rounded-[var(--r-sm)] px-2.5 py-1 bg-papier text-encre"
        >
          <option value={firstName0}>{firstName0}</option>
          {firstName1 && (
            <option value={firstName1}>{firstName1}{owner === firstName1 ? ' (flou)' : ''}</option>
          )}
        </select>
      </div>

      <div className="rounded-[var(--r-md)] border border-trait bg-brume/25 p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-6 h-6 rounded-[var(--r-sm)] bg-encre text-papier text-xs font-bold flex items-center justify-center">
            a.
          </span>
          <span className="text-xs font-semibold text-encre">Banque Atlantique</span>
        </div>
        <p className="text-sm font-semibold text-encre">Relevé de compte</p>
        <p className="text-xs text-encre-60">{owner} {lastName}</p>
        <p className="text-[11px] text-encre-60 mt-0.5">Période du 1 au 31 octobre 2026</p>
        <p className="text-[11px] text-encre-60 mt-1.5 pb-2 border-b border-trait">
          Compte fictif · •••• 2026
        </p>

        <table className="w-full text-xs mt-2">
          <thead>
            <tr className="text-encre-60 border-b border-trait">
              <th className="text-left py-1.5 font-medium">Date / opération</th>
              <th className="text-right py-1.5 font-medium">Montant</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-trait/50">
            {TRANSACTIONS_CAMILLE_OCT.slice(0, 5).map((tx, i) => {
              const isActive = tx.lectureRef === activeRef;
              const amount = tx.credit ? tx.credit : tx.debit ? -tx.debit : tx.solde;
              return (
                <tr key={i} className={clsx(isActive && 'bg-surligneur/40')}>
                  <td className="py-2 pr-2 text-encre">
                    <span className="text-encre-60 mr-2 num">{tx.date.slice(0, 5)}</span>
                    <span className="font-medium">{tx.libelle}</span>
                  </td>
                  <td className="py-2 text-right num font-medium text-encre whitespace-nowrap">
                    {formatEuros(amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ---- BankComparator ----
function BankComparator({
  dureeMois,
  avisValide,
}: {
  dureeMois: number;
  avisValide: boolean;
}) {
  const [validatedIds, setValidatedIds] = useState<string[]>([]);
  const [retained, setRetained] = useState<string | null>(null);
  const [sentToBanks, setSentToBanks] = useState(false);
  const capital = 285000;

  const rows = BANKS.slice(0, 3).map((b) => {
    const m = mensualite(capital, b.taux, dureeMois);
    const ass = assuranceMensuelle(capital, b.tauxAssurance);
    const cout = coutTotalCredit(m, ass, dureeMois, b.fraisDossier, b.garantie, capital);
    return { ...b, mensualite: m, assurance: ass, coutTotal: cout };
  });

  return (
    <div className="p-6 flex flex-col gap-4 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-display font-bold text-encre">Les offres du projet</h3>
          <p className="text-xs text-encre-60 mt-0.5">
            Coût total sur {Math.round(dureeMois / 12)} ans · assurance, frais et garantie inclus
          </p>
        </div>
        <button
          type="button"
          disabled={!avisValide}
          onClick={() => setSentToBanks(true)}
          className={clsx(
            'inline-flex items-center gap-2 px-4 py-2 rounded-[var(--r-md)] text-xs font-semibold transition-colors',
            avisValide
              ? 'bg-lagon text-papier hover:bg-lagon-fonce cursor-pointer'
              : 'bg-lagon/50 text-papier cursor-not-allowed'
          )}
        >
          {avisValide ? <Send size={13} /> : <Lock size={13} />}
          {sentToBanks ? 'Envoyé aux 3 banques ✓' : 'Envoyer aux 3 banques'}
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {rows.map((r) => {
          const isOfferValidated = validatedIds.includes(r.id);
          const isRetained = retained === r.id;
          return (
            <div
              key={r.id}
              className={clsx(
                'rounded-[var(--r-md)] bg-papier p-4 transition-all',
                isOfferValidated
                  ? isRetained
                    ? 'border-2 border-lagon bg-lagon-pale/15'
                    : 'border border-trait'
                  : 'border border-dashed border-crayon/50'
              )}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 rounded-[var(--r-sm)] bg-brume flex items-center justify-center text-encre-80">
                  <Building2 size={14} />
                </span>
                <span className="text-sm font-semibold text-encre">{r.nom}</span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-3">
                <div>
                  <p className="text-[11px] text-encre-60">Taux nominal</p>
                  <p className="text-sm font-bold text-encre num">
                    {(r.taux * 100).toFixed(1).replace('.', ',')}&nbsp;%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-encre-60">Mensualité assurée</p>
                  <p className="text-sm font-bold text-encre num">
                    {isOfferValidated ? formatEuros(r.mensualite + r.assurance) : 'À valider'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-encre-60">Coût total</p>
                  <p className="text-sm font-bold text-encre num">
                    {isOfferValidated ? formatEuros(r.coutTotal) : 'À valider'}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-encre-60 mb-3">
                Assurance {(r.tauxAssurance * 100).toFixed(1).replace('.', ',')}&nbsp;%/an · frais{' '}
                {formatEuros(r.fraisDossier)} · garantie {formatEuros(r.garantie)}
              </p>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-trait/60">
                {isOfferValidated ? (
                  <>
                    <Pill variant="ok">Validé</Pill>
                    <Button
                      variant={isRetained ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setRetained(r.id)}
                    >
                      {isRetained ? 'Offre retenue' : 'Retenir'}
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--r-sm)] border border-dashed border-ambre/60 bg-surligneur/25 text-[11px] font-medium text-encre">
                      <Sparkles size={11} className="text-ambre" />
                      Lu par l&apos;IA · à valider
                    </span>
                    <button
                      type="button"
                      onClick={() => setValidatedIds((prev) => [...prev, r.id])}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--r-sm)] border border-trait bg-brume/60 hover:bg-lagon-pale hover:text-lagon text-xs font-medium text-encre transition-colors cursor-pointer"
                    >
                      <Check size={12} />
                      Valider l&apos;offre
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---- DossierPage ----
interface DossierPageProps {
  dossierId: string;
  onBack: () => void;
  initialTab?: 'synthese' | 'pieces' | 'analyse' | 'banques' | 'historique';
}

export function DossierPage({ dossierId, onBack, initialTab = 'analyse' }: DossierPageProps) {
  const store = useDossierStore();
  // Résoudre le dossier depuis le store (Lefèvre = dossier fil rouge, sinon chercher dans portfolio)
  const dossier =
    dossierId === 'lefevre' || dossierId === store.dossier.id
      ? store.dossier
      : (store.portfolio.find((d) => d.id === dossierId) ?? store.dossier);
  const [tab, setTab] = useState<'synthese' | 'pieces' | 'analyse' | 'banques' | 'historique'>(
    initialTab
  );
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);
  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    setTab(initialTab);
  }
  const [activeSource, setActiveSource] = useState<string | undefined>();
  const [showRelance, setShowRelance] = useState(false);
  const [archiveMenuOpen, setArchiveMenuOpen] = useState(false);

  const stepInfo = STEPS.find((s) => s.id === dossier.etape);
  const isLefevre = dossierId === 'lefevre';
  const pendingLecturesCount = isLefevre
    ? dossier.lectures.filter((l) => l.status === 'en_attente').length
    : 0;
  const illisiblePiece = dossier.pieces.find((p) => p.etat === 'illisible');
  const complet = selectCalculComplet(store);
  const taux = selectTauxEndettement(store);

  const tabs: { value: 'synthese' | 'pieces' | 'analyse' | 'banques' | 'historique'; label: string; count?: number }[] = [
    { value: 'synthese', label: 'Synthèse' },
    { value: 'pieces', label: 'Pièces' },
    { value: 'analyse', label: 'Analyse des relevés', count: pendingLecturesCount || undefined },
    { value: 'banques', label: 'Banques' },
    { value: 'historique', label: 'Historique' },
  ];

  const destinataireRelance = dossier.clients[1]?.split(' ')[0] ?? dossier.clients[0].split(' ')[0];

  return (
    <div className="flex flex-col h-full bg-brume">
      {/* Top Bar */}
      <div className="bg-papier border-b border-trait px-6 py-2.5 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-medium text-encre-80 hover:text-lagon flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronLeft size={14} />
          Tous les dossiers
        </button>
        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => setArchiveMenuOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--r-sm)] border border-trait bg-brume/60 text-xs font-medium text-encre-80 hover:border-brique/50 hover:text-brique transition-colors cursor-pointer"
          >
            <Archive size={13} />
            Archiver
          </button>
          {archiveMenuOpen && (
            <div className="absolute right-8 top-full mt-1 w-48 bg-papier border border-trait rounded-[var(--r-md)] shadow-lg p-1.5 z-30 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  store.archiverDossier(dossier.id, 'refuse');
                  setArchiveMenuOpen(false);
                  onBack();
                }}
                className="text-left px-2.5 py-1.5 rounded-[var(--r-sm)] text-xs font-medium text-brique hover:bg-red-50 transition-colors cursor-pointer"
              >
                Classer comme Refusé
              </button>
              <button
                type="button"
                onClick={() => {
                  store.archiverDossier(dossier.id, 'abandonne');
                  setArchiveMenuOpen(false);
                  onBack();
                }}
                className="text-left px-2.5 py-1.5 rounded-[var(--r-sm)] text-xs font-medium text-encre-80 hover:bg-brume transition-colors cursor-pointer"
              >
                Classer comme Abandonné
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={onBack}
            className="p-1 rounded-[var(--r-sm)] text-encre-60 hover:bg-brume hover:text-encre cursor-pointer"
            aria-label="Fermer le dossier"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="bg-papier border-b border-trait shrink-0 px-6 pt-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-display font-bold text-encre">
                {dossier.clients.join(' et ')}
              </h1>
              <FinancementBadge type={dossier.typeFinancement} />
            </div>
            <p className="text-xs text-encre-60 mt-1">
              Achat à Nantes · Résidence principale · Théo Marchetti, Horizon Immobilier
            </p>
            <div className="mt-2.5 flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-medium text-encre-60">Tag financement :</span>
              <FinancementSelector
                variant="pills"
                value={dossier.typeFinancement ?? 'immobilier'}
                onChange={(next) => store.setDossierTypeFinancement(dossierId, next, 'N. Benali')}
              />
            </div>
          </div>

          <div className="text-right">
            <span className="text-2xl font-display font-bold text-encre num">
              {formatEuros(dossier.montant)}
            </span>
            <p className="text-xs text-encre-60 mt-0.5 num">
              {Math.round(dossier.dureeMois / 12)} ans · Apport {formatEuros(dossier.apport)}
            </p>
          </div>
        </div>

        {/* 15-step progress bar */}
        <div className="flex items-center gap-3 mt-4 pb-3">
          <span className="px-2.5 py-0.5 rounded-full bg-lagon-pale text-lagon text-[11px] font-semibold whitespace-nowrap">
            {dossier.etape} · {stepInfo?.label}
          </span>
          <div className="flex-1 grid grid-cols-15 gap-1" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}>
            {STEPS.map((s) => (
              <div
                key={s.id}
                className={clsx(
                  'h-1.5 rounded-full transition-colors',
                  s.id <= dossier.etape ? 'bg-lagon' : 'bg-trait'
                )}
                title={`${s.id}. ${s.label}`}
              />
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-t border-trait -mx-6 px-6 gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTab(t.value)}
              className={clsx(
                'px-3 py-3 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer',
                tab === t.value
                  ? 'text-lagon border-lagon'
                  : 'text-encre-60 border-transparent hover:text-encre'
              )}
            >
              <span>{t.label}</span>
              {typeof t.count === 'number' && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-surligneur text-encre num">
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content + Right Rail */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-auto">
          {tab === 'analyse' && (
            <div className="p-6 max-w-5xl flex flex-col gap-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-display font-bold text-encre">
                    Du crayon à l&apos;encre.
                  </h2>
                  <p className="text-xs text-encre-60 mt-0.5">
                    L&apos;IA lit. Vous vérifiez la source et validez.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--r-sm)] border border-dashed border-ambre/60 bg-surligneur/25 text-xs font-medium text-encre">
                  <Sparkles size={13} className="text-ambre" />
                  Lecture simulée
                </span>
              </div>

              {!isLefevre || dossier.lectures.length === 0 ? (
                <Card variant="flat" className="p-6 text-sm text-encre-60">
                  Aucune lecture IA en attente sur ce dossier.
                </Card>
              ) : (
                <div className="grid grid-cols-1 @2xl:grid-cols-12 gap-5 items-start">
                  <div className="@2xl:col-span-6">
                    <StatementViewer activeRef={activeSource} clients={dossier.clients} />
                  </div>
                  <div className="@2xl:col-span-6 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-encre">Lecture de l&apos;IA</span>
                      <span className="text-xs text-encre-60 num">
                        {dossier.lectures.length} valeurs
                      </span>
                    </div>
                    {dossier.lectures.map((l) => (
                      <AiValue
                        key={l.id}
                        lecture={l}
                        onValider={() => store.validerLecture(l.id)}
                        onCorriger={() => store.corrigerLecture(l.id, l.valeur)}
                        onEcarter={() => store.ecarterLecture(l.id)}
                        onRedemander={() => setShowRelance(true)}
                        onSourceClick={() => setActiveSource(l.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'banques' && (
            <BankComparator
              dureeMois={dossier.dureeMois}
              avisValide={dossier.avis.statut === 'valide'}
            />
          )}

          {tab === 'pieces' && (
            <div className="p-6 max-w-3xl">
              <Card variant="raised" className="p-5">
                <h2 className="text-sm font-semibold text-encre mb-4">Les pièces du dossier</h2>
                {!isLefevre || dossier.pieces.length === 0 ? (
                  <p className="text-xs text-encre-60">
                    Toutes les pièces requises sont suivies depuis l&apos;espace client.
                  </p>
                ) : (
                  <div className="divide-y divide-trait">
                    {dossier.pieces.map((p) => {
                      const isIllisible = p.etat === 'illisible';
                      return (
                        <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={clsx(
                                'w-8 h-8 rounded-[var(--r-sm)] flex items-center justify-center shrink-0',
                                isIllisible
                                  ? 'bg-red-50 text-brique'
                                  : 'bg-lagon-pale text-lagon'
                              )}
                            >
                              <FileText size={15} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-encre truncate">
                                {p.libelle}
                              </p>
                              <p className="text-[11px] text-encre-60 truncate">
                                {isIllisible
                                  ? 'IMG_4821.jpg → Lefevre_Yanis_Releve_2026-10.pdf'
                                  : `Document classé dans le dossier ${dossier.clients[0].split(' ')[1]}`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isIllisible ? (
                              <>
                                <Pill variant="bloque">À refaire</Pill>
                                <button
                                  type="button"
                                  onClick={() => setShowRelance(true)}
                                  className="px-3 py-1 rounded-[var(--r-sm)] border border-trait bg-papier hover:bg-brume text-xs font-medium text-encre transition-colors cursor-pointer"
                                >
                                  Relancer
                                </button>
                              </>
                            ) : (
                              <Pill variant="ok">
                                {p.etat === 'validee' ? 'Reçu' : p.etat === 'recue' ? 'Reçu' : 'À déposer'}
                              </Pill>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>
          )}

          {tab === 'historique' && (
            <div className="p-6 max-w-3xl">
              <Card variant="raised" className="p-5 flex flex-col gap-3">
                <h2 className="text-sm font-semibold text-encre">Historique du dossier</h2>
                {store.events.length === 0 ? (
                  <p className="text-xs text-encre-60">Aucun événement enregistré.</p>
                ) : (
                  <div className="divide-y divide-trait">
                    {[...store.events].reverse().map((ev) => (
                      <div key={ev.id} className="py-2.5 flex items-start gap-3 text-xs">
                        <span className="text-encre-60 shrink-0 num w-12">{ev.at}</span>
                        <span className="font-semibold text-lagon shrink-0">{ev.qui}</span>
                        <span className="text-encre">{ev.action}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {tab === 'synthese' && (
            <div className="p-6 max-w-2xl flex flex-col gap-4">
              <Card variant="raised" className="p-5">
                <h3 className="text-sm font-semibold text-encre mb-3">Plan de financement</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-encre-60">Prix du bien</span>
                    <p className="font-semibold num">{formatEuros(dossier.montant + dossier.apport)}</p>
                  </div>
                  <div>
                    <span className="text-xs text-encre-60">Apport</span>
                    <p className="font-semibold num text-sauge">{formatEuros(dossier.apport)}</p>
                  </div>
                  <div>
                    <span className="text-xs text-encre-60">Montant emprunté</span>
                    <p className="font-semibold num">{formatEuros(dossier.montant)}</p>
                  </div>
                  <div>
                    <span className="text-xs text-encre-60">Durée</span>
                    <p className="font-semibold">{Math.round(dossier.dureeMois / 12)} ans</p>
                  </div>
                </div>
              </Card>
              {dossier.vigilances.length > 0 && (
                <Card variant="raised" className="p-5">
                  <h3 className="text-sm font-semibold text-encre mb-3 flex items-center gap-2">
                    <AlertTriangle size={14} className="text-ambre" /> Points de vigilance
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {dossier.vigilances.map((v) => (
                      <li key={v} className="text-xs text-encre-80 flex items-start gap-2">
                        <span className="text-ambre">·</span> {v}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Right rail */}
        <aside className="w-72 shrink-0 border-l border-trait bg-brume/40 overflow-auto p-4 flex flex-col gap-3.5">
          <p className="text-xs font-medium text-encre-60">Prochaine action</p>

          <Card variant="raised" className="p-4 flex flex-col gap-3">
            {illisiblePiece ? (
              <>
                <AlertTriangle size={18} className="text-brique" />
                <div>
                  <p className="text-sm font-semibold text-encre">Un relevé à reprendre</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Le document de {destinataireRelance} est illisible. Aucun montant fiable ne peut en être extrait.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRelance(true)}
                  className="w-full py-2.5 px-3 rounded-[var(--r-md)] bg-lagon hover:bg-lagon-fonce text-papier text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Mail size={14} />
                  Relancer {destinataireRelance}
                </button>
              </>
            ) : !complet ? (
              <>
                <Sparkles size={18} className="text-lagon" />
                <div>
                  <p className="text-sm font-semibold text-encre">Valider les lectures IA</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Vérifiez et validez les valeurs extraites pour débloquer l&apos;avis.
                  </p>
                </div>
                <Button variant="primary" size="sm" onClick={() => setTab('analyse')}>
                  Aller à l&apos;analyse
                </Button>
              </>
            ) : dossier.avis.statut !== 'valide' ? (
              <>
                <Check size={18} className="text-sauge" />
                <div>
                  <p className="text-sm font-semibold text-encre">Avis de faisabilité prêt</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Taux d&apos;endettement calculé : {taux !== null ? formatPct(taux) : '—'}.
                  </p>
                </div>
                <Button variant="primary" size="sm" onClick={() => store.validerAvis()}>
                  Valider l&apos;avis
                </Button>
              </>
            ) : dossier.mandat.statut !== 'signe' ? (
              <>
                <Send size={18} className="text-lagon" />
                <div>
                  <p className="text-sm font-semibold text-encre">Mandat disponible</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    R1 validée : vous pouvez envoyer le mandat au client.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!R1_peutEnvoyerMandat(dossier)}
                  onClick={() => store.envoyerMandat()}
                >
                  Envoyer le mandat
                </Button>
              </>
            ) : dossier.etape === 6 ? (
              <>
                <Check size={18} className="text-sauge" />
                <div>
                  <p className="text-sm font-semibold text-encre">Dossier complet (14/14)</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Toutes les pièces sont vérifiées. Lancez le montage de la note de présentation.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.avancerEtape(7, 'Note de présentation montée')}
                >
                  Valider le montage →
                </Button>
              </>
            ) : dossier.etape === 7 ? (
              <>
                <Send size={18} className="text-lagon" />
                <div>
                  <p className="text-sm font-semibold text-encre">Note de présentation prête</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Le dossier est monté. Envoyez-le aux 3 banques partenaires.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.avancerEtape(8, 'Dossier envoyé à 3 banques')}
                >
                  Envoyer aux 3 banques →
                </Button>
              </>
            ) : dossier.etape === 8 ? (
              <>
                <Building2 size={18} className="text-lagon" />
                <div>
                  <p className="text-sm font-semibold text-encre">Envoyé aux banques</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    En attente des retours d&apos;Atlantique, Sillon et Quais.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.avancerEtape(9, '3 offres bancaires reçues et comparées')}
                >
                  Enregistrer les 3 offres →
                </Button>
              </>
            ) : dossier.etape === 9 ? (
              <>
                <Sparkles size={18} className="text-lagon" />
                <div>
                  <p className="text-sm font-semibold text-encre">3 offres à comparer</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Banque Atlantique propose le meilleur taux (3,35 %).
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.avancerEtape(10, 'Banque Atlantique retenue (3,35 %)')}
                >
                  Retenir Banque Atlantique →
                </Button>
              </>
            ) : dossier.etape === 10 ? (
              <>
                <FileText size={18} className="text-lagon" />
                <div>
                  <p className="text-sm font-semibold text-encre">Accord retenu</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    L&apos;accord de principe est validé avec le client.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.avancerEtape(11, 'Offre de prêt officielle éditée')}
                >
                  Éditer l&apos;offre officielle →
                </Button>
              </>
            ) : dossier.etape === 11 ? (
              <>
                <FileText size={18} className="text-lagon" />
                <div>
                  <p className="text-sm font-semibold text-encre">Offre éditée chez le client</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Le délai légal de réflexion de 10 jours est en cours.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.avancerEtape(12, 'Offre reçue par les clients')}
                >
                  Confirmer réception client →
                </Button>
              </>
            ) : dossier.etape === 12 ? (
              <>
                <Check size={18} className="text-lagon" />
                <div>
                  <p className="text-sm font-semibold text-encre">Prêt pour signature</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Le client peut signer électroniquement son offre de prêt.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.avancerEtape(13, 'Offre de prêt signée électroniquement')}
                >
                  Enregistrer la signature →
                </Button>
              </>
            ) : dossier.etape === 13 ? (
              <>
                <Check size={18} className="text-sauge" />
                <div>
                  <p className="text-sm font-semibold text-encre">Fonds débloqués chez le notaire</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    La signature authentique est passée. Facturez les honoraires (R3).
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.simulerPaiementCabinet('cabinet-paye')}
                >
                  Encaisser honoraires (2 850 €)
                </Button>
              </>
            ) : dossier.etape === 14 ? (
              <>
                <Check size={18} className="text-sauge" />
                <div>
                  <p className="text-sm font-semibold text-encre">Honoraires encaissés (R3)</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    La commission de 1 400 € de Théo Marchetti est prête à être versée.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => store.simulerPaiementCabinet('versee')}
                >
                  Verser la commission (1 400 €)
                </Button>
              </>
            ) : (
              <>
                <Check size={18} className="text-sauge" />
                <div>
                  <p className="text-sm font-semibold text-encre">Dossier clos</p>
                  <p className="text-xs text-encre-60 mt-1 leading-relaxed">
                    Toutes les étapes sont terminées et la commission apporteur est versée.
                  </p>
                </div>
                <Pill variant="ok" className="w-fit text-xs">
                  Cycle complet validé ✓
                </Pill>
              </>
            )}
          </Card>

          {/* Checklist */}
          <Card variant="raised" className="p-4 flex flex-col gap-2.5 text-xs">
            <div className="flex items-center gap-2 text-encre-80">
              <Check size={13} className="text-sauge shrink-0" />
              <span>Pièces de base reçues</span>
            </div>
            <div className="flex items-center gap-2 text-encre-80">
              {complet ? (
                <Check size={13} className="text-sauge shrink-0" />
              ) : (
                <Lock size={13} className="text-encre-60 shrink-0" />
              )}
              <span>{complet ? 'Calcul complet' : 'Calcul incomplet'}</span>
            </div>
            <div className="flex items-center gap-2 text-encre-80">
              <Check size={13} className="text-sauge shrink-0" />
              <span>Apport supérieur à 10&nbsp;%</span>
            </div>
          </Card>

          {/* R1 Card */}
          <Card variant="raised" className="p-4 flex flex-col gap-2">
            <span className="px-2 py-0.5 rounded-[var(--r-sm)] bg-lagon-pale text-lagon text-[11px] font-semibold w-fit">
              R1
            </span>
            <p className="text-xs font-semibold text-encre">Pas de mandat avant l&apos;avis</p>
            <p className="text-[11px] text-encre-60 leading-relaxed">
              Le cabinet s&apos;engage uniquement lorsque le calcul est vérifié.
            </p>
          </Card>
        </aside>
      </div>

      {/* Relancer Modal (Screenshot 4) */}
      <RelancerModal
        open={showRelance}
        onOpenChange={setShowRelance}
        destinataire={destinataireRelance}
      />
    </div>
  );
}
