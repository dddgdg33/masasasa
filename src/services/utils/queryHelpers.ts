/**
 * Shared PostgREST query, filter-escaping, and pagination utilities used across
 * service modules for consistent behavior.
 */

export function escapePostgrestOrTerm(value: string): string {
  return value
    .replace(/[\\%_]/g, '\\$&')
    .replace(/[,()*]/g, ' ')
    .replace(/"/g, '')
    .trim();
}

export interface NormalizedPagination {
  page: number;
  pageSize: number;
  offset: number;
  rangeEnd: number;
}

export function normalizePagination(
  page = 1,
  pageSize = 10,
  allowedSizes: readonly number[] = [10, 20, 50],
): NormalizedPagination {
  const safeSize = allowedSizes.includes(pageSize) ? pageSize : allowedSizes[0] ?? 10;
  const safePage = Math.max(1, Math.floor(page) || 1);
  const offset = (safePage - 1) * safeSize;
  return {
    page: safePage,
    pageSize: safeSize,
    offset,
    rangeEnd: offset + safeSize - 1,
  };
}

export function hasMorePages(total: number, page: number, pageSize: number): boolean {
  return page * pageSize < total;
}

/**
 * Safely read multiple pages from PostgREST until a short page is returned or
 * `maxRows` is reached (avoiding silent 100-row truncation in reports/exports).
 */
export async function fetchAllPages<T>(
  fetchPage: (from: number, to: number) => Promise<T[]>,
  options: { pageSize?: number; maxRows?: number } = {},
): Promise<T[]> {
  const pageSize = Math.min(1000, Math.max(1, Math.floor(options.pageSize ?? 500)));
  const maxRows = Math.max(pageSize, Math.floor(options.maxRows ?? 5000));
  const rows: T[] = [];

  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const remaining = maxRows - offset;
    const currentSize = Math.min(pageSize, remaining);
    const batch = await fetchPage(offset, offset + currentSize - 1);
    rows.push(...batch);
    if (batch.length < currentSize) break;
  }

  return rows;
}
