/**
 * The form of a typed document's `ki-document-type`: a format's word and its version ref, as `change@<ref>`. A file
 * whose front matter names a format in this form is a typed document, checked against that format rather than a note
 * taxonomy; a bare kind with no `@`, or any other value, names no format standard. `ki-authoring`'s format checks and
 * `ki-repo-kb`'s note checks read a file's document type through this module alone, from the same front matter text,
 * so a file is handed over by the format it names and no file escapes both. Consumers import their materialised local
 * copy.
 */
export const TYPED = /^([a-z][a-z0-9-]*)@(\S+)$/

/** A format named in the old-form `type`, which the one-time migration renames to `ki-document-type`. */
export const OLD_TYPED = /^[a-z][a-z0-9-]*@\S+$/

/** Whether a front matter value names a format at a version, as `ki-document-type: design@<ref>` does. */
export const namesFormat = (value: unknown): boolean => typeof value === 'string' && TYPED.test(value)

// A scalar as YAML reads it: a quoted value without its quotes, and a plain value without a trailing comment.
const scalar = (raw: string): string => {
  const quoted = /^(["'])(.*)\1(?:[ \t]+#.*)?$/.exec(raw)
  if (quoted) return quoted[1] === "'" ? (quoted[2] ?? '').replaceAll("''", "'") : (quoted[2] ?? '')
  return raw.replace(/(?:^|[ \t]+)#.*$/, '')
}

/**
 * A top-level field's value in a file's front matter text, the part between its fences, read as a single-line scalar.
 * A key nested inside another field is indented, so it is never read; an absent field is `undefined`.
 */
export const frontmatterValue = (frontmatter: string, field: string): string | undefined => {
  const raw = new RegExp(`^${field}:[ \\t]*(.*?)[ \\t\\r]*$`, 'm').exec(frontmatter)?.[1]
  return raw === undefined ? undefined : scalar(raw)
}

/** A file's document type, the value of its `ki-document-type`, if it carries one. */
export const documentType = (frontmatter: string): string | undefined =>
  frontmatterValue(frontmatter, 'ki-document-type')

/** The format a typed document names, its word and version ref, or `undefined` for a file that names none. */
export const typedDocument = (frontmatter: string): { readonly word: string; readonly ref: string } | undefined => {
  const typed = TYPED.exec(documentType(frontmatter) ?? '')
  return typed ? { word: typed[1] ?? '', ref: typed[2] ?? '' } : undefined
}

/** Whether a file with no `ki-document-type` still names its format in the old-form `type`, as `type: design@<ref>`. */
export const namesOldFormFormat = (frontmatter: string): boolean =>
  documentType(frontmatter) === undefined && OLD_TYPED.test(frontmatterValue(frontmatter, 'type') ?? '')
