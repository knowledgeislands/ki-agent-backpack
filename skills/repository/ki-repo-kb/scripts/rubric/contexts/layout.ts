import { lstatSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'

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
export const spelledChild = (directory: string, name: string): string | undefined => {
  let names: string[]
  try {
    names = readdirSync(directory)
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
export const exactFile = (root: string, path: string): boolean => {
  let cursor = root
  for (const segment of path.split('/').filter(Boolean)) {
    try {
      if (!readdirSync(cursor).includes(segment)) return false
    } catch {
      return false
    }
    cursor = join(cursor, segment)
  }
  try {
    return lstatSync(cursor).isFile()
  } catch {
    return false
  }
}

/**
 * A base-relative path of fixed folder names with each segment spelt as it stands on disk, so a base not yet
 * migrated is read where it is; a segment not found, and those after it, keep their canonical spelling.
 */
export const spelledPath = (root: string, segments: readonly string[]): string => {
  const found: string[] = []
  let directory = root
  for (const [index, segment] of segments.entries()) {
    const entry = spelledChild(directory, segment)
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
export const oldPageName = (directory: string): string | undefined => {
  const wanted = `${basename(directory).toLowerCase()}.md`
  try {
    return readdirSync(directory).find((entry) => entry.toLowerCase().replaceAll(' ', '-') === wanted)
  } catch {
    return undefined
  }
}
