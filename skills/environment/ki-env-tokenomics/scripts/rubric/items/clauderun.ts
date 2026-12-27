import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { ClaudeContext } from '../contexts/claude.ts'
import type { TokenomicsRubricContext } from '../contexts/tokenomics.ts'

const SOURCE = 'standard-runtime-claude.md'
const CLAUDERUN_1: RubricItem<ClaudeContext> = {
  code: 'CLAUDERUN-1',
  title: 'Effective session state is unavailable',
  description:
    'Effective model, loaded context, active tools, approvals, trust, memory use, and metrics are unavailable without authorised session evidence.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'For observed usage, take a token snapshot the owner has asked for under the ki-env-tokenomics snapshot standard; do not infer session state from filesystem sources.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.notApplicable ?? context.unavailable }
  }
}
export const CLAUDERUN: RubricFamily<TokenomicsRubricContext, ClaudeContext> = {
  code: 'CLAUDERUN',
  title: '`claude-code` unavailable runtime state',
  description: 'Session facts not inferred from local filesystem observations.',
  standard: SOURCE,
  selectContext: (context) => context.claude,
  items: [CLAUDERUN_1]
}
