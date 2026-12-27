import type { RubricFamily } from '../../shared/rubric.ts'
import type { MemoryContext } from '../contexts/codex.ts'
import type { HousekeepingContext } from '../contexts/housekeeping.ts'

export const MEMORY = {
  code: 'MEMORY',
  title: '`chatgpt-codex` local-memory policy',
  standard: 'standard-runtime-chatgpt-memory.md',
  description: 'Explicit repository policy, readable runtime configuration, and retained-memory reconciliation.',
  selectContext: (context) => context.codex,
  items: [
    {
      code: 'MEMORY-1',
      title: 'repository memory policy is explicit',
      description:
        'A repository supporting `chatgpt-codex` declares disabled, transition, or human-approved enabled memory.',
      sources: ['standard-runtime-chatgpt-memory.md#412-repository-policy'],
      mechanical: {
        level: 'FAIL',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Inspect the selected `chatgpt-codex` memory store, then explicitly declare disabled or transition; enabled requires human approval.'
        },
        audit: { phase: 'PREPARE', run: (context: MemoryContext) => context.declaration }
      }
    },
    {
      code: 'MEMORY-2',
      title: 'readable `chatgpt-codex` settings agree with policy',
      description:
        'Readable `chatgpt-codex` configuration must not enable memory against KI policy; enabled requires project opt-in.',
      sources: ['standard-runtime-chatgpt-memory.md#413-runtime-settings'],
      mechanical: {
        level: 'FAIL',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Review `chatgpt-codex` configuration precedence and session overrides; do not change managed user settings without review.'
        },
        audit: { phase: 'PREPARE', run: (context: MemoryContext) => context.runtime }
      }
    },
    {
      code: 'MEMORY-3',
      title: 'retained local memory is reconciled',
      description: 'Transition always warns; memory files under disabled policy need reviewed knowledge routing.',
      sources: ['standard-runtime-chatgpt-memory.md#414-reconciliation'],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance: 'Preserve local files until useful learning is approved in repository guidance or KB notes.'
        },
        audit: { phase: 'INSPECT', run: (context: MemoryContext) => context.reconciliation }
      }
    }
  ]
} satisfies RubricFamily<HousekeepingContext, MemoryContext>
