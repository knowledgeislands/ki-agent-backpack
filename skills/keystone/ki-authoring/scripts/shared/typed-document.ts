/**
 * The form of a typed document's `ki-document-type`: a format's word and its version ref, as `change@<ref>`. A file
 * whose front matter names a format in this form is a typed document, checked against that format rather than a note
 * taxonomy; a bare kind with no `@`, or any other value, names no format standard. `ki-authoring`'s format checks and
 * `ki-repo-kb`'s note checks read this one pattern, so a file is handed over by the format it names and no file escapes
 * both. Consumers import their materialised local copy.
 */
export const TYPED = /^([a-z][a-z0-9-]*)@(\S+)$/

/** Whether a front matter value names a format at a version, as `ki-document-type: design@<ref>` does. */
export const namesFormat = (value: unknown): boolean => typeof value === 'string' && TYPED.test(value)
