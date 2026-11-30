import type { Lecture } from '../domain/types';

// Relevé de Camille — octobre 2026 — lectures IA réussies (simulées)
export const LECTURES_CAMILLE_OCT: Lecture[] = [
  {
    id: 'lc1',
    champ: 'Salaire récurrent',
    valeur: 3150,
    confiance: 0.98,
    source: { pieceId: 'releve_camille_oct', page: 1, zone: [0.05, 0.12, 0.6, 0.06] },
    status: 'en_attente',
    impactCalcul: true,
  },
  {
    id: 'lc2',
    champ: 'Loyer actuel',
    valeur: 780,
    confiance: 0.96,
    source: { pieceId: 'releve_camille_oct', page: 1, zone: [0.05, 0.22, 0.6, 0.06] },
    status: 'en_attente',
    impactCalcul: true,
  },
  {
    id: 'lc3',
    champ: 'Épargne mensuelle',
    valeur: 400,
    confiance: 0.91,
    source: { pieceId: 'releve_camille_oct', page: 1, zone: [0.05, 0.32, 0.6, 0.06] },
    status: 'en_attente',
    impactCalcul: false,
  },
  {
    id: 'lc4',
    champ: 'Découvert constaté',
    valeur: '1 occurrence, 3 jours',
    confiance: 0.88,
    source: { pieceId: 'releve_camille_oct', page: 1, zone: [0.05, 0.52, 0.6, 0.06] },
    status: 'en_attente',
    impactCalcul: false,
  },
  {
    id: 'lc5',
    champ: 'Crédit en cours',
    valeur: 210,
    confiance: 0.94,
    source: { pieceId: 'releve_camille_oct', page: 1, zone: [0.05, 0.62, 0.6, 0.06] },
    status: 'en_attente',
    impactCalcul: true,
  },
];

// Relevé de Yanis — octobre 2026 — FLOU : lecture échouée (confiance 38 %)
export const LECTURES_YANIS_OCT_FLOUE: Lecture[] = [
  {
    id: 'ly_flou',
    champ: 'Salaire récurrent',
    valeur: 0,
    confiance: 0.38,
    source: { pieceId: 'releve_yanis_oct_flou', page: 1, zone: [0.05, 0.12, 0.6, 0.06] },
    status: 'en_attente',
    impactCalcul: true,
  },
];

// Relevé de Yanis — octobre 2026 — NET : lecture réussie (après nouvelle photo)
export const LECTURES_YANIS_OCT_NET: Lecture[] = [
  {
    id: 'ly1',
    champ: 'Salaire récurrent',
    valeur: 2480,
    confiance: 0.94,
    source: { pieceId: 'releve_yanis_oct', page: 1, zone: [0.05, 0.12, 0.6, 0.06] },
    status: 'en_attente',
    impactCalcul: true,
  },
  {
    id: 'ly2',
    champ: 'Crédit auto',
    valeur: 210,
    confiance: 0.92,
    source: { pieceId: 'releve_yanis_oct', page: 1, zone: [0.05, 0.42, 0.6, 0.06] },
    status: 'en_attente',
    impactCalcul: true,
  },
];

// Transactions fictives pour le faux relevé HTML de Camille
export interface Transaction {
  date: string;
  libelle: string;
  debit?: number;
  credit?: number;
  solde: number;
  lectureRef?: string; // id de la lecture IA liée
}

export const TRANSACTIONS_CAMILLE_OCT: Transaction[] = [
  { date: '01/10/2026', libelle: 'Report solde précédent', solde: 2340 },
  { date: '02/10/2026', libelle: 'VIR SALAIRE ACME INDUSTRIES SA', credit: 3150, solde: 5490, lectureRef: 'lc1' },
  { date: '03/10/2026', libelle: 'PRLV LOYER IMMO NANTES SCI', debit: 780, solde: 4710, lectureRef: 'lc2' },
  { date: '05/10/2026', libelle: 'CB SUPER U NANTES NORD', debit: 142, solde: 4568 },
  { date: '08/10/2026', libelle: 'PRLV CREDIT AUTO YANIS L.', debit: 210, solde: 4358, lectureRef: 'lc5' },
  { date: '10/10/2026', libelle: 'CB PHARMACIE DU CENTRE', debit: 34, solde: 4324 },
  { date: '12/10/2026', libelle: 'VIR ÉPARGNE CEL LEFÈVRE', debit: 400, solde: 3924, lectureRef: 'lc3' },
  { date: '15/10/2026', libelle: 'CB RESTAURANT LE BISTROT 44', debit: 67, solde: 3857 },
  { date: '18/10/2026', libelle: 'PRLV EDF ÉNERGIE', debit: 89, solde: 3768 },
  { date: '20/10/2026', libelle: 'CB AMAZON MARKETPLACE', debit: 45, solde: 3723 },
  { date: '22/10/2026', libelle: 'DÉCOUVERT J-22', debit: 48, solde: 3675, lectureRef: 'lc4' },
  { date: '23/10/2026', libelle: 'RÉGULARISATION DÉCOUVERT', credit: 48, solde: 3723 },
  { date: '25/10/2026', libelle: 'PRLV MACIF ASSURANCE HABITATION', debit: 28, solde: 3695 },
  { date: '28/10/2026', libelle: 'CB BOULANGERIE LE FOURNIL', debit: 12, solde: 3683 },
  { date: '31/10/2026', libelle: 'Solde au 31/10/2026', solde: 3683 },
];
