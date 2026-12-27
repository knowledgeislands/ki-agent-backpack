import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { outcomesFor, type RoadmapAuditContext, type RoadmapRubricContext } from '../contexts/roadmap.ts'

const SOURCE = 'standard-repository-roadmaps.md'

const ROAD_1: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-1',
  title: 'roadmap structure and root orientation',
  description:
    'The canonical docs/roadmap/ folder holds its `_index.md` page and ledger, `items/` with the records flat inside it and its own `_index.md` page, and in a Capital `projects/` and `themes/`; root ROADMAP.md is a concise orientation rather than a duplicate queue. Old positions warn and are never read, the one-time migration moving them: a record directly under docs/roadmap/, and a `docs/roadmap/README.md` folder page. A missing `items/_index.md` page warns. A residual `_IDEAS.md`, retired with the ideas list, warns: move each idea to the territory’s ideation, naming the Project or theme it would serve, then delete the file.',
  sources: [SOURCE, `${SOURCE}#46-ideas-and-graduation`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Restore the concise root orientation and canonical roadmap structure without reconstructing or prioritizing the work queue.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => outcomesFor(context, 'ROAD-1', 'The roadmap structure and root orientation are canonical.')
    }
  }
}

const ROAD_2: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-2',
  title: 'honest horizon placement',
  description:
    'Triage records are captured, unadopted work without a horizon, each under its Project or theme; adopted records sit in honest horizons for their status; held records name their reason, condition, and review date; cancelled records carry an evidence-backed resolution.',
  sources: [SOURCE],
  judgment: {
    scope: 'Every horizon, triage adoption boundary, hold, and cancellation.',
    prompt:
      'Review whether triage records remain unadopted and horizon-free unless held as a dated roadmap checkpoint, moves out of triage have explicit human adoption, held records name an honest condition, and cancelled records carry an evidence-backed resolution.',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Confirm placement with the owning authority, record a gap, or record an explicit exclusion; do not move work automatically.'
  },
  verdict: 'judgment'
}

const ROAD_3: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-3',
  title: 'open finite work',
  description: 'Work-item indexes are open-only and contain finite work rather than continuous practice.',
  sources: [SOURCE],
  judgment: {
    scope: 'Every roadmap item represented in the open work queue.',
    prompt: 'Review that roadmap items are finite open work, not completed work or ongoing practice.',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Split, retain, close, or exclude work only after an owner confirms the intended record; otherwise record a gap.'
  },
  verdict: 'mechanical-unbuilt'
}

const ROAD_4: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-4',
  title: 'horizon vocabulary',
  description:
    'Every work item uses the canonical horizon vocabulary; the root orientation carries no parallel horizon list.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Use the canonical horizon vocabulary and remove duplicate root-horizon lists without changing any item placement.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => outcomesFor(context, 'ROAD-4', 'Every horizon has its canonical blurb.')
    }
  }
}

const ROAD_5: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-5',
  title: 'horizon transitions and readiness',
  description:
    'Capture into triage needs no adoption decision; leaving triage requires explicit human adoption, and later horizon promotion, deferral, hold, and release meet the readiness contract.',
  sources: [SOURCE],
  judgment: {
    scope: 'Every proposed triage adoption, promotion, deferral, hold, release, and its readiness evidence.',
    prompt:
      'Review triage exits for explicit human adoption and each later promotion, deferral, hold, or release against the readiness contract and plan state.',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Confirm the lifecycle move with its owner, record a gap, or record an explicit exclusion; never choose the move automatically.'
  },
  verdict: 'judgment'
}

const ROAD_6: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-6',
  title: 'repository work-item code',
  description:
    'The ki-repo table declares a valid stable repository code; roadmap configuration declares any identifier areas as a map from code to title and any components as a vocabulary, and any recorded holder renames, `assignee_renames`, as a table from an old holder value to a different new one; a bare area list fails in the Knowledge Islands territory and warns elsewhere; retired themes and area-to-theme maps fail.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct the configured repository code, areas, component vocabulary or holder renames from authoritative repository configuration.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => outcomesFor(context, 'ROAD-6', 'The repository work-item code is valid.')
    }
  }
}

const ROAD_7: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-7',
  title: 'issue-allocation ledger',
  description:
    "`docs/roadmap/_index.md`, the roadmap folder's page, is the issue-allocation ledger and records repository-wide or fixed-area high-water marks, as `ki-last-id` or a `ki-areas` map. It may name the work package that does the roadmap's work as `ki-work: <package id>`. A number is reserved by committing the applicable ledger advance on its own before the record is written, in the one designated writing checkout the repository serialises roadmap writes through. The mechanical checks read the ledger alone — its issuing mode, its exact match against the configured areas, and its high-water floor against retained items — and cannot observe the commit ordering or the checkout that made the advance. A `docs/roadmap/_ISSUES.md` is the ledger's old position, and a ledger field on an old form, such as `last_id`, `areas` or `work`, is an old form: each warns and is not read, the one-time migration moving or renaming it. CONFORM scaffolds `_index.md` only where it is absent and no old position stands.",
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'automatic'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) =>
        outcomesFor(context, 'ROAD-7', 'The issue-allocation ledger reserves every issued repository or area number.')
    },
    conform: {
      phase: 'DERIVED',
      run: (context) => {
        context.scaffoldIssueLedger?.()
        context.repairIssueLedger?.()
      }
    }
  }
}

