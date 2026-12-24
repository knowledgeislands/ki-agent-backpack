import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { RecordContext, WorkPackageRubricContext } from '../contexts/work-package.ts'

const SOURCE = 'standard-work-package.md'
const COORDINATION = '../../ki-coordination/references/standard-territory.md'

const RECORD_1: RubricItem<RecordContext> = {
  code: 'RECORD-1',
  title: 'package identity is chosen and consistent',
  description:
    "Each package folder is named by the work's dotted id, lower-case kebab segments joined by `.` with no mechanically recognisable opaque runtime-session identifier, and stands in the territory folder of the id's first segment; a node beneath an apex is `<territory>.<slug>`, an id still naming its kind, `sop`, `prj` or `reg`, warned on under the role migration file; a sub-package's id is `<parent id>+<slug>`, its folder named by the slug, the earlier `<parent id>.<slug>` warned on under the role migration file. The folder, the `id` field of `_index.md` and its H1 agree.",
  sources: [`${SOURCE}#42-location-and-identity`, `${SOURCE}#47-sub-packages`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    heuristic: true,
    remediation: {
      class: 'guarded',
      guidance: "Correct package identity only through an explicit rename the work's owner selects."
    },
    audit: { phase: 'INSPECT', run: (context) => context.identity }
  },
  judgment: {
    scope: 'Every package and sub-package folder, its id field and its H1.',
    prompt: 'Is each id a stable chosen lookup key rather than a vendor or runtime identifier?',
    outcomes: ['conforming', 'explicit rename required', 'escalate to user'],
    guidance: 'Keep the work id as the lookup key; do not derive or replace it from runtime metadata.'
  }
}

const RECORD_2: RubricItem<RecordContext> = {
  code: 'RECORD-2',
  title: 'the entry file uses the closed schema',
  description:
    "A package's `_index.md` declares id, level, description, worker, supervisor and `repositories`, a list that may be empty of repositories, each named `<territory folder>/<repository>`, and `primary-repository`, one entry of that list naming the package's main repository, required whenever the list is not empty and failed where it is missing or not in the list; project at project level and only there; level root on the root, `cairn.apex`, alone; no parent on the root or on a territory's apex, `<territory>.apex`, which stand apart, and a parent on every other package, a node of the same territory, with no parent chain looping, the tree beneath a node being its register; on a sub-package, parent naming its parent package and its parent's level, or level regular beneath the root or an apex; its role, one role from the role standard's catalogue, its absence and the old words assistant, keeper and steward warned on under the role migration file; territory-mode on every territory apex as required by RECORD-4; and at most the optional label, created-at and `records`, a list of full record ids, as `KI-HARNESS-GOV-152`, each a record the package was pulled from, and each standing on its roadmap, in progress or awaiting review, with `work/<package id>` as its assignee, warned on where it does not; the record is read through the local ki registry, by the repository code its id begins with, and nothing is said of a record whose repository the registry cannot reach. Beside them stand the state fields: state and since; target in handoff and only there; no retired hold field (a package still carrying `on-hold` or `hold` is warned); at most the optional blocking, received, beat, mark and method-read, each of its stated type, method-read a short backpack revision string or null; raised, on a guardian's package and only there, a non-empty list of entries each holding only a query's tag and its UTC since, absent when nothing is raised; the thread capability fields, listening-enabled and syncing-enabled booleans, listening-status and syncing-status on or off, each status required while its capability is enabled, optional otherwise and on only while it is enabled, as ki-coordination sets them, and syncing-enabled true only where listening-enabled is true; and the optional `workers`, a list of live seats, each its binding: a mapping of `role`, one catalogue role, and `tier`, that role's catalogue tier, and at most `id`, the holding actor's typed id `actor:<id>`, an actor with no name taking its seat's id, `<package>@<role>`, and the earlier `<work id>+<role>` warned on, `since`, a UTC timestamp, and `status`, active, idle or vacant, a vacant seat carrying no id or since and at most `carried_by`, its carrier's typed id `actor:<id>`, an actor the store's roster, `roster/actors/<id>/`, knows where the audit runs in the store, warned on where it is not that form or stands on a seat that is not vacant, and never counted as a seat, an actor's id standing in one seat across the store's packages, a second warned on, checked against the catalogue table read at audit time, its presence left to the roster, and an entry's focus, uri, designation, listening, name or actor and the old tiers enablers and doers warned on under the role migration file, as is a leftover covers or theme. Nothing else stands in the front matter, and every field named here takes the `ki-` prefix and is kebab case after it, as `ki-id`, `ki-state` and `ki-method-read`, the keys inside a `workers` entry, a hold or a raised entry keeping their names, as only top-level fields are read; a field written in an old form, without the prefix or in snake case after it, as `ki-created_at`, is read as its `ki-` kebab name and warned on until packages are swept. Its body is the id H1, then Goals, Scope, an optional one-line Values, Now and Changes, each saying something, if only None; a `## Held` or `## Focus` section left from an earlier version of the standard is warned on until packages are swept, and a Scope naming no Signposts is warned on.",
  sources: [`${SOURCE}#44-the-entry-file`, `${SOURCE}#45-the-state`, `${SOURCE}#47-sub-packages`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'guarded',
      guidance: "Correct the entry file only through an explicit update by the package's keyholder."
    },
    audit: { phase: 'INSPECT', run: (context) => context.schema }
  },
  judgment: {
    scope: "Every package's and sub-package's entry file: its front matter, headings and sections.",
    prompt: 'Can the schema correction be made without inventing or discarding user-owned work state?',
    outcomes: ['conforming', 'explicit update required', 'escalate to user'],
    guidance: 'Ask the user to update uncertain authored content; the checker must not infer missing work state.'
  }
}

