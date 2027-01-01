import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { HousekeepingContext } from '../contexts/housekeeping.ts'

export const STATE = {
  code: 'STATE',
  title: 'ChatGPT and Codex session housekeeping safety',
  standard: 'standard-runtime-chatgpt.md',
  description: 'Provider-specific inventory, provenance, and source-mutation boundaries.',
  selectContext: (context) => context,
  items: [
    {
      code: 'STATE-1',
      title: 'discovery is physical and content-minimised',
      description:
        'Discovery accepts one configured physical store, enumerates only recognised non-symlinked record paths, and returns provenance without decoded conversation content.',
      sources: ['standard-runtime-chatgpt.md#412-the-chatgpt-local-store'],
      judgment: judgment(
        'Does the runtime evidence prove path containment, opaque handling, and content-minimised discovery?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'STATE-2',
      title: 'the local-store provider never changes the source',
      description:
        "The provider exposes only discover, list, read, and checkpoint; archiving and deletion follow the source-retirement rule, 4.1.5, of `ki-acquire`'s `chatgpt` provider reference.",
      sources: ['standard-runtime-chatgpt.md#412-the-chatgpt-local-store'],
      judgment: judgment('Does the provider preserve its no-decrypt, no-write, no-delete boundary?'),
      verdict: 'judgment'
    },
    {
      code: 'STATE-3',
      title: 'Codex inventory is exact and content-minimised',
      description:
        'Codex inventory matches one physical repository exactly, includes active and archived roots and complete descendants, and excludes transcript content.',
      sources: ['standard-runtime-chatgpt.md#414-repository-identity', 'standard-runtime-chatgpt.md#415-inventory'],
      judgment: judgment(
        'Does the `chatgpt-codex` provider prove exact repository identity and complete, content-minimised inventory?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'STATE-4',
      title: 'Codex deletion is explicitly reviewed and fail-closed',
      description:
        'Permanent deletion requires a reviewed artifact, exact selection, destructive confirmation, complete revalidation, and partial-execution reporting.',
      sources: ['standard-runtime-chatgpt.md#416-deletion'],
      judgment: judgment(
        'Does `chatgpt-codex` deletion preserve the reviewed selection and every pre-delete safety gate?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<HousekeepingContext, HousekeepingContext>