const ROAD_8: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-8',
  title: 'lifecycle and pruning commit boundaries',
  description:
    'Lifecycle transitions may share their coherent work commit; a prune-only commit with the standardised message removes one or more eligible records only after each has landed as done.',
  sources: [SOURCE],
  judgment: {
    scope:
      'The Git history and proposed commits that create or transition work records, land accepted done records, or prune selected records.',
    prompt:
      'Review whether lifecycle changes are grouped with their coherent work without requiring intermediate-state commits, and whether every prune commit follows a prior committed done state, contains only eligible work-record removals, and carries the standardised `chore(roadmap): prune <N> done work record(s)` subject with one `- <ID>` body line per record.',
    outcomes: [
      'conforming',
      'lifecycle commit over-separated',
      'committed done state missing',
      'prune commit mixed',
      'prune commit message nonstandard'
    ],
    guidance:
      'Combine lifecycle changes with the planning, implementation, review, or closure unit they describe. Before pruning, land each selected record as done; then remove one or more eligible records in a dedicated prune-only commit under the standardised message; `ki repo roadmap prune` makes that commit by default unless run with `--no-commit`. Git history is the archive; pruned records are not restored.'
  },
  verdict: 'judgment'
}

const ROAD_9: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-9',
  title: "triage ideas move to the territory's ideation",
  description:
    "A `triage` record is a record not yet taken on under its Project or theme. One that is really an idea, with no outcome yet to take on, moves to the territory's ideation, naming the Project or theme it would serve, and is cancelled as `returned`, its `## Cancelled` naming where the idea now waits.",
  sources: [`${SOURCE}#44-triage`],
  judgment: {
    scope: 'Every `triage` record in the roadmap, and every record cancelled as `returned`.',
    prompt:
      "Review whether each `triage` record names an outcome that could be taken on under its Project or theme, or is really an idea; and whether each idea found among them has moved to the territory's ideation, naming the Project or theme it would serve, its record cancelled as `returned` with `## Cancelled` naming where the idea now waits.",
    outcomes: ['conforming', 'idea kept as a triage record', 'returned record names no idea home', 'exclusion'],
    guidance:
      "Move an idea held as a `triage` record to the territory's ideation, a file of its own in the Capital's `docs/ideas/` listed in its `_index.md`, naming the Project or theme it would serve, and cancel the record with `ki-resolution: returned` under the human-approved Cancel move."
  },
  verdict: 'judgment'
}

const ROAD_10: RubricItem<RoadmapAuditContext> = {
  code: 'ROAD-10',
  title: 'the ideas folder lists one file per idea',
  description:
    "Where a repository keeps `docs/ideas/`, a Capital's ideation, each idea is one flat lowercase kebab-case Markdown file whose front matter carries its `title`, names any Project in `ki-project`, never a plain `project:` field, and carries no `ki-id`, `ki-horizon` or `ki-status`, and the folder page `_index.md` links every idea file and no file missing from the folder. A repository that names another repository as its Capital keeps no `docs/ideas/`, since ideas belong in the territory's Capital. The check reads only `docs/ideas/` and does not apply until it exists, so an idea a Capital still keeps in `+/_harbour/` is neither read nor warned on.",
  sources: [`${SOURCE}#46-ideas-and-graduation`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Give each idea one flat kebab-case file with a `title` and any `ki-project` or `ki-theme` in its front matter and no record field, list it in `docs/ideas/_index.md`, remove a list entry whose file has gone, and move ideas kept outside the Capital into the Capital's `docs/ideas/`."
    },
    audit: {
      phase: 'INSPECT',
      run: (context) =>
        outcomesFor(context, 'ROAD-10', 'Every idea in docs/ideas/ is one file, listed in its _index.md.')
    }
  }
}

export const ROAD: RubricFamily<RoadmapRubricContext, RoadmapAuditContext> = {
  code: 'ROAD',
  title: 'roadmaps',
  description: 'Canonical generated-index structure, placement, and readiness.',
  standard: SOURCE,
  selectContext: (context) => context.roadmaps,
  items: [ROAD_1, ROAD_2, ROAD_3, ROAD_4, ROAD_5, ROAD_6, ROAD_7, ROAD_8, ROAD_9, ROAD_10]
}
