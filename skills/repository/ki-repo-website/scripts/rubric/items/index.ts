import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { createWebsiteRubricSession, type WebsiteRubricContext } from '../contexts/rubric.ts'
import { APP } from './app.ts'
import { RUBRIC } from './publication.ts'
import { SITE } from './site.ts'
import { WEB } from './web.ts'

export default {
  contract: 1,
  name: 'ki-repo-website',
  concern: 'KI website: neutral seam, content and interactive implementations',
  packageScripts: ['ki:site:build', 'ki:site:clean', 'ki:site:dev'],
  createSession: createWebsiteRubricSession,
  families: [RUBRIC, SITE, WEB, APP]
} satisfies SkillRubricDefinition<WebsiteRubricContext>
