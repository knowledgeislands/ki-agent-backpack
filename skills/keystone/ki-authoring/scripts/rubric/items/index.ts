import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { type AuthoringRubricContext, createAuthoringSession } from '../contexts/authoring.ts'
import { CHANGE_CITATIONS } from './change-citations.ts'
import { DELIVERED } from './delivered.ts'
import { FORMATS } from './formats.ts'
import { guardFamily, guardMarkdownFamily, withHeldRepository, withHeldScope } from './held.ts'
import { MARKDOWN } from './markdown.ts'
import { OWNED } from './owned.ts'
import { FOLDER_PAGES } from './pages.ts'
import { PROVENANCE } from './provenance.ts'
import { RUBRIC } from './publication.ts'
import { READING } from './reading.ts'
import { SYNCHRONISATION } from './sync.ts'
import { TOML } from './toml.ts'
import { WHITEPAPERS } from './whitepapers.ts'

export default {
  contract: 1,
  name: 'ki-authoring',
  concern: 'Knowledge Islands authoring conventions',
  createSession: createAuthoringSession,
  families: [
    RUBRIC,
    guardFamily(FORMATS, (context) => context.held, withHeldScope),
    guardFamily(FOLDER_PAGES, (context) => context.held, withHeldScope),
    guardFamily(PROVENANCE, (context) => context.held, withHeldScope),
    guardFamily(CHANGE_CITATIONS, (context) => context.held, withHeldScope),
    guardMarkdownFamily(MARKDOWN),
    READING,
    guardFamily(OWNED, (context) => context.held, withHeldRepository),
    TOML,
    WHITEPAPERS,
    DELIVERED,
    SYNCHRONISATION
  ]
} satisfies SkillRubricDefinition<AuthoringRubricContext>
