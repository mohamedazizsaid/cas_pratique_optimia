export interface BeatPanelConfig {
  headline: string;
  apporteurTab: 'simuler' | 'opportunites' | 'remuneration';
  clientTab: 'questionnaire' | 'dossier' | 'pieces';
  courtierView: 'dashboard' | 'dossiers' | 'dossier';
  courtierTab: 'synthese' | 'pieces' | 'analyse' | 'banques' | 'historique';
}

export const BEAT_CONTENT: Record<string, BeatPanelConfig> = {
  E01: {
    headline: 'Une opportunité qualifiée en 2 minutes',
    apporteurTab: 'simuler',
    clientTab: 'dossier',
    courtierView: 'dashboard',
    courtierTab: 'synthese',
  },
  E02: {
    headline: 'Le cabinet prend le relais immédiatement',
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dashboard',
    courtierTab: 'synthese',
  },
  E02b: {
    headline: 'Le client complète son questionnaire projet',
    apporteurTab: 'opportunites',
    clientTab: 'questionnaire',
    courtierView: 'dashboard',
    courtierTab: 'synthese',
  },
  E03: {
    headline: 'Le client dépose ses pièces en autonomie',
    apporteurTab: 'opportunites',
    clientTab: 'pieces',
    courtierView: 'dossier',
    courtierTab: 'pieces',
  },
  E04: {
    headline: 'Une pièce illisible, pas une impasse',
    apporteurTab: 'opportunites',
    clientTab: 'pieces',
    courtierView: 'dossier',
    courtierTab: 'analyse',
  },
  E05: {
    headline: "Du crayon à l'encre : l'avis de faisabilité",
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dossier',
    courtierTab: 'analyse',
  },
  E06: {
    headline: 'Avis validé : le mandat est signé',
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dossier',
    courtierTab: 'synthese',
  },
  E07: {
    headline: 'Dossier complet, zéro relance inutile',
    apporteurTab: 'opportunites',
    clientTab: 'pieces',
    courtierView: 'dossier',
    courtierTab: 'pieces',
  },
  E08: {
    headline: 'Note de présentation prête pour les banques',
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dossier',
    courtierTab: 'synthese',
  },
  E09: {
    headline: 'Envoi multi-banques en un clic',
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dossier',
    courtierTab: 'banques',
  },
  E10: {
    headline: 'Comparaison objective des offres reçues',
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dossier',
    courtierTab: 'banques',
  },
  E11: {
    headline: 'Meilleure offre retenue avec le client',
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dossier',
    courtierTab: 'banques',
  },
  E12: {
    headline: 'Offre de prêt officielle éditée',
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dossiers',
    courtierTab: 'banques',
  },
  E13: {
    headline: 'Offre acceptée et signée électroniquement',
    apporteurTab: 'opportunites',
    clientTab: 'dossier',
    courtierView: 'dossiers',
    courtierTab: 'historique',
  },
  E14: {
    headline: 'Fonds débloqués chez le notaire',
    apporteurTab: 'remuneration',
    clientTab: 'dossier',
    courtierView: 'dossiers',
    courtierTab: 'historique',
  },
  E15: {
    headline: 'Honoraires encaissés : prime débloquée',
    apporteurTab: 'remuneration',
    clientTab: 'dossier',
    courtierView: 'dashboard',
    courtierTab: 'historique',
  },
  E16: {
    headline: 'Dossier clos et commission versée',
    apporteurTab: 'remuneration',
    clientTab: 'dossier',
    courtierView: 'dashboard',
    courtierTab: 'historique',
  },
};

export function getBeatContent(beatId?: string): BeatPanelConfig {
  return (
    (beatId ? BEAT_CONTENT[beatId] : undefined) ?? {
      headline: 'Le dossier avance. Chacun le voit.',
      apporteurTab: 'simuler',
      clientTab: 'dossier',
      courtierView: 'dashboard',
      courtierTab: 'analyse',
    }
  );
}
