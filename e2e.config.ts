import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { mobile } from '@e2e-dev/mobile';

export default {
  targets: [
    {
      engine: web(),
      app: {
        url: process.env.APP_URL ?? 'http://localhost:3000',
        // Or let the runner start the dev server:
        // command: { executable: 'npm', args: ['run', 'dev'] },
      },
    },
    // Replace com.android.settings with your app's package name.
    { name: 'android', engine: mobile({ platform: 'android' }), app: { bundleId: 'com.android.settings' } },
  ],
  workers: 1,
} satisfies E2EConfig;
