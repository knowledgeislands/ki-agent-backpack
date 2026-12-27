import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { ClaudeLinkContext } from '../contexts/claude.ts'
import type { HousekeepingContext } from '../contexts/housekeeping.ts'

const SOURCE = 'standard-runtime-claude-memory.md'

const LINK_1: RubricItem<ClaudeLinkContext> = {
  code: 'LINK-1',
  title: 'Unresolved wikilinks are informational',
  description:
    '`[[wikilink]]` cross-references that do not resolve to another file’s `name:` slug are counted and reported as INFO only because the memory doctrine permits intentional forward references.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Review the unresolved link and correct it when it is not an intentional forward reference.'
    },
    heuristic: true,
    audit: { phase: 'INSPECT', run: (context) => context.unresolved }
  }
}

export const LINK: RubricFamily<HousekeepingContext, ClaudeLinkContext> = {
  code: 'LINK',
  title: 'Explicitly not checked',
  description: 'Informational link treatment.',
  standard: SOURCE,
  selectContext: (context) => context.claude.link,
  items: [LINK_1]
}
