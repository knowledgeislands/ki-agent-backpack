import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { AuthoringRubricContext, ProvenanceRubricContext } from '../contexts/authoring.ts'
import type { ProvenanceKind } from '../contexts/provenance.ts'

const SOURCE = 'standard-authoring.md#49-no-history-in-documents'

const item = (
  code: string,
  kind: ProvenanceKind,
  title: string,
  description: string,
  guidance: string
): RubricItem<ProvenanceRubricContext> => ({
  code,
  title,
  description: `${description} Read: the documents 4.9 names, whole, except the exemptions it lists. The check fails, never warns. \`provenance-added-lines.ts\` runs it on the lines a commit adds, and also refuses a decision code added to a source file's comments or test names or to a changelog, which this audit does not read; its \`--all\` flag reads source comments whole on demand.`,
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: `${guidance} History stays in Git. Never edit declared chronology material.`
    },
    audit: {
      phase: 'INSPECT',
      run: ({ hits }) => {
        const found = hits.filter((hit) => hit.kind === kind)
        if (found.length === 0) return [{ status: 'PASS', message: title }]
        return found.map((hit) => ({
          status: 'VIOLATION' as const,
          message: `line ${hit.line}: ${hit.text.length > 160 ? `${hit.text.slice(0, 157)}...` : hit.text}`,
          subject: hit.path
        }))
      }
    }
  }
})

export const PROVENANCE: RubricFamily<AuthoringRubricContext, ProvenanceRubricContext> = {
  code: 'PROV',
  title: 'No history in documents',
  description: 'Documents hold the current state, with no decision tag, option letter, date, decider or history.',
  standard: SOURCE,
  selectContext: (context: AuthoringRubricContext) => context.provenance,
  items: [
    item(
      'PROV-tags',
      'tag',
      'no document carries a decision tag, option letter or dated decision',
      "No document carries a decision tag with its option letter, hyphenated or a single word, a name with a full date in brackets, or a decision with its full date. A bare tag heading an open question in a change document's Open section is not a breach, nor is a plain document id in a link.",
      "Delete the tag, option letter, date and decider; write the result in plain words where it applies, in the change document's Scope, Terms and definitions or Outline."
    ),
    item(
      'PROV-history',
      'history',
      'no document words its own history or dates a change document body',
      'No document carries history wording such as `formerly`, `was renamed` or `previously called`; and a change document body carries no full date.',
      'Say what is true now and delete the account of how it got there; a date in a change document belongs in Git.'
    ),
    item(
      'PROV-state',
      'state',
      'no minutes archive and no record sign-off state',
      'Meeting minutes have no Agreed, Decided or Outcomes heading, and a store record carries no awaiting, approved or sign-off state.',
      'Keep only current actions and open questions in minutes, and only brief news in a record.'
    )
  ]
}
