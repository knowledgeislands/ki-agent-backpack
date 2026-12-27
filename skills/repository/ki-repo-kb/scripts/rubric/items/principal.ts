import type { AuditOutcome, RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { oldFolderPageMessage } from '../contexts/fields.ts'
import type { KbRubricContext } from '../contexts/kb.ts'
import { absentEntryPointMessage, bothFormsMessage } from '../contexts/layout.ts'
import type { PrincipalContext } from '../contexts/principal.ts'

const SOURCE = 'standard-principal.md'
// The principal standard applies when the base is its territory's Capital.
const NOT_CAPITAL = "The base is not its territory's Capital; the principal standard does not apply."

const PRINCIPAL_1: RubricItem<PrincipalContext> = {
  code: 'PRINCIPAL-1',
  title: 'principal governance surface exists',
  description:
    'A principal base carries the required governance, memory, and Enactment Process entry points, `admin/MEMORY.md`, `admin/governance/charter.md`, `admin/governance/known-lands.md`, `admin/governance/conventions/_index.md` and `admin/operations/processes/enactment-process.md`, each in its exact case as read from its folder listing, so `CHARTER.md` is neither form even on a case-insensitive file system. While names migrate to lowercase kebab-case an entry point\u2019s old Title Case name, as `Charter.md`, `Known Lands.md` or `Enactment Process.md`, also counts, and one standing under both names fails as ambiguous; a required folder page standing as its old same-name note warns.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance: 'Create or restore the missing principal governance entry point through the principal owner.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context): AuditOutcome[] => {
        if (!context.capital) return [{ status: 'NOT_APPLICABLE', message: NOT_CAPITAL }]
        const outcomes: AuditOutcome[] = [
          ...context.oldPages.map(
            ({ old, page }): AuditOutcome => ({
              status: 'VIOLATION',
              level: 'WARN',
              message: oldFolderPageMessage(old, page),
              subject: old
            })
          ),
          ...context.missing.map(
            (subject): AuditOutcome => ({
              status: 'VIOLATION',
              message: absentEntryPointMessage(subject, 'Missing or unsafe principal entry point.'),
              subject
            })
          ),
          ...context.bothForms.map(
            ({ name, old }): AuditOutcome => ({
              status: 'VIOLATION',
              message: bothFormsMessage(name, old),
              subject: old
            })
          ),
          ...context.empty.map(
            (subject): AuditOutcome => ({
              status: 'VIOLATION',
              message: 'Principal entry point is empty and cannot provide structural orientation.',
              subject
            })
          )
        ]
        return outcomes.length
          ? outcomes
          : [{ status: 'PASS', message: 'The principal governance surface is present.' }]
      }
    }
  }
}
const PRINCIPAL_3: RubricItem<PrincipalContext> = {
  code: 'PRINCIPAL-3',
  title: 'territorial declarations agree',
  description:
    'Charter and Known Lands agree on the territory, its one Capital, canonical repository identities, and governed membership; registry location, repository selection, company binding, or a passing audit does not appoint a principal or grant exchange rights.',
  sources: [`${SOURCE}#43-territorial-declaration`],
  judgment: {
    scope: 'The Charter, internal Known Lands inventory, and their cited authority declarations.',
    prompt:
      'Do the declarations identify one Capital and agree on jurisdiction and membership, with discrepancies retained for the territorial owner rather than resolved from runtime or working-set evidence?',
    outcomes: ['conforming', 'declaration reconciliation required', 'owner decision required'],
    guidance:
      'Reconcile the authored declarations through the territorial owner; record unresolved differences without inferring authority from registry, repository selection, or company state.'
  },
  verdict: 'judgment'
}
const PRINCIPAL_4: RubricItem<PrincipalContext> = {
  code: 'PRINCIPAL-4',
  title: 'internal inventory and external signposting are distinct',
  description:
    'Known Lands separates governed internal membership from external signposting, uses canonical repository identities and authority references, and leaves local locations in the registry; receiver-owned public adoption needs no reciprocal public consumer list.',
  sources: [`${SOURCE}#44-known-lands-relationships`],
  judgment: {
    scope: 'Known Lands entries and any declarations of external knowledge consumption or adoption.',
    prompt:
      'Are internal members and external destinations distinguishable, with external authority respected, local unavailability separate from membership, and adoption controlled by the receiver without publishing private consumer identities?',
    outcomes: ['conforming', 'relationship clarification required', 'owner decision required'],
    guidance:
      'Clarify relationship sections or labels and authority references; keep local locations in the registry and adoption decisions with the receiver.'
  },
  verdict: 'judgment'
}
const PRINCIPAL_5: RubricItem<PrincipalContext> = {
  code: 'PRINCIPAL-5',
  title: 'only the managed working-area folders stand in +/ and -/',
  description:
    "While the base is its territory's Capital, its managed working-area folders are only `+/_harbour/` and `-/_digests/`, lowercase with the underscore that marks them, and every other underscore folder is retired. An underscore folder other than those two, such as `_acquired`, `_acquire`, `_context`, `_batches`, `_migration`, `_trades`, `_logs` or `_work`, in any case, directly in `+/` or `-/` warns, naming the folder and saying it is retired; so does the session-digest folder spelt `-/_DIGESTS/`, the old name of `-/_digests/`. A plain folder or file in `+/` or `-/` is left alone, its case being its only check (`ki-repo` FOLDER-1). Nothing in a retired folder is read, moved or written.",
  sources: [`${SOURCE}#42-managed-working-area-folders`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Move what the retired folder holds to its owner, such as the Harbour area, `docs/ideas/` or the Cairn store, through the territory's leader, then remove the folder; the one-time migration renames `-/_DIGESTS/`."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ capital, retired, oldDigests }) => {
        if (!capital) return [{ status: 'NOT_APPLICABLE', message: NOT_CAPITAL }]
        const found = [
          ...retired.map((subject) => ({
            status: 'VIOLATION' as const,
            message: `${subject} is a retired working-area folder: a Capital manages only +/_harbour/ and -/_digests/.`,
            subject
          })),
          ...oldDigests.map((subject) => ({
            status: 'VIOLATION' as const,
            message: `${subject} is the old name of the session-digest folder: the folder is -/_digests/, in lowercase.`,
            subject
          }))
        ]
        return found.length === 0
          ? [
              {
                status: 'PASS' as const,
                message: 'Only +/_harbour/ and -/_digests/ stand as managed folders in +/ and -/.'
              }
            ]
          : found
      }
    }
  }
}
const PRINCIPAL_6: RubricItem<PrincipalContext> = {
  code: 'PRINCIPAL-6',
  title: 'the Harbour area stands at +/_harbour/ and holds dated delivery folders',
  description:
    "While the base is its territory's Capital, its Harbour area, where deliveries to the territory land, is `+/_harbour/`, written with a leading underscore and in lower case like the other managed working-area folder; a `+/harbour/` folder, or a `+/_harbour/` spelt in any other case, stands at the old position and is warned on. A delivery folder directly in it is named `<YYYY-MM-DD>-<slug>` in lower case and holds no subfolder; a folder that is not, or that does, is warned on. The Harbour's inbox is its dated delivery folders, so an `inbox/` folder in it, in any case, is warned on. A flat idea note there is not warned on: it waits for the territory's leader to move it into `docs/ideas/`.",
  sources: [`${SOURCE}#45-harbour-area`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Move the folder's deliveries into `+/_harbour/` and its ideas into `docs/ideas/` through the territory's leader, who keeps the area; rename a delivery folder to `<YYYY-MM-DD>-<slug>` in lower case and flatten its subfolders."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ capital, oldHarbour, badDeliveries, inboxFolders }) => {
        if (!capital) return [{ status: 'NOT_APPLICABLE', message: NOT_CAPITAL }]
        const found = [
          ...oldHarbour.map((subject) => ({
            status: 'VIOLATION' as const,
            message: `${subject} is the Harbour area's old position: the area is +/_harbour/.`,
            subject
          })),
          ...inboxFolders.map((subject) => ({
            status: 'VIOLATION' as const,
            message: `${subject} is an inbox folder: the Harbour's inbox is its dated delivery folders, and none is kept or made.`,
            subject
          })),
          ...badDeliveries.map((subject) => ({
            status: 'VIOLATION' as const,
            message: `${subject} is not a lower-case <YYYY-MM-DD>-<slug> delivery folder without subfolders.`,
            subject
          }))
        ]
        return found.length === 0
          ? [
              {
                status: 'PASS' as const,
                message: 'The Harbour area stands at +/_harbour/ and holds only dated delivery folders.'
              }
            ]
          : found
      }
    }
  }
}
const PRINCIPAL_7: RubricItem<PrincipalContext> = {
  code: 'PRINCIPAL-7',
  title: 'ideas left in the Harbour name their Project in ki-project',
  description:
    "While the base is its territory's Capital, each idea note it still keeps in its Harbour area, `+/_harbour/`, until the territory's leader moves it into `docs/ideas/`, that names the Project or theme it would serve does so in `ki-project` or `ki-theme`, in the form a record uses; a note with a plain `project:` field and no `ki-project` warns. Only each note's front matter is read, and the note is never warned on for standing there; `ki-work-roadmap`'s ROAD-10 reads the same field in `docs/ideas/`.",
  sources: [`${SOURCE}#45-harbour-area`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Rename the note's `project:` field to `ki-project:` through the territory's leader, who keeps the area."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ capital, plainProject }) =>
        !capital
          ? [{ status: 'NOT_APPLICABLE', message: NOT_CAPITAL }]
          : plainProject.length === 0
            ? [{ status: 'PASS', message: 'No Harbour idea names its Project in a plain `project:` field.' }]
            : plainProject.map((subject) => ({
                status: 'VIOLATION' as const,
                message: `${subject} names its Project in a plain \`project:\` field: name it in \`ki-project\`.`,
                subject
              }))
    }
  }
}
// PRINCIPAL-2, the duplicate Enactment anchor, retired for ENACT-1.
export const PRINCIPAL: RubricFamily<KbRubricContext, PrincipalContext> = {
  code: 'PRINCIPAL',
  title: 'principal governance',
  description:
    "A Capital's governance surfaces, managed working-area folders, Harbour area, and authored territorial relationships.",
  standard: SOURCE,
  selectContext: (context) => context.principal,
  items: [PRINCIPAL_1, PRINCIPAL_3, PRINCIPAL_4, PRINCIPAL_5, PRINCIPAL_6, PRINCIPAL_7]
}
