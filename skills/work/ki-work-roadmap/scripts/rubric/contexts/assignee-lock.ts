/** Read-only Git evidence for the assignee lock: the assignee an `in-progress` record started with. */
import { spawnSync } from 'node:child_process'

/**
 * The work model's holder values a record's `ki-assignee` may take. A `work/` holder takes `+` as the package-holder
 * pattern does, so a sub-package, `<parent id>+<slug>`, can hold a record.
 */
export const ASSIGNEE_RE =
  /^(?:owner|work\/[A-Za-z0-9][A-Za-z0-9._+-]*|(?:run|person|repo)\/[A-Za-z0-9][A-Za-z0-9._-]*)$/

/** A repository's recorded holder renames, old holder value to new, from `assignee_renames` in its `.ki.toml`. */
export type AssigneeRenames = ReadonlyMap<string, string>

/**
 * The holder a recorded rename gives `holder`, or undefined when none names it. A rename of a package, `work/<id>`,
 * also carries its sub-packages, `work/<id>+<slug>`, the longest renamed parent winning.
 */
const renamedHolder = (holder: string, renames: AssigneeRenames): string | undefined => {
  const exact = renames.get(holder)
  if (exact !== undefined) return exact
  let parent: string | undefined
  for (const from of renames.keys())
    if (from.startsWith('work/') && holder.startsWith(`${from}+`) && from.length > (parent?.length ?? 0)) parent = from
  return parent === undefined ? undefined : `${renames.get(parent)}${holder.slice(parent.length)}`
}

/**
 * Whether a record that started with `locked` may now name `current`: the same holder, or one the repository's
 * recorded renames reach from it, followed in turn so that successive renames carry it across. Any other change is
 * unexplained, and the lock still fails it.
 */
export const carriesAssignee = (
  locked: string,
  current: string | undefined,
  renames: AssigneeRenames = new Map()
): boolean => {
  const seen = new Set<string>()
  for (let holder: string | undefined = locked; holder !== undefined && !seen.has(holder); ) {
    if (holder === current) return true
    seen.add(holder)
    holder = renamedHolder(holder, renames)
  }
  return false
}

type Version = { readonly status: string | undefined; readonly assignee: string | undefined }

const field = (frontmatter: string, key: string): string | undefined => {
  const match = new RegExp(`^${key}:[ \\t]*(.*?)[ \\t]*$`, 'm').exec(frontmatter)
  const raw = match?.[1]
  if (!raw || raw === 'null' || raw === '~') return undefined
  return raw.replace(/^(['"])(.*)\1$/, '$2')
}

const version = (text: string): Version | undefined => {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)?.[1]
  return frontmatter === undefined
    ? undefined
    : { status: field(frontmatter, 'ki-status'), assignee: field(frontmatter, 'ki-assignee') }
}

const git = (repository: string, args: readonly string[]): string | undefined => {
  const result = spawnSync('git', ['-C', repository, ...args], { encoding: 'utf8' })
  return result.status === 0 ? result.stdout : undefined
}

/**
 * The assignee the record held when its current `in-progress` run began: the first assignee named across the
 * consecutive committed versions that are `in-progress`, oldest first, so filling in an absent assignee is not a
 * change. Undefined when the history is unavailable or no committed in-progress version names one.
 */
export const lockedAssignee = (repository: string, path: string): string | undefined => {
  const log = git(repository, ['log', '--format=%H', '--', path])
  if (log === undefined) return undefined
  const run: Version[] = []
  for (const commit of log.split('\n').filter(Boolean)) {
    const text = git(repository, ['show', `${commit}:./${path}`])
    const parsed = text === undefined ? undefined : version(text)
    if (parsed?.status !== 'in-progress') break
    run.push(parsed)
  }
  return run.reverse().find((entry) => entry.assignee !== undefined)?.assignee
}
