import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { ClaudeContext } from '../contexts/claude.ts'
import type { TokenomicsRubricContext } from '../contexts/tokenomics.ts'

const SOURCE = 'standard-runtime-claude.md'
const SURF_1: RubricItem<ClaudeContext> = {
  code: 'CLAUDESURF-1',
  title: 'Selected `claude-code` surfaces are bounded',
  description:
    'Instruction, skill, and MCP evidence comes only from the selected repository and bounded physical user layer; out-of-scope imports FAIL.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Remove out-of-scope imports from the selected evidence set or explicitly narrow the requested repository and physical user-layer boundary.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.notApplicable ?? context.surface }
  }
}
const SURF_2: RubricItem<ClaudeContext> = {
  code: 'CLAUDESURF-2',
  title: 'Instruction imports stay within four hops',
  description:
    "The `@` import walk over `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md` and `.claude/CLAUDE.md` follows at most four hops, the runtime's documented cap; deeper imports FAIL.",
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Flatten the import chain to four hops or fewer, or inline the deepest imported file.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.notApplicable ?? context.hops }
  }
}
export const CLAUDESURF: RubricFamily<TokenomicsRubricContext, ClaudeContext> = {
  code: 'CLAUDESURF',
  title: '`claude-code` standing surfaces',
  description: 'Bounded `claude-code` context evidence, where the repository selects `claude-code`.',
  standard: SOURCE,
  selectContext: (context) => context.claude,
  items: [SURF_1, SURF_2]
}
