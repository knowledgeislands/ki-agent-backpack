import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { type ChezmoiRubricContext, createChezmoiSession } from '../contexts/chezmoi.ts'
import { BIN } from './bin.ts'
import { BINDCHEZ } from './bindchez.ts'
import { CHEZMOI } from './chezmoi.ts'
import { CONFIG } from './config.ts'
import { ETIQ } from './etiquette.ts'
import { GIT } from './git.ts'
import { HEADER } from './header.ts'
import { LAYER } from './layer.ts'
import { PATTERN } from './pattern.ts'
import { RUBRIC } from './publication.ts'
import { SHELL } from './shell.ts'
import { SYNC } from './sync.ts'

export default {
  contract: 1,
  name: 'ki-repo-dotfiles-chezmoi',
  concern: 'Knowledge Islands chezmoi dotfiles management',
  createSession: createChezmoiSession,
  families: [CHEZMOI, BIN, GIT, HEADER, PATTERN, CONFIG, LAYER, SHELL, ETIQ, SYNC, BINDCHEZ, RUBRIC]
} satisfies SkillRubricDefinition<ChezmoiRubricContext>
