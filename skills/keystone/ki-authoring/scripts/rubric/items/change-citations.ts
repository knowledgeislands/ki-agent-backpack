import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { AuthoringRubricContext, ChangeCitationRubricContext } from '../contexts/authoring.ts'

const SOURCE = 'standard-formats-change.md#44-naming'

const CHANGE_CITE: RubricItem<ChangeCitationRubricContext> = {
  code: 'CHG-cite',
  title: 'no durable file refers to a numbered change document',
  description:
    "A change document, `NN-<slug>.change.md`, is a working piece of a Cairn-store work package until it is done, and its number carries nothing but its order, so no durable file links to one or names one by its number: no skill, reference, standard, repository document or record. Read: authored Markdown, front matter included and fenced blocks excepted, outside the store's own work packages and meetings, the top-level `work/` and `meetings/` folders, and outside test-fixture folders. Flagged: a link or link definition whose target is a numbered change document, a Cairn-store address of one, and a change named by its number with the package it belongs to, or by its title and number. A file name or address shown as inline code, such as `20-site-layout.change.md`, is an illustration and is not read.",
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Move any rule or fact that must outlast the change into its owning standard or record, in plain words, then drop the link or the numbered name; Git keeps the change document.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ hits }) => {
        if (hits.length === 0)
          return [{ status: 'PASS', message: 'no durable file refers to a numbered change document' }]
        return hits.map((hit) => ({
          status: 'VIOLATION' as const,
          message: `line ${hit.line}: ${hit.text.length > 160 ? `${hit.text.slice(0, 157)}...` : hit.text}`,
          subject: hit.path
        }))
      }
    }
  }
}

export const CHANGE_CITATIONS: RubricFamily<AuthoringRubricContext, ChangeCitationRubricContext> = {
  code: 'CHG',
  title: 'Change-document references',
  description: 'Nothing outside a work package refers to a numbered change document for the long term.',
  standard: SOURCE,
  selectContext: (context: AuthoringRubricContext) => context.changeCitations,
  items: [CHANGE_CITE]
}
