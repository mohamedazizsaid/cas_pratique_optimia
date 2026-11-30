'use client';
import React, { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { useDossierStore } from '../../lib/store/dossier.store';
import { DOSSIER_LEFEVRE_INITIAL, DOSSIERS_PIPELINE } from '../../lib/data/dossiers';
import { STEPS } from '../../lib/domain/steps';
import { BANKS } from '../../lib/data/banks';
import { TRANSACTIONS_CAMILLE_OCT } from '../../lib/data/statements';
import { mensualite, assuranceMensuelle, coutTotalCredit, tauxEndettement } from '../../lib/domain/finance';
import { R1_peutEnvoyerMandat } from '../../lib/domain/rules';
import { selectTauxEndettement, selectCalculComplet, selectLecturesImpactEnAttente } from '../../lib/store/selectors';
import { formatEuros, formatPct } from '../../lib/format';
import { Ribbon } from '../stage/Ribbon';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Pill } from '../ui/Pill';
import { FinancementBadge, FinancementSelector } from '../ui/FinancementTag';
import { Tabs, TabsPrimitive } from '../ui/Tabs';
import { Avatar } from '../ui/Avatar';
import { Tooltip } from '../ui/Tooltip';
import { Dialog } from '../ui/Dialog';
import { Skeleton } from '../ui/Skeleton';
import { CheckCircle2, AlertTriangle, Lock, Unlock, ChevronLeft, FileText, Send, Eye } from 'lucide-react';
import type { Lecture, StepId } from '../../lib/domain/types';

// ---- AiValue ----
interface AiValueProps {
  lecture: Lecture;
  onValider: () => void;
  onEcarter: () => void;
  onSourceClick?: () => void;
}

