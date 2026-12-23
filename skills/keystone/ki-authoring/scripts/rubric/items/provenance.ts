import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { AuthoringRubricContext, ProvenanceRubricContext } from '../contexts/authoring.ts'

const PROV_TAGS: RubricItem<ProvenanceRubricContext> = {
  code: 'PROV-tags',
  title: 'rule text carries no provenance tag',
  description:
    "No rule or guidance document carries a decision id with its answer letter, or a name with a full date in brackets, beside its rule or guidance text. The documents read are AGENTS.md, CLAUDE.md, souls (`SOUL.md`), skills (`SKILL.md` and the `references/` files under a `skills/` tree) and standards (`standard-*.md`), and, in a Cairn store (STORE.md at the repository root), its BOTS.md, BINDINGS.md, STORE.md and the pages in `bots/` and `bindings/`. Records, change documents, meetings, changelogs, roadmap items, inboxes and app docs are not read. Within those, fenced code blocks are not read, nor are decision records (`ADR-`, `XDR-` and `DDR-` files, and any document with `ki-decision-type`), a change document's decision list, documents whose `ki-status` is closed (`done`, `cancelled`, `closed`, `archived`, `superseded`, `withdrawn`, `obsolete` or `rejected`), or anything under an `archive`, `archived` or `decisions` folder. A plain document id in a link, such as `ADR-PERSONAL-DOTFILES-003`, is not a tag.",
  sources: ['standard-authoring.md#49-no-provenance-in-rule-text'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Delete the tag and any date, decider, relayer or "replacing" history beside it, keeping a live meaning as plain words; change any text that cross-references a bare id to plain words or a link to its record by title first. History stays in Git and in a change document\'s own decision list.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ hits }) => {
        if (hits.length === 0)
          return [{ status: 'PASS', message: 'no rule or guidance document carries a provenance tag' }]
        return hits.map((hit) => ({
          status: 'VIOLATION' as const,
          message: `line ${hit.line}: provenance tag in rule text — ${hit.text.length > 160 ? `${hit.text.slice(0, 157)}...` : hit.text}`,
          subject: hit.path
        }))
      }
    }
  }
}

export const PROVENANCE: RubricFamily<AuthoringRubricContext, ProvenanceRubricContext> = {
  code: 'PROV',
  title: 'No provenance in rule text',
  description: 'Rule and guidance text states what holds now, with no decision id, date, decider or history.',
  standard: 'standard-authoring.md#49-no-provenance-in-rule-text',
  selectContext: (context: AuthoringRubricContext) => context.provenance,
  items: [PROV_TAGS]
}
