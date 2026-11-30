import type { DemoState } from './dossier.store';
import { DOSSIER_LEFEVRE_INITIAL } from '../data/dossiers';
import {
  LECTURES_CAMILLE_OCT,
  LECTURES_YANIS_OCT_FLOUE,
  LECTURES_YANIS_OCT_NET,
} from '../data/statements';
import { PIECES_LEFEVRE } from '../data/pieces';
import type { Lecture, Piece, Role } from '../domain/types';

export interface BeatTour {
  cible: Role;
  onglet: string;
  ouCliquer: string;
  actionLabel: string;
}

export interface Beat {
  id: string;
  titre: string;
  etapes: [from: number, to: number];
  focus: Role;
  apply: (s: DemoState) => Partial<DemoState>;
  narration: { qui: string; quoi: string; pourquoi: string; regle?: 'R1' | 'R2' | 'R3' };
  tour: BeatTour;
  notes: string;
}

const LECTURES_CAMILLE_VALIDEES: Lecture[] = LECTURES_CAMILLE_OCT.map((l) => ({
  ...l,
  status: 'validee' as const,
  validePar: 'N. Benali',
  valideA: '14:32',
}));

const LECTURES_YANIS_NET_VALIDEES: Lecture[] = LECTURES_YANIS_OCT_NET.map((l) => ({
  ...l,
  status: 'validee' as const,
  validePar: 'N. Benali',
  valideA: '14:38',
}));

const PIECES_YANIS_NET: Piece[] = PIECES_LEFEVRE.map((p) =>
  p.id === 'releve_yanis_oct_flou'
    ? { ...p, id: 'releve_yanis_oct', libelle: 'Relevé de compte · oct. 2026 — Yanis', etat: 'validee' as const }
    : p
);

const BASE_B03_DOSSIER = {
  ...DOSSIER_LEFEVRE_INITIAL,
  etape: 3 as const,
  lectures: [...LECTURES_CAMILLE_OCT, ...LECTURES_YANIS_OCT_FLOUE],
  pieces: PIECES_LEFEVRE,
  vigilances: ['Découvert constaté (1 occurrence, 3 jours)', 'Pièce illisible : relevé Yanis oct. 2026'],
};

const BASE_B04_DOSSIER = {
  ...BASE_B03_DOSSIER,
  lectures: [...LECTURES_CAMILLE_OCT, ...LECTURES_YANIS_OCT_NET],
  pieces: PIECES_YANIS_NET,
  vigilances: ['Découvert constaté (1 occurrence, 3 jours)'],
};

const BASE_B05_DOSSIER = {
  ...BASE_B04_DOSSIER,
  etape: 4 as const,
  lectures: [...LECTURES_CAMILLE_VALIDEES, ...LECTURES_YANIS_NET_VALIDEES],
  avis: { statut: 'valide' as const, tauxEndettement: 0.299 },
  mandat: { statut: 'disponible' as const },
};

