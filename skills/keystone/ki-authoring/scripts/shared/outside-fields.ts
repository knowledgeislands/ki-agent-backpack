/**
 * The one tracked list of top-level front matter fields an outside tool defines. Every other top-level field KI
 * defines is `ki-` and kebab case after the prefix, in project repositories and Knowledge Bases alike; these keep the
 * outside tool's own name. The checks and the one-time migration script read this list, so no file carries both an
 * outside field and a `ki-` copy of it. Only top-level fields are named: keys nested inside a field's value keep
 * their names. Consumers import their materialised local copy.
 *
 * The list's one source is the language-neutral `ki-authoring` data file `assets/outside-fields.json`, which tools
 * outside the backpack read; `OUTSIDE_FIELDS` restates it, and a test fails when the two drift.
 */
export const OUTSIDE_FIELDS = {
  /** Obsidian's own fields. */
  obsidian: ['tags', 'aliases', 'cssclasses'],
  /** The Agent Skills specification's fields in a `SKILL.md`, and the agent hosts' `argument-hint`. */
  'agent-skills': ['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools', 'argument-hint'],
  /** The fields a site generator or formatter reads. */
  'site-generator': ['title', 'date']
} as const satisfies Readonly<Record<string, readonly string[]>>

const OUTSIDE: ReadonlySet<string> = new Set(Object.values(OUTSIDE_FIELDS).flat())

/** A top-level field KI defines: the `ki-` prefix, then kebab case. */
export const KI_FIELD = /^ki-[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Whether a top-level field is one an outside tool defines, keeping that tool's name. */
export const isOutsideField = (field: string): boolean => OUTSIDE.has(field)

/**
 * The shape of a top-level front matter field: `outside` for a field on the list above, `ki` for a `ki-` kebab field,
 * and `old` for anything else, such as an unprefixed `note_type` or a prefix-then-snake `ki-created_at`, which the
 * checks warn on.
 */
export const fieldShape = (field: string): 'outside' | 'ki' | 'old' =>
  isOutsideField(field) ? 'outside' : KI_FIELD.test(field) ? 'ki' : 'old'
