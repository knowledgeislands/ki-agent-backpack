import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { BindingRubricContext } from '../contexts/binding.ts'
import { type CodexBindingContext, mismatches } from '../contexts/codex.ts'
import { CODEX_RUNTIMES, declaresAny, undeclaredRuntime } from '../contexts/runtimes.ts'

const CODEXBIND_1: RubricItem<CodexBindingContext> = {
  code: 'CODEXBIND-1',
  title: '`chatgpt-codex` TOML definition agreement',
  description:
    'Where the repository declares the `chatgpt-codex` runtime, a configured native TOML target has the complete non-secret source definition for each server targeting `chatgpt-codex` on this rig.',
  sources: ['standard-runtime-chatgpt.md'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Review the canonical source and run the native TOML renderer after confirming intended client targets; do not overwrite unrelated application configuration.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ sourceState, runtimes, target, rig }) => {
        if (!declaresAny(runtimes, CODEX_RUNTIMES)) return [undeclaredRuntime(runtimes, 'Codex')]
        if (sourceState.kind !== 'valid')
          return [
            { status: 'NOT_APPLICABLE', message: 'The canonical source is unavailable, so Codex was not compared.' }
          ]
        if (target.kind === 'unavailable')
          return [
            {
              status: 'INFO',
              message:
                'Codex target evidence is unavailable; definition, registration, activation, and runtime health are unavailable.',
              subject: target.path
            }
          ]
        if (target.kind === 'invalid')
          return [
            {
              status: 'VIOLATION',
              message: 'Codex target is malformed or unsupported for definition comparison.',
              subject: target.path
            }
          ]
        return mismatches(sourceState, target, rig)?.length
          ? [
              {
                status: 'VIOLATION',
                message: 'Codex TOML does not match every targeted full non-secret definition.',
                subject: target.path
              }
            ]
          : [
              {
                status: 'PASS',
                message: 'Codex TOML matches all targeted full non-secret definitions.',
                subject: target.path
              }
            ]
      }
    }
  }
}
const CODEXBIND_J1: RubricItem<CodexBindingContext> = {
  code: 'CODEXBIND-J1',
  title: 'Hosted activation is coordinator-owned',
  description: 'Repository selection and hosted `chatgpt-codex` activation are explicitly outside this binding.',
  sources: ['standard-runtime-chatgpt.md'],
  judgment: {
    scope: 'The repository’s declared runtime selection and authorised hosted activation evidence.',
    prompt: 'Has the coordinator declared the runtime and recorded an authorised hosted activation check?',
    outcomes: ['conforming', 'activation unavailable', 'owner decision required'],
    guidance:
      'Route repository selection and hosted activation to the coordinator; configuration evidence alone never proves activation or runtime health.'
  },
  verdict: 'judgment'
}
export const CODEXBIND: RubricFamily<BindingRubricContext, CodexBindingContext> = {
  code: 'CODEXBIND',
  title: '`chatgpt-codex` runtime binding',
  description:
    'Native TOML definition comparison for the `chatgpt-codex` client and the coordinator-owned activation boundary.',
  standard: 'standard-runtime-chatgpt.md',
  selectContext: ({ codex }) => codex,
  items: [CODEXBIND_1, CODEXBIND_J1]
}
