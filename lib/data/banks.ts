export interface Bank {
  id: string;
  nom: string;
  taux: number;
  tauxAssurance: number; // annuel
  fraisDossier: number;
  garantie: number;
  typeGarantie: string;
}

export const BANKS: Bank[] = [
  {
    id: 'atlantique',
    nom: 'Banque Atlantique',
    taux: 0.0335,
    tauxAssurance: 0.0028,
    fraisDossier: 900,
    garantie: 3100,
    typeGarantie: 'Caution',
  },
  {
    id: 'sillon',
    nom: 'Crédit du Sillon',
    taux: 0.0328,
    tauxAssurance: 0.0034,
    fraisDossier: 1200,
    garantie: 4800,
    typeGarantie: 'Hypothèque',
  },
  {
    id: 'quais',
    nom: 'Banque des Quais',
    taux: 0.0342,
    tauxAssurance: 0.0024,
    fraisDossier: 500,
    garantie: 2900,
    typeGarantie: 'Caution',
  },
];
