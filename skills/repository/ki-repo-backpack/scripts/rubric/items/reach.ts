import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { BackpackReachContext, BackpackRubricContext } from '../contexts/backpack.ts'

const SOURCE = 'standard-compatible-backpack.md#410-bot-skill-reach'

const REACH_1: RubricItem<BackpackReachContext> = {
  code: 'REACH-1',
  title: 'Bots hold their computed skill sets',
  description:
    "In the registered shared backpack, on a machine whose registry holds the Cairn store and whose home holds Orca bot homes, every bot home matches exactly one roster actor and every bot loads exactly its computed set: the core skills, plus the skills the store's `BOTS.md` and `BINDINGS.md` point to, plus the skills its packages' primary repositories declare, with no backpack or repository-skill link outside the set and no declared skill that resolves nowhere; where the store holds its rule map, every rule-map target lies inside the set of each bot the rule applies to; and, where the store holds binding topic files in `bindings/`, each has its front matter, holds ids no other file holds, is named in `BINDINGS.md`, names only skills that resolve, and every id citation points to the file holding that id, while a topic's skills never join a set. A name on the `ki` command's retired-skill list that the shared backpack no longer provides, and that a set names or a home links, is a warning naming its successor, not a failure. Where the store, the bot homes or the registered checkout are absent, as in CI, the criterion does not apply.",
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        "Run `bun run ki:skill-reach:check` for the per-bot table, then correct the primary repository's `[skills.<name>]` declarations, the store's `BOTS.md`, `BINDINGS.md`, its `bindings/` topic files or the rule map, rename or remove a bot home that matches no roster actor, or relink the bot homes with its `--sync`, which writes outside the repository and so is never a conform action."
    },
    audit: { phase: 'INSPECT', run: (context) => context.outcomes() }
  }
}

export const REACH: RubricFamily<BackpackRubricContext, BackpackReachContext> = {
  code: 'REACH',
  title: 'Bot skill reach',
  description: "Whether the shared backpack's skills reach each bot as its computed set.",
  standard: SOURCE,
  selectContext: (context) => context.reach,
  items: [REACH_1]
}
