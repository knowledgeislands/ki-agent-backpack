import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { KbAdminContext, KbRubricContext } from '../contexts/kb.ts'

const SOURCE = 'standard-knowledge-base.md'

const mechanical = (
  code: string,
  title: string,
  description: string,
  evidence: (context: KbAdminContext) => KbAdminContext['subdivisions']
): RubricItem<KbAdminContext> => ({
  code,
  title,
  description,
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Add the required Admin evidence or correct its local structure, then rerun the audit.'
    },
    audit: { phase: 'INSPECT', run: evidence }
  }
})

const ADMIN_1 = mechanical(
  'ADMIN-1',
  'Admin subdivisions',
  'admin/ holds governance/, operations/ and templates/, lowercase, whether or not anything is in them yet; governance/ and operations/ each open on an `_index.md` folder page, a same-name note being the old form, and templates/ holds its templates. An absent governance/ or operations/ warns, since a base may not yet need it, an absent templates/ passes, and one spelt in the old capitals, as `Governance/`, the one-time migration renaming it. Any other folder directly in admin/ warns, since it moves into governance/ or operations/, or to a Pillar.',
  (context) => context.subdivisions
)
const ADMIN_2 = mechanical(
  'ADMIN-2',
  'governance charter',
  'An active admin/governance/ directory carries charter.md, or while names migrate its old name Charter.md, in exact case as read from the folder listing, so a case-insensitive file system agrees with Git; one standing under both names warns as ambiguous.',
  (context) => context.charter
)
const ADMIN_3 = mechanical(
  'ADMIN-3',
  'governance conformance record',
  'An active admin/governance/ directory carries conformance.md, or while names migrate its old name Conformance.md, in exact case as read from the folder listing, so a case-insensitive file system agrees with Git; one standing under both names warns as ambiguous.',
  (context) => context.conformance
)
const ADMIN_4 = mechanical(
  'ADMIN-4',
  'the fixed Admin folders are lowercase',
  'The fixed folders directly beneath admin/governance/ and admin/operations/, `decisions/`, `conventions/` and `policies/`, and `processes/`, `activities/` and `live-artifacts/`, are lowercase, a space in an old name standing for the hyphen, as in `Live Artifacts/`; one spelt in the old capitals warns, the one-time migration renaming it. Any other folder beneath them is a subject folder, lowercase kebab-case too, and `ki-repo`’s FOLDER-1 fails it in Title Case; `MEMORY.md` stays as it is.',
  (context) => context.fixedFolders
)
const ADMIN_5 = mechanical(
  'ADMIN-5',
  'every templates folder lives at admin/templates/',
  "Every folder named `templates`, in any case, a Pillar's own included, lives at admin/templates/; one anywhere else in the base warns, naming it, the one-time migration moving it. A folder whose name only contains the word, such as a governance note's `Note Templates/`, is a subject folder and is not read as one. The working areas, docs/, hidden folders and graph folders are not read.",
  (context) => context.templates
)

export const ADMIN: RubricFamily<KbRubricContext, KbAdminContext> = {
  code: 'ADMIN',
  title: 'Admin zone',
  description: 'Admin subdivisions, their lowercase fixed folders, the templates home and the governance baseline.',
  standard: SOURCE,
  selectContext: (context) => context.admin,
  items: [ADMIN_1, ADMIN_2, ADMIN_3, ADMIN_4, ADMIN_5]
}
