'use client';
import React, { useState, useId, useRef } from 'react';
import { useDossierStore } from '../../lib/store/dossier.store';
import { JALONS_APPORTEUR } from '../../lib/domain/steps';
import { getFinancementMeta } from '../../lib/domain/financement';
import type { FinancementType } from '../../lib/domain/types';
import { mensualite, tauxEndettement } from '../../lib/domain/finance';
import { R3_commissionDue } from '../../lib/domain/rules';
import { formatEuros, formatPct } from '../../lib/format';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { useReducedMotion } from '../../lib/gsap/useReducedMotion';
import { NumberCounter } from '../ui/NumberCounter';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Pill } from '../ui/Pill';
import { FinancementBadge, FinancementSelector } from '../ui/FinancementTag';
import { CheckCircle2, Clock, TrendingUp, AlertTriangle, X, ChevronRight, Calculator } from 'lucide-react';

// ---- Simulator ----
interface SimState {
  revenus: string;
  apport: string;
  prix: string;
  duree: string;
  credits: string;
}

function SimulerTab() {
  const id = useId();
  const dossierType = useDossierStore((s) => s.dossier.typeFinancement);
  const setTypeFinancement = useDossierStore((s) => s.setTypeFinancement);
  const [typeFinancement, setLocalType] = useState<FinancementType>(dossierType ?? 'immobilier');
  const [sim, setSim] = useState<SimState>({ revenus: '', apport: '', prix: '', duree: '25', credits: '0' });
  const [showModal, setShowModal] = useState(false);
  const [modalDone, setModalDone] = useState(false);
  const [clientNom, setClientNom] = useState('Camille & Yanis Lefèvre');
  const [clientTel, setClientTel] = useState('06 12 34 56 78');
  const [consent, setConsent] = useState(true);
  const creerOpportuniteApporteur = useDossierStore((s) => s.creerOpportuniteApporteur);
  const reducedMotion = useReducedMotion();
  const formRef = useRef<HTMLDivElement>(null);

  const meta = getFinancementMeta(typeFinancement);

  useGSAP(
    () => {
      if (!formRef.current || reducedMotion) return;
      gsap.fromTo(
        formRef.current,
        { y: 8, opacity: 0.7 },
        { y: 0, opacity: 1, duration: D.base, ease: E.out, clearProps: 'transform,opacity' }
      );
    },
    { scope: formRef, dependencies: [typeFinancement, reducedMotion] }
  );

  function handleTypeChange(next: FinancementType) {
    setLocalType(next);
    setTypeFinancement(next, 'Théo Marchetti');
    const nextMeta = getFinancementMeta(next);
    const currentDuree = parseInt(sim.duree, 10) || nextMeta.dureeDefautAns;
    if (currentDuree < nextMeta.dureeMinAns || currentDuree > nextMeta.dureeMaxAns) {
      setSim((prev) => ({ ...prev, duree: String(nextMeta.dureeDefautAns) }));
    }
  }

  const rev = parseFloat(sim.revenus) || 0;
  const apport = parseFloat(sim.apport) || 0;
  const prix = parseFloat(sim.prix) || 0;
  const duree = parseInt(sim.duree, 10) || meta.dureeDefautAns;
  const credits = parseFloat(sim.credits) || 0;

  const capital = Math.max(0, prix - apport);
  const taux = meta.tauxIndicatif;
  const dureeMois = duree * 12;
  const mensualiteCredit = capital > 0 ? mensualite(capital, taux, dureeMois) : 0;
  const totalMensualites = mensualiteCredit + credits;
  const tEndettement = rev > 0 ? tauxEndettement(totalMensualites, rev) : 0;
  const hasData = rev > 0 && prix > 0;

  function update(field: keyof SimState, val: string) {
    setSim((prev) => ({ ...prev, [field]: val }));
  }

  return (
    <div className="flex flex-col gap-5 pb-8">
      {/* Étape 1 : Taguer le financement */}
      <Card variant="flat" className="gsap-item p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-lagon uppercase tracking-wide">
              1 · Nature du financement
            </p>
            <h2 className="text-sm font-semibold text-encre mt-0.5">
              Taguer le besoin avant de simuler
            </h2>
          </div>
          <FinancementBadge type={typeFinancement} />
        </div>
        <FinancementSelector value={typeFinancement} onChange={handleTypeChange} />
      </Card>

      <div ref={formRef} className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: Form */}
        <Card variant="flat" className="gsap-item md:col-span-7 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-encre">
              2 · Paramètres · {meta.shortLabel}
            </h2>
            <button
              onClick={() =>
                setSim({
                  revenus: meta.exemple.revenus,
                  apport: meta.exemple.apport,
                  prix: meta.exemple.prix,
                  duree: meta.exemple.duree,
                  credits: meta.exemple.credits,
                })
              }
              className="text-xs text-lagon font-medium hover:underline"
            >
              {meta.exemple.label} →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Revenus nets mensuels (€)" htmlFor={`${id}-rev`}>
              <input
                id={`${id}-rev`}
                type="number"
                min="0"
                value={sim.revenus}
                onChange={(e) => update('revenus', e.target.value)}
                placeholder="ex. 5 630"
                className="w-full px-3 py-2 text-sm border border-trait rounded-[var(--r-sm)] bg-papier focus:outline-none focus:ring-2 focus:ring-lagon/30 num"
              />
            </Field>

            <Field label={meta.montantLabel} htmlFor={`${id}-prix`}>
              <input
                id={`${id}-prix`}
                type="number"
                min="0"
                value={sim.prix}
                onChange={(e) => update('prix', e.target.value)}
                placeholder={meta.montantPlaceholder}
                className="w-full px-3 py-2 text-sm border border-trait rounded-[var(--r-sm)] bg-papier focus:outline-none focus:ring-2 focus:ring-lagon/30 num"
              />
            </Field>

            <Field label={meta.apportLabel} htmlFor={`${id}-apport`}>
              <input
                id={`${id}-apport`}
                type="number"
                min="0"
                value={sim.apport}
                onChange={(e) => update('apport', e.target.value)}
                placeholder={meta.apportPlaceholder}
                className="w-full px-3 py-2 text-sm border border-trait rounded-[var(--r-sm)] bg-papier focus:outline-none focus:ring-2 focus:ring-lagon/30 num"
              />
            </Field>

            <Field label="Crédits en cours (€/mois)" htmlFor={`${id}-credits`}>
              <input
                id={`${id}-credits`}
                type="number"
                min="0"
                value={sim.credits}
                onChange={(e) => update('credits', e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 text-sm border border-trait rounded-[var(--r-sm)] bg-papier focus:outline-none focus:ring-2 focus:ring-lagon/30 num"
              />
            </Field>
          </div>

          <Field label={`Durée souhaitée : ${duree} ans`} htmlFor={`${id}-duree`}>
            <input
              id={`${id}-duree`}
              type="range"
              min={meta.dureeMinAns}
              max={meta.dureeMaxAns}
              step="1"
              value={duree}
              onChange={(e) => update('duree', e.target.value)}
              className="w-full accent-lagon"
            />
            <div className="flex justify-between text-[11px] text-encre-60 mt-1">
              <span>{meta.dureeMinAns} ans</span>
              <span>{meta.dureeMaxAns} ans</span>
            </div>
          </Field>
        </Card>

      {/* Right: Results */}
      <div className="md:col-span-5 flex flex-col gap-4">
        {hasData ? (
          <Card variant="raised" className="gsap-item p-5 flex flex-col gap-4">
            <p className="text-xs font-semibold text-encre-80 uppercase tracking-wide">
              Résultat indicatif
            </p>

            <div className="flex justify-between items-baseline border-b border-trait pb-2.5">
              <span className="text-sm text-encre-60">Capital emprunté</span>
              <span className="text-base font-bold text-encre num">
                <NumberCounter value={capital} format="euros" />
              </span>
            </div>

            <div className="flex justify-between items-baseline border-b border-trait pb-2.5">
              <span className="text-sm text-encre-60">Mensualité estimée</span>
              <span className="text-base font-bold text-lagon num">
                <NumberCounter value={Math.round(mensualiteCredit)} format="euros" />
                <span className="text-xs font-normal">/mois</span>
              </span>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-sm text-encre-60">Taux d&apos;endettement</span>
              <span className={`text-base font-bold num ${tEndettement > 0.35 ? 'text-brique' : 'text-lagon'}`}>
                {formatPct(tEndettement)}
              </span>
            </div>

            {tEndettement > 0.35 && (
              <div className="flex items-center gap-2 bg-red-50 rounded p-2.5">
                <AlertTriangle size={14} className="text-brique shrink-0" />
                <p className="text-xs text-brique">
                  Taux d&apos;endettement supérieur à 35 %. Dossier difficile.
                </p>
              </div>
            )}

            <p className="text-[11px] text-encre-60 italic">
              Estimation indicative, non contractuelle. Taux utilisé : {(taux * 100).toFixed(2).replace('.', ',')} % hors assurance.
            </p>

            <Button variant="primary" onClick={() => setShowModal(true)} className="w-full">
              Créer l&apos;opportunité
            </Button>
          </Card>
        ) : (
          <Card variant="flat" className="gsap-item p-6 flex flex-col items-center justify-center text-center gap-2 h-full min-h-[220px]">
            <Calculator size={24} className="text-encre-60/60" />
            <p className="text-sm font-medium text-encre">Renseignez un projet</p>
            <p className="text-xs text-encre-60 max-w-xs">
              Saisissez les revenus et le montant ou cliquez sur « {meta.exemple.label} ».
            </p>
          </Card>
        )}
      </div>
      </div>

      {/* Responsive Web Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-md bg-papier rounded-[var(--r-lg)] border border-trait shadow-xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {modalDone ? (
              <div className="flex flex-col items-center gap-4 py-2">
                <CheckCircle2 size={40} className="text-lagon" />
                <p className="text-base font-semibold text-encre">Opportunité créée !</p>
                <p className="text-sm text-encre-60 text-center">
                  Le cabinet Seuil vous contactera sous 24 h pour qualifier ce projet.
                </p>
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowModal(false);
                    setModalDone(false);
                  }}
                  className="w-full"
                >
                  Fermer
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-base font-semibold text-encre">Nouvelle opportunité</p>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-1 rounded hover:bg-brume"
                    aria-label="Fermer"
                  >
                    <X size={18} className="text-encre-60" />
                  </button>
                </div>
                <div className="mb-4">
                  <FinancementBadge type={typeFinancement} />
                </div>
                <div className="flex flex-col gap-3.5">
                  <Field label="Nom du client" htmlFor={`${id}-nom`}>
                    <input
                      id={`${id}-nom`}
                      type="text"
                      value={clientNom}
                      onChange={(e) => setClientNom(e.target.value)}
                      placeholder="Prénom Nom"
                      className="w-full px-3 py-2 text-sm border border-trait rounded-[var(--r-sm)] bg-papier focus:outline-none focus:ring-2 focus:ring-lagon/30"
                    />
                  </Field>
                  <Field label="Téléphone" htmlFor={`${id}-tel`}>
                    <input
                      id={`${id}-tel`}
                      type="tel"
                      value={clientTel}
                      onChange={(e) => setClientTel(e.target.value)}
                      placeholder="06 XX XX XX XX"
                      className="w-full px-3 py-2 text-sm border border-trait rounded-[var(--r-sm)] bg-papier focus:outline-none focus:ring-2 focus:ring-lagon/30"
                    />
                  </Field>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 accent-lagon"
                      required
                    />
                    <span className="text-xs text-encre-60">
                      {meta.consentText}
                    </span>
                  </label>
                  <Button
                    variant="primary"
                    disabled={!consent || !clientNom.trim()}
                    onClick={() => {
                      creerOpportuniteApporteur(clientNom.trim(), capital, apport, dureeMois, typeFinancement);
                      setModalDone(true);
                    }}
                    className="w-full mt-1"
                  >
                    Envoyer au cabinet
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- OpportunitesTab ----
const ACTION_PAR_JALON: Record<number, string> = {
  0: 'Le cabinet qualifie votre client par téléphone.',
  1: 'Le cabinet constitue le dossier avec votre client.',
  2: "Le cabinet prépare l'avis de faisabilité.",
  3: 'Le cabinet monte et envoie le dossier aux banques.',
  4: 'Le cabinet négocie et sélectionne la meilleure offre.',
  5: 'Le dossier est signé. La rémunération sera versée sous 30 jours.',
};

function OpportunitesTab() {
  const dossier = useDossierStore((s) => s.dossier);
  const [open, setOpen] = useState(true);

  const jalonIdx = JALONS_APPORTEUR.findIndex((j) =>
    j.etapesInternes.some((e) => e >= dossier.etape)
  );
  const activeJalon = Math.max(0, jalonIdx === -1 ? JALONS_APPORTEUR.length - 1 : jalonIdx);
  const actionMessage = ACTION_PAR_JALON[activeJalon] ?? '';

  return (
    <div className="flex flex-col gap-4 pb-8">
      <Card
        variant="interactive"
        onClick={() => setOpen(!open)}
        className="gsap-item p-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-base font-semibold text-encre">
                {dossier.clients[0].split(' ')[1]} &amp; {dossier.clients[1]?.split(' ')[1]}
              </p>
              <FinancementBadge type={dossier.typeFinancement} compact />
            </div>
            <p className="text-xs text-encre-60 num mt-0.5">{formatEuros(dossier.montant)}</p>
          </div>
          <div className="flex items-center gap-2">
            <Pill variant="en-cours" className="text-xs">
              {JALONS_APPORTEUR[activeJalon]?.label}
            </Pill>
            <ChevronRight
              size={16}
              className={`text-encre-60 transition-transform ${open ? 'rotate-90' : ''}`}
            />
          </div>
        </div>

        {open && (
          <div className="mt-5 border-t border-trait pt-5 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 flex flex-col gap-0 relative">
              <div className="absolute left-3 top-5 bottom-5 w-0.5 bg-trait" />
              {JALONS_APPORTEUR.map((j, i) => {
                const done = i < activeJalon;
                const current = i === activeJalon;
                return (
                  <div key={j.label} className="flex items-center gap-3 py-2 relative z-[1]">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-lagon'
                          : current
                          ? 'bg-lagon-pale border-2 border-lagon'
                          : 'bg-papier border-2 border-trait'
                      }`}
                    >
                      {done && <CheckCircle2 size={12} className="text-white" />}
                      {current && <div className="w-2 h-2 rounded-full bg-lagon" />}
                    </div>
                    <p
                      className={`text-sm ${
                        done
                          ? 'text-encre-60'
                          : current
                          ? 'text-encre font-semibold'
                          : 'text-encre-60'
                      }`}
                    >
                      {j.label}
                    </p>
                    {current && (
                      <Pill variant="en-cours" className="text-[10px] px-2 ml-auto">
                        En cours
                      </Pill>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="md:col-span-5 flex flex-col justify-between gap-3">
              <div className="p-4 bg-lagon-pale rounded-[var(--r-md)]">
                <p className="text-xs font-semibold text-lagon mb-1">
                  Ce que fait le cabinet en ce moment
                </p>
                <p className="text-sm text-encre">{actionMessage}</p>
              </div>
              <p className="text-xs text-encre-60">
                Vous recevez une notification à chaque changement d&apos;étape. Les pièces détaillées restent confidentielles côté courtier.
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

// ---- RemunerationTab ----
type CommissionEtat = 'signe' | 'cabinet-paye' | 'versee';

function CommissionCard() {
  const dossier = useDossierStore((s) => s.dossier);
  const simulerPaiementCabinet = useDossierStore((s) => s.simulerPaiementCabinet);
  const r3Due = R3_commissionDue(dossier);

  const etat: CommissionEtat =
    dossier.commission?.etat === 'versee'
      ? 'versee'
      : r3Due
      ? 'cabinet-paye'
      : 'signe';

  const onNext = () => {
    if (etat === 'signe') simulerPaiementCabinet('cabinet-paye');
    else if (etat === 'cabinet-paye') simulerPaiementCabinet('versee');
  };

  const steps: { label: string; etat: CommissionEtat }[] = [
    { label: 'Signé', etat: 'signe' },
    { label: 'Cabinet payé', etat: 'cabinet-paye' },
    { label: 'Versée', etat: 'versee' },
  ];
  const currentIdx = steps.findIndex((s) => s.etat === etat);

  return (
    <Card variant="raised" className="gsap-item p-5 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="text-base font-semibold text-encre">Rémunération Lefèvre</p>
        <span className="text-xl font-bold text-encre num">
          {formatEuros(dossier.commission?.montant ?? 1400)}
        </span>
      </div>

      <div className="flex items-center gap-0">
        {steps.map((step, i) => {
          const done = i < currentIdx;
          const current = i === currentIdx;
          return (
            <React.Fragment key={step.etat}>
              <div className="flex flex-col items-center gap-1.5 flex-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center ${
                    done
                      ? 'bg-lagon'
                      : current
                      ? 'bg-lagon-pale border-2 border-lagon'
                      : 'bg-papier border-2 border-trait'
                  }`}
                >
                  {done && <CheckCircle2 size={14} className="text-white" />}
                  {current && <div className="w-2.5 h-2.5 rounded-full bg-lagon" />}
                </div>
                <p
                  className={`text-xs text-center leading-tight ${
                    done ? 'text-lagon font-medium' : current ? 'text-encre font-semibold' : 'text-encre-60'
                  }`}
                >
                  {step.label}
                </p>
              </div>
              {i < steps.length - 1 && (
                <div className={`h-0.5 flex-1 mb-5 ${i < currentIdx ? 'bg-lagon' : 'bg-trait'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {!r3Due && (
        <div className="flex items-start gap-2.5 bg-brume rounded-[var(--r-sm)] p-3.5">
          <Clock size={16} className="text-encre-60 shrink-0 mt-0.5" />
          <p className="text-xs text-encre-60">
            Rémunération non due : versée une fois le cabinet payé par la banque.
          </p>
        </div>
      )}

      {r3Due && etat !== 'versee' && (
        <div className="flex items-start gap-2.5 bg-lagon-pale rounded-[var(--r-sm)] p-3.5">
          <TrendingUp size={16} className="text-lagon shrink-0 mt-0.5" />
          <p className="text-xs text-lagon font-medium">
            Paiement en cours — virement sous 30 jours ouvrés.
          </p>
        </div>
      )}

      {etat === 'versee' && (
        <div className="flex items-start gap-2.5 bg-lagon-pale rounded-[var(--r-sm)] p-3.5">
          <CheckCircle2 size={16} className="text-lagon shrink-0 mt-0.5" />
          <p className="text-xs text-lagon font-semibold">Rémunération versée. Merci !</p>
        </div>
      )}

      {etat !== 'versee' && (
        <button
          onClick={onNext}
          className="text-xs text-encre-60 hover:text-lagon transition-colors text-center"
        >
          Simuler : étape suivante →
        </button>
      )}
    </Card>
  );
}

function RemunerationTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-8">
      <div className="md:col-span-7">
        <CommissionCard />
      </div>
      <div className="md:col-span-5">
        <Card variant="flat" className="gsap-item p-5">
          <p className="text-sm font-semibold text-encre mb-2">Règle R3 — Commission due</p>
          <p className="text-xs text-encre-60 leading-relaxed">
            La rémunération est due uniquement une fois que le cabinet a reçu le paiement de la banque. Aucune avance n&apos;est versée.
          </p>
        </Card>
      </div>
    </div>
  );
}

// ---- ApporteurCompact (responsive preview card inside stage) ----
function ApporteurCompact() {
  const dossier = useDossierStore((s) => s.dossier);
  const jalonIdx = JALONS_APPORTEUR.findIndex((j) =>
    j.etapesInternes.some((e) => e >= dossier.etape)
  );
  const activeJalon = Math.max(0, jalonIdx === -1 ? JALONS_APPORTEUR.length - 1 : jalonIdx);

  return (
    <div className="h-full flex flex-col bg-papier text-xs overflow-y-auto p-3.5 gap-3">
      <div>
        <p className="font-bold text-encre text-sm">Portail Apporteur</p>
        <p className="text-[11px] text-encre-60">Théo Marchetti</p>
      </div>

      <div className="bg-brume rounded-[var(--r-sm)] p-2.5 flex items-center justify-between border border-trait">
        <span className="text-[11px] text-encre-60">Simulation Lefèvre</span>
        <span className="text-[11px] font-semibold text-lagon num">1 384 €/mois</span>
      </div>

      <div className="p-2.5 rounded-[var(--r-sm)] border border-trait flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-encre">Dossier Lefèvre</span>
          <Pill variant="en-cours" className="text-[10px]">
            {JALONS_APPORTEUR[activeJalon]?.label}
          </Pill>
        </div>
        <FinancementBadge type={dossier.typeFinancement} compact />
      </div>

      <p className="mt-auto text-[11px] text-lagon font-medium">Cliquer pour ouvrir le portail →</p>
    </div>
  );
}

// ---- ApporteurApp ----
interface ApporteurAppProps {
  compact?: boolean;
}

export function ApporteurApp({ compact }: ApporteurAppProps) {
  const [tab, setTab] = useState<'simuler' | 'opportunites' | 'remuneration'>('simuler');
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (compact) return;
      const items = containerRef.current?.querySelectorAll('.gsap-item');
      if (!items || items.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (reducedMotion) return;
        gsap.fromTo(
          items,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: D.base,
            ease: E.out,
            stagger: 0.05,
            clearProps: 'transform,opacity',
          }
        );
      });
      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [tab, compact, reducedMotion] }
  );

  if (compact) return <ApporteurCompact />;

  return (
    <div ref={containerRef} className="h-full flex flex-col bg-brume overflow-hidden">
      {/* Responsive Web Header */}
      <header className="bg-papier border-b border-trait shrink-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-display font-bold text-encre leading-tight">
              Portail Apporteur · Seuil
            </h1>
            <p className="text-xs text-encre-60">Bonjour Théo Marchetti</p>
          </div>

          <nav className="flex items-center gap-1 bg-brume p-1 rounded-[var(--r-sm)] border border-trait">
            {([
              { id: 'simuler', label: 'Simuler' },
              { id: 'opportunites', label: 'Opportunités' },
              { id: 'remuneration', label: 'Rémunération' },
            ] as const).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-1.5 rounded-[var(--r-xs)] text-xs font-medium transition-colors ${
                  tab === t.id
                    ? 'bg-papier text-lagon shadow-xs'
                    : 'text-encre-60 hover:text-encre'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Responsive Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
          {tab === 'simuler' && <SimulerTab />}
          {tab === 'opportunites' && <OpportunitesTab />}
          {tab === 'remuneration' && <RemunerationTab />}
        </div>
      </main>
    </div>
  );
}
