'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Dossier, DomainEvent, FinancementType, Role, StepId } from '../domain/types';
import { getFinancementMeta } from '../domain/financement';
import { R1_peutEnvoyerMandat } from '../domain/rules';
import { DOSSIER_LEFEVRE_INITIAL, DOSSIERS_PIPELINE, DOSSIERS_ARCHIVES } from '../data/dossiers';
import { LECTURES_CAMILLE_OCT, LECTURES_YANIS_OCT_FLOUE, LECTURES_YANIS_OCT_NET } from '../data/statements';
import { PIECES_LEFEVRE } from '../data/pieces';
import { STORAGE_KEY, STORAGE_VERSION } from './persist';
import { BEATS } from './scenario';

export interface QuestionnaireClientData {
  situation: 'celibataire' | 'couple' | 'marie' | 'pacse';
  typeBien: 'residence_principale' | 'residence_secondaire' | 'investissement_locatif' | 'rachat_pret';
  revenus: number;
  charges: number;
  submittedAt?: string;
}

export interface DemoState {
  beat: number;
  dossier: Dossier;
  portfolio: Dossier[];
  archives: Dossier[];
  openDossierId: string | null;
  questionnaireClient: QuestionnaireClientData | null;
  focus: Role | null;
  reducedMotion: boolean;
  events: DomainEvent[];
  _hydrated: boolean;

  // navigation beats
  goToBeat: (n: number) => void;
  next: () => void;
  back: () => void;
  reset: () => void;

  // actions métier
  validerLecture: (id: string) => void;
  corrigerLecture: (id: string, valeur: number | string) => void;
  ecarterLecture: (id: string) => void;
  validerAvis: () => void;
  envoyerMandat: () => void;
  creerOpportuniteApporteur: (
    clientNom: string,
    montant: number,
    apport: number,
    dureeMois: number,
    typeFinancement?: FinancementType
  ) => void;
  setTypeFinancement: (typeFinancement: FinancementType, qui?: string) => void;
  setDossierTypeFinancement: (dossierId: string, typeFinancement: FinancementType, qui?: string) => void;
  setOpenDossier: (id: string | null) => void;
  deposerLotInitialClient: () => void;
  deposerPieceClient: (pieceId: string) => void;
  soumettreQuestionnaireClient: (data: Omit<QuestionnaireClientData, 'submittedAt'>) => void;
  signerMandatClient: () => void;
  avancerEtape: (etape: StepId, actionLabel: string, qui?: string) => void;
  archiverDossier: (dossierId: string, statut: 'refuse' | 'abandonne') => void;
  simulerPaiementCabinet: (etat: 'cabinet-paye' | 'versee') => void;
  setFocus: (role: Role | null) => void;
  setReducedMotion: (v: boolean) => void;
  _setHydrated: () => void;
}

const addEvent = (
  events: DomainEvent[],
  qui: string,
  action: string,
  detail?: string
): DomainEvent[] => [
  ...events,
  {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    at: new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date()),
    qui,
    action,
    detail,
  },
];