export const BEATS: Beat[] = [
  // 1. Étape 1 — Opportunité
  {
    id: 'E01',
    titre: 'Étape 1/15 — Opportunité créée',
    etapes: [1, 1],
    focus: 'apporteur',
    apply: () => ({
      dossier: { ...DOSSIER_LEFEVRE_INITIAL, etape: 1 },
      events: [
        { id: 'evt_e01', at: '09:14', qui: 'Théo Marchetti', action: 'Opportunité créée : Lefèvre', detail: '285 000 € · 25 ans' },
      ],
    }),
    narration: {
      qui: 'Théo Marchetti, apporteur',
      quoi: "Il simule la capacité d'emprunt des Lefèvre et envoie l'opportunité au cabinet.",
      pourquoi: "L'apporteur n'a besoin que des revenus et du prix du bien. Le consentement client est obligatoire.",
    },
    tour: {
      cible: 'apporteur',
      onglet: 'Portail Apporteur → Onglet « Simuler »',
      ouCliquer: "Cliquez sur le panneau « Apporteur » (touche 1), cliquez sur « Utiliser l'exemple Lefèvre », puis sur « Créer l'opportunité ».",
      actionLabel: "Ouvrir l'espace Apporteur",
    },
    notes: 'Étape 1 : entrée par l’apporteur. Le dossier apparaît ensuite chez le courtier.',
  },

  // 2. Étape 2 — Qualifiée
  {
    id: 'E02',
    titre: 'Étape 2/15 — Dossier qualifié',
    etapes: [1, 2],
    focus: 'courtier',
    apply: () => ({
      dossier: { ...DOSSIER_LEFEVRE_INITIAL, etape: 2 },
      events: [
        { id: 'evt_e01', at: '09:14', qui: 'Théo Marchetti', action: 'Opportunité créée : Lefèvre', detail: '285 000 € · 25 ans' },
        { id: 'evt_e02', at: '09:28', qui: 'N. Benali', action: 'Dossier qualifié — appel passé', detail: 'Checklist complète' },
      ],
    }),
    narration: {
      qui: 'Nadia Benali, courtière',
      quoi: "Elle prend l'opportunité dans son pipeline, appelle les clients et valide la qualification.",
      pourquoi: 'La qualification confirme la faisabilité initiale avant de demander toutes les pièces.',
    },
    tour: {
      cible: 'courtier',
      onglet: 'Espace Courtier → Tableau de bord « Aujourd’hui »',
      ouCliquer: "Cliquez sur le panneau « Courtier » (touche 2), puis cliquez sur « Ouvrir » sur la ligne Lefèvre.",
      actionLabel: "Ouvrir l'espace Courtier",
    },
    notes: 'Étape 2 : le dossier passe dans la colonne Qualifiée.',
  },

  // 2 bis. Étape 2 bis — Questionnaire client
  {
    id: 'E02b',
    titre: 'Étape 2 bis — Questionnaire client',
    etapes: [2, 2],
    focus: 'client',
    apply: () => ({
      dossier: { ...DOSSIER_LEFEVRE_INITIAL, etape: 2 },
      events: [
        { id: 'evt_e01', at: '09:14', qui: 'Théo Marchetti', action: 'Opportunité créée : Lefèvre', detail: '285 000 € · 25 ans' },
        { id: 'evt_e02', at: '09:28', qui: 'N. Benali', action: 'Dossier qualifié — questionnaire envoyé' },
      ],
    }),
    narration: {
      qui: 'Camille Lefèvre, cliente',
      quoi: 'Elle complète son questionnaire projet (situation, nature du bien, revenus et charges) avant le dépôt des pièces.',
      pourquoi: 'Le questionnaire permet au courtier d’adapter la liste exacte des justificatifs à demander.',
    },
    tour: {
      cible: 'client',
      onglet: 'Espace Client → Onglet « Questionnaire »',
      ouCliquer: "Dans l'espace Client (onglet « Questionnaire » / « Projet »), vérifiez le profil pré-rempli et cliquez sur « Valider le questionnaire → ».",
      actionLabel: 'Remplir le questionnaire',
    },
    notes: 'Étape 2 bis : qualification détaillée par le client via son questionnaire.',
  },

  // 3. Étape 3 — Dépôt des pièces par le client (avant analyse)
  {
    id: 'E03',
    titre: 'Étape 3/15 — Dépôt des pièces',
    etapes: [2, 3],
    focus: 'client',
    apply: () => ({
      dossier: {
        ...DOSSIER_LEFEVRE_INITIAL,
        etape: 3,
      },
      events: [
        { id: 'evt_e02', at: '09:28', qui: 'N. Benali', action: 'Dossier qualifié — demande de pièces envoyée' },
      ],
    }),
    narration: {
      qui: 'Camille Lefèvre, cliente',
      quoi: 'Elle arrive sur son espace pour déposer les justificatifs demandés (identité, salaires, relevés, compromis).',
      pourquoi: 'Les pièces doivent être déposées avant que le courtier et l’IA puissent analyser le dossier.',
    },
    tour: {
      cible: 'client',
      onglet: 'Espace Client → « 14 pièces à déposer »',
      ouCliquer: "Cliquez sur « Déposer mes pièces » pour ouvrir le modal et envoyer les justificatifs tagués « À déposer ». Le guide passera ensuite à l'étape 4.",
      actionLabel: "Déposer côté Client",
    },
    notes: 'Étape 3 : dépôt initial des pièces par le client.',
  },

  // 4. Étape 3 bis — Document illisible détecté → Remplacement
  {
    id: 'E04',
    titre: 'Étape 3 bis — Document illisible à remplacer',
    etapes: [3, 3],
    focus: 'client',
    apply: () => ({
      dossier: { ...BASE_B03_DOSSIER },
      events: [
        { id: 'evt_e03a', at: '10:05', qui: 'Camille Lefèvre', action: 'Pièces déposées' },
        { id: 'evt_e03b', at: '10:07', qui: 'IA', action: 'Alerte : relevé d’octobre de Yanis flou (38 %)' },
        { id: 'evt_e04a', at: '10:12', qui: 'N. Benali', action: 'Relance envoyée : merci de remplacer le relevé flou' },
      ],
    }),
    narration: {
      qui: 'IA + Nadia Benali → Yanis Lefèvre',
      quoi: "Après le dépôt, l'IA signale que le relevé d'octobre de Yanis est flou (38 %). Le client est invité à le remplacer.",
      pourquoi: "R2 : si un document est illisible, l'IA le signale tout de suite au lieu d'inventer des chiffres.",
      regle: 'R2',
    },
    tour: {
      cible: 'client',
      onglet: 'Espace Client → Alerte rouge « Action requise »',
      ouCliquer: "Cliquez sur « Déposer le document » (ou « Déposer une nouvelle copie » dans « Mes pièces ») pour remplacer le relevé flou de Yanis.",
      actionLabel: "Remplacer le relevé flou",
    },
    notes: 'Cas difficile : après dépôt, le document flou est signalé pour remplacement.',
  },

  // 5. Étape 4 — Avis de faisabilité
  {
    id: 'E05',
    titre: 'Étape 4/15 — Avis de faisabilité',
    etapes: [3, 4],
    focus: 'courtier',
    apply: () => ({
      dossier: { ...BASE_B04_DOSSIER, etape: 4 },
      events: [
        { id: 'evt_e05a', at: '14:25', qui: 'Yanis Lefèvre', action: 'Relevé net déposé — prêt pour validation IA (R2)' },
      ],
    }),
    narration: {
      qui: 'Nadia Benali, courtière',
      quoi: "Elle valide les montants lus par l'IA (R2). La jauge passe à 29,9 % et l'avis déverrouille le mandat (R1).",
      pourquoi: 'Aucune valeur non validée ne peut entrer dans le calcul officiel.',
      regle: 'R2',
    },
    tour: {
      cible: 'courtier',
      onglet: 'Espace Courtier → Dossier Lefèvre → « Analyse »',
      ouCliquer: "Ouvrez l'espace Courtier → « Analyse » : validez les lectures IA (R2) puis cliquez sur « Valider l'avis ».",
      actionLabel: "Valider l'analyse Courtier",
    },
    notes: 'Étape 4 : validation R2 et déverrouillage R1.',
  },

  // 6. Étape 5 — Mandat signé
  {
    id: 'E06',
    titre: 'Étape 5/15 — Mandat signé',
    etapes: [4, 5],
    focus: 'client',
    apply: () => ({
      dossier: { ...BASE_B05_DOSSIER, etape: 5, mandat: { statut: 'disponible' } },
      events: [
        { id: 'evt_e05b', at: '14:33', qui: 'N. Benali', action: 'Avis de faisabilité validé (R1) — mandat disponible' },
      ],
    }),
    narration: {
      qui: 'Camille Lefèvre, cliente',
      quoi: "L'avis étant validé (R1), le mandat est débloqué dans l'espace client et Camille le signe.",
      pourquoi: 'R1 protège le cabinet : pas de mandat sans avis de faisabilité validé.',
      regle: 'R1',
    },
    tour: {
      cible: 'client',
      onglet: 'Espace Client → Onglet « Mon dossier »',
      ouCliquer: "Dans l'espace Client (onglet « Mon dossier »), cliquez sur « Signer le mandat » dès qu'il est disponible.",
      actionLabel: "Signer côté Client",
    },
    notes: 'Étape 5 : R1 satisfaite, mandat signé.',
  },

  // 7. Étape 6 — Dossier complet
  {
    id: 'E07',
    titre: 'Étape 6/15 — Dossier complet',
    etapes: [5, 6],
    focus: 'courtier',
    apply: () => ({
      dossier: { ...BASE_B05_DOSSIER, etape: 6, mandat: { statut: 'signe' } },
      events: [
        { id: 'evt_e07', at: '15:40', qui: 'N. Benali', action: 'Toutes les pièces vérifiées — dossier complet' },
      ],
    }),
    narration: {
      qui: 'Nadia Benali, courtière',
      quoi: 'Les 14 pièces du dossier sont complètes et vérifiées.',
      pourquoi: 'Un dossier complet évite les allers-retours avec les analystes bancaires.',
    },
    tour: {
      cible: 'courtier',
      onglet: 'Espace Courtier → Dossier Lefèvre → « Pièces »',
      ouCliquer: "Ouvrez l'espace Courtier → Dossier Lefèvre → onglet « Pièces » pour contrôler les 14 justificatifs.",
      actionLabel: "Contrôler les pièces",
    },
    notes: 'Étape 6 : 14/14 pièces validées.',
  },

  // 8. Étape 7 — Monté
  {
    id: 'E08',
    titre: 'Étape 7/15 — Dossier monté',
    etapes: [6, 7],
    focus: 'courtier',
    apply: () => ({
      dossier: { ...BASE_B05_DOSSIER, etape: 7, mandat: { statut: 'signe' } },
      events: [
        { id: 'evt_e08', at: '16:15', qui: 'N. Benali', action: 'Synthèse et note de présentation montées' },
      ],
    }),
    narration: {
      qui: 'Nadia Benali, courtière',
      quoi: "L'IA prépare la synthèse du profil emprunteur ; Nadia la relit et l'ajuste.",
      pourquoi: 'La note de présentation valorise le dossier auprès des banques.',
    },
    tour: {
      cible: 'courtier',
      onglet: 'Espace Courtier → Dossier Lefèvre → « Synthèse »',
      ouCliquer: "Ouvrez l'espace Courtier → Dossier Lefèvre → onglet « Synthèse » pour relire le résumé du projet.",
      actionLabel: "Voir la synthèse",
    },
    notes: 'Étape 7 : montage du dossier de présentation.',
  },

  // 9. Étape 8 — Envoyé aux banques
  {
    id: 'E09',
    titre: 'Étape 8/15 — Envoyé aux banques',
    etapes: [7, 8],
    focus: 'courtier',
    apply: () => ({
      dossier: { ...BASE_B05_DOSSIER, etape: 8, mandat: { statut: 'signe' } },
      events: [
        { id: 'evt_e09', at: '16:32', qui: 'N. Benali', action: 'Dossier envoyé à 3 banques' },
      ],
    }),
    narration: {
      qui: 'Nadia Benali, courtière',
      quoi: 'Elle relit le courriel de présentation et envoie le dossier aux 3 banques partenaires.',
      pourquoi: "L'apporteur voit le jalon passer à « Chez les banques » sans voir le détail des pièces.",
    },
    tour: {
      cible: 'courtier',
      onglet: 'Espace Courtier → Dossier Lefèvre → « Banques »',
      ouCliquer: "Ouvrez l'espace Courtier → onglet « Banques » pour voir les 3 établissements sollicités.",
      actionLabel: "Voir l'envoi banques",
    },
    notes: 'Étape 8 : soumission aux banques.',
  },

  // 10. Étape 9 — Offres reçues
  {
    id: 'E10',
    titre: 'Étape 9/15 — Offres reçues',
    etapes: [8, 9],
    focus: 'courtier',
    apply: () => ({
      dossier: { ...BASE_B05_DOSSIER, etape: 9, mandat: { statut: 'signe' } },
      events: [
        { id: 'evt_e10', at: '28/11', qui: 'IA + N. Benali', action: '3 offres reçues et comparées (R2)' },
      ],
    }),
    narration: {
      qui: 'Nadia Benali, courtière',
      quoi: "Les 3 banques répondent (Atlantique, Sillon, Quais). L'IA pré-remplit les taux ; Nadia valide pour comparer.",
      pourquoi: 'R2 garantit que le comparateur affiche des coûts totaux vérifiés.',
      regle: 'R2',
    },
    tour: {
      cible: 'courtier',
      onglet: 'Espace Courtier → Dossier Lefèvre → « Banques »',
      ouCliquer: "Dans l'onglet « Banques » du dossier Lefèvre, comparez taux, mensualités et coût total.",
      actionLabel: "Comparer les offres",
    },
    notes: 'Étape 9 : réception et comparaison des 3 offres.',
  },

  // 11. Étape 10 — Accord retenu
  {
    id: 'E11',
    titre: 'Étape 10/15 — Accord retenu',
    etapes: [9, 10],
    focus: 'courtier',
    apply: () => ({
      dossier: { ...BASE_B05_DOSSIER, etape: 10, mandat: { statut: 'signe' } },
      events: [
        { id: 'evt_e11', at: '29/11', qui: 'N. Benali', action: 'Banque Atlantique retenue (3,35 %)' },
      ],
    }),
    narration: {
      qui: 'Nadia Benali, courtière',
      quoi: 'Avec l’accord de Camille et Yanis, elle retient l’offre de Banque Atlantique.',
      pourquoi: 'Le meilleur compromis mensualité / coût total / souplesse est validé.',
    },
    tour: {
      cible: 'courtier',
      onglet: 'Espace Courtier → Onglet « Banques »',
      ouCliquer: "Consultez l'offre retenue (Banque Atlantique) dans l'onglet « Banques ».",
      actionLabel: "Voir l'accord retenu",
    },
    notes: 'Étape 10 : sélection finale de la banque.',
  },

  // 12. Étape 11 — Offre éditée
  {
    id: 'E12',
    titre: 'Étape 11/15 — Offre éditée',
    etapes: [10, 11],
    focus: 'client',
    apply: () => ({
      dossier: { ...BASE_B05_DOSSIER, etape: 11, mandat: { statut: 'signe' } },
      events: [
        { id: 'evt_e12', at: '01/12', qui: 'Banque Atlantique', action: 'Offre de prêt officielle éditée' },
      ],
    }),
    narration: {
      qui: 'Banque Atlantique → Camille & Yanis',
      quoi: "L'offre officielle est émise et visible dans l'espace client. Le délai légal de 10 jours démarre.",
      pourquoi: 'Le client suit l’étape « Votre offre » sans devoir appeler le cabinet.',
    },
    tour: {
      cible: 'client',
      onglet: 'Espace Client → Onglet « Mon dossier »',
      ouCliquer: "Ouvrez l'espace Client (touche 3) : la barre passe à l'étape « Votre offre ».",
      actionLabel: "Voir côté Client",
    },
    notes: 'Étape 11 : édition de l’offre de prêt.',
  },

  // 13. Étape 12 — Signé
  {
    id: 'E13',
    titre: 'Étape 12/15 — Offre signée',
    etapes: [11, 12],
    focus: 'client',
    apply: () => ({
      dossier: { ...BASE_B05_DOSSIER, etape: 12, mandat: { statut: 'signe' } },
      events: [
        { id: 'evt_e13', at: '12/12', qui: 'Camille & Yanis Lefèvre', action: 'Offre de prêt acceptée et signée' },
      ],
    }),
    narration: {
      qui: 'Camille & Yanis Lefèvre, clients',
      quoi: 'Après le délai de réflexion de 10 jours, ils signent électroniquement l’offre de prêt.',
      pourquoi: 'L’étape « Signature » est validée dans les trois interfaces.',
    },
    tour: {
      cible: 'client',
      onglet: 'Espace Client → « Mon dossier »',
      ouCliquer: "Dans l'espace Client, vérifiez le passage à la dernière étape « Signature ».",
      actionLabel: "Vérifier la signature",
    },
    notes: 'Étape 12 : acceptation de l’offre.',
  },

  // 14. Étape 13 — Débloqué
  {
    id: 'E14',
    titre: 'Étape 13/15 — Fonds débloqués',
    etapes: [12, 13],
    focus: 'courtier',
    apply: () => ({
      dossier: {
        ...BASE_B05_DOSSIER,
        etape: 13,
        mandat: { statut: 'signe' },
        facture: { montant: 2850, payeParCabinet: false },
        commission: { montant: 1400, etat: 'estimee' },
      },
      events: [
        { id: 'evt_e14', at: '20/12', qui: 'Notaire', action: 'Fonds débloqués chez le notaire' },
      ],
    }),
    narration: {
      qui: 'Banque / Notaire → Courtier',
      quoi: 'Les fonds sont débloqués pour la signature chez le notaire. Le cabinet n’a pas encore été payé.',
      pourquoi: 'R3 : la commission de Théo reste « non due » tant que la facture du cabinet n’est pas encaissée.',
      regle: 'R3',
    },
    tour: {
      cible: 'apporteur',
      onglet: 'Portail Apporteur → Onglet « Rémunération »',
      ouCliquer: "Ouvrez l'espace Apporteur → onglet « Rémunération » : constatez que la prime reste bloquée par R3.",
      actionLabel: "Vérifier R3 côté Apporteur",
    },
    notes: 'Étape 13 : déblocage notaire, R3 encore verrouillée.',
  },

  // 15. Étape 14 — Facturé
  {
    id: 'E15',
    titre: 'Étape 14/15 — Cabinet facturé',
    etapes: [13, 14],
    focus: 'courtier',
    apply: () => ({
      dossier: {
        ...BASE_B05_DOSSIER,
        etape: 14,
        mandat: { statut: 'signe' },
        facture: { montant: 2850, payeParCabinet: true },
        commission: { montant: 1400, etat: 'due' },
      },
      events: [
        { id: 'evt_e15', at: '22/12', qui: 'Cabinet Seuil', action: 'Honoraires encaissés — R3 débloquée' },
      ],
    }),
    narration: {
      qui: 'Cabinet Seuil',
      quoi: 'Le cabinet encaisse ses honoraires (2 850 €). La condition R3 est remplie : la commission passe à « due ».',
      pourquoi: 'Le versement à l’apporteur est déclenché uniquement après encaissement réel.',
      regle: 'R3',
    },
    tour: {
      cible: 'apporteur',
      onglet: 'Portail Apporteur → « Rémunération »',
      ouCliquer: "Ouvrez l'espace Apporteur → « Rémunération » pour voir l'état passer à « Cabinet payé ».",
      actionLabel: "Voir le déblocage R3",
    },
    notes: 'Étape 14 : facture payée → R3 débloquée.',
  },

  // 16. Étape 15 — Clos & Rémunération versée
  {
    id: 'E16',
    titre: 'Étape 15/15 — Dossier clos · R3 versée',
    etapes: [14, 15],
    focus: 'apporteur',
    apply: () => ({
      dossier: {
        ...BASE_B05_DOSSIER,
        etape: 15,
        mandat: { statut: 'signe' },
        facture: { montant: 2850, payeParCabinet: true },
        commission: { montant: 1400, etat: 'versee' },
      },
      events: [
        { id: 'evt_e16', at: '23/12', qui: 'Cabinet Seuil', action: 'Rémunération Marchetti versée (1 400 €)' },
      ],
    }),
    narration: {
      qui: 'Théo Marchetti, apporteur',
      quoi: 'Le dossier est clos et la rémunération de 1 400 € est versée à l’apporteur.',
      pourquoi: 'Le cycle complet est terminé et les 3 acteurs ont partagé le même dossier sans rupture de données.',
      regle: 'R3',
    },
    tour: {
      cible: 'apporteur',
      onglet: 'Portail Apporteur → « Rémunération »',
      ouCliquer: "Ouvrez l'espace Apporteur → « Rémunération » : la carte affiche « Rémunération versée ».",
      actionLabel: "Voir la clôture",
    },
    notes: 'Étape 15 : clôture complète du ruban.',
  },
];
