import { lazy, ComponentType, LazyExoticComponent } from 'react';

const RELOAD_COOLDOWN_MS = 15_000;

const isChunkOrNetworkError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') return false;
  const err = error as { name?: string; message?: string };
  const message = err.message ?? '';
  return (
    err.name === 'ChunkLoadError' ||
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('Failed to fetch')
  );
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface LazyWithRetryOptions {
  /** Number of retry attempts after the initial failure. Defaults to 2. */
  retries?: number;
  /** Base delay between retries in milliseconds. Defaults to 800ms. */
  intervalMs?: number;
  /** If true, reload the page once per route within 15s when chunk loading fails permanently. */
  reloadOnFailure?: boolean;
}

/**
 * Enhanced `React.lazy` wrapper that retries transient chunk/network failures
 * caused by brief dropouts, deployments, or stale chunk hashes.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>,
  retriesOrOptions: number | LazyWithRetryOptions = 2,
  intervalMs = 800,
): LazyExoticComponent<T> {
  const options: Required<LazyWithRetryOptions> =
    typeof retriesOrOptions === 'number'
      ? { retries: retriesOrOptions, intervalMs, reloadOnFailure: false }
      : {
          retries: retriesOrOptions.retries ?? 2,
          intervalMs: retriesOrOptions.intervalMs ?? 800,
          reloadOnFailure: retriesOrOptions.reloadOnFailure ?? false,
        };

  return lazy(async () => {
    let lastError: unknown;

    for (let attempt = 0; attempt <= options.retries; attempt += 1) {
      try {
        return await componentImport();
      } catch (error) {
        lastError = error;
        const canRetry = attempt < options.retries && isChunkOrNetworkError(error);
        if (!canRetry) break;
        await delay(options.intervalMs * (attempt === 0 ? 1 : 1.5));
      }
    }

    if (options.reloadOnFailure && isChunkOrNetworkError(lastError) && typeof window !== 'undefined') {
      const reloadKey = `retry_import_reload_${window.location.pathname}`;
      const lastReload = sessionStorage.getItem(reloadKey);
      const now = Date.now();

      if (!lastReload || now - parseInt(lastReload, 10) > RELOAD_COOLDOWN_MS) {
        sessionStorage.setItem(reloadKey, now.toString());
        window.location.reload();
        // Keep Suspense pending while the browser reloads the updated bundle.
        return new Promise<{ default: T }>(() => {});
      }
    }

    throw lastError;
  });
}
