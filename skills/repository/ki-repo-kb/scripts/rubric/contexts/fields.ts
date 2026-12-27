import { fieldShape } from '../../shared/outside-fields.ts'

/**
 * The old forms of a `ki-` kebab front matter field: unprefixed in snake or kebab case, and prefix-then-snake. A note's
 * kind, `ki-note-type`, was also once the generic `type`. The checks recognise these only to warn on them and never
 * read their values, with one exception: a `type` naming a format as `<word>@<ref>` marks a typed document in the old
 * form, which is left to `ki-authoring`'s FMT-prefix rather than told to rename `type` to `ki-note-type`.
 */
export const oldFormsOf = (field: string): readonly string[] => {
  const name = field.startsWith('ki-') ? field.slice(3) : field
  const forms = new Set([name.replaceAll('-', '_'), name, `ki-${name.replaceAll('-', '_')}`])
  if (field === 'ki-note-type') forms.add('type')
  forms.delete(field)
  return [...forms]
}

/** The old-form key standing where a forward field is absent, if any. */
export const oldFormOf = (keys: Iterable<string>, field: string): string | undefined => {
  const present = new Set(keys)
  return present.has(field) ? undefined : oldFormsOf(field).find((old) => present.has(old))
}

/** The one finding an old form earns: it names the forward field and says the one-time migration renames it. */
export const oldFormMessage = (old: string, field: string): string =>
  `\`${old}\` is the old form of \`${field}\`; the one-time migration renames it`

/** Whether a top-level field is in an old form: neither `ki-` kebab nor a field an outside tool defines. */
export const isOldField = (field: string): boolean => fieldShape(field) === 'old'

/** Every folder's own page. */
export const FOLDER_PAGE = '_index.md'

/** The one finding a same-name folder note earns: it names the folder page that replaces it. */
export const oldFolderPageMessage = (old: string, page: string): string =>
  `${old} is the old form of the folder page ${page}; the one-time migration renames it`