export const useDossierStore = create<DemoState>()(
  persist(
    (set, get) => ({
      beat: 0,
      dossier: { ...DOSSIER_LEFEVRE_INITIAL },
      portfolio: DOSSIERS_PIPELINE,
      archives: DOSSIERS_ARCHIVES,
      openDossierId: null,
      questionnaireClient: null,
      focus: null,
      reducedMotion: false,
      events: [],
      _hydrated: false,

      goToBeat: (n) => {
        const beat = BEATS[Math.max(0, Math.min(n, BEATS.length - 1))];
        if (!beat) return;
        set((s) => ({ ...beat.apply(s), beat: n }));
      },

      next: () => {
        const { beat } = get();
        get().goToBeat(beat + 1);
      },

      back: () => {
        const { beat } = get();
        get().goToBeat(beat - 1);
      },

      reset: () => {
        set({
          beat: 0,
          dossier: { ...DOSSIER_LEFEVRE_INITIAL },
          portfolio: DOSSIERS_PIPELINE,
          archives: DOSSIERS_ARCHIVES,
          openDossierId: null,
          questionnaireClient: null,
          events: [],
          reducedMotion: false,
          focus: null,
        });
      },

      validerLecture: (id) => {
        set((s) => ({
          dossier: {
            ...s.dossier,
            lectures: s.dossier.lectures.map((l) =>
              l.id === id
                ? {
                    ...l,
                    status: 'validee' as const,
                    validePar: 'N. Benali',
                    valideA: new Intl.DateTimeFormat('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    }).format(new Date()),
                  }
                : l
            ),
          },
          events: addEvent(
            s.events,
            'N. Benali',
            `Lecture validée : ${s.dossier.lectures.find((l) => l.id === id)?.champ ?? id}`
          ),
        }));
      },

      corrigerLecture: (id, valeur) => {
        set((s) => ({
          dossier: {
            ...s.dossier,
            lectures: s.dossier.lectures.map((l) =>
              l.id === id
                ? {
                    ...l,
                    valeur,
                    status: 'corrigee' as const,
                    validePar: 'N. Benali',
                    valideA: new Intl.DateTimeFormat('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    }).format(new Date()),
                  }
                : l
            ),
          },
          events: addEvent(s.events, 'N. Benali', `Lecture corrigée : ${id}`, String(valeur)),
        }));
      },

      ecarterLecture: (id) => {
        set((s) => ({
          dossier: {
            ...s.dossier,
            lectures: s.dossier.lectures.map((l) =>
              l.id === id ? { ...l, status: 'ecartee' as const } : l
            ),
          },
          events: addEvent(s.events, 'N. Benali', `Lecture écartée : ${id}`),
        }));
      },

      validerAvis: () => {
        const { dossier } = get();
        // Vérifie R2 : toutes les lectures à impact doivent être validées/corrigées
        const lecturesImpactNonValidees = dossier.lectures.filter(
          (l) => l.impactCalcul && l.status === 'en_attente'
        );
        if (lecturesImpactNonValidees.length > 0) {
          console.warn('R2 : lectures à impact non validées, avis refusé');
          return;
        }
        // Calcul de l'endettement pour le vérifier
        set((s) => ({
          dossier: {
            ...s.dossier,
            etape: s.dossier.etape < 4 ? 4 : s.dossier.etape,
            avis: { statut: 'valide', tauxEndettement: 0.299 },
            mandat: { statut: 'disponible' },
          },
          events: addEvent(s.events, 'N. Benali', 'Avis de faisabilité validé'),
        }));
      },

      envoyerMandat: () => {
        const { dossier } = get();
        if (!R1_peutEnvoyerMandat(dossier)) {
          console.warn("R1 : mandat refusé — avis de faisabilité non validé");
          return;
        }
        set((s) => ({
          dossier: {
            ...s.dossier,
            mandat: { statut: 'envoye' },
          },
          events: addEvent(s.events, 'N. Benali', 'Mandat envoyé au client'),
        }));
      },

      creerOpportuniteApporteur: (clientNom, montant, apport, dureeMois, typeFinancement) => {
        const nextType = typeFinancement ?? get().dossier.typeFinancement ?? 'immobilier';
        const meta = getFinancementMeta(nextType);
        set((s) => ({
          dossier: {
            ...s.dossier,
            typeFinancement: nextType,
            etape: s.dossier.etape < 1 ? 1 : s.dossier.etape,
            montant: montant > 0 ? montant : s.dossier.montant,
            apport: apport >= 0 ? apport : s.dossier.apport,
            dureeMois: dureeMois > 0 ? dureeMois : s.dossier.dureeMois,
          },
          events: addEvent(
            s.events,
            'Théo Marchetti',
            `Opportunité créée (${meta.shortLabel}) : ${clientNom || 'Nouveau client'}`,
            `${Math.round(montant).toLocaleString('fr-FR')} € · ${Math.round(dureeMois / 12)} ans`
          ),
        }));
      },

      setTypeFinancement: (typeFinancement, qui = 'N. Benali') => {
        const meta = getFinancementMeta(typeFinancement);
        set((s) => ({
          dossier: {
            ...s.dossier,
            typeFinancement,
          },
          events: addEvent(
            s.events,
            qui,
            `Financement tagué : ${meta.label}`
          ),
        }));
      },

      setDossierTypeFinancement: (dossierId, typeFinancement, qui = 'N. Benali') => {
        const meta = getFinancementMeta(typeFinancement);
        set((s) => {
          if (dossierId === 'lefevre' || dossierId === s.dossier.id) {
            return {
              dossier: { ...s.dossier, typeFinancement },
              events: addEvent(s.events, qui, `Financement tagué : ${meta.label}`),
            };
          }
          return {
            portfolio: s.portfolio.map((d) =>
              d.id === dossierId ? { ...d, typeFinancement } : d
            ),
            events: addEvent(s.events, qui, `Financement tagué : ${meta.label}`),
          };
        });
      },

      setOpenDossier: (id) => set({ openDossierId: id }),

      deposerLotInitialClient: () => {
        set((s) => ({
          dossier: {
            ...s.dossier,
            etape: s.dossier.etape < 3 ? 3 : s.dossier.etape,
            pieces: PIECES_LEFEVRE,
            lectures: [...LECTURES_CAMILLE_OCT, ...LECTURES_YANIS_OCT_FLOUE],
            vigilances: [
              'Découvert constaté (1 occurrence, 3 jours)',
              'Pièce illisible : relevé Yanis oct. 2026',
            ],
          },
          events: addEvent(
            s.events,
            'Camille Lefèvre',
            'Lot initial de pièces déposé — 1 document détecté illisible'
          ),
        }));
      },

      deposerPieceClient: (pieceId) => {
        set((s) => {
          const isFlou = pieceId === 'releve_yanis_oct_flou';
          const updatedPieces = s.dossier.pieces.map((p) => {
            if (p.id !== pieceId) return p;
            return isFlou
              ? {
                  ...p,
                  id: 'releve_yanis_oct',
                  libelle: 'Relevé de compte · oct. 2026 — Yanis',
                  etat: 'validee' as const,
                }
              : { ...p, etat: 'validee' as const };
          });

          const updatedLectures = isFlou
            ? [
                ...s.dossier.lectures.filter((l) => !l.id.includes('yan_flou') && l.source.pieceId !== 'releve_yanis_oct_flou'),
                ...LECTURES_YANIS_OCT_NET,
              ]
            : s.dossier.lectures;

          const updatedVigilances = isFlou
            ? s.dossier.vigilances.filter((v) => !v.toLowerCase().includes('illisible'))
            : s.dossier.vigilances;

          return {
            dossier: {
              ...s.dossier,
              pieces: updatedPieces,
              lectures: updatedLectures.length > 0 ? updatedLectures : LECTURES_CAMILLE_OCT,
              vigilances: updatedVigilances,
            },
            events: addEvent(
              s.events,
              'Camille & Yanis Lefèvre',
              isFlou ? 'Nouvelle photo nette déposée (relevé Yanis)' : `Pièce déposée : ${pieceId}`
            ),
          };
        });
      },

      soumettreQuestionnaireClient: (data) => {
        const now = new Intl.DateTimeFormat('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date());
        set((s) => ({
          questionnaireClient: { ...data, submittedAt: now },
          dossier: {
            ...s.dossier,
            etape: s.dossier.etape < 2 ? 2 : s.dossier.etape,
          },
          events: addEvent(
            s.events,
            s.dossier.clients[0] ?? 'Camille Lefèvre',
            'Questionnaire client complété',
            `${data.revenus.toLocaleString('fr-FR')} € revenus · ${data.charges.toLocaleString('fr-FR')} € charges`
          ),
        }));
      },

      signerMandatClient: () => {
        const { dossier } = get();
        if (dossier.avis.statut !== 'valide') return;
        set((s) => ({
          dossier: {
            ...s.dossier,
            etape: s.dossier.etape < 5 ? 5 : s.dossier.etape,
            mandat: { statut: 'signe' },
          },
          events: addEvent(s.events, 'Camille Lefèvre', 'Mandat de courtage signé'),
        }));
      },

      avancerEtape: (etape, actionLabel, qui = 'N. Benali') => {
        set((s) => ({
          dossier: {
            ...s.dossier,
            etape: s.dossier.etape < etape ? etape : s.dossier.etape,
          },
          events: addEvent(s.events, qui, actionLabel),
        }));
      },

      archiverDossier: (dossierId, statut) => {
        const motif =
          statut === 'refuse'
            ? 'Refusé — critères bancaires non retenus'
            : 'Abandonné par le client';
        set((s) => {
          const target =
            dossierId === s.dossier.id
              ? s.dossier
              : s.portfolio.find((d) => d.id === dossierId);
          if (!target) return {};
          const archived: Dossier = {
            ...target,
            id: `${target.id}_${statut}_${Date.now()}`,
            vigilances: [motif, ...target.vigilances.filter((v) => v !== motif)],
          };
          const nextPortfolio =
            dossierId === s.dossier.id
              ? s.portfolio
              : s.portfolio.filter((d) => d.id !== dossierId);
          return {
            portfolio: nextPortfolio,
            archives: [archived, ...s.archives],
            events: addEvent(
              s.events,
              'N. Benali',
              statut === 'refuse'
                ? `Dossier classé refusé : ${target.clients.join(' & ')}`
                : `Dossier classé abandonné : ${target.clients.join(' & ')}`
            ),
          };
        });
      },

      simulerPaiementCabinet: (etat) => {
        set((s) => ({
          dossier: {
            ...s.dossier,
            etape: 15,
            facture: {
              montant: s.dossier.facture?.montant ?? 2850,
              payeParCabinet: true,
            },
            commission: {
              montant: s.dossier.commission?.montant ?? 1400,
              etat: etat === 'versee' ? 'versee' : 'due',
            },
          },
          events: addEvent(
            s.events,
            'Cabinet Seuil',
            etat === 'versee'
              ? 'Rémunération apporteur versée (1 400 €)'
              : 'Facture banque encaissée — R3 débloquée'
          ),
        }));
      },

      setFocus: (role) => set({ focus: role }),

      setReducedMotion: (v) => set({ reducedMotion: v }),

      _setHydrated: () => set({ _hydrated: true }),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => {
        // Accès sécurisé au localStorage
        return {
          getItem: (key) => {
            try { return localStorage.getItem(key); } catch { return null; }
          },
          setItem: (key, value) => {
            try { localStorage.setItem(key, value); } catch {}
          },
          removeItem: (key) => {
            try { localStorage.removeItem(key); } catch {}
          },
        };
      }),
      skipHydration: true,
      partialize: (s) => ({
        beat: s.beat,
        dossier: s.dossier,
        portfolio: s.portfolio,
        archives: s.archives,
        openDossierId: s.openDossierId,
        questionnaireClient: s.questionnaireClient,
        events: s.events,
        reducedMotion: s.reducedMotion,
      }),
      migrate: (_state, _version) => {
        // Si le modèle change, on réinitialise proprement
        return {
          beat: 0,
          dossier: { ...DOSSIER_LEFEVRE_INITIAL },
          questionnaireClient: null,
          events: [],
          reducedMotion: false,
        };
      },
    }
  )
);
