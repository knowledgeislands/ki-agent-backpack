import type { RubricContextOptions, RubricPublicationContext, RubricSession } from '../../shared/rubric.ts'
import { type ClaudeRubricContext, createClaudeSession, notApplicableClaudeContext } from './claude.ts'
import { codexMemoryContext, type MemoryContext, notApplicableCodexContext } from './codex.ts'
import { familyApplies, familyConfiguration, readRuntimeDeclaration, undeclaredFamilyMessage } from './runtimes.ts'

/**
 * One composite session: the shared criteria, reviewed by judgment, and each runtime reference's criteria, run where
 * the repository's `supported_runtimes` names that family's runtime, where the table sets the family's own policy
 * key, or where `supported_runtimes` cannot be read, and otherwise not applicable.
 */
export type HousekeepingContext = {
  readonly rubric: RubricPublicationContext
  readonly claude: ClaudeRubricContext
  readonly codex: MemoryContext
}

const CLAUDE_FAMILIES = ['SELECT', 'RUNTIME', 'IDX', 'FM', 'LINK', 'DOC']

export const createHousekeepingSession = (options: RubricContextOptions): RubricSession<HousekeepingContext> => {
  const { repository, configuration, publication } = options
  const declaration = readRuntimeDeclaration(repository)
  const claudeSession = familyApplies(declaration, configuration, 'claude')
    ? createClaudeSession({ ...options, configuration: familyConfiguration(configuration, 'claude') })
    : null
  const claudeSubject = claudeSession?.subjects[0]
  const claude = (): ClaudeRubricContext =>
    claudeSubject?.context() ??
    notApplicableClaudeContext(undeclaredFamilyMessage('claude'), '.claude/projects', publication)
  const codex: MemoryContext = familyApplies(declaration, configuration, 'chatgpt')
    ? codexMemoryContext({ ...options, configuration: familyConfiguration(configuration, 'chatgpt') })
    : notApplicableCodexContext(undeclaredFamilyMessage('chatgpt'), repository)
  const context = (): HousekeepingContext => ({ rubric: { publication }, claude: claude(), codex })
  return {
    subjects: [
      { families: ['RUBRIC'], subject: repository, context },
      { families: ['HOUSE'], context },
      { families: CLAUDE_FAMILIES, ...(claudeSubject?.subject ? { subject: claudeSubject.subject } : {}), context },
      { families: ['STATE'], context },
      { families: ['MEMORY'], context }
    ],
    proposal: () => claudeSession?.proposal() ?? { writes: [] }
  }
}
