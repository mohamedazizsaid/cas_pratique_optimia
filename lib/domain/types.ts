export type Role = 'courtier' | 'client' | 'apporteur';
export type FinancementType = 'immobilier' | 'consommation' | 'professionnel';
export type StepId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
export type LectureStatus = 'en_attente' | 'validee' | 'corrigee' | 'ecartee';

export interface Lecture {
  id: string;
  champ: string;
  valeur: number | string;
  confiance: number; // 0..1
  source: { pieceId: string; page: number; zone: [number, number, number, number] };
  status: LectureStatus;
  validePar?: string;
  valideA?: string;
  impactCalcul: boolean;
}

export interface Piece {
  id: string;
  libelle: string;
  requise: boolean;
  etat: 'a_deposer' | 'recue' | 'lecture' | 'validee' | 'illisible';
}

export interface Dossier {
  id: string;
  clients: string[];
  typeFinancement: FinancementType;
  etape: StepId;
  montant: number;
  apport: number;
  dureeMois: number;
  apporteurId: string;
  vigilances: string[];
  avis: { statut: 'non_demande' | 'en_cours' | 'valide'; tauxEndettement?: number };
  mandat: { statut: 'verrouille' | 'disponible' | 'envoye' | 'signe' };
  lectures: Lecture[];
  pieces: Piece[];
  facture?: { montant: number; payeParCabinet: boolean };
  commission?: { montant: number; etat: 'estimee' | 'due' | 'versee' };
}

export interface DomainEvent {
  id: string;
  at: string;
  qui: string;
  action: string;
  detail?: string;
}
