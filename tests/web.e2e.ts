import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

declare global {
  interface Window {
    __failedRequests: string[];
  }
}

describe('aplikasi web', () => {
  test('halaman utama terbuka', async ({ app, browser }) => {
    await app.open('/');

    await expect(browser.locator('body')).toBeVisible();
  });

  test('halaman utama tidak memuat resource yang gagal', async ({ app, browser }) => {
    await browser.addInitScript(() => {
      const failed: string[] = [];
      window.__failedRequests = failed;

      const originalFetch = window.fetch.bind(window);
      window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const response = await originalFetch(input as RequestInfo, init);
        if (response.status >= 400) failed.push(`${response.status} ${response.url}`);
        return response;
      };

      const originalOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function (
        this: XMLHttpRequest,
        method: string,
        url: string | URL,
        ...rest: unknown[]
      ) {
        this.addEventListener('load', () => {
          if (this.status >= 400) failed.push(`${this.status} ${String(url)}`);
        });
        return (originalOpen as (...args: unknown[]) => void).call(this, method, url, ...rest);
      };
    });

    await app.open('/');

    await expect(browser.locator('body')).toBeVisible();

    const failed = await browser.evaluate(() => window.__failedRequests ?? []);
    expect(failed).toEqual([]);
  });
});
