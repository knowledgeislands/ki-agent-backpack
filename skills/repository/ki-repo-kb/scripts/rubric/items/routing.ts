import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { KbRoutingContext, KbRubricContext } from '../contexts/kb.ts'

const SOURCE = 'standard-knowledge-base.md'

const ROUTE_1: RubricItem<KbRoutingContext> = {
  code: 'ROUTE-1',
  title: 'notes follow the routing test',
  description:
    'Notes are placed in the zone selected by their time-bound, settled-knowledge, or external-reference role; nothing in pillars/ moves under docs/.',
  sources: [SOURCE],
  judgment: {
    scope: 'Sampled notes, their current zones, and the routing test.',
    prompt: 'Does each sampled note sit in the zone selected by the routing test?',
    outcomes: ['conforming', 'move note', 'routing clarification'],
    guidance:
      'Move a note only through the base owner’s routing decision; preserve staged records and established owners.'
  },
  verdict: 'judgment'
}

export const ROUTE: RubricFamily<KbRubricContext, KbRoutingContext> = {
  code: 'ROUTE',
  title: 'routing and placement',
  description: 'Judgment review of the knowledge-base routing test.',
  standard: SOURCE,
  selectContext: (context) => context.routing,
  items: [ROUTE_1]
}
