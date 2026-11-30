/** Formats fr-FR — les seuls à utiliser dans l'application */

export const formatEuros = (n: number): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(n);

export const formatPct = (n: number): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(n);

export const formatDate = (s: string | Date): string =>
  new Intl.DateTimeFormat('fr-FR').format(typeof s === 'string' ? new Date(s) : s);

export const formatMontant = (n: number): string =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + '\u00a0€';
