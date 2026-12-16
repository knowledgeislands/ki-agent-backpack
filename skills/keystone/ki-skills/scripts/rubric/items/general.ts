import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import {
  type GeneralMethodRubricContext,
  type KiSkillsRubricContext,
  selectKiSkillsContext
} from '../contexts/contexts.ts'

const GEN_1: RubricItem<GeneralMethodRubricContext> = {
  code: 'GEN-1',
  title: 'skills name no home path, machine, owner or roster actor',
  description:
    "No file of a skill names one owner's setup: a home path, a repositories root, a machine, the owner, or an actor of the Cairn store's roster. The names are the repository's `[skills.ki-skills] private_names` table, joined with the store roster's actors where the local KI registry holds the store; home paths are checked everywhere. A model id is set aside, and a genuine product fact is allowed by its file and exact text in `private_names.allowed`.",
  sources: ['KI'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Replace each hit with a role word in prose or a placeholder in an example, resolve a location through `ki repo path <name>`, move the owner's own setup to the Cairn store, or allow a genuine product fact by its exact text in `private_names.allowed`."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ hits, namesDeclared, rosterRead }) => {
        const [first, ...rest] = hits.map((hit) => ({
          status: 'VIOLATION' as const,
          message: `line ${hit.line}: names a home path, machine, owner or roster actor — ${hit.text}`,
          subject: hit.file
        }))
        if (first) return [first, ...rest]
        const sources = [namesDeclared ? 'declared names' : '', rosterRead ? 'store roster' : ''].filter(Boolean)
        return [
          {
            status: 'PASS',
            message: `names no home path, machine, owner or roster actor (checked against home paths${sources.length > 0 ? ` and the ${sources.join(' and ')}` : ' only'})`
          }
        ]
      }
    }
  }
}

export const GENERAL: RubricFamily<KiSkillsRubricContext, GeneralMethodRubricContext> = {
  code: 'GEN',
  title: 'General method only',
  description: "A skill holds the general method and names no one owner's setup.",
  standard: 'standard-knowledge-islands.md#45-general-method-only',
  selectContext: (context: KiSkillsRubricContext) => selectKiSkillsContext(context, 'general'),
  items: [GEN_1]
}
