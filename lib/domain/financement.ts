import type { FinancementType } from './types';

export interface FinancementMeta {
  id: FinancementType;
  label: string;
  shortLabel: string;
  description: string;
  tauxIndicatif: number;
  dureeMinAns: number;
  dureeMaxAns: number;
  dureeDefautAns: number;
  montantLabel: string;
  apportLabel: string;
  montantPlaceholder: string;
  apportPlaceholder: string;
  consentText: string;
  exemple: {
    label: string;
    revenus: string;
    apport: string;
    prix: string;
    duree: string;
    credits: string;
  };
}

export const FINANCEMENT_TYPES: FinancementType[] = [
  'immobilier',
  'consommation',
  'professionnel',
];

export const FINANCEMENT_META: Record<FinancementType, FinancementMeta> = {
  immobilier: {
    id: 'immobilier',
    label: 'Crédit immobilier des particuliers',
    shortLabel: 'Crédit immo',
    description: 'Résidence principale, investissement locatif ou rachat de prêt',
    tauxIndicatif: 0.0335,
    dureeMinAns: 10,
    dureeMaxAns: 25,
    dureeDefautAns: 25,
    montantLabel: 'Prix du bien (€)',
    apportLabel: 'Apport personnel (€)',
    montantPlaceholder: 'ex. 312 000',
    apportPlaceholder: 'ex. 50 400',
    consentText:
      'Le client a consenti à être contacté par le cabinet Seuil pour ce crédit immobilier.',
    exemple: {
      label: "Utiliser l'exemple Lefèvre",
      revenus: '5630',
      apport: '50400',
      prix: '312000',
      duree: '25',
      credits: '210',
    },
  },
  consommation: {
    id: 'consommation',
    label: 'Crédit à la consommation',
    shortLabel: 'Crédit conso',
    description: 'Travaux, véhicule, trésorerie ou regroupement de crédits',
    tauxIndicatif: 0.059,
    dureeMinAns: 1,
    dureeMaxAns: 7,
    dureeDefautAns: 5,
    montantLabel: 'Montant souhaité (€)',
    apportLabel: 'Apport personnel (€)',
    montantPlaceholder: 'ex. 28 000',
    apportPlaceholder: 'ex. 4 000',
    consentText:
      'Le client a consenti à être contacté par le cabinet Seuil pour ce crédit à la consommation.',
    exemple: {
      label: "Utiliser l'exemple Conso",
      revenus: '3400',
      apport: '4000',
      prix: '28000',
      duree: '5',
      credits: '150',
    },
  },
  professionnel: {
    id: 'professionnel',
    label: 'Financement professionnel',
    shortLabel: 'Financement pro',
    description: 'Matériel, fonds de commerce, BFR, murs commerciaux ou SCI',
    tauxIndicatif: 0.0445,
    dureeMinAns: 2,
    dureeMaxAns: 10,
    dureeDefautAns: 7,
    montantLabel: 'Besoin de financement (€)',
    apportLabel: 'Apport dirigeant / société (€)',
    montantPlaceholder: 'ex. 145 000',
    apportPlaceholder: 'ex. 25 000',
    consentText:
      'Le dirigeant a consenti à être contacté par le cabinet Seuil pour ce financement professionnel.',
    exemple: {
      label: "Utiliser l'exemple Pro",
      revenus: '8200',
      apport: '25000',
      prix: '145000',
      duree: '7',
      credits: '450',
    },
  },
};

export function getFinancementMeta(type?: FinancementType): FinancementMeta {
  return FINANCEMENT_META[type ?? 'immobilier'];
}
