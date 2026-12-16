import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { outcomesFor, type RoadmapAuditContext, type RoadmapRubricContext } from '../contexts/roadmap.ts'

const SOURCE = 'standard-work-item-format.md'

const READY = `${SOURCE}#4134-next-or-now--draft-to-ready`

const EXEC_1: RubricItem<RoadmapAuditContext> = {
  code: 'EXEC-1',
  title: 'one record through its life',
  description:
    'A work item keeps its concise issue context in the same file from capture to closure; awaiting-review and delivery-done records carry the ordered review packet, while cancelled records carry a resolution and Cancelled section.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Restore the required sections without changing the item priority, acceptance, or lifecycle decision.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => outcomesFor(context, 'EXEC-1', 'Every record keeps its issue context in one file.')
    }
  }
}

const EXEC_2: RubricItem<RoadmapAuditContext> = {
  code: 'EXEC-2',
  title: 'stage-appropriate work-item detail',
  description:
    'Triage and Future items preserve the issue and its discussion; cancelled records add resolution evidence; a record ready to pull carries a Pull section whose fields say something real; and no record tracks plan or progress in its body, in prose or otherwise, beyond its front matter lifecycle fields.',
  sources: [SOURCE],
  judgment: {
    scope: 'The stage-appropriate detail in every canonical work item.',
    prompt:
      'Review whether each work item has useful detail for its stage, including topic-oriented Discussion, and whether any part of its body keeps a plan or tracks progress that belongs in its package.',
    outcomes: ['conforming', 'gap', 'plan or progress in the record', 'exclusion'],
    guidance:
      'Add or refine only the detail supported by the work; carry any plan or progress into the package and take it out of the record; otherwise record a gap or explicit exclusion.'
  },
  verdict: 'judgment'
}

const EXEC_3: RubricItem<RoadmapAuditContext> = {
  code: 'EXEC-3',
  title: 'honest execution status',
  description:
    'Draft awaits the ready-to-pull approval; ready is ready to pull; in-progress is pulled into a work package that holds it; awaiting-review carries the required review packet; done is a retained closure record. ready sits at Now, Next, or hold, and active delivery at Now or hold; triage, done, and cancelled records carry no horizon.',
  sources: [SOURCE],
  judgment: {
    scope: 'The declared lifecycle status and retained evidence of every work item.',
    prompt: 'Review whether work-item status honestly reflects its lifecycle gate or retained completion record.',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Select or confirm lifecycle transitions with the owning authority; otherwise record a gap or explicit exclusion.'
  },
  verdict: 'judgment'
}

const EXEC_5: RubricItem<RoadmapAuditContext> = {
  code: 'EXEC-5',
  title: 'ready records carry a Pull section',
  description:
    "A `ready` record, or a `draft` at `now` or `next`, carries a `## Pull` section after Boundary holding Approach, Acceptance, Dependencies, Open questions, Repositories and Package, in that order, each saying something; the section seeds its package's first change document. A missing section or field warns.",
  sources: [READY],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Write the record's Pull section under `ki-work plan`, from what is known of the work; leave a field the keeper cannot yet fill as the reason the record is not yet ready."
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => outcomesFor(context, 'EXEC-5', 'Every record ready to pull carries its Pull section.')
    }
  }
}

const EXEC_6: RubricItem<RoadmapAuditContext> = {
  code: 'EXEC-6',
  title: 'no plan or progress in a record',
  description:
    "A record carries no plan and no progress, which its package's change documents hold: no Shaping, Current state, Steps, Files touched, Verify, Dependencies / blocks, Documentation impact, Delegation, Status or Progress section, and no task-list item anywhere in its body outside fenced code. Each is warned on.",
  sources: [`${SOURCE}#4135-in-progress`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Carry any plan or progress still needed into the package's change document, then remove the sections and task lists from the record; Git keeps what was there."
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => outcomesFor(context, 'EXEC-6', 'No record carries a plan or tracks progress in its body.')
    }
  }
}

const EXEC_7: RubricItem<RoadmapAuditContext> = {
  code: 'EXEC-7',
  title: 'ready to pull',
  description:
    "A `ready` record passes the ready-to-pull test `ki-work`'s readiness procedure defines: its keeper could write the package's first change document from the record alone and start the first step this week.",
  sources: [READY],
  judgment: {
    scope: 'Every `ready` record, and every `draft` at `now` or `next` put forward for the pull.',
    prompt:
      "Could the record's keeper write the package's first change document from this record alone, and start its first step this week? Is the Acceptance checkable, is every Dependency satisfied or named with what releases it, and does no Open question block the first step?",
    outcomes: ['ready to pull', 'not yet ready', 'exclusion'],
    guidance:
      'Return a record that fails the test to `draft` under the replan move, naming what it lacks in its Pull section; never pull it until it passes.'
  },
  verdict: 'judgment'
}

export const EXEC: RubricFamily<RoadmapRubricContext, RoadmapAuditContext> = {
  code: 'EXEC',
  title: 'execution',
  description: 'Records ready to pull, free of plans and progress, with an honest lifecycle.',
  standard: SOURCE,
  selectContext: (context) => context.execution,
  items: [EXEC_1, EXEC_2, EXEC_3, EXEC_5, EXEC_6, EXEC_7]
}