export function AiValue({ lecture, onValider, onEcarter, onSourceClick }: AiValueProps) {
  const ref = useRef<HTMLDivElement>(null);
  const checkRef = useRef<SVGSVGElement>(null);
  const prevStatus = useRef(lecture.status);

  useGSAP(() => {
    if (!ref.current) return;
    if (prevStatus.current !== lecture.status && lecture.status === 'validee') {
      // A13: crayon → encre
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

  const valeurStr = typeof lecture.valeur === 'number'
    ? formatEuros(lecture.valeur)
    : String(lecture.valeur);

  return (
    <div
      ref={ref}
      className={clsx(
        'rounded-[var(--r-md)] p-3 transition-all',
        isPending && !isLow && 'border-dashed border-2 border-crayon bg-surligneur/20',
        isLow && 'border border-ambre bg-amber-50',
        isValidated && 'border-l-[3px] border-l-encre border border-trait bg-green-50/30',
        isRejected && 'opacity-40 border border-trait line-through',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <p className="text-xs text-encre-60 font-medium">{lecture.champ}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <p className={clsx('text-sm font-semibold num', isValidated ? 'text-encre' : isLow ? 'text-ambre' : 'text-crayon')}>
              {lecture.valeur === 0 && isLow ? '—' : valeurStr}
            </p>
            {isValidated && (
              <svg ref={checkRef} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <circle cx="7" cy="7" r="7" fill="var(--sauge)" />
                <path d="M4 7L6 9L10 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>

          {/* Confidence meter */}
          <div className="flex items-center gap-1.5 mt-1" aria-label={`Confiance ${Math.round(lecture.confiance * 100)} %`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-1 w-5 rounded-full"
                style={{ background: i < Math.round(lecture.confiance * 5) ? 'var(--lagon)' : 'var(--trait)' }}
              />
            ))}
            <span className="text-[10px] text-encre-60 num">{Math.round(lecture.confiance * 100)}&nbsp;%</span>
          </div>

          {/* Source */}
          <button
            onClick={onSourceClick}
            className="text-[10px] text-lagon hover:underline mt-0.5"
          >
            Relevé · p.{lecture.source.page}
          </button>
        </div>

        {/* Status indicator / actions */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          {isPending && !isLow && (
            <span className="text-[10px] text-crayon">Lu par l'IA · à valider</span>
          )}
          {isValidated && (
            <span className="text-[10px] text-sauge">
              {lecture.status === 'corrigee' ? 'Corrigé' : 'Validé'} par {lecture.validePar} · {lecture.valideA}
            </span>
          )}
          {isLow && <span className="text-[10px] text-ambre">Lecture peu fiable</span>}
          {isRejected && <span className="text-[10px] text-encre-60">Écarté</span>}
        </div>
      </div>

      {/* Action buttons */}
      {isPending && !isLow && (
        <div className="flex gap-1.5 mt-2">
          <Button variant="primary" size="sm" onClick={onValider}>Valider</Button>
          <Button variant="ghost" size="sm" onClick={onEcarter}>Écarter</Button>
        </div>
      )}
      {isLow && (
        <div className="mt-2">
          <p className="text-xs text-ambre">Redemander la pièce.</p>
        </div>
      )}
    </div>
  );
}

// ---- CapacityGauge ----
function CapacityGauge() {
  const store = useDossierStore();
  const gaugeRef = useRef<SVGCircleElement>(null);
  const taux = selectTauxEndettement(store);
  const complet = selectCalculComplet(store);
  const nbManquantes = selectLecturesImpactEnAttente(store);

  const R = 54;
  const C = 2 * Math.PI * R;

  useGSAP(() => {
    if (!gaugeRef.current || !complet || taux === null) return;
    const offset = C * (1 - taux);
    gsap.to(gaugeRef.current, {
      strokeDashoffset: offset,
      duration: D.scene,
      ease: E.out,
    });
  }, [taux, complet]);

  const color = taux === null ? 'var(--trait)' : taux > 0.35 ? 'var(--brique)' : taux > 0.33 ? 'var(--ambre)' : 'var(--sauge)';

  return (
    <div className="flex items-center gap-6 p-4 bg-papier border-t border-trait">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 128 128" className="w-32 h-32 -rotate-90">
          <circle cx="64" cy="64" r={R} fill="none" stroke="var(--trait)" strokeWidth="10" />
          <circle
            ref={gaugeRef}
            cx="64" cy="64" r={R}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={complet && taux !== null ? C * (1 - taux) : C}
            style={{ transition: 'stroke 0.3s' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {complet && taux !== null ? (
            <>
              <span className="text-xl font-bold font-display num" style={{ color }}>{formatPct(taux)}</span>
              <span className="text-[10px] text-encre-60">endettement</span>
            </>
          ) : (
            <Lock size={20} className="text-encre-60" />
          )}
        </div>
      </div>
      <div>
        {!complet ? (
          <>
            <p className="text-sm font-medium text-encre">Calcul incomplet</p>
            <p className="text-xs text-encre-60 mt-1">
              {nbManquantes} lecture{nbManquantes > 1 ? 's' : ''} à valider avant le calcul.
            </p>
          </>
        ) : taux !== null ? (
          <>
            <p className="text-sm font-medium text-encre">
              Taux d'endettement : <span className="num font-bold" style={{ color }}>{formatPct(taux)}</span>
            </p>
            <p className="text-xs text-encre-60 mt-1">
              {taux <= 0.35 ? '✓ Faisable (≤ 35 %)' : '⚠ Dépasse le seuil du cabinet'}
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}

// ---- StatementViewer ----
function StatementViewer({ activeRef }: { activeRef?: string }) {
  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="p-3 border-b border-trait bg-papier flex items-center gap-2 shrink-0">
        <select className="text-xs border border-trait rounded-[var(--r-sm)] px-2 py-1 bg-brume text-encre">
          <option>Camille — oct. 2026</option>
          <option>Camille — sept. 2026</option>
          <option>Yanis — oct. 2026 (flou)</option>
        </select>
      </div>
      <div className="flex-1 overflow-auto text-xs">
        <table className="w-full">
          <thead className="bg-brume text-encre-60 sticky top-0">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Date</th>
              <th className="text-left px-3 py-2 font-medium flex-1">Libellé</th>
              <th className="text-right px-3 py-2 font-medium">Débit</th>
              <th className="text-right px-3 py-2 font-medium">Crédit</th>
              <th className="text-right px-3 py-2 font-medium num">Solde</th>
            </tr>
          </thead>
          <tbody>
            {TRANSACTIONS_CAMILLE_OCT.map((tx, i) => {
              const isActive = tx.lectureRef === activeRef;
              return (
                <tr
                  key={i}
                  className={clsx('border-b border-trait', isActive && 'bg-surligneur/40')}
                >
                  <td className="px-3 py-1.5 text-encre-60 whitespace-nowrap">{tx.date}</td>
                  <td className="px-3 py-1.5 text-encre">{tx.libelle}</td>
                  <td className="px-3 py-1.5 text-brique text-right num">{tx.debit ? formatEuros(tx.debit) : ''}</td>
                  <td className="px-3 py-1.5 text-sauge text-right num">{tx.credit ? formatEuros(tx.credit) : ''}</td>
                  <td className="px-3 py-1.5 text-encre text-right num">{formatEuros(tx.solde)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---- BankComparator ----
function BankComparator() {
  const [retained, setRetained] = useState<string | null>(null);
  const capital = 285000;
  const dureeMois = 300;

  const rows = BANKS.map((b) => {
    const m = mensualite(capital, b.taux, dureeMois);
    const ass = assuranceMensuelle(capital, b.tauxAssurance);
    const cout = coutTotalCredit(m, ass, dureeMois, b.fraisDossier, b.garantie, capital);
    return { ...b, mensualite: m, assurance: ass, coutTotal: cout };
  });

  const minCout = Math.min(...rows.map((r) => r.coutTotal));

  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold text-encre mb-3">Comparateur d'offres</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-trait text-encre-60">
              <th className="text-left py-2 pr-3 font-medium">Banque</th>
              <th className="text-right py-2 pr-3 font-medium">Taux</th>
              <th className="text-right py-2 pr-3 font-medium">Mensualité</th>
              <th className="text-right py-2 pr-3 font-medium">Coût total</th>
              <th className="text-right py-2 font-medium">Garantie</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className={clsx(
                  'border-b border-trait',
                  r.coutTotal === minCout && 'bg-green-50/50',
                  retained === r.id && 'bg-lagon-pale'
                )}
              >
                <td className="py-2 pr-3 font-medium text-encre">
                  {r.nom}
                  {r.coutTotal === minCout && <span className="ml-1 text-[10px] text-sauge">↓ meilleur coût</span>}
                </td>
                <td className="py-2 pr-3 text-right num">{(r.taux * 100).toFixed(2)}&nbsp;%</td>
                <td className="py-2 pr-3 text-right num">{formatEuros(r.mensualite + r.assurance)}</td>
                <td className="py-2 pr-3 text-right num font-semibold">{formatEuros(r.coutTotal)}</td>
                <td className="py-2 text-right text-encre-60">{r.typeGarantie}</td>
                <td className="py-2 pl-3">
                  <Button
                    variant={retained === r.id ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setRetained(r.id)}
                  >
                    {retained === r.id ? 'Retenu' : 'Retenir'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---- DossierPage ----
interface DossierPageProps {
  dossierId: string;
  onBack: () => void;
}

export function DossierPage({ dossierId, onBack }: DossierPageProps) {
  const store = useDossierStore();
  const dossier = dossierId === 'lefevre' ? store.dossier : (DOSSIERS_PIPELINE.find((d) => d.id === dossierId) ?? store.dossier);
  const [tab, setTab] = useState('analyse');
  const [activeSource, setActiveSource] = useState<string | undefined>();
  const [showRelance, setShowRelance] = useState(false);

  const stepInfo = STEPS.find((s) => s.id === dossier.etape);
  const isLefevre = dossierId === 'lefevre';

  const prochaineAction = isLefevre ? (() => {
    const illisible = dossier.pieces.find((p) => p.etat === 'illisible');
    if (illisible) return { label: 'Relancer le client', blocked: undefined };
    const nbImpact = selectLecturesImpactEnAttente(store);
    if (nbImpact > 0 && dossier.avis.statut !== 'valide') return { label: `Valider ${nbImpact} lecture${nbImpact > 1 ? 's' : ''}`, blocked: undefined };
    if (selectCalculComplet(store) && dossier.avis.statut !== 'valide') return { label: "Valider l'avis de faisabilité", blocked: undefined };
    if (!R1_peutEnvoyerMandat(dossier)) return { label: 'Envoyer le mandat', blocked: "R1 : disponible après validation de l'avis de faisabilité." };
    return { label: 'Envoyer le mandat', blocked: undefined };
  })() : { label: 'Ouvrir', blocked: undefined };

  const tabs = [
    { value: 'synthese', label: 'Synthèse' },
    { value: 'pieces', label: 'Pièces' },
    { value: 'analyse', label: 'Analyse des relevés' },
    { value: 'banques', label: 'Banques' },
    { value: 'historique', label: 'Historique' },
  ];

  return (
    <div className="flex flex-col h-full bg-brume">
      {/* Header */}
      <div className="bg-papier border-b border-trait shrink-0">
        <div className="px-6 py-3">
          <button onClick={onBack} className="text-xs text-encre-60 hover:text-lagon flex items-center gap-1 mb-2">
            <ChevronLeft size={12} /> Dossiers
          </button>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-display font-bold text-encre">{dossier.clients.join(' & ')}</h1>
                <FinancementBadge type={dossier.typeFinancement} />
              </div>
              <p className="text-sm text-encre-60 mt-0.5">
                Achat à Nantes · {dossier.dureeMois / 12} ans · Apporteur : Théo Marchetti
              </p>
              {isLefevre && (
                <div className="mt-2 flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-medium text-encre-60">Tag financement :</span>
                  <FinancementSelector
                    variant="pills"
                    value={dossier.typeFinancement ?? 'immobilier'}
                    onChange={(next) => store.setTypeFinancement(next, 'N. Benali')}
                  />
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Pill variant="en-cours">{dossier.etape}. {stepInfo?.label}</Pill>
              <span className="text-2xl font-display font-bold text-encre num">{formatEuros(dossier.montant)}</span>
            </div>
          </div>
        </div>
        {/* Ribbon mini */}
        <div className="border-t border-trait overflow-hidden" style={{ height: 72 }}>
          <Ribbon currentStep={dossier.etape} compact />
        </div>
        {/* Tabs */}
        <div className="flex border-t border-trait">
          {tabs.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={clsx(
                'px-5 py-3 text-sm font-medium border-b-2 transition-colors',
                tab === t.value ? 'text-lagon border-lagon' : 'text-encre-60 border-transparent hover:text-encre'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content + Right Rail */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main content */}
        <div className="flex-1 overflow-auto">
          {tab === 'analyse' && (
            <div className="flex h-full flex-col">
              <div className="flex flex-1 overflow-hidden min-h-0">
                {/* Statement viewer */}
                <div className="flex-1 border-r border-trait overflow-hidden">
                  <StatementViewer activeRef={activeSource} />
                </div>
                {/* AI Readings */}
                <div className="w-72 shrink-0 overflow-auto p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-encre">Lecture de l'IA</span>
                    <span className="text-xs text-encre-60">{dossier.lectures.length} valeur{dossier.lectures.length > 1 ? 's' : ''}</span>
                  </div>
                  {dossier.lectures.length === 0 ? (
                    <p className="text-xs text-encre-60">Aucun relevé déposé.</p>
                  ) : (
                    dossier.lectures.map((l) => (
                      <AiValue
                        key={l.id}
                        lecture={l}
                        onValider={() => isLefevre && store.validerLecture(l.id)}
                        onEcarter={() => isLefevre && store.ecarterLecture(l.id)}
                        onSourceClick={() => setActiveSource(l.source.pieceId)}
                      />
                    ))
                  )}
                </div>
              </div>
              {isLefevre && <CapacityGauge />}
            </div>
          )}

          {tab === 'banques' && <BankComparator />}

          {tab === 'pieces' && (
            <div className="p-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-trait text-encre-60 text-xs">
                      <th className="text-left py-2 pr-3 font-medium">Pièce</th>
                      <th className="text-left py-2 pr-3 font-medium">État</th>
                      <th className="text-right py-2 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(isLefevre ? dossier.pieces : []).map((p) => (
                      <tr key={p.id} className="border-b border-trait">
                        <td className="py-2 pr-3 text-encre">{p.libelle}</td>
                        <td className="py-2 pr-3">
                          <Pill variant={p.etat === 'validee' ? 'ok' : p.etat === 'illisible' ? 'bloque' : 'attention'}>
                            {p.etat === 'validee' ? 'Validée' : p.etat === 'illisible' ? 'Illisible' : p.etat === 'recue' ? 'Reçue' : 'À déposer'}
                          </Pill>
                        </td>
                        <td className="py-2 text-right">
                          {p.etat === 'illisible' && (
                            <Button variant="secondary" size="sm" onClick={() => setShowRelance(true)}>Relancer</Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'historique' && (
            <div className="p-4 flex flex-col gap-2">
              {store.events.length === 0 ? (
                <p className="text-sm text-encre-60">Aucun événement enregistré.</p>
              ) : (
                [...store.events].reverse().map((ev) => (
                  <div key={ev.id} className="flex items-start gap-3 text-sm">
                    <span className="text-xs text-encre-60 shrink-0 num w-12">{ev.at}</span>
                    <span className="text-xs font-medium text-lagon shrink-0">{ev.qui}</span>
                    <span className="text-xs text-encre">{ev.action}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'synthese' && (
            <div className="p-6 max-w-2xl">
              <Card variant="flat" className="p-5 mb-4">
                <h3 className="text-sm font-semibold text-encre mb-3">Plan de financement</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-encre-60">Prix du bien</span><p className="font-semibold num">{formatEuros(285000 + 23400)}</p></div>
                  <div><span className="text-encre-60">Apport</span><p className="font-semibold num text-sauge">{formatEuros(dossier.apport)}</p></div>
                  <div><span className="text-encre-60">Montant emprunté</span><p className="font-semibold num">{formatEuros(dossier.montant)}</p></div>
                  <div><span className="text-encre-60">Durée</span><p className="font-semibold">{dossier.dureeMois / 12} ans</p></div>
                </div>
              </Card>
              {dossier.vigilances.length > 0 && (
                <Card variant="flat" className="p-5">
                  <h3 className="text-sm font-semibold text-encre mb-3 flex items-center gap-2">
                    <AlertTriangle size={14} className="text-ambre" /> Points de vigilance
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {dossier.vigilances.map((v) => (
                      <li key={v} className="text-sm text-encre-80 flex items-start gap-2">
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
        <aside className="w-72 shrink-0 border-l border-trait bg-papier overflow-auto p-4 flex flex-col gap-4">
          <div>
            <p className="text-xs font-semibold text-encre-60 uppercase tracking-wide mb-2">Prochaine action</p>
            <Button
              variant="primary"
              className="w-full justify-center"
              disabled={!!prochaineAction.blocked}
              disabledReason={prochaineAction.blocked}
              onClick={() => {
                if (prochaineAction.label === 'Relancer le client') setShowRelance(true);
                else if (prochaineAction.label.includes('Valider') && isLefevre) {
                  setTab('analyse');
                } else if (prochaineAction.label.includes('avis') && isLefevre) {
                  store.validerAvis();
                }
              }}
            >
              {prochaineAction.blocked ? <Lock size={14} /> : null}
              {prochaineAction.label}
            </Button>
            {prochaineAction.blocked && (
              <p className="text-xs text-ambre mt-2">{prochaineAction.blocked}</p>
            )}
          </div>

          {dossier.vigilances.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-encre-60 uppercase tracking-wide mb-2">Vigilance</p>
              <div className="flex flex-col gap-1.5">
                {dossier.vigilances.map((v) => (
                  <div key={v} className="flex items-start gap-2 text-xs">
                    <AlertTriangle size={12} className="text-ambre shrink-0 mt-0.5" />
                    <span className="text-encre-80">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-encre-60 uppercase tracking-wide mb-2">Règles applicables</p>
            <div className="flex flex-col gap-2 text-xs">
              <div className="p-2 rounded-[var(--r-sm)] bg-lagon-pale">
                <p className="font-semibold text-lagon">R1 — Mandat après avis</p>
                <p className="text-encre-80 mt-0.5">Mandat disponible uniquement après validation de l'avis de faisabilité.</p>
              </div>
              <div className="p-2 rounded-[var(--r-sm)] bg-surligneur/30">
                <p className="font-semibold text-crayon">R2 — Validation des lectures</p>
                <p className="text-encre-80 mt-0.5">Seules les valeurs validées alimentent les calculs.</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Relance modal */}
      <Dialog open={showRelance} onOpenChange={setShowRelance} title="Relancer le client" description="Message proposé par l'IA — à relire avant d'envoyer.">
        <div className="space-y-4">
          <div className="p-3 rounded-[var(--r-md)] border-dashed border-2 border-crayon bg-surligneur/10">
            <p className="text-xs text-crayon mb-1 font-medium">Lu par l'IA · à valider</p>
            <p className="text-sm text-encre">
              Bonjour Yanis, nous n'arrivons pas à lire votre relevé d'octobre : la photo est floue. Pourriez-vous le déposer à plat, près d'une fenêtre, et reprendre la photo ? Merci d'avance.
            </p>
          </div>
          <div className="flex gap-2">
            <span className="text-xs text-encre-60 self-center">Canal :</span>
            <select className="text-xs border border-trait rounded-[var(--r-sm)] px-2 py-1 bg-brume">
              <option>SMS</option>
              <option>E-mail</option>
            </select>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => setShowRelance(false)}>Annuler</Button>
            <Button variant="primary" size="sm" onClick={() => setShowRelance(false)}>
              <Send size={14} /> Envoyer maintenant
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
