import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { auditEvidence, type GhRubricContext, type RepoRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const item = (
  code: string,
  title: string,
  description: string,
  evidence: (context: GhRubricContext) => GhRubricContext['gh1']
): RubricItem<GhRubricContext> => ({
  code,
  title,
  description,
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Correct the GitHub setting or aligned local declaration, then rerun the audit.'
    },
    audit: { phase: 'INSPECT', run: (context) => auditEvidence(evidence(context), 'FAIL') }
  }
})

const GH_J1: RubricItem<GhRubricContext> = {
  code: 'GH-J1',
  title: "Settings applied within the owner's limits",
  description:
    "Live GitHub settings and conform's tracked-file fixes are applied without per-change confirmation only by the territory's bot, on an owner-owned repository in its territory and within the standard's four limits; any other session confirms first.",
  sources: [SOURCE],
  judgment: {
    scope:
      "How the settings-apply path (the reference plan and the conform step that follows it) was run, and the repository's ownership and territory.",
    prompt:
      "Judge whether the settings and tracked-file fixes were applied only by the territory's bot, on a repository the owner owns in that territory, with no change to visibility and no archive, delete or transfer, with the territory lead consulted first on an organisation repository other people use, and with any genuine choice the standard does not settle (such as which licence) left to the owner. Any other session must have shown the diff and had it confirmed.",
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Revert or re-run the application within the limits, ask the owner about an unsettled choice, record a named gap, or record an explicit repository-level exclusion.'
  },
  verdict: 'judgment'
}

export const GH: RubricFamily<RepoRubricContext, GhRubricContext> = {
  code: 'GH',
  title: 'Core GitHub settings',
  description: 'Default branch, licensing, and repository description.',
  standard: SOURCE,
  selectContext: (context) => context.gh,
  items: [
    item('GH-1', 'Default branch', 'The default branch is main.', (context) => context.gh1),
    item(
      'GH-2',
      'Declared license alignment',
      'The declared license agrees with GitHub and package.json.',
      (context) => context.gh2
    ),
    item(
      'GH-3',
      'Description presence and synchronisation',
      'The declared ki-repo description is non-empty and matches GitHub and package.json when those surfaces exist.',
      (context) => context.gh3
    ),
    GH_J1
  ]
}
