import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { createRoadmapSession, type RoadmapRubricContext } from '../contexts/roadmap.ts'
import { guardFamily } from './held.ts'
import { ITEM } from './item.ts'
import { EXEC } from './plans.ts'
import { INDEX } from './proj.ts'
import { RUBRIC } from './publication.ts'
import { ROAD } from './roadmaps.ts'
import { SAFE } from './safety.ts'
import { SCOPE } from './scope.ts'

export default {
  contract: 1,
  name: 'ki-work-roadmap',
  concern: 'repository roadmaps',
  createSession: createRoadmapSession,
  families: [
    RUBRIC,
    guardFamily(SCOPE),
    guardFamily(ROAD),
    guardFamily(ITEM),
    guardFamily(INDEX),
    guardFamily(EXEC),
    guardFamily(SAFE)
  ]
} satisfies SkillRubricDefinition<RoadmapRubricContext>
