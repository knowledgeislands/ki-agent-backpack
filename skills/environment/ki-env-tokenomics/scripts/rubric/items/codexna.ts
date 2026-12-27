import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { CodexEvidenceContext } from '../contexts/codex.ts'
import type { TokenomicsRubricContext } from '../contexts/tokenomics.ts'

const SOURCE = 'standard-runtime-chatgpt.md'
const CODEXNA_1: RubricItem<CodexEvidenceContext> = {
  code: 'CODEXNA-1',
  title: 'Effective session state is unavailable',
  description:
    'Effective model, instructions, active MCP, trust, memory use, transcript, compaction, billing, and tool-schema metrics are unavailable without authorised session evidence.',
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
export const CODEXNA: RubricFamily<TokenomicsRubricContext, CodexEvidenceContext> = {
  code: 'CODEXNA',
  title: 'Unavailable `chatgpt-codex` runtime state',
  description: 'Session facts not inferred from filesystem observations.',
  standard: SOURCE,
  selectContext: (context) => context.codex,
  items: [CODEXNA_1]
}
