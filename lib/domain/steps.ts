import type { StepId } from './types';

export interface Step {
  id: StepId;
  label: string;
  phase: string;
  acteur: string;
  condition?: string;
}

export const STEPS: Step[] = [
  { id: 1, label: 'Opportunité', phase: 'Qualification', acteur: 'Apporteur', condition: 'Simulation + consentement client' },
  { id: 2, label: 'Qualifiée', phase: 'Qualification', acteur: 'Courtier', condition: 'Appel + checklist cochée' },
  { id: 3, label: 'Premières pièces', phase: 'Collecte et faisabilité', acteur: 'Client', condition: 'Questionnaire + pièces de base' },
  { id: 4, label: 'Avis de faisabilité', phase: 'Collecte et faisabilité', acteur: 'Courtier', condition: 'R2 : valeurs validées ; endettement ≤ 35 %' },
  { id: 5, label: 'Mandat signé', phase: 'Engagement', acteur: 'Client', condition: 'R1 : avis validé' },
  { id: 6, label: 'Dossier complet', phase: 'Engagement', acteur: 'Courtier', condition: 'Toutes les pièces validées' },
  { id: 7, label: 'Monté', phase: 'Banques', acteur: 'Courtier', condition: 'Dossier de présentation relu' },
  { id: 8, label: 'Envoyé aux banques', phase: 'Banques', acteur: 'Courtier', condition: 'Email relu et envoyé par le courtier' },
  { id: 9, label: 'Offres reçues', phase: 'Banques', acteur: 'Courtier', condition: 'R2 : ≥ 1 offre reçue et validée' },
  { id: 10, label: 'Accord retenu', phase: 'Banques', acteur: 'Courtier', condition: 'Offre choisie, client d\'accord' },
  { id: 11, label: 'Offre éditée', phase: 'Offre et signature', acteur: 'Banque', condition: 'Offre reçue de la banque' },
  { id: 12, label: 'Signé', phase: 'Offre et signature', acteur: 'Client', condition: 'Délai de réflexion respecté (10 j)' },
  { id: 13, label: 'Débloqué', phase: 'Clôture', acteur: 'Banque / Notaire', condition: 'Confirmation de déblocage' },
  { id: 14, label: 'Facturé', phase: 'Clôture', acteur: 'Cabinet', condition: 'Déblocage confirmé' },
  { id: 15, label: 'Clos', phase: 'Clôture', acteur: 'Cabinet', condition: 'Facture payée → R3 débloquée' },
];

export const PHASES = [
  { label: 'Qualification', steps: [1, 2] as StepId[] },
  { label: 'Collecte et faisabilité', steps: [3, 4] as StepId[] },
  { label: 'Engagement', steps: [5, 6] as StepId[] },
  { label: 'Banques', steps: [7, 8, 9, 10] as StepId[] },
  { label: 'Offre et signature', steps: [11, 12] as StepId[] },
  { label: 'Clôture', steps: [13, 14, 15] as StepId[] },
];

export const STEPS_CLIENT = [
  { label: 'Votre projet', etapesInternes: [1, 2] as StepId[] },
  { label: 'Vos pièces', etapesInternes: [3] as StepId[] },
  { label: 'Avis de faisabilité', etapesInternes: [4] as StepId[] },
  { label: 'Mandat', etapesInternes: [5] as StepId[] },
  { label: 'Montage et banques', etapesInternes: [6, 7, 8, 9, 10] as StepId[] },
  { label: 'Votre offre', etapesInternes: [11] as StepId[] },
  { label: 'Signature', etapesInternes: [12, 13, 14, 15] as StepId[] },
];

export const JALONS_APPORTEUR = [
  { label: 'Opportunité reçue', etapesInternes: [1] as StepId[] },
  { label: 'Qualifiée', etapesInternes: [2] as StepId[] },
  { label: 'En préparation', etapesInternes: [3, 4, 5, 6, 7] as StepId[] },
  { label: 'Chez les banques', etapesInternes: [8, 9, 10] as StepId[] },
  { label: 'Offre et signature', etapesInternes: [11, 12] as StepId[] },
  { label: 'Signé · rémunération', etapesInternes: [13, 14, 15] as StepId[] },
];
