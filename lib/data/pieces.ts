import type { Piece } from '../domain/types';

export const PIECES_LEFEVRE: Piece[] = [
  // Camille
  { id: 'pi_cam_id', libelle: "Pièce d'identité — Camille Lefèvre", requise: true, etat: 'validee' },
  { id: 'pi_cam_sal1', libelle: 'Bulletin de salaire · août 2026 — Camille', requise: true, etat: 'validee' },
  { id: 'pi_cam_sal2', libelle: 'Bulletin de salaire · sept. 2026 — Camille', requise: true, etat: 'validee' },
  { id: 'pi_cam_sal3', libelle: 'Bulletin de salaire · oct. 2026 — Camille', requise: true, etat: 'validee' },
  { id: 'releve_camille_oct', libelle: 'Relevé de compte · oct. 2026 — Camille', requise: true, etat: 'validee' },
  { id: 'pi_cam_dom', libelle: 'Justificatif de domicile — Camille', requise: true, etat: 'validee' },
  // Yanis
  { id: 'pi_yan_id', libelle: "Pièce d'identité — Yanis Lefèvre", requise: true, etat: 'validee' },
  { id: 'pi_yan_sal1', libelle: 'Bulletin de salaire · août 2026 — Yanis', requise: true, etat: 'validee' },
  { id: 'pi_yan_sal2', libelle: 'Bulletin de salaire · sept. 2026 — Yanis', requise: true, etat: 'validee' },
  { id: 'pi_yan_sal3', libelle: 'Bulletin de salaire · oct. 2026 — Yanis', requise: true, etat: 'validee' },
  { id: 'releve_yanis_oct_flou', libelle: 'Relevé de compte · oct. 2026 — Yanis', requise: true, etat: 'illisible' },
  // Projet
  { id: 'pi_compromis', libelle: 'Compromis de vente', requise: true, etat: 'validee' },
  { id: 'pi_apport', libelle: "Justificatif d'apport (livret épargne)", requise: true, etat: 'validee' },
  { id: 'pi_avis_impo', libelle: "Avis d'imposition 2025", requise: true, etat: 'validee' },
];
