/**
 * Formats a number to the XOF (Franc CFA) currency representation.
 * Example: 15000 -> 15 000 FCFA
 */
export function formatXOF(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value) + " FCFA";
}
