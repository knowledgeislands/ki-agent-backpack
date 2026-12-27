import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { createSubagentsSession, type SubagentsContext } from '../contexts/session.ts'
import { CLAUDE } from './claude.ts'
import { CODEX } from './codex.ts'
import { HOST } from './host.ts'
import { PORTABLE } from './portable.ts'
import { RUBRIC } from './publication.ts'
import { REGISTER } from './register.ts'

export default {
  contract: 1,
  name: 'ki-subagents',
  concern: 'subagent role semantics and their runtime source projections',
  createSession: createSubagentsSession,
  families: [PORTABLE, HOST, REGISTER, CLAUDE, CODEX, RUBRIC]
} satisfies SkillRubricDefinition<SubagentsContext>
