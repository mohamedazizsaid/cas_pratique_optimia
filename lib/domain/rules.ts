import type { Dossier, Lecture } from './types';

export const R1_peutEnvoyerMandat = (d: Dossier): boolean => d.avis.statut === 'valide';

export const R2_utilisablePourCalcul = (l: Lecture): boolean =>
  l.status === 'validee' || l.status === 'corrigee';

export const R3_commissionDue = (d: Dossier): boolean =>
  d.facture?.payeParCabinet === true;

export const REGLES_CABINET = [
  { id: 'endettement-max', libelle: "Taux d'endettement maximum", valeur: 0.35 },
  { id: 'relance-pieces', libelle: 'Relancer une pièce manquante après', valeur: '48 h' },
  { id: 'vigilance-alerte', libelle: 'Alerter à partir de', valeur: '3 points de vigilance' },
  { id: 'apport-min', libelle: "Apport minimum conseillé", valeur: '10 % du prix' },
] as const;

export const TAUX_ENDETTEMENT_MAX = 0.35;
