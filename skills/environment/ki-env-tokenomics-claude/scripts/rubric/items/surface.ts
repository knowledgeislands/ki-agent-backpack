import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { ClaudeContext, ClaudeRubricContext } from '../contexts/claude.ts'

const SOURCE = 'standard-claude-tokenomics.md'
const SURF_1: RubricItem<ClaudeContext> = {
  code: 'CLAUDE-SURF-1',
  title: 'Selected Claude surfaces are bounded',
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
    audit: { phase: 'INSPECT', run: (context) => context.surface }
  }
}
const SURF_2: RubricItem<ClaudeContext> = {
  code: 'CLAUDE-SURF-2',
  title: 'Instruction imports stay within four hops',
  description:
    "The `@` import walk over `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md` and `.claude/CLAUDE.md` follows at most four hops, Claude Code's documented cap; deeper imports FAIL.",
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Flatten the import chain to four hops or fewer, or inline the deepest imported file.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.hops }
  }
}
export const SURF: RubricFamily<ClaudeRubricContext, ClaudeContext> = {
  code: 'SURF',
  title: 'Claude standing surfaces',
  description: 'Bounded Claude Code context evidence.',
  standard: SOURCE,
  selectContext: (context) => context.claude,
  items: [SURF_1, SURF_2]
}
