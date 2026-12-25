import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { AuthoringRubricContext, ProvenanceRubricContext } from '../contexts/authoring.ts'

const PROV_TAGS: RubricItem<ProvenanceRubricContext> = {
  code: 'PROV-tags',
  title: 'no document carries a decision tag, option letter or dated decision',
  description:
    "No authored operational Markdown document carries a decision tag with its option letter, whether hyphenated or a single word, a name with a full date in brackets, or a decision with its full date. Every Markdown document is read, in a Cairn store as in a repository, except: fenced code blocks, which hold protocol examples; decision records (`ADR-`, `XDR-` and `DDR-` files, and any document with `ki-decision-type`), documents whose `ki-status` is closed (`done`, `cancelled`, `closed`, `archived`, `superseded`, `withdrawn`, `obsolete` or `rejected`), and anything under a `decisions`, `archive`, `archived` or `changelog` folder; a changelog's own entries; a review artefact in a `<name>.review/` or `reviews/` folder; test fixtures and vendored or knowledge material (`fixtures`, `node_modules`, `vendor`, `knowledge`); and the material a repository declares as keeping every event in order, such as legal case records, as globs in `chronology_paths` under `[skills.ki-authoring]` of its `.ki.toml`. A bare tag heading an open question in a change document's Open section is not a breach, and a plain document id in a link, such as `ADR-PERSONAL-DOTFILES-003`, is not a tag. The check fails, never warns, and `provenance-added-lines.ts` runs it on the lines a commit adds.",
  sources: ['standard-authoring.md#49-no-history-in-documents'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Delete the tag, option letter, date and decider, and write the result in plain words where it applies: an answered question becomes part of the change document's Scope, Terms and definitions or Outline, a choice made while working is simply acted on. History stays in Git. Never edit declared chronology material."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ hits }) => {
        if (hits.length === 0) return [{ status: 'PASS', message: 'no document carries decision history' }]
        return hits.map((hit) => ({
          status: 'VIOLATION' as const,
          message: `line ${hit.line}: decision history in a document — ${hit.text.length > 160 ? `${hit.text.slice(0, 157)}...` : hit.text}`,
          subject: hit.path
        }))
      }
    }
  }
}

export const PROVENANCE: RubricFamily<AuthoringRubricContext, ProvenanceRubricContext> = {
  code: 'PROV',
  title: 'No history in documents',
  description: 'Documents hold the current state, with no decision tag, option letter, date, decider or history.',
  standard: 'standard-authoring.md#49-no-history-in-documents',
  selectContext: (context: AuthoringRubricContext) => context.provenance,
  items: [PROV_TAGS]
}
