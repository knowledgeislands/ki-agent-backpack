import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { KbLinkContext, KbRubricContext } from '../contexts/kb.ts'

const SOURCE = 'standard-knowledge-base.md'

const LINK_1: RubricItem<KbLinkContext> = {
  code: 'LINK-1',
  title: 'Internal links resolve in exact case',
  description:
    'Ambiguous wikilinks fail; unresolved or wrong-case internal links warn unless strict_link_resolution is true; links in a declared shared store, and host wikilinks made ambiguous by a note there, only warn, counted apart; GFM is the standard and existing wikilinks are tolerated legacy syntax.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Repair missing or wrong-case destinations and qualify ambiguous wikilinks, then rerun the audit; supported link syntax alone is never a defect.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.uniqueTargets }
  },
  judgment: {
    scope: 'Sampled base notes and the prescribed linking convention.',
    prompt:
      'Do sampled notes use descriptive note-relative GFM links in angle brackets, with no freshly written wikilinks, while tolerated legacy wikilinks stay readable and a touched note keeps its meaning when it migrates?',
    outcomes: ['conforming', 'note revision', 'convention clarification'],
    guidance: 'Revise links to the established convention; do not change the convention from a sample alone.'
  }
}

export const LINK: RubricFamily<KbRubricContext, KbLinkContext> = {
  code: 'LINK',
  title: 'base linking',
  description: 'Mechanical internal-link resolution in exact case and judgment review of the standard GFM form.',
  standard: SOURCE,
  selectContext: (context) => context.links,
  items: [LINK_1]
}
