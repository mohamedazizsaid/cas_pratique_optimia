'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Mail, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { useReducedMotion } from '../../lib/gsap/useReducedMotion';

interface RelancerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  destinataire?: string;
  defaultMessage?: string;
  onSent?: (message: string) => void;
}

const DEFAULT_MSG =
  "Bonjour Yanis, nous n'arrivons pas à lire votre relevé d'octobre : la photo est floue. Posez-le à plat, près d'une fenêtre, et reprenez la photo. Merci, Nadia.";

export function RelancerModal({
  open,
  onOpenChange,
  destinataire = 'Yanis',
  defaultMessage = DEFAULT_MSG,
  onSent,
}: RelancerModalProps) {
  const [message, setMessage] = useState(defaultMessage);
  const [sent, setSent] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (open) {
      setMessage(defaultMessage);
      setSent(false);
    }
  }, [open, defaultMessage]);

  useGSAP(
    () => {
      if (!open || !cardRef.current || reducedMotion) return;
      gsap.fromTo(
        cardRef.current,
        { y: 16, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: D.base, ease: E.confirm, clearProps: 'transform,opacity' }
      );
    },
    { scope: cardRef, dependencies: [open, reducedMotion] }
  );

  if (!open) return null;

  const handleSend = () => {
    setSent(true);
    onSent?.(message);
    setTimeout(() => {
      onOpenChange(false);
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-encre/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        ref={cardRef}
        className="w-full max-w-lg bg-papier rounded-[var(--r-lg)] border border-trait shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="relancer-modal-title"
      >
        {sent ? (
          <div className="py-6 flex flex-col items-center gap-3 text-center">
            <div className="w-11 h-11 rounded-full bg-lagon-pale flex items-center justify-center text-lagon">
              <CheckCircle2 size={24} />
            </div>
            <p className="text-base font-semibold text-encre">Relance envoyée à {destinataire}</p>
            <p className="text-xs text-encre-60">
              Le message a été transmis et enregistré dans l&apos;historique du dossier.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="relancer-modal-title" className="text-lg font-display font-bold text-encre">
                  Relancer {destinataire}
                </h2>
                <p className="text-xs text-encre-60 mt-1">
                  Relisez le message avant l&apos;envoi simulé.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="p-1 rounded-[var(--r-sm)] text-encre-60 hover:bg-brume hover:text-encre transition-colors cursor-pointer"
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4">
              <div className="w-full px-3 py-2 rounded-[var(--r-sm)] border border-dashed border-ambre/60 bg-surligneur/25 flex items-center gap-2 text-xs text-encre font-medium">
                <Sparkles size={13} className="text-ambre shrink-0" />
                <span>Proposé par l&apos;IA · modifiable</span>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="relancer-message-input"
                className="block text-xs font-medium text-encre-80 mb-1.5"
              >
                Message
              </label>
              <textarea
                id="relancer-message-input"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-encre leading-relaxed rounded-[var(--r-md)] border border-encre/40 bg-surligneur/15 focus:outline-none focus:ring-2 focus:ring-lagon/30 focus:border-lagon resize-y"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="px-4 py-2 rounded-[var(--r-md)] border border-trait bg-papier text-xs font-medium text-encre hover:bg-brume transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSend}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--r-md)] bg-lagon hover:bg-lagon-fonce text-papier text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <Mail size={14} />
                Envoyer maintenant
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
