import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { createTokenomicsSession, type TokenomicsRubricContext } from '../contexts/tokenomics.ts'
import { CFG } from './config.ts'
import { POL } from './policy.ts'
import { RUBRIC } from './publication.ts'
import { SNAP } from './snapshot.ts'

export default {
  contract: 1,
  name: 'ki-env-tokenomics',
  concern: 'Portable agent-context tokenomics policy',
  createSession: createTokenomicsSession,
  families: [CFG, POL, SNAP, RUBRIC]
} satisfies SkillRubricDefinition<TokenomicsRubricContext>
