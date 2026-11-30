import type { DemoState } from './dossier.store';
import { R2_utilisablePourCalcul } from '../domain/rules';
import { mensualite, assuranceMensuelle, tauxEndettement } from '../domain/finance';

export const selectLecturesValidees = (s: DemoState) =>
  s.dossier.lectures.filter(R2_utilisablePourCalcul);

export const selectRevenusValides = (s: DemoState): number => {
  const lv = selectLecturesValidees(s);
  return lv
    .filter((l) => l.champ === 'Salaire récurrent')
    .reduce((acc, l) => acc + (typeof l.valeur === 'number' ? l.valeur : 0), 0);
};

export const selectChargesValidees = (s: DemoState): number => {
  const lv = selectLecturesValidees(s);
  return lv
    .filter((l) => l.champ === 'Crédit en cours' || l.champ === 'Crédit auto')
    .reduce((acc, l) => acc + (typeof l.valeur === 'number' ? l.valeur : 0), 0);
};

/** Taux d'endettement calculé à partir des seules valeurs validées */
export const selectTauxEndettement = (s: DemoState): number | null => {
  const rev = selectRevenusValides(s);
  const charges = selectChargesValidees(s);
  if (rev === 0) return null;
  // Utilise la banque Atlantique par défaut pour le calcul
  const m = mensualite(s.dossier.montant, 0.0335, s.dossier.dureeMois);
  const ass = assuranceMensuelle(s.dossier.montant, 0.0028);
  return tauxEndettement(m + ass + charges, rev);
};

/** Vrai si toutes les lectures à impact sont validées/corrigées */
export const selectCalculComplet = (s: DemoState): boolean => {
  const lecturesImpact = s.dossier.lectures.filter((l) => l.impactCalcul);
  if (lecturesImpact.length === 0) return false;
  return lecturesImpact.every(R2_utilisablePourCalcul);
};

/** Nombre de lectures en attente à impact calcul */
export const selectLecturesImpactEnAttente = (s: DemoState): number =>
  s.dossier.lectures.filter((l) => l.impactCalcul && l.status === 'en_attente').length;

/** Prochaine action suggérée pour le courtier */
export const selectProchaineAction = (
  s: DemoState
): { label: string; type: 'primary' | 'secondary'; target: string; blocked?: string } => {
  const { dossier } = s;

  // Pièce illisible → relancer
  const illisible = dossier.pieces.find((p) => p.etat === 'illisible');
  if (illisible) {
    return { label: 'Relancer le client', type: 'primary', target: 'relance' };
  }

  // Lectures en attente à impact
  const nbImpact = selectLecturesImpactEnAttente(s);
  if (nbImpact > 0 && dossier.avis.statut !== 'valide') {
    return { label: `Valider ${nbImpact} lecture${nbImpact > 1 ? 's' : ''}`, type: 'primary', target: 'analyse' };
  }

  // Avis à valider
  if (dossier.avis.statut !== 'valide' && selectCalculComplet(s)) {
    return { label: "Valider l'avis de faisabilité", type: 'primary', target: 'analyse' };
  }

  // Mandat à envoyer
  if (dossier.avis.statut === 'valide' && dossier.mandat.statut === 'disponible') {
    return { label: 'Envoyer le mandat', type: 'primary', target: 'mandat' };
  }

  // Mandat verrouillé
  if (dossier.mandat.statut === 'verrouille') {
    return {
      label: 'Envoyer le mandat',
      type: 'primary',
      target: 'mandat',
      blocked: "R1 : disponible après validation de l'avis de faisabilité.",
    };
  }

  return { label: 'Ouvrir le dossier', type: 'secondary', target: 'synthese' };
};
