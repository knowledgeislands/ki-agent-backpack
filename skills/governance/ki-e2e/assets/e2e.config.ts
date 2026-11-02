// Browser tests for this site with e2e (https://github.com/tester-army/e2e), from the ki-e2e skill's template.
// The runner starts the site on its own port, drives a real Chromium against it and stops it afterwards. Every step
// is exact unless a test says otherwise, so no model and no key are needed.
import { web } from '@e2e-dev/web'
import type { E2EConfig } from 'e2e'

/** A port of its own, not the one the site usually runs on, so a copy already running is left alone. */
const PORT = 4848

export default {
  tests: 'e2e/**/*.e2e.ts',
  // The terminal list, and a one-page summary of the run at .e2e/summary.md.
  reporters: ['list', 'markdown'],
  // Everything a run writes goes under .e2e/ beside this file, which this folder's .gitignore keeps out of Git.
  targets: [
    {
      name: 'chromium',
      // Fixed so runs, and screenshot references, compare.
      engine: web({ viewport: { width: 1440, height: 900 }, locale: 'en-GB', timezoneId: 'Europe/London' }),
      app: {
        url: `http://127.0.0.1:${PORT}`,
        // How this site starts on PORT: replace with its own command.
        command: { executable: 'bun', args: ['run', 'dev', '--port', String(PORT)] }
      }
    }
  ]
} satisfies E2EConfig
