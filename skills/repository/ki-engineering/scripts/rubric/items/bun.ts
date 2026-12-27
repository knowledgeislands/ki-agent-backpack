import type { RubricFamily } from '../../shared/rubric.ts'
import { auditEvidence, type BunRubricContext, type EngineeringRubricContext } from '../contexts/engineering.ts'

export const BUN: RubricFamily<EngineeringRubricContext, BunRubricContext> = {
  code: 'BUN',
  title: 'Bun and Node runtime boundary',
  description:
    'Environment loading remains equivalent when built output runs under Node, authored code is TypeScript, and Bun holds the release age.',
  standard: 'standard-engineering.md',
  selectContext: (context) => context.bun,
  items: [
    {
      code: 'BUN-1',
      title: 'Node environment-loading parity',
      description:
        'Where the repo loads `.env`, `loadConfig` (or equivalent) calls `process.loadEnvFile()` in a try/catch for Node parity.',
      sources: ['standard-engineering.md'],
      judgment: {
        scope: 'Every repository configuration loader that reads `.env` files.',
        prompt: 'Where `.env` is loaded, does the loader call `process.loadEnvFile()` safely?',
        outcomes: ['conforming', 'gap', 'exclusion'],
        guidance: 'Add the guarded Node parity call, record a named Gap, or record an explicit capability exclusion.'
      },
      verdict: 'judgment'
    },
    {
      code: 'BUN-2',
      title: 'Authored scripts and configuration are TypeScript-first',
      description:
        'Tracked repository scripts and tool configuration avoid `.mjs`, outside a vendored copy a verified, well-formed root `<package>-lock.json` declares; Bun executes authored TypeScript directly while Node remains the compiled consumer runtime.',
      sources: ['standard-engineering.md'],
      mechanical: {
        level: 'FAIL',
        audit: {
          phase: 'INSPECT',
          run: (context) => auditEvidence(context.bun2, 'FAIL')
        },
        remediation: {
          class: 'diagnostic',
          guidance:
            'Rename each tracked `.mjs` source or configuration file to `.ts`, update its callers to use Bun, and verify the consuming tool supports TypeScript.'
        }
      }
    },
    {
      code: 'BUN-3',
      title: 'Bun release age is seven days',
      description:
        'The root `bunfig.toml` sets `minimumReleaseAge = 604800` (7 days, in seconds) under `[install]`, so Bun takes no release younger than 7 days; the stricter 1209600 (14 days) is accepted and reported as information for `ki repo conform` to update.',
      sources: ['standard-engineering.md'],
      mechanical: {
        level: 'WARN',
        audit: {
          phase: 'INSPECT',
          run: (context) => auditEvidence(context.bun3, 'WARN')
        },
        remediation: { class: 'automatic' },
        conform: { phase: 'PREPARE', run: (context) => context.holdReleaseAge?.() },
        conformOn: ['INFO']
      }
    }
  ]
}
