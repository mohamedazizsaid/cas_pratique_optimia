'use client';
import React, { useRef, useState } from 'react';
import { useDossierStore, type QuestionnaireClientData } from '../../lib/store/dossier.store';
import { PIECES_LEFEVRE } from '../../lib/data/pieces';
import { STEPS_CLIENT } from '../../lib/domain/steps';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { useReducedMotion } from '../../lib/gsap/useReducedMotion';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Pill } from '../ui/Pill';
import { FinancementBadge, FinancementSelector } from '../ui/FinancementTag';
import { getFinancementMeta } from '../../lib/domain/financement';
import {
  Camera,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  X,
  BarChart3,
  ShieldCheck,
  Check,
  FolderOpen,
  Home,
  ClipboardList,
} from 'lucide-react';
import type { Piece } from '../../lib/domain/types';

// ---- SimpleProgress ----
function SimpleProgress({ currentEtape }: { currentEtape: number }) {
  const stepIndex = STEPS_CLIENT.findIndex((s) =>
    s.etapesInternes.some((e) => e >= currentEtape)
  );
  const activeStep = stepIndex === -1 ? STEPS_CLIENT.length - 1 : Math.max(0, stepIndex);

  return (
    <div className="grid grid-cols-7 gap-1.5 w-full">
      {STEPS_CLIENT.map((step, i) => {
        const done = i < activeStep;
        const current = i === activeStep;
        return (
          <div key={step.label} className="flex flex-col items-start gap-1 min-w-0">
            <div
              className={`h-1.5 w-full rounded-full transition-colors ${
                done ? 'bg-lagon' : current ? 'bg-lagon/40' : 'bg-trait'
              }`}
            />
            <span
              className={`text-[10px] leading-tight truncate w-full ${
                current
                  ? 'text-lagon font-semibold'
                  : done
                  ? 'text-encre-80'
                  : 'text-encre-60/70 hidden sm:block'
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ---- PieceEtat helpers ----
function pieceVariant(etat: Piece['etat']): 'neutre' | 'en-cours' | 'ok' | 'attention' | 'bloque' {
  switch (etat) {
    case 'validee':
      return 'ok';
    case 'illisible':
      return 'bloque';
    case 'recue':
      return 'en-cours';
    case 'lecture':
      return 'en-cours';
    case 'a_deposer':
      return 'neutre';
    default:
      return 'neutre';
  }
}

function pieceLabel(etat: Piece['etat']): string {
  switch (etat) {
    case 'validee':
      return 'Validée';
    case 'illisible':
      return 'Photo floue';
    case 'recue':
      return 'Reçue';
    case 'lecture':
      return 'En lecture';
    case 'a_deposer':
      return 'À déposer';
    default:
      return etat;
  }
}

// ---- Batch Upload Dialog (Étape 3 : dépôt du lot initial) ----
function BatchUploadDialog({ pieces, onClose }: { pieces: Piece[]; onClose: () => void }) {
  const [done, setDone] = useState(false);
  const deposerLotInitialClient = useDossierStore((s) => s.deposerLotInitialClient);
  const beat = useDossierStore((s) => s.beat);
  const goToBeat = useDossierStore((s) => s.goToBeat);

  const handleBatchUpload = () => {
    deposerLotInitialClient();
    setDone(true);
  };

  const handleFinish = () => {
    onClose();
    // Passe automatiquement le guide à l'étape suivante (remplacement du relevé flou)
    if (beat === 3) {
      goToBeat(4);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={done ? handleFinish : onClose}
    >
      <div
        className="w-full max-w-lg bg-papier rounded-[var(--r-lg)] border border-trait shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {done ? (
          <div className="p-6 flex flex-col items-center gap-4">
            <CheckCircle2 size={40} className="text-lagon" />
            <p className="text-base font-semibold text-encre text-center">
              {pieces.length} documents transmis !
            </p>
            <div className="w-full p-3 rounded-[var(--r-sm)] bg-red-50 border border-brique/30 flex items-start gap-2.5">
              <AlertTriangle size={16} className="text-brique shrink-0 mt-0.5" />
              <p className="text-xs text-brique leading-snug">
                L&apos;IA vient de détecter <strong>1 document illisible</strong> : le relevé de compte d&apos;octobre de Yanis est flou. Le guide passe à l&apos;étape suivante pour le remplacer.
              </p>
            </div>
            <Button variant="primary" onClick={handleFinish} className="w-full">
              Passer à l&apos;étape 4 (remplacer la photo floue) →
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-5 py-4 border-b border-trait">
              <div>
                <p className="text-sm font-semibold text-encre">Déposer vos documents</p>
                <p className="text-xs text-encre-60">{pieces.length} pièces taguées « À déposer »</p>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded text-encre-60 hover:bg-brume hover:text-encre"
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-4">
              <div className="max-h-44 overflow-y-auto flex flex-wrap gap-1.5 p-3 rounded-[var(--r-md)] bg-brume border border-trait">
                {pieces.map((p) => (
                  <Pill key={p.id} variant="attention" className="text-[10px] px-2">
                    {p.libelle}
                  </Pill>
                ))}
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={handleBatchUpload}
                  className="flex items-center gap-3 p-3.5 rounded-[var(--r-md)] border border-lagon/40 bg-lagon-pale/30 hover:bg-lagon-pale/60 transition-colors text-left"
                >
                  <Upload size={20} className="text-lagon shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-encre">Importer les {pieces.length} fichiers depuis cet appareil</p>
                    <p className="text-xs text-encre-60">PDF, JPEG ou PNG · envoi groupé</p>
                  </div>
                </button>
                <button
                  onClick={handleBatchUpload}
                  className="flex items-center gap-3 p-3.5 rounded-[var(--r-md)] border border-trait hover:bg-brume transition-colors text-left"
                >
                  <Camera size={20} className="text-lagon shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-encre">Prendre en photo les documents</p>
                    <p className="text-xs text-encre-60">Posez chaque document à plat, sans reflet</p>
                  </div>
                </button>
              </div>

              <p className="text-[11px] text-ambre text-center">
                Maquette — documents fictifs utilisés à des fins de démonstration uniquement
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---- Responsive Web Upload Dialog ----
function UploadDialog({ piece, onClose }: { piece: Piece; onClose: () => void }) {
  const [done, setDone] = useState(false);
  const deposerPieceClient = useDossierStore((s) => s.deposerPieceClient);

  const handleUpload = () => {
    deposerPieceClient(piece.id);
    setDone(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-papier rounded-[var(--r-lg)] border border-trait shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {done ? (
          <div className="p-6 flex flex-col items-center gap-4">
            <CheckCircle2 size={40} className="text-lagon" />
            <p className="text-base font-semibold text-encre text-center">Document reçu et transmis</p>
            <p className="text-sm text-encre-60 text-center">
              Le dossier partagé a été mis à jour. Votre conseillère Nadia Benali peut maintenant l&apos;exploiter.
            </p>
            <p className="text-xs text-ambre text-center">
              Maquette — document fictif utilisé à des fins de démonstration uniquement
            </p>
            <Button variant="primary" onClick={onClose} className="w-full">
              Fermer
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-5 py-4 border-b border-trait">
              <p className="text-sm font-semibold text-encre leading-tight pr-4">
                {piece.libelle}
              </p>
              <button
                onClick={onClose}
                className="p-1 rounded text-encre-60 hover:bg-brume hover:text-encre"
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-3">
              <button
                onClick={handleUpload}
                className="flex items-center gap-3 p-4 rounded-[var(--r-md)] border border-trait hover:bg-brume transition-colors text-left"
              >
                <Upload size={20} className="text-lagon shrink-0" />
                <div>
                  <p className="text-sm font-medium text-encre">Choisir un fichier depuis cet appareil</p>
                  <p className="text-xs text-encre-60">PDF, JPEG ou PNG · max 10 Mo</p>
                </div>
              </button>
              <button
                onClick={handleUpload}
                className="flex items-center gap-3 p-4 rounded-[var(--r-md)] border border-trait hover:bg-brume transition-colors text-left"
              >
                <Camera size={20} className="text-lagon shrink-0" />
                <div>
                  <p className="text-sm font-medium text-encre">Prendre ou importer une photo</p>
                  <p className="text-xs text-encre-60">Posez le document à plat, sans reflet</p>
                </div>
              </button>
              <p className="text-[11px] text-ambre text-center pt-1">
                Maquette — documents fictifs utilisés à des fins de démonstration uniquement
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---- PieceCard ----
function PieceCard({ piece, onUpload }: { piece: Piece; onUpload: (p: Piece) => void }) {
  const isIllisible = piece.etat === 'illisible';
  const isADeposer = piece.etat === 'a_deposer';
  const canDeposit = isIllisible || isADeposer;

  return (
    <div
      className={`gsap-item flex items-start gap-3 p-3.5 rounded-[var(--r-md)] transition-colors ${
        isIllisible
          ? 'bg-red-50 border border-brique/30'
          : 'bg-papier border border-trait hover:border-lagon/40'
      }`}
    >
      <div className="shrink-0 mt-0.5">
        {piece.etat === 'validee' ? (
          <CheckCircle2 size={16} className="text-lagon" />
        ) : isIllisible ? (
          <AlertTriangle size={16} className="text-brique" />
        ) : (
          <Clock size={16} className="text-encre-60" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-encre leading-snug">{piece.libelle}</p>
        {isIllisible && (
          <p className="text-xs text-brique mt-1 leading-snug">
            Photo floue. Posez le relevé à plat, sans reflet, et déposez une nouvelle copie.
          </p>
        )}
        <div className="flex items-center gap-2.5 mt-2 flex-wrap">
          <Pill variant={pieceVariant(piece.etat)} className="text-[10px] px-2">
            {pieceLabel(piece.etat)}
          </Pill>
          {canDeposit && (
            <button
              onClick={() => onUpload(piece)}
              className="text-xs text-lagon font-medium hover:underline"
            >
              {isIllisible ? 'Déposer une nouvelle copie' : 'Déposer'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- PiecesTab ----
function PiecesTab({ onUpload }: { onUpload: (p: Piece) => void }) {
  const storePieces = useDossierStore((s) => s.dossier.pieces);
  const allPieces = storePieces.length > 0 ? storePieces : PIECES_LEFEVRE;

  const groups = [
    {
      label: 'Camille Lefèvre',
      pieces: allPieces.filter((p) =>
        ['pi_cam_id', 'pi_cam_sal1', 'pi_cam_sal2', 'pi_cam_sal3', 'releve_camille_oct', 'pi_cam_dom'].includes(p.id)
      ),
    },
    {
      label: 'Yanis Lefèvre',
      pieces: allPieces.filter((p) =>
        ['pi_yan_id', 'pi_yan_sal1', 'pi_yan_sal2', 'pi_yan_sal3', 'releve_yanis_oct_flou', 'releve_yanis_oct'].includes(p.id)
      ),
    },
    {
      label: 'Le projet',
      pieces: allPieces.filter((p) =>
        ['pi_compromis', 'pi_apport', 'pi_avis_impo'].includes(p.id)
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-3 gap-6 pb-8">
      {groups.map((g) => (
        <div key={g.label} className="flex flex-col gap-2.5">
          <p className="text-xs font-semibold text-encre-80 uppercase tracking-wide px-1">
            {g.label}
          </p>
          <div className="flex flex-col gap-2.5">
            {g.pieces.map((p) => (
              <PieceCard key={p.id} piece={p} onUpload={onUpload} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- DossierTab ----
function DossierTab({
  onOpenUpload,
  onOpenBatchUpload,
}: {
  onOpenUpload: (p: Piece) => void;
  onOpenBatchUpload: () => void;
}) {
  const dossier = useDossierStore((s) => s.dossier);
  const signerMandatClient = useDossierStore((s) => s.signerMandatClient);
  const avancerEtape = useDossierStore((s) => s.avancerEtape);
  const setTypeFinancement = useDossierStore((s) => s.setTypeFinancement);
  const finMeta = getFinancementMeta(dossier.typeFinancement);

  const clientStep = STEPS_CLIENT.findIndex((s) =>
    s.etapesInternes.some((e) => e >= dossier.etape)
  );
  const activeIdx = clientStep === -1 ? STEPS_CLIENT.length - 1 : Math.max(0, clientStep);
  const illisiblePiece = dossier.pieces.find((p) => p.etat === 'illisible');
  const piecesADeposer = dossier.pieces.filter((p) => p.etat === 'a_deposer');
  const mandatPretASigner = dossier.avis.statut === 'valide' && (dossier.mandat.statut === 'envoye' || dossier.mandat.statut === 'disponible');

  return (
    <div className="grid grid-cols-1 @2xl:grid-cols-12 gap-6 pb-8">
      {/* Left: Timeline */}
      <div className="@2xl:col-span-7 flex flex-col gap-4">
        <Card variant="raised" className="gsap-item p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-base font-semibold text-encre">Bonjour Camille</p>
              <p className="text-sm text-encre-60 mt-1">
                Votre dossier est en cours d&apos;instruction. Voici l&apos;avancement en temps réel.
              </p>
            </div>
            <FinancementBadge type={dossier.typeFinancement} />
          </div>
          <div className="pt-3 border-t border-trait flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-encre-80 uppercase tracking-wide">
                Financement tagué
              </span>
              <span className="text-[11px] text-encre-60">{finMeta.description}</span>
            </div>
            <FinancementSelector
              variant="pills"
              value={dossier.typeFinancement ?? 'immobilier'}
              onChange={(next) => setTypeFinancement(next, 'Camille Lefèvre')}
            />
          </div>
        </Card>

        <Card variant="flat" className="gsap-item p-5">
          <p className="text-xs font-semibold text-encre-80 uppercase tracking-wide mb-4">
            Étapes de votre financement
          </p>
          <div className="flex flex-col gap-0 relative">
            <div className="absolute left-4 top-5 bottom-5 w-0.5 bg-trait" />
            {STEPS_CLIENT.map((step, i) => {
              const done = i < activeIdx;
              const current = i === activeIdx;
              return (
                <div key={step.label} className="flex items-center gap-3.5 py-2.5 pl-1.5 relative z-[1]">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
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
                        ? 'text-encre-60 line-through'
                        : current
                        ? 'text-encre font-semibold'
                        : 'text-encre-60'
                    }`}
                  >
                    {step.label}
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
        </Card>
      </div>

      {/* Right: Urgent action, Mandat & Advisor */}
      <div className="@2xl:col-span-5 flex flex-col gap-4">
        {mandatPretASigner && (
          <Card variant="raised" className="gsap-item p-4 border-lagon/40 bg-lagon-pale/40">
            <p className="text-sm font-semibold text-lagon">Mandat de courtage prêt (R1)</p>
            <p className="text-xs text-encre-80 mt-1">
              Votre avis de faisabilité est validé. Signez le mandat pour lancer la recherche bancaire.
            </p>
            <Button variant="primary" size="sm" className="mt-3" onClick={signerMandatClient}>
              Signer le mandat
            </Button>
          </Card>
        )}

        {dossier.etape === 11 && (
          <Card variant="raised" className="gsap-item p-4 border-lagon/40 bg-lagon-pale/40">
            <p className="text-sm font-semibold text-lagon">Offre de prêt éditée</p>
            <p className="text-xs text-encre-80 mt-1">
              Banque Atlantique a édité votre offre officielle. Le délai légal de 10 jours démarre à réception.
            </p>
            <Button
              variant="primary"
              size="sm"
              className="mt-3"
              onClick={() =>
                avancerEtape(12, 'Offre de prêt consultée et reçue', dossier.clients.join(' & '))
              }
            >
              Accuser réception de l&apos;offre →
            </Button>
          </Card>
        )}

        {dossier.etape === 12 && (
          <Card variant="raised" className="gsap-item p-4 border-lagon/40 bg-lagon-pale/40">
            <p className="text-sm font-semibold text-lagon">Signature électronique disponible</p>
            <p className="text-xs text-encre-80 mt-1">
              Le délai de réflexion est écoulé. Vous pouvez signer votre offre de prêt.
            </p>
            <Button
              variant="primary"
              size="sm"
              className="mt-3"
              onClick={() =>
                avancerEtape(13, 'Offre de prêt signée électroniquement', dossier.clients.join(' & '))
              }
            >
              Signer électroniquement l&apos;offre →
            </Button>
          </Card>
        )}

        {illisiblePiece && (
          <Card variant="flat" className="gsap-item p-4 border-brique/30 bg-red-50">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-brique shrink-0" />
              <p className="text-sm font-semibold text-brique">Action requise : document illisible</p>
            </div>
            <p className="text-sm text-encre mt-1.5">{illisiblePiece.libelle}</p>
            <p className="text-xs text-encre-60 mt-1">
              Le document déposé est flou. Merci de déposer une nouvelle copie nette pour le remplacer.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() => onOpenUpload(illisiblePiece)}
            >
              Remplacer le document
            </Button>
          </Card>
        )}

        {!illisiblePiece && piecesADeposer.length > 0 && (
          <Card variant="raised" className="gsap-item p-4 border-lagon/30 bg-lagon-pale/40">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Upload size={16} className="text-lagon shrink-0" />
                <p className="text-sm font-semibold text-encre">
                  {piecesADeposer.length} pièces à déposer
                </p>
              </div>
              <Pill variant="attention" className="text-[10px]">À déposer</Pill>
            </div>
            <p className="text-xs text-encre-60 mt-1">
              Documents attendus pour démarrer l&apos;analyse de votre dossier :
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {piecesADeposer.slice(0, 5).map((p) => (
                <Pill key={p.id} variant="neutre" className="text-[10px] px-2">
                  {p.libelle.split('—')[0].trim()}
                </Pill>
              ))}
              {piecesADeposer.length > 5 && (
                <Pill variant="neutre" className="text-[10px] px-2">
                  +{piecesADeposer.length - 5} autres
                </Pill>
              )}
            </div>
            <Button
              variant="primary"
              size="sm"
              className="mt-3 w-full"
              onClick={onOpenBatchUpload}
            >
              Déposer mes pièces
            </Button>
          </Card>
        )}

        <Card variant="flat" className="gsap-item p-4">
          <p className="text-xs font-semibold text-encre-80 uppercase tracking-wide mb-3">
            Votre conseillère
          </p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-lagon-pale flex items-center justify-center shrink-0">
              <span className="text-lagon text-sm font-bold">NB</span>
            </div>
            <div>
              <p className="text-sm font-medium text-encre">Nadia Benali</p>
              <p className="text-xs text-encre-60">nadia@seuil.fr · 06 12 34 56 78</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

const SITUATIONS: { id: QuestionnaireClientData['situation']; label: string }[] = [
  { id: 'celibataire', label: 'Célibataire' },
  { id: 'couple', label: 'En couple' },
  { id: 'marie', label: 'Marié(e)' },
  { id: 'pacse', label: 'Pacsé(e)' },
];

const TYPES_BIEN: { id: QuestionnaireClientData['typeBien']; label: string }[] = [
  { id: 'residence_principale', label: 'Résidence principale' },
  { id: 'residence_secondaire', label: 'Résidence secondaire' },
  { id: 'investissement_locatif', label: 'Investissement locatif' },
  { id: 'rachat_pret', label: 'Rachat de prêt' },
];

// ---- QuestionnaireTab (Full web view) ----
function QuestionnaireTab({ onDone }: { onDone: () => void }) {
  const dossier = useDossierStore((s) => s.dossier);
  const questionnaire = useDossierStore((s) => s.questionnaireClient);
  const soumettre = useDossierStore((s) => s.soumettreQuestionnaireClient);

  const [situation, setSituation] = useState<QuestionnaireClientData['situation']>(
    questionnaire?.situation ?? (dossier.clients.length > 1 ? 'couple' : 'celibataire')
  );
  const [typeBien, setTypeBien] = useState<QuestionnaireClientData['typeBien']>(
    questionnaire?.typeBien ?? 'residence_principale'
  );
  const [revenus, setRevenus] = useState<number>(questionnaire?.revenus ?? 5630);
  const [charges, setCharges] = useState<number>(questionnaire?.charges ?? 210);
  const [savedToast, setSavedToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soumettre({ situation, typeBien, revenus, charges });
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onDone();
    }, 800);
  };

  return (
    <div className="grid grid-cols-1 @2xl:grid-cols-12 gap-6 pb-8">
      <div className="@2xl:col-span-8">
        <Card variant="raised" className="gsap-item p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-semibold text-lagon uppercase tracking-wide">
                Étape préalable · Profil &amp; projet
              </p>
              <h2 className="text-lg font-display font-bold text-encre mt-0.5">
                Votre questionnaire projet
              </h2>
              <p className="text-xs text-encre-60 mt-1">
                Ces informations permettent à Nadia Benali d&apos;adapter la liste des justificatifs demandés.
              </p>
            </div>
            {questionnaire && (
              <Pill variant="ok" className="text-[10px] shrink-0">
                Complété ({questionnaire.submittedAt})
              </Pill>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Situation familiale */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-encre-80">Situation familiale</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SITUATIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSituation(s.id)}
                    className={`px-3 py-2 rounded-[var(--r-md)] border text-xs font-medium transition-colors cursor-pointer ${
                      situation === s.id
                        ? 'bg-lagon-pale border-lagon text-lagon font-semibold'
                        : 'bg-papier border-trait text-encre-80 hover:bg-brume'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Nature du bien */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-encre-80">Nature du projet / bien</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {TYPES_BIEN.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setTypeBien(b.id)}
                    className={`px-3 py-2.5 rounded-[var(--r-md)] border text-xs font-medium text-left transition-colors cursor-pointer ${
                      typeBien === b.id
                        ? 'bg-lagon-pale border-lagon text-lagon font-semibold'
                        : 'bg-papier border-trait text-encre-80 hover:bg-brume'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Revenus & charges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-encre-80">Revenus nets mensuels du foyer (€)</span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={revenus}
                  onChange={(e) => setRevenus(Math.max(0, Number(e.target.value)))}
                  className="px-3 py-2 rounded-[var(--r-md)] border border-trait bg-brume/40 text-sm font-medium text-encre num focus:outline-none focus:ring-2 focus:ring-lagon/30"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-encre-80">Charges &amp; crédits en cours (€/mois)</span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={charges}
                  onChange={(e) => setCharges(Math.max(0, Number(e.target.value)))}
                  className="px-3 py-2 rounded-[var(--r-md)] border border-trait bg-brume/40 text-sm font-medium text-encre num focus:outline-none focus:ring-2 focus:ring-lagon/30"
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-trait">
              {savedToast ? (
                <span className="text-xs font-semibold text-sauge flex items-center gap-1.5">
                  <CheckCircle2 size={15} />
                  Questionnaire enregistré !
                </span>
              ) : (
                <span className="text-[11px] text-encre-60">
                  Données fictives pré-remplies depuis votre simulation.
                </span>
              )}
              <Button type="submit" variant="primary" size="sm">
                {questionnaire ? 'Mettre à jour et continuer →' : 'Valider le questionnaire →'}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Right: Budget pré-rempli */}
      <div className="@2xl:col-span-4 flex flex-col gap-4">
        <Card variant="flat" className="gsap-item p-5 flex flex-col gap-3">
          <p className="text-xs font-semibold text-encre-80 uppercase tracking-wide">
            Budget pré-rempli
          </p>
          <div className="flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-trait/60">
              <span className="text-encre-60">Montant du projet</span>
              <span className="font-bold text-encre num">
                {Math.round(dossier.montant).toLocaleString('fr-FR')} €
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-trait/60">
              <span className="text-encre-60">Apport personnel</span>
              <span className="font-semibold text-encre num">
                {Math.round(dossier.apport).toLocaleString('fr-FR')} €
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-encre-60">Durée souhaitée</span>
              <span className="font-semibold text-encre num">
                {Math.round(dossier.dureeMois / 12)} ans
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ---- ClientCompact (interactive mobile phone UI driven by Zustand state) ----
function ClientCompact({ initialTab = 'dossier' }: { initialTab?: 'questionnaire' | 'dossier' | 'pieces' }) {
  const dossier = useDossierStore((s) => s.dossier);
  const questionnaire = useDossierStore((s) => s.questionnaireClient);
  const soumettreQuestionnaireClient = useDossierStore((s) => s.soumettreQuestionnaireClient);
  const setTypeFinancement = useDossierStore((s) => s.setTypeFinancement);
  const deposerLotInitialClient = useDossierStore((s) => s.deposerLotInitialClient);
  const deposerPieceClient = useDossierStore((s) => s.deposerPieceClient);
  const signerMandatClient = useDossierStore((s) => s.signerMandatClient);
  const avancerEtape = useDossierStore((s) => s.avancerEtape);

  const [tab, setTab] = useState<'questionnaire' | 'dossier' | 'pieces'>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);
  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    setTab(initialTab);
  }
  const [situation, setSituation] = useState<QuestionnaireClientData['situation']>(
    questionnaire?.situation ?? (dossier.clients.length > 1 ? 'couple' : 'celibataire')
  );
  const [typeBien, setTypeBien] = useState<QuestionnaireClientData['typeBien']>(
    questionnaire?.typeBien ?? 'residence_principale'
  );
  const [revenus, setRevenus] = useState<number>(questionnaire?.revenus ?? 5630);
  const [charges, setCharges] = useState<number>(questionnaire?.charges ?? 210);
  const [feedback, setFeedback] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 1600);
  };

  const illisible = dossier.pieces.find((p) => p.etat === 'illisible');
  const piecesList = dossier.pieces.length > 0 ? dossier.pieces : PIECES_LEFEVRE;
  const recuesCount = piecesList.filter((p) => p.etat === 'recue' || p.etat === 'validee').length;
  const hasWaitingPieces = piecesList.some((p) => p.etat === 'a_deposer');

  const clientStep = STEPS_CLIENT.findIndex((s) =>
    s.etapesInternes.some((e) => e >= dossier.etape)
  );
  const activeIdx = Math.max(0, clientStep === -1 ? STEPS_CLIENT.length - 1 : clientStep);
  const firstName = dossier.clients[0]?.split(' ')[0] ?? 'Camille';

  return (
    <div className="h-full flex flex-col bg-papier text-xs overflow-hidden">
      {/* Mobile Header */}
      <div className="px-3.5 pt-2 pb-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5">
          <BarChart3 size={14} className="text-lagon" />
          <span className="font-display font-bold text-sm text-encre">
            seuil <span className="text-lagon">.</span>
          </span>
        </div>
        <span className="w-6 h-6 rounded-full bg-lagon-pale text-lagon text-[10px] font-bold flex items-center justify-center">
          CL
        </span>
      </div>

      {/* Feedback toast inside phone */}
      {feedback && (
        <div className="mx-3.5 mb-2 px-2.5 py-1.5 rounded-[var(--r-sm)] bg-sauge text-white text-[10px] font-semibold flex items-center gap-1.5 shrink-0">
          <CheckCircle2 size={12} />
          {feedback}
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3.5 pb-3 flex flex-col gap-2.5">
        {tab === 'questionnaire' ? (
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col gap-2.5">
            <div>
              <p className="text-[10px] font-medium text-lagon">Étape préalable</p>
              <p className="font-display font-bold text-base text-encre leading-tight">
                Votre projet
              </p>
              <p className="text-[10px] text-encre-60 mt-0.5">
                Complétez votre profil avant le dépôt des pièces.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-semibold text-encre-80">Situation</span>
              <div className="grid grid-cols-2 gap-1">
                {SITUATIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSituation(s.id)}
                    className={`py-1.5 px-2 rounded-[var(--r-sm)] border text-[10px] font-medium cursor-pointer ${
                      situation === s.id
                        ? 'bg-lagon-pale border-lagon text-lagon font-semibold'
                        : 'bg-papier border-trait text-encre-80'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-semibold text-encre-80">Nature du bien</span>
              <div className="grid grid-cols-2 gap-1">
                {TYPES_BIEN.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setTypeBien(b.id)}
                    className={`py-1.5 px-2 rounded-[var(--r-sm)] border text-[10px] font-medium text-left truncate cursor-pointer ${
                      typeBien === b.id
                        ? 'bg-lagon-pale border-lagon text-lagon font-semibold'
                        : 'bg-papier border-trait text-encre-80'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <label className="flex flex-col gap-0.5">
                <span className="text-[9px] font-medium text-encre-60">Revenus (€/m)</span>
                <input
                  type="number"
                  value={revenus}
                  onChange={(e) => setRevenus(Math.max(0, Number(e.target.value)))}
                  className="px-2 py-1 rounded-[var(--r-sm)] border border-trait bg-brume/40 text-[11px] font-semibold text-encre num"
                />
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="text-[9px] font-medium text-encre-60">Charges (€/m)</span>
                <input
                  type="number"
                  value={charges}
                  onChange={(e) => setCharges(Math.max(0, Number(e.target.value)))}
                  className="px-2 py-1 rounded-[var(--r-sm)] border border-trait bg-brume/40 text-[11px] font-semibold text-encre num"
                />
              </label>
            </div>

            <div className="rounded-[var(--r-sm)] bg-brume/70 border border-trait p-2 flex items-center justify-between text-[10px]">
              <span className="text-encre-60">Budget pré-rempli</span>
              <span className="font-bold text-encre num">
                {Math.round(dossier.montant).toLocaleString('fr-FR')} €
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                soumettreQuestionnaireClient({ situation, typeBien, revenus, charges });
                notify('Questionnaire validé !');
                setTab('dossier');
              }}
              className="w-full py-2 px-2.5 rounded-[var(--r-sm)] bg-lagon hover:bg-lagon-fonce text-white text-[10px] font-semibold transition-colors cursor-pointer"
            >
              {questionnaire ? 'Mettre à jour →' : 'Valider le questionnaire →'}
            </button>
          </div>
        ) : tab === 'dossier' ? (
          <>
            <div>
              <p className="text-[10px] font-medium text-lagon">Votre projet à Nantes</p>
              <p className="font-display font-bold text-base text-encre leading-tight">
                Bonjour {firstName}.
              </p>
              <p className="text-[10px] text-encre-60 mt-0.5">
                Un pas de plus vers votre financement.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="grid grid-cols-7 gap-1">
                {STEPS_CLIENT.map((s, i) => (
                  <span
                    key={s.label}
                    className={`h-1 rounded-full ${
                      i <= activeIdx ? 'bg-lagon' : 'bg-trait'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-medium text-encre-60">
                  Étape {activeIdx + 1} sur {STEPS_CLIENT.length} · {STEPS_CLIENT[activeIdx]?.label}
                </span>
              </div>
            </div>

            <div onClick={(e) => e.stopPropagation()} className="flex flex-col gap-1">
              <span className="text-[9px] font-medium text-encre-60">Nature du projet</span>
              <FinancementSelector
                variant="pills"
                value={dossier.typeFinancement ?? 'immobilier'}
                onChange={(next) => {
                  setTypeFinancement(next, dossier.clients.join(' & '));
                  notify('Type de financement mis à jour');
                }}
              />
            </div>

            {illisible ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-[var(--r-md)] bg-red-50/70 border border-brique/30 p-3 flex flex-col gap-2"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-brique">
                  <AlertTriangle size={12} className="shrink-0" />
                  À faire maintenant
                </div>
                <p className="font-display font-bold text-sm text-encre leading-snug">
                  Une photo à reprendre
                </p>
                <p className="text-[10px] text-encre-80 leading-relaxed">
                  Le relevé d&apos;octobre de {dossier.clients[1]?.split(' ')[0] ?? 'Yanis'} est flou.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    deposerPieceClient(illisible.id);
                    notify('Nouvelle photo nette envoyée !');
                  }}
                  className="w-full py-2 px-2.5 rounded-[var(--r-sm)] bg-lagon hover:bg-lagon-fonce text-white text-[10px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Camera size={12} />
                  Reprendre la photo →
                </button>
              </div>
            ) : dossier.mandat.statut === 'disponible' ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-[var(--r-md)] bg-lagon-pale/50 border border-lagon/30 p-3 flex flex-col gap-2"
              >
                <span className="text-[10px] font-semibold text-lagon">Action requise</span>
                <p className="font-display font-bold text-sm text-encre">Mandat prêt à signer</p>
                <p className="text-[10px] text-encre-60">Votre avis de faisabilité est validé.</p>
                <button
                  type="button"
                  onClick={() => {
                    signerMandatClient();
                    notify('Mandat signé avec succès !');
                  }}
                  className="w-full py-2 px-2.5 rounded-[var(--r-sm)] bg-lagon hover:bg-lagon-fonce text-white text-[10px] font-semibold transition-colors cursor-pointer"
                >
                  Signer le mandat →
                </button>
              </div>
            ) : dossier.etape === 11 ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-[var(--r-md)] bg-lagon-pale/50 border border-lagon/30 p-3 flex flex-col gap-2"
              >
                <span className="text-[10px] font-semibold text-lagon">Votre offre</span>
                <p className="font-display font-bold text-sm text-encre">Offre de prêt éditée</p>
                <p className="text-[10px] text-encre-60">Banque Atlantique · délai légal de 10 jours.</p>
                <button
                  type="button"
                  onClick={() => {
                    avancerEtape(12, 'Offre de prêt consultée et reçue', dossier.clients.join(' & '));
                    notify('Réception confirmée !');
                  }}
                  className="w-full py-2 px-2.5 rounded-[var(--r-sm)] bg-lagon hover:bg-lagon-fonce text-white text-[10px] font-semibold transition-colors cursor-pointer"
                >
                  Accuser réception →
                </button>
              </div>
            ) : dossier.etape === 12 ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-[var(--r-md)] bg-lagon-pale/50 border border-lagon/30 p-3 flex flex-col gap-2"
              >
                <span className="text-[10px] font-semibold text-lagon">Signature</span>
                <p className="font-display font-bold text-sm text-encre">Signer votre offre de prêt</p>
                <p className="text-[10px] text-encre-60">Délai de réflexion écoulé.</p>
                <button
                  type="button"
                  onClick={() => {
                    avancerEtape(13, 'Offre de prêt signée électroniquement', dossier.clients.join(' & '));
                    notify('Offre signée avec succès !');
                  }}
                  className="w-full py-2 px-2.5 rounded-[var(--r-sm)] bg-lagon hover:bg-lagon-fonce text-white text-[10px] font-semibold transition-colors cursor-pointer"
                >
                  Signer électroniquement →
                </button>
              </div>
            ) : dossier.etape < 3 || hasWaitingPieces ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-[var(--r-md)] bg-lagon-pale/40 border border-lagon/25 p-3 flex flex-col gap-2"
              >
                <span className="text-[10px] font-semibold text-lagon">Premières pièces</span>
                <p className="font-display font-bold text-sm text-encre">Déposer vos justificatifs</p>
                <button
                  type="button"
                  onClick={() => {
                    deposerLotInitialClient();
                    notify('Lot de pièces déposé !');
                    setTab('pieces');
                  }}
                  className="w-full py-2 px-2.5 rounded-[var(--r-sm)] bg-lagon hover:bg-lagon-fonce text-white text-[10px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Upload size={12} />
                  Déposer mes pièces →
                </button>
              </div>
            ) : (
              <div className="rounded-[var(--r-md)] bg-lagon-pale/35 border border-lagon/20 p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-encre">Nadia vous accompagne</p>
                  <p className="text-[9px] text-encre-60">Aubépine Courtage</p>
                </div>
                <ShieldCheck size={16} className="text-lagon shrink-0" />
              </div>
            )}
          </>
        ) : (
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-encre">Vos pièces</span>
              <span className="text-[10px] font-medium text-encre-60 num">
                {recuesCount}/{piecesList.length} reçues
              </span>
            </div>

            {(dossier.etape < 3 || hasWaitingPieces) && (
              <button
                type="button"
                onClick={() => {
                  deposerLotInitialClient();
                  notify('Pièces déposées !');
                }}
                className="w-full py-1.5 px-2.5 rounded-[var(--r-sm)] bg-lagon hover:bg-lagon-fonce text-white text-[10px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload size={12} />
                Déposer le lot initial
              </button>
            )}

            <div className="flex flex-col gap-1.5">
              {piecesList.map((p) => {
                const isBad = p.etat === 'illisible';
                const isOk = p.etat === 'recue' || p.etat === 'validee';
                const isWait = p.etat === 'a_deposer';
                return (
                  <div
                    key={p.id}
                    className={`rounded-[var(--r-sm)] px-2.5 py-2 border flex items-center justify-between gap-2 ${
                      isBad
                        ? 'bg-red-50/70 border-brique/30'
                        : 'bg-papier border-trait'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText
                        size={12}
                        className={isBad ? 'text-brique shrink-0' : 'text-lagon shrink-0'}
                      />
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-encre truncate">{p.libelle}</p>
                        <p className={`text-[9px] ${isBad ? 'text-brique font-medium' : 'text-encre-60'}`}>
                          {isBad ? 'À refaire' : isOk ? 'Reçu' : 'À déposer'}
                        </p>
                      </div>
                    </div>
                    {isBad ? (
                      <button
                        type="button"
                        onClick={() => {
                          deposerPieceClient(p.id);
                          notify('Photo reprise avec succès !');
                        }}
                        className="px-2 py-1 rounded-[var(--r-sm)] bg-lagon text-white text-[9px] font-semibold shrink-0 cursor-pointer"
                      >
                        Reprendre
                      </button>
                    ) : isWait ? (
                      <button
                        type="button"
                        onClick={() => {
                          deposerPieceClient(p.id);
                          notify('Pièce envoyée !');
                        }}
                        className="px-2 py-1 rounded-[var(--r-sm)] border border-trait bg-brume text-encre text-[9px] font-semibold shrink-0 hover:border-lagon cursor-pointer"
                      >
                        Déposer
                      </button>
                    ) : isOk ? (
                      <Check size={12} className="text-sauge shrink-0" />
                    ) : (
                      <Clock size={12} className="text-encre-60 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="rounded-[var(--r-sm)] bg-lagon-pale/40 border border-lagon/20 p-2.5 flex items-center justify-between gap-2 mt-1">
              <div>
                <p className="text-[10px] font-semibold text-encre">Nadia vous accompagne</p>
                <p className="text-[9px] text-encre-60">Aubépine Courtage</p>
              </div>
              <ShieldCheck size={14} className="text-lagon shrink-0" />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Nav */}
      <div className="border-t border-trait bg-papier px-3 py-1.5 flex items-center justify-around shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTab('questionnaire');
          }}
          className={`flex flex-col items-center gap-0.5 text-[9px] font-medium cursor-pointer ${
            tab === 'questionnaire' ? 'text-lagon' : 'text-encre-60'
          }`}
        >
          <ClipboardList size={13} />
          Projet
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTab('dossier');
          }}
          className={`flex flex-col items-center gap-0.5 text-[9px] font-medium cursor-pointer ${
            tab === 'dossier' ? 'text-lagon' : 'text-encre-60'
          }`}
        >
          <Home size={13} />
          Dossier
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTab('pieces');
          }}
          className={`flex flex-col items-center gap-0.5 text-[9px] font-medium cursor-pointer ${
            tab === 'pieces' ? 'text-lagon' : 'text-encre-60'
          }`}
        >
          <FolderOpen size={13} />
          Pièces
        </button>
      </div>
    </div>
  );
}

// ---- ClientApp ----
interface ClientAppProps {
  compact?: boolean;
  initialTab?: 'questionnaire' | 'dossier' | 'pieces';
}

export function ClientApp({ compact, initialTab = 'dossier' }: ClientAppProps) {
  const [tab, setTab] = useState<'questionnaire' | 'dossier' | 'pieces'>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);
  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    setTab(initialTab);
  }
  const [uploadPiece, setUploadPiece] = useState<Piece | null>(null);
  const [showBatchUpload, setShowBatchUpload] = useState(false);
  const dossier = useDossierStore((s) => s.dossier);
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

  if (compact) return <ClientCompact initialTab={initialTab} />;

  return (
    <div ref={containerRef} className="@container h-full flex flex-col bg-brume overflow-hidden">
      {/* Responsive Web Header */}
      <header className="bg-papier border-b border-trait shrink-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[var(--r-sm)] bg-lagon-pale flex items-center justify-center">
                <FileText size={18} className="text-lagon" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg font-display font-bold text-encre leading-tight">
                    Espace Client · Seuil
                  </h1>
                  <FinancementBadge type={dossier.typeFinancement} compact />
                </div>
                <p className="text-xs text-encre-60">Dossier Camille &amp; Yanis Lefèvre</p>
              </div>
            </div>

            {/* Responsive Navigation Tabs */}
            <nav className="flex items-center gap-1 bg-brume p-1 rounded-[var(--r-sm)] border border-trait">
              {(['questionnaire', 'dossier', 'pieces'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-3.5 py-1.5 rounded-[var(--r-xs)] text-xs font-medium transition-colors cursor-pointer ${
                    tab === t
                      ? 'bg-papier text-lagon shadow-xs'
                      : 'text-encre-60 hover:text-encre'
                  }`}
                >
                  {t === 'questionnaire' ? 'Questionnaire' : t === 'dossier' ? 'Mon dossier' : 'Mes pièces'}
                </button>
              ))}
            </nav>
          </div>

          <SimpleProgress currentEtape={dossier.etape} />
        </div>
      </header>

      {/* Responsive Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
          {tab === 'questionnaire' ? (
            <QuestionnaireTab onDone={() => setTab('dossier')} />
          ) : tab === 'dossier' ? (
            <DossierTab
              onOpenUpload={setUploadPiece}
              onOpenBatchUpload={() => setShowBatchUpload(true)}
            />
          ) : (
            <PiecesTab onUpload={setUploadPiece} />
          )}
        </div>
      </main>

      {showBatchUpload && (
        <BatchUploadDialog
          pieces={dossier.pieces.filter((p) => p.etat === 'a_deposer')}
          onClose={() => setShowBatchUpload(false)}
        />
      )}

      {uploadPiece && (
        <UploadDialog piece={uploadPiece} onClose={() => setUploadPiece(null)} />
      )}
    </div>
  );
}
