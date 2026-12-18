import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { outcomesFor, type RoadmapAuditContext, type RoadmapRubricContext } from '../contexts/roadmap.ts'

const SOURCE = 'standard-repository-roadmaps.md'
const FORMAT = 'standard-work-item-format.md'

const ITEM_1: RubricItem<RoadmapAuditContext> = {
  code: 'ITEM-1',
  title: 'flat work-item identity',
  description:
    'Each canonical item lives flat in docs/roadmap/items/, in a project repository and a Knowledge Base alike, with a unique stable identifier, matching filename, and title of at most four words.',
  sources: [SOURCE, FORMAT],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct the item filename, frontmatter identity, or title to match the canonical flat work-item contract.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => outcomesFor(context, 'ITEM-1', 'Every work item has a canonical identity and frontmatter.')
    }
  }
}

export const ITEM: RubricFamily<RoadmapRubricContext, RoadmapAuditContext> = {
  code: 'ITEM',
  title: 'items',
  description: 'Flat work-item identity, grouping, lifecycle, and dependencies.',
  standard: SOURCE,
  selectContext: (context) => context.items,
  items: [
    ITEM_1,
    {
      code: 'ITEM-2',
      title: 'item state and classification',
      description:
        'Each item has valid status, horizon for its status, a size that is not xl once adopted, an adopted draft at xl warned on and a ready one failed, an assignee from the holder vocabulary that stays fixed once in progress, unless a holder rename the repository records in `assignee_renames` carries it across, hold, optional target (date, due or milestone kind, and what), resolution (a `done` record takes only `fired`, a dated-wait checkpoint closed on its date with a null baseline, `ki-kind: checkpoint` and a `milestone` `ki-target`), resolvable Project classification, the `work/<id>` assignee of a pulled record naming a package that stands in the Cairn store (read through the local ki registry, and silent where the store cannot be read), a `ki-project` or `ki-theme` on every open record, warned on until the repository switch `project_required` is on and failed after, baseline, dependency, and mandatory timestamp-pair fields. An upcoming draft, a draft at soon or future with no assignee, is left out of its warnings and still fails on a format breach; an assigned one keeps its warnings, and so does a held draft whose hold reason is pre-empted, which is never wanted; the retired parked hold reason and horizon fail. Every top-level field is `ki-` and kebab case, `title` keeping its name as a field an outside tool defines and nested keys keeping theirs; a record carrying an old form, an unprefixed field such as `status` or a prefix-then-snake one such as `ki-blocked_by`, warns once, naming its old fields, and is not otherwise read, so it is never failed for a missing `ki-` field.',
      sources: [SOURCE, FORMAT],
      mechanical: {
        level: 'FAIL',
        overrideLevels: ['WARN'],
        remediation: {
          class: 'diagnostic',
          guidance:
            'Correct the item state fields or dependency declarations; do not choose a priority or lifecycle transition automatically. An in-progress record whose assignee changed goes back to the holder it started with, unless the change follows a recorded holder rename, which is then declared in `assignee_renames`. The one-time migration renames a field on an old form.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) => outcomesFor(context, 'ITEM-2', 'Every item has valid state fields.')
        }
      }
    },
    {
      code: 'ITEM-3',
      title: 'item body shape',
      description:
        'Every item has a non-empty Goal, ends with Discussion, and carries the deterministic sections required by its lifecycle state in order (a fired checkpoint needs a Done naming its `ki-target` date and no Review), its Pull section, where it has one, after Boundary.',
      sources: [FORMAT],
      mechanical: {
        level: 'FAIL',
        overrideLevels: ['WARN'],
        remediation: {
          class: 'diagnostic',
          guidance: 'Restore the lifecycle-appropriate canonical sections from the work-item format standard.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) => outcomesFor(context, 'ITEM-3', 'Every item body matches its lifecycle state.')
        }
      }
    },
    {
      code: 'ITEM-4',
      title: 'plain-language goal',
      description: 'Each work item states a concise user or system outcome before its technical context.',
      sources: [FORMAT],
      judgment: {
        scope: 'The Goal and Context sections of every active roadmap item.',
        prompt:
          'Review that Goal explains the intended user or system outcome in plain language, while Context holds the supporting evidence and technical rationale.',
        outcomes: ['conforming', 'gap', 'exclusion'],
        guidance:
          'Rewrite the Goal or Context, record a named gap, or record an explicit exclusion in the item discussion.'
      },
      verdict: 'judgment'
    },
    {
      code: 'ITEM-5',
      title: 'item dependencies',
      description:
        'Dependencies name existing work items, are reverse-consistent and acyclic, and do not permit active blocked work.',
      sources: [SOURCE],
      mechanical: {
        level: 'FAIL',
        remediation: {
          class: 'guarded',
          guidance:
            'Correct only the evidenced dependency declarations after confirming the intended relationship; do not infer or create work dependencies.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) => outcomesFor(context, 'ITEM-5', 'Every item dependency is valid and reciprocal.')
        }
      },
      judgment: {
        scope: 'Every declared roadmap dependency and its reciprocal work item.',
        prompt:
          'Review whether each dependency represents a real execution relationship without hiding a priority or acceptance decision.',
        outcomes: ['conforming', 'gap', 'exclusion'],
        guidance:
          'Correct the declared relationship with the owning work-item decision, record a gap, or record an explicit exclusion.'
      }
    },
    {
      code: 'ITEM-6',
      title: 'external task links',
      description:
        'Verified provider-qualified task associations live on each work item without claiming live ownership or replacing its KI lifecycle.',
      sources: [FORMAT, SOURCE],
      judgment: {
        scope: 'Work items with verified external task associations and the corresponding task-side references.',
        prompt:
          'Do each item’s task links and task-side backlinks agree on governing ownership and purpose, preserve historical associations, and avoid inferring a current claim, release, or KI acceptance from a task link alone?',
        outcomes: ['conforming', 'gap', 'exclusion'],
        guidance:
          'Reconcile against repository and task evidence, correct only verified links in the designated primary checkout, or record the unresolved association as a named gap.'
      },
      verdict: 'judgment'
    },
    {
      code: 'ITEM-7',
      title: 'links to pruned records',
      description:
        'A relative Markdown link in a work record never points at a pruned record; it uses the commit-pinned form, `[<ID> (pruned)](…/blob/<last revision>/…)`, that `ki link <ID>` prints, so it still opens.',
      sources: [SOURCE],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Run `ki link <ID>` for the pruned record and replace the relative link with the pinned form it prints.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) => outcomesFor(context, 'ITEM-7', 'No work record links a pruned record by a relative path.')
        }
      }
    },
    {
      code: 'ITEM-8',
      title: 'work in hand has a package',
      description:
        'Everything in hand has a work package, so an in-progress record is held by the package it was pulled into, `ki-assignee: work/<id>`. Conform fills an absent assignee where exactly one package standing in the Cairn store, found through the local ki registry, names the record in its `ki-records`; any other holder is left to its owner, as the assignee lock fixes it once the record is in progress. Without a readable registry or store, conform leaves the record as it is.',
      sources: [`${SOURCE}#49-records-and-work-packages`],
      mechanical: {
        level: 'WARN',
        remediation: { class: 'automatic' },
        audit: {
          phase: 'INSPECT',
          run: (context) => outcomesFor(context, 'ITEM-8', 'Every in-progress record is held by a work package.')
        },
        conform: { phase: 'DERIVED', run: (context) => context.holdInPackage?.() }
      }
    }
  ]
}
