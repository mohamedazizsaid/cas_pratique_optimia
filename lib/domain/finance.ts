/** Mensualité hors assurance */
export const mensualite = (capital: number, tauxAnnuel: number, dureeMois: number): number => {
  const r = tauxAnnuel / 12;
  return r === 0 ? capital / dureeMois : (capital * r) / (1 - Math.pow(1 + r, -dureeMois));
};

/** Assurance mensuelle */
export const assuranceMensuelle = (capital: number, tauxAssuranceAnnuel: number): number =>
  (capital * tauxAssuranceAnnuel) / 12;

/** Taux d'endettement = (mensualités totales + assurance) / revenus */
export const tauxEndettement = (mensualitesTotales: number, revenusMensuels: number): number =>
  mensualitesTotales / revenusMensuels;

/** Coût total du crédit */
export const coutTotalCredit = (
  mensualiteHorsAss: number,
  assurance: number,
  dureeMois: number,
  frais: number,
  garantie: number,
  capital: number
): number => (mensualiteHorsAss + assurance) * dureeMois + frais + garantie - capital;
