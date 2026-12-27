import { lstatSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import type { HeldGuard } from './held.ts'

const NEVER_HELD: HeldGuard = () => false

/**
 * Code-unit order, the same on every file system and under every locale. A folder's listing is sorted by it before
 * anything is chosen from it or reported, because directory order differs between file systems.
 */
export const compareNames = (left: string, right: string): number => (left < right ? -1 : left > right ? 1 : 0)

/** The four zones, lowercase, at a base's top level and never inside a wrapper folder. */
export const ZONES = ['admin', 'journal', 'pillars', 'resources'] as const
export type Zone = (typeof ZONES)[number]

/** The zones' old, capitalised names; `Calendar/` is the old name of `journal/`. */
export const OLD_ZONE_NAMES: Readonly<Record<Zone, string>> = {
  admin: 'Admin',
  journal: 'Calendar',
  pillars: 'Pillars',
  resources: 'Resources'
}

/** The folders `admin/` always holds, whether or not anything is in them yet. */
export const ADMIN_FOLDERS = ['governance', 'operations', 'templates'] as const

/** The fixed folders directly beneath `admin/governance/` and `admin/operations/`, lowercase. */
export const ADMIN_FIXED: Readonly<Record<'governance' | 'operations', readonly string[]>> = {
  governance: ['decisions', 'conventions', 'policies'],
  operations: ['processes', 'activities', 'live-artifacts']
}

/** An entry is the named fixed folder when it matches in any case, a space standing for a hyphen. */
export const sameFolder = (entry: string, name: string): boolean => {
  const key = entry.toLowerCase().replaceAll(' ', '-')
  return key === name || (name === 'journal' && key === 'calendar')
}

/**
 * The entry of a folder that is the named fixed folder, read from the directory so a case-insensitive file system
 * agrees with Git: the exact name when present, otherwise an old spelling of it.
 */
export const spelledChild = (directory: string, name: string, blocked: HeldGuard = NEVER_HELD): string | undefined => {
  if (blocked(directory)) return undefined
  let names: string[]
  try {
    names = readdirSync(directory).sort(compareNames)
  } catch {
    return undefined
  }
  return names.includes(name) ? name : names.find((entry) => sameFolder(entry, name))
}

/**
 * A regular file at a base-relative path whose every segment stands in its folder's listing in exactly that case, so a
 * case-insensitive file system, as macOS's, agrees with Git and with Linux: `charter.md` is not `Charter.md`. A name is
 * read from the listing, never from a stat of the path, which such a file system would resolve in any case.
 */
export const exactFile = (root: string, path: string, blocked: HeldGuard = NEVER_HELD): boolean => {
  let cursor = root
  for (const segment of path.split('/').filter(Boolean)) {
    if (blocked(cursor)) return false
    try {
      if (!readdirSync(cursor).includes(segment)) return false
    } catch {
      return false
    }
    cursor = join(cursor, segment)
  }
  if (blocked(cursor)) return false
  try {
    return lstatSync(cursor).isFile()
  } catch {
    return false
  }
}

/**
 * The fixed entry points whose names moved to lowercase kebab-case (repository standard 4.1.4, `ki-repo`'s FOLDER-2),
 * each with its old Title Case name. Both count while names migrate: the tolerance window has no date
 * and closes when every territory's FOLDER-2 passes, when a later change drops the old names here.
 */
export const OLD_ENTRY_POINT_NAMES: Readonly<Record<string, string>> = {
  'charter.md': 'Charter.md',
  'conformance.md': 'Conformance.md',
  'known-lands.md': 'Known Lands.md',
  'enactment-process.md': 'Enactment Process.md'
}

/**
 * The forms of a fixed entry point standing at a base-relative path, each in exact case: the kebab-case name first,
 * then its old Title Case name. Any other spelling, as `CHARTER.md` or `known lands.md`, is neither.
 */
export const entryPointForms = (root: string, path: string, blocked: HeldGuard = NEVER_HELD): string[] => {
  const slash = path.lastIndexOf('/')
  const folder = path.slice(0, slash + 1)
  const name = path.slice(slash + 1)
  const old = OLD_ENTRY_POINT_NAMES[name]
  return [name, ...(old ? [old] : [])]
    .map((form) => `${folder}${form}`)
    .filter((form) => exactFile(root, form, blocked))
}

/** An entry point standing under both its names, which a reader cannot choose between. */
export const bothFormsMessage = (name: string, old: string): string =>
  `${old} and ${name} both stand: one entry point under two names is ambiguous; merge ${old} into ${name} and remove it.`

/** The note for an absent entry point, naming its old name where it has one. */
export const absentEntryPointMessage = (path: string, lead: string): string => {
  const old = OLD_ENTRY_POINT_NAMES[path.slice(path.lastIndexOf('/') + 1)]
  return old ? `${lead} Its old name, ${old}, also counts while names migrate.` : lead
}

/**
 * A base-relative path of fixed folder names with each segment spelt as it stands on disk, so a base not yet
 * migrated is read where it is; a segment not found, and those after it, keep their canonical spelling.
 */
export const spelledPath = (root: string, segments: readonly string[], blocked: HeldGuard = NEVER_HELD): string => {
  const found: string[] = []
  let directory = root
  for (const [index, segment] of segments.entries()) {
    const entry = spelledChild(directory, segment, blocked)
    if (!entry) {
      found.push(...segments.slice(index))
      break
    }
    found.push(entry)
    directory = join(directory, entry)
  }
  return found.join('/')
}

/**
 * A folder's same-name folder note, the old form of its `_index.md`, as the file stands in the folder: its name
 * matching the folder's in any case, a space standing for a hyphen, as `Live Artifacts.md` in `live-artifacts/`.
 */
export const oldPageName = (directory: string, blocked: HeldGuard = NEVER_HELD): string | undefined => {
  if (blocked(directory)) return undefined
  const wanted = `${basename(directory).toLowerCase()}.md`
  try {
    return readdirSync(directory)
      .sort(compareNames)
      .find((entry) => entry.toLowerCase().replaceAll(' ', '-') === wanted)
  } catch {
    return undefined
  }
}
