import { resolve } from 'node:path'
import type { RubricContextOptions, RubricSession } from '../../shared/rubric.ts'
import { type ClaudeContext, inspectClaudeSources } from './claude.ts'
import { type CodexContext, inspectCodexSources } from './codex.ts'
import { inspectRegister, type PortableContext, REGISTER_PATH, type RegisterEvidence } from './portable.ts'
import { CLAUDE_KEY, CODEX_KEY, readRuntimeDeclaration } from './runtimes.ts'

/**
 * The one session context: the portable role contract and its register, with the `claude` and `chatgpt` runtime
 * references' source contexts. Each family selects its own part.
 */
export type SubagentsContext = PortableContext & { claude: ClaudeContext; codex: CodexContext }

export const createSubagentsSession = ({
  configuration,
  publication,
  repository
}: RubricContextOptions): RubricSession<SubagentsContext> => {
  const root = resolve(repository)
  let evidence: RegisterEvidence | undefined
  const portable: PortableContext = {
    rubric: { publication },
    register: () => {
      evidence ??= inspectRegister(root)
      return evidence
    }
  }
  const runtimes = readRuntimeDeclaration(root)
  const claude = inspectClaudeSources(root, runtimes, configuration?.[CLAUDE_KEY] === true)
  const codex = inspectCodexSources(root, runtimes, configuration?.[CODEX_KEY] === true)
  const idleClaude = claude[0]?.context as ClaudeContext
  const idleCodex = codex[0]?.context as CodexContext
  const at = (part: Partial<Pick<SubagentsContext, 'claude' | 'codex'>> = {}): SubagentsContext => ({
    ...portable,
    claude: part.claude ?? { ...idleClaude, definition: null, unsafePath: null },
    codex: part.codex ?? { ...idleCodex, definition: null, unsafePath: null }
  })
  return {
    subjects: [
      { families: ['PORTABLE', 'HOST'], context: () => at(), subject: 'portable role contract' },
      { families: ['REGISTER'], context: () => at(), subject: REGISTER_PATH },
      ...claude.map(({ subject, context }) => ({
        families: ['CLAUDE'],
        context: () => at({ claude: context }),
        subject
      })),
      ...codex.map(({ subject, context }) => ({
        families: ['CODEX'],
        context: () => at({ codex: context }),
        subject
      })),
      { families: ['RUBRIC'], context: () => at(), subject: 'ki-subagents' }
    ],
    proposal: () => ({ writes: [] })
  }
}
