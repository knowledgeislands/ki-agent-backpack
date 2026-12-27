import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { createTokenomicsSession, type TokenomicsRubricContext } from '../contexts/tokenomics.ts'
import { CLAUDERUN } from './clauderun.ts'
import { CLAUDESURF } from './claudesurf.ts'
import { CODEXNA } from './codexna.ts'
import { CODEXSURF } from './codexsurf.ts'
import { CFG } from './config.ts'
import { POL } from './policy.ts'
import { RUBRIC } from './publication.ts'
import { SNAP } from './snapshot.ts'

export default {
  contract: 1,
  name: 'ki-env-tokenomics',
  concern: 'Portable agent-context tokenomics policy and bounded runtime evidence',
  createSession: createTokenomicsSession,
  families: [CFG, POL, SNAP, CLAUDESURF, CLAUDERUN, CODEXSURF, CODEXNA, RUBRIC]
} satisfies SkillRubricDefinition<TokenomicsRubricContext>
