import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { createHousekeepingSession, type HousekeepingContext } from '../contexts/housekeeping.ts'
import { DOC } from './doc.ts'
import { FRONTMATTER } from './frontmatter.ts'
import { HOUSE } from './housekeeping.ts'
import { INDEX } from './indexing.ts'
import { LINK } from './link.ts'
import { MEMORY } from './memory.ts'
import { RUBRIC } from './publication.ts'
import { RUNTIME } from './runtime.ts'
import { STATE } from './safety.ts'
import { SELECTION } from './selection.ts'

type HousekeepingDefinition = SkillRubricDefinition<HousekeepingContext> & {
  scope: {
    kind: 'user-home'
    paths: readonly string[]
  }
}

export default {
  contract: 1,
  name: 'ki-env-housekeeping',
  concern: 'agent-host housekeeping: the shared rules and each runtime reference',
  scope: { kind: 'user-home', paths: ['.claude/projects'] },
  createSession: createHousekeepingSession,
  families: [RUBRIC, HOUSE, SELECTION, RUNTIME, INDEX, FRONTMATTER, LINK, DOC, STATE, MEMORY]
} satisfies HousekeepingDefinition
