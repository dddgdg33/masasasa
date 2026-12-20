/**
 * Canonical expense categories classified as direct production costs.
 * Lives outside UI components so hooks, reports, and tests share one source of truth.
 */
export const PRODUCTION_COST_CATEGORIES: readonly string[] = [
  'Gaji Tim / Vendor',
  'Transport',
  'Transportasi',
  'Konsumsi',
  'Sewa Tempat',
  'Sewa Alat',
  'Produksi Fisik',
];

/**
 * Returns true when an expense category matches any production cost category
 * using case-insensitive substring matching (e.g. "Transport & Akomodasi").
 */
export function isProductionCostCategory(category: string): boolean {
  if (!category) return false;
  const normalized = category.toLowerCase();
  return PRODUCTION_COST_CATEGORIES.some((c) => normalized.includes(c.toLowerCase()));
}
