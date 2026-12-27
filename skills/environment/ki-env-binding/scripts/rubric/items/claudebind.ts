import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { BindingRubricContext } from '../contexts/binding.ts'
import { type ClaudeBindingContext, targetMatches } from '../contexts/claude.ts'
import { CLAUDE_RUNTIMES, declaresAny, undeclaredRuntime } from '../contexts/runtimes.ts'

const source = ['standard-runtime-claude.md'] as const
const CLAUDEBIND_1: RubricItem<ClaudeBindingContext> = {
  code: 'CLAUDEBIND-1',
  title: '`claude-code` and `claude-desktop` definition agreement',
  description:
    'Where the repository declares a `claude-code` or `claude-desktop` runtime, each configured native JSON surface has the complete non-secret source definition for each server targeted on this rig.',
  sources: source,
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Reconcile the affected native JSON surface with the canonical targeted definitions, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ sourceState, runtimes, code, desktop, home, rig }) => {
        if (!declaresAny(runtimes, CLAUDE_RUNTIMES)) return [undeclaredRuntime(runtimes, 'Claude')]
        if (sourceState.kind !== 'valid')
          return [
            {
              status: 'NOT_APPLICABLE',
              message: 'The canonical source is unavailable, so Claude targets were not compared.'
            }
          ]
        return [
          [code, 'claude-code', 'Claude Code'],
          [desktop, 'claude-desktop', 'Claude Desktop']
        ].map(([state, client, label]) => {
          const target = state as typeof code,
            mismatches = targetMatches(sourceState, client as 'claude-code' | 'claude-desktop', target, home, rig)
          if (target.kind === 'unavailable')
            return {
              status: 'INFO' as const,
              message: `${label} target evidence is unavailable; definition and runtime parity are unavailable.`,
              subject: target.path
            }
          if (target.kind === 'invalid')
            return {
              status: 'VIOLATION' as const,
              message: `${label} target is malformed or unsupported for definition comparison.`,
              subject: target.path
            }
          return mismatches?.length
            ? {
                status: 'VIOLATION' as const,
                message: `${label} does not match every targeted full non-secret definition.`,
                subject: target.path
              }
            : {
                status: 'PASS' as const,
                message: `${label} matches all targeted full non-secret definitions.`,
                subject: target.path
              }
        })
      }
    }
  }
}
const CLAUDEBIND_J1: RubricItem<ClaudeBindingContext> = {
  code: 'CLAUDEBIND-J1',
  title: 'Web convention is intentional',
  description:
    'Web use of the `claude` family, claude.ai, is documented as a convention rather than a local render target.',
  sources: source,
  judgment: {
    scope: 'The documented claude.ai web convention and every claimed `claude` family surface.',
    prompt: 'Is the web convention explicit without claiming a local file or renderer exists?',
    outcomes: ['conforming', 'documentation revision', 'route to binding owner'],
    guidance:
      'Clarify the convention or route a claimed renderer to its owning binding; do not invent a local web configuration surface.'
  },
  verdict: 'judgment'
}
export const CLAUDEBIND: RubricFamily<BindingRubricContext, ClaudeBindingContext> = {
  code: 'CLAUDEBIND',
  title: '`claude` runtime binding',
  description:
    'Native JSON definitions for the `claude-code` and `claude-desktop` clients, and the claude.ai web convention.',
  standard: 'standard-runtime-claude.md',
  selectContext: ({ claude }) => claude,
  items: [CLAUDEBIND_1, CLAUDEBIND_J1]
}
