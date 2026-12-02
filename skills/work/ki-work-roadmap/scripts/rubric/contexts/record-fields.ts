/**
 * The work-item format's top-level record fields, `ki-` and kebab case, with `title` keeping its name as a field an
 * outside tool defines. Both roadmap adapters read only these; a record carrying an old form, an unprefixed field such
 * as `status` or a prefix-then-snake one such as `ki-blocked_by`, warns once and is not otherwise read.
 */
import { fieldShape } from '../../shared/outside-fields.ts'

export const RECORD_FIELDS: ReadonlySet<string> = new Set([
  'ki-id',
  'ki-area',
  'title',
  'ki-kind',
  'ki-purpose',
  'ki-project',
  'ki-theme',
  'ki-initiative',
  'ki-component',
  'ki-priority',
  'ki-size',
  'ki-assignee',
  'ki-horizon',
  'ki-hold',
  'ki-target',
  'ki-status',
  'ki-resolution',
  'ki-resolution-target',
  'ki-blocks',
  'ki-blocked-by',
  'ki-task-links',
  'ki-baseline-ref',
  'ki-created-at',
  'ki-updated-at',
  'ki-transferred-from',
  'ki-housekeeping-template',
  'ki-scheduled-for'
])

/** The top-level fields among `keys` on an old form: neither `ki-` kebab case nor a field an outside tool defines. */
export const oldFormFields = (keys: Iterable<string>): readonly string[] =>
  [...keys].filter((key) => fieldShape(key) === 'old')

/** The one finding a record on old forms gets, naming its old fields. */
export const oldFormMessage = (fields: readonly string[]): string =>
  `old form: ${fields.join(', ')} ${fields.length === 1 ? 'is' : 'are'} not \`ki-\` kebab case; the one-time migration renames ${fields.length === 1 ? 'it' : 'them'}, and the record is not read until then`
