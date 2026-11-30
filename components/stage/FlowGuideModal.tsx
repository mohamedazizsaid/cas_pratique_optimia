'use client';
import React, { useRef } from 'react';
import { useDossierStore } from '../../lib/store/dossier.store';
import { BEATS } from '../../lib/store/scenario';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { Button } from '../ui/Button';
import { Pill } from '../ui/Pill';
import { X, ArrowRight, ShieldCheck, EyeOff, Eye } from 'lucide-react';

interface FlowGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const ACTORS = [
  {
    role: 'apporteur' as const,
    nom: 'Théo Marchetti — Apporteur',
    but: 'Simule la capacité d\'emprunt, crée l\'opportunité (avec consentement client) et suit sa rémunération.',
    voit: [
      'Simulateur indicatif (revenus, apport, prix, durée)',
      '6 jalons macro (Opportunité reçue → Signé)',
      'Statut de sa commission (R3 : versée après paiement cabinet)',
    ],
    masque: [
      'Pièces justificatives & relevés bancaires',
      'Lectures IA & scores de confiance',
      'Points de vigilance internes du courtier',
    ],
  },
  {
    role: 'courtier' as const,
    nom: 'Nadia Benali — Courtière',
    but: 'Pilote l\'instruction complète, contrôle l\'IA, valide l\'avis de faisabilité et arbitre les offres bancaires.',
    voit: [
      'Pipeline complet (15 étapes) & radar de vigilance',
      'Toutes les pièces + visionneuse de relevés',
      'Lectures IA au crayon (R2 : calcul bloqué tant que non validées)',
      'Envoi mandat (R1), comparateur bancaire & facturation (R3)',
    ],
    masque: [
      'Aucun masquage : rôle superviseur du dossier',
    ],
  },
  {
    role: 'client' as const,
    nom: 'Camille & Yanis Lefèvre — Clients',
    but: 'Comprennent où en est leur prêt, déposent leurs justificatifs (et corrigent les pièces floues) et signent.',
    voit: [
      'Progression simplifiée en 7 étapes lisibles',
      'Leurs pièces à déposer ou à reprendre (ex. photo floue)',
      'Mandat prêt à signer (dès validation R1) & contact conseillère',
    ],
    masque: [
      'Scores de confiance IA & notes internes',
      'Commission de l\'apporteur',
    ],
  },
];

export function FlowGuideModal({ open, onClose }: FlowGuideModalProps) {
  const beat = useDossierStore((s) => s.beat);
  const goToBeat = useDossierStore((s) => s.goToBeat);
  const setFocus = useDossierStore((s) => s.setFocus);
  const reducedMotion = useDossierStore((s) => s.reducedMotion);
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!open || !panelRef.current || reducedMotion) return;
      gsap.fromTo(
        panelRef.current,
        { y: 18, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: D.base, ease: E.out }
      );
    },
    { dependencies: [open, reducedMotion] }
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="w-full max-w-5xl max-h-[90vh] bg-papier rounded-[var(--r-lg)] border border-trait shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-trait shrink-0">
          <div>
            <h2 className="text-base font-display font-bold text-encre">
              Comprendre le flux du projet &amp; les données par acteur
            </h2>
            <p className="text-xs text-encre-60 mt-0.5">
              Un seul dossier partagé en temps réel — chaque acteur ne voit que ce qui lui est utile et autorisé.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[var(--r-sm)] text-encre-60 hover:bg-brume hover:text-encre"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {/* Interactive Timeline B00-B10 */}
          <div>
            <p className="text-xs font-semibold text-encre-80 uppercase tracking-wide mb-3">
              1. Le flux de bout en bout (cliquer sur une étape pour la simuler)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {BEATS.map((b, idx) => {
                const isCurrent = idx === beat;
                return (
                  <button
                    key={b.id}
                    onClick={() => {
                      goToBeat(idx);
                      onClose();
                    }}
                    className={`p-2.5 rounded-[var(--r-sm)] border text-left transition-colors ${
                      isCurrent
                        ? 'bg-lagon-pale border-lagon text-encre'
                        : 'bg-brume/60 border-trait hover:border-lagon/50 text-encre-80'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-lagon">{b.id}</span>
                      <span className="text-[10px] text-encre-60 capitalize">{b.focus}</span>
                    </div>
                    <p className="text-xs font-medium leading-tight line-clamp-2">{b.titre}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actor Data Matrix */}
          <div>
            <p className="text-xs font-semibold text-encre-80 uppercase tracking-wide mb-3">
              2. Périmètre et données de chaque acteur
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ACTORS.map((actor) => (
                <div
                  key={actor.role}
                  className="rounded-[var(--r-md)] border border-trait bg-brume/40 p-4 flex flex-col gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-encre">{actor.nom}</p>
                    <p className="text-xs text-encre-60 mt-1 leading-relaxed">{actor.but}</p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-lagon flex items-center gap-1 mb-1.5">
                      <Eye size={12} /> Données accessibles
                    </p>
                    <ul className="flex flex-col gap-1">
                      {actor.voit.map((v) => (
                        <li key={v} className="text-xs text-encre-80 leading-snug">• {v}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-encre-60 flex items-center gap-1 mb-1.5">
                      <EyeOff size={12} /> Données masquées
                    </p>
                    <ul className="flex flex-col gap-1">
                      {actor.masque.map((m) => (
                        <li key={m} className="text-xs text-encre-60 leading-snug">• {m}</li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-auto"
                    onClick={() => {
                      setFocus(actor.role);
                      onClose();
                    }}
                  >
                    Simuler en tant que {actor.role} <ArrowRight size={12} className="ml-1" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Business Rules summary */}
          <div className="rounded-[var(--r-md)] border border-trait bg-papier p-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-encre">
              <ShieldCheck size={15} className="text-lagon" />
              3 règles métier verrouillées :
            </div>
            <Pill variant="en-cours" className="text-xs">R1 : Mandat bloqué avant avis validé</Pill>
            <Pill variant="attention" className="text-xs">R2 : Calcul bloqué sans validation IA</Pill>
            <Pill variant="ok" className="text-xs">R3 : Commission due après paiement cabinet</Pill>
          </div>

          {/* Cas de refus / abandon */}
          <div className="rounded-[var(--r-md)] border border-brique/30 bg-red-50/50 p-4 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Pill variant="bloque" className="text-[11px]">Dossier non accepté / Refusé</Pill>
              <Pill variant="bloque" className="text-[11px]">Dossier abandonné</Pill>
              <span className="text-xs font-semibold text-encre">
                Un dossier peut aussi être refusé ou abandonné en cours de parcours
              </span>
            </div>
            <p className="text-xs text-encre-80 leading-relaxed">
              Si l&apos;avis de faisabilité est défavorable, si les banques refusent (ex. taux d&apos;endettement excessif) ou si le client annule son projet, le dossier bascule en archive sans commission. Retrouvez ces cas dans{' '}
              <strong>Courtier → Dossiers → Archivés</strong> (ex. Rémi Martin refusé à 42 %, Laura Simon abandonné).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
