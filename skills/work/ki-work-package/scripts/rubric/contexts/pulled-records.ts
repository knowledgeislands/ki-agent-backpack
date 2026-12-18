/**
 * The records a package was pulled from, read in the repositories that keep them. A record id resolves by its
 * repository code through the local ki registry: each registered checkout's `[skills.ki-repo] repo_code`, the
 * longest code the id begins with naming its repository, and the record is the `<id>-<slug>.md` file on that
 * repository's roadmap, `docs/roadmap/items/` in either shape. Where the registry cannot be read
 * or no registered repository carries the code, the record cannot be read here and nothing is said of it.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { isHeld, readHeldPaths } from '../../shared/held-paths.ts'
import type { AuditOutcome } from '../../shared/rubric.ts'
import { sameWorkId } from './top-forms.ts'

/** Every repository's records, flat in `docs/roadmap/items/`. */
const RECORDS = join('docs', 'roadmap', 'items')
const IN_HAND = new Set(['in-progress', 'awaiting-review'])

const table = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined

const toml = (path: string): Record<string, unknown> | undefined => {
  if (!existsSync(path)) return undefined
  try {
    return table(Bun.TOML.parse(readFileSync(path, 'utf8')))
  } catch {
    return undefined
  }
}

/** The local ki registry: `$KI_STATE_HOME`, else `$XDG_STATE_HOME/ki`, else `~/.local/state/ki`. */
const registryPath = (environment: NodeJS.ProcessEnv): string => {
  if (environment.KI_STATE_HOME) return join(environment.KI_STATE_HOME, 'registry.toml')
  if (environment.XDG_STATE_HOME) return join(environment.XDG_STATE_HOME, 'ki', 'registry.toml')
  return join(homedir(), '.local', 'state', 'ki', 'registry.toml')
}

/** Each registered checkout by its repository code, longest code first. */
const checkoutsByCode = (environment: NodeJS.ProcessEnv): readonly (readonly [string, string])[] => {
  const repositories = table(toml(registryPath(environment))?.repositories) ?? {}
  return Object.values(repositories)
    .flatMap((entry): [string, string][] => {
      const path = table(entry)?.path
      if (typeof path !== 'string') return []
      const code = table(table(toml(join(path, '.ki.toml'))?.skills)?.['ki-repo'])?.repo_code
      return typeof code === 'string' ? [[code, path]] : []
    })
    .sort(([left], [right]) => right.length - left.length)
}

/** The fields this check reads, each with the old form a record not yet migrated still carries. */
const OLD_FORMS = ['status', 'assignee'] as const

type Found =
  | { readonly status: unknown; readonly assignee: unknown; readonly old: readonly string[] }
  | 'missing'
  | 'held'

const readRecord = (checkout: string, id: string): Found => {
  // The checkout declares its own held paths: a held roadmap folder or record is never listed, stat'd or opened.
  const held = readHeldPaths(checkout)
  if (isHeld(held, RECORDS)) return 'held'
  const folder = join(checkout, RECORDS)
  if (!existsSync(folder) || !lstatSync(folder).isDirectory()) return 'missing'
  const names = readdirSync(folder)
  const name = names.find(
    (file) => file.startsWith(`${id}-`) && file.endsWith('.md') && !isHeld(held, `${RECORDS}/${file}`)
  )
  if (!name)
    return names.some((file) => file.startsWith(`${id}-`) && isHeld(held, `${RECORDS}/${file}`)) ? 'held' : 'missing'
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(join(folder, name), 'utf8'))
  try {
    const fields = table(Bun.YAML.parse(match?.[1] ?? '')) ?? {}
    return {
      status: fields['ki-status'],
      assignee: fields['ki-assignee'],
      old: OLD_FORMS.filter((field) => field in fields)
    }
  } catch {
    return { status: undefined, assignee: undefined, old: [] }
  }
}

export type PulledPackage = { readonly id: string; readonly path: string; readonly records: readonly string[] }

/**
 * Each record a package names stands on its roadmap, is in hand, `ki-status` `in-progress` or `awaiting-review`, and
 * names the package back as its `ki-assignee`, `work/<id>`, its top in either form, summit or apex. Every gap warns, as does a record still on the old
 * `status` or `assignee` form, which is not read.
 */
export const pulledRecordOutcomes = (
  packages: readonly PulledPackage[],
  environment: NodeJS.ProcessEnv = process.env
): AuditOutcome[] => {
  if (!packages.some((item) => item.records.length > 0)) return []
  const codes = checkoutsByCode(environment)
  if (codes.length === 0) return []
  const warn = (item: PulledPackage, message: string): AuditOutcome => ({
    status: 'VIOLATION',
    level: 'WARN',
    message,
    subject: item.path
  })
  return packages.flatMap((item) =>
    item.records.flatMap((id): AuditOutcome[] => {
      const owner = codes.find(([code]) => id.startsWith(`${code}-`))
      if (!owner) return []
      const found = readRecord(owner[1], id)
      if (found === 'held')
        return [
          {
            status: 'INFO',
            message: `${item.path} names ${id}, whose record ${owner[0]} declares held, not evaluated: nothing in it was read`,
            subject: item.path
          }
        ]
      if (found === 'missing')
        return [warn(item, `ki-records names ${id}, which is not on the roadmap of ${owner[0]}: drop it, or write it`)]
      // A record on old forms is not read: one warning names its old fields, which the one-time migration renames.
      if (found.old.length)
        return [
          warn(
            item,
            `ki-records names ${id}, whose front matter is on old forms (${found.old.join(', ')}): the one-time migration renames them`
          )
        ]
      const status = typeof found.status === 'string' ? found.status : 'without a status'
      if (!IN_HAND.has(status))
        return [
          warn(
            item,
            `ki-records names ${id}, which is ${status}, not in progress: mark it in progress with ki-assignee work/${item.id}, or drop it`
          )
        ]
      // A holder written in either top form, `work/<x>.summit` or `work/<x>.apex`, is the package's.
      const holder = typeof found.assignee === 'string' && found.assignee.startsWith('work/') ? found.assignee : ''
      return holder && sameWorkId(holder.slice('work/'.length), item.id)
        ? []
        : [
            warn(
              item,
              `ki-records names ${id}, which is held by ${typeof found.assignee === 'string' ? found.assignee : 'no one'}, not work/${item.id}`
            )
          ]
    })
  )
}