const RECORD_3: RubricItem<RecordContext> = {
  code: 'RECORD-3',
  title: 'a record is pulled through its four moves',
  description:
    "A roadmap record enters a package only by the pull: the keeper asks the owner in Ready's decision shape, with the record's link, the package, the acceptance, any concern and the territory's in-hand count against three; on a yes seeds the package's first change document from the record's Pull section, field by field, citing the record in `ki-inputs` and naming it in `ki-records`; marks the record with the Pull move; and returns work the owner no longer wants pulled by cancelling its change, its open questions withdrawn with it, never setting it aside. A Project takes no pull of its own; only its records are pulled.",
  sources: [`${SOURCE}#the-pull`, `${SOURCE}#no-setting-aside`],
  judgment: {
    scope:
      "Every package's `ki-records`, the change document each record seeded, and each record the package returned to its roadmap.",
    prompt:
      "Was each record the package holds pulled on the owner's yes, its first change document seeded field by field from the record's Pull section and citing it in `ki-inputs`, and was any work no longer wanted closed as a cancelled change with its questions withdrawn, rather than set aside?",
    outcomes: [
      'conforming',
      'pulled without the owner',
      'change document not seeded from the record',
      'returned work lost'
    ],
    guidance:
      "Put an unasked pull to the owner now; reseed a change document that does not trace to its record's Pull section; close work the owner no longer wants pulled as a cancelled change, its open questions withdrawn with it. Never edit the record to match the package: nothing keeps the two in step once it is pulled."
  },
  verdict: 'judgment'
}

const RECORD_4: RubricItem<RecordContext> = {
  code: 'RECORD-4',
  title: 'every territory stores its kind explicitly',
  description:
    "Every territory apex explicitly carries ki-territory-mode: delivery, maintenance or unattended. Absence is not delivery. Missing, invalid or obsolete values fail, as does the field on a root, regular package or sub-package. The field stands only on a territory apex; the keyholder records the owner's choice, never a default.",
  sources: [`${SOURCE}#44-the-entry-file`, `${COORDINATION}#maintenance`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Record the owner's explicit delivery, maintenance or unattended choice on each territory apex. Do not infer a missing value or translate rollout-only silently; remove the field from other packages."
    },
    audit: { phase: 'INSPECT', run: (context) => context.mode }
  }
}

export const RECORD: RubricFamily<WorkPackageRubricContext, RecordContext> = {
  code: 'RECORD',
  title: 'Work-package record',
  description: 'Closed metadata and document shape make one work package portable and deterministically readable.',
  standard: SOURCE,
  selectContext: (context) => context.records,
  items: [RECORD_1, RECORD_2, RECORD_3, RECORD_4]
}
