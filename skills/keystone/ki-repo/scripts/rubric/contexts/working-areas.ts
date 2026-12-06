import { execFileSync } from 'node:child_process'
import { lstatSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'

/** The working defaults for how long material may sit in a working area before `WORK-3` and `WORK-4` warn. */
export const WORKING_AREA_LIMITS = { inboundDays: 14, outboundDays: 7 } as const
/** The walk bounds for `WORK-5`: how deep it looks and how many entries it reads in one working area. */
export const NESTED_WALK_LIMITS = { depth: 8, entries: 5000 } as const

const DAY_SECONDS = 86_400
/** Never counted: the README, the Harbour folder in `+/`, the digests folder in `-/`, and operating-system noise. */
const EXEMPT = new Map<string, readonly string[]>([
  ['+', ['README.md', '_harbour', '.DS_Store']],
  ['-', ['README.md', '_digests', '.DS_Store']]
])
const PACKAGE_MARKERS = new Set(['.git', 'package.json', '.ki.toml'])

/** The `keep` list of `[skills.ki-repo.working-areas]`: `+/name` and `-/name` entries, trailing slashes dropped. */
export const parseWorkingAreaKeep = (table: unknown): readonly string[] => {
  if (!table || typeof table !== 'object' || Array.isArray(table)) return []
  const keep = (table as Record<string, unknown>).keep
  if (!Array.isArray(keep)) return []
  return keep.filter((entry): entry is string => typeof entry === 'string').map((entry) => entry.replace(/\/+$/, ''))
}

const entriesOf = (target: string, area: '+' | '-'): string[] => {
  let names: string[]
  try {
    names = readdirSync(join(target, area))
  } catch {
    return []
  }
  const exempt = EXEMPT.get(area) ?? []
  return names.filter((name) => !exempt.includes(name)).sort((a, b) => a.localeCompare(b))
}

/** Earliest commit time (seconds) that added any file beneath each top-level entry, in one `git log`. */
const firstCommitted = (target: string, area: '+' | '-'): Map<string, number> => {
  const found = new Map<string, number>()
  let output: string
  try {
    output = execFileSync(
      'git',
      [
        '-c',
        'core.quotepath=false',
        'log',
        '--diff-filter=A',
        '--no-renames',
        '--name-only',
        '--format=%x01%at',
        '--',
        `${area}/`
      ],
      { cwd: target, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }
    )
  } catch {
    return found
  }
  let at = 0
  for (const line of output.split('\n')) {
    if (line.startsWith('\u0001')) at = Number(line.slice(1))
    else if (line.startsWith(`${area}/`)) {
      const name = line.slice(2).split('/')[0] as string
      const earlier = found.get(name)
      if (earlier === undefined || at < earlier) found.set(name, at)
    }
  }
  return found
}

/** The newest modification time (seconds) within an entry, bounded like the nested walk. */
const newestModified = (path: string): number => {
  let newest = 0
  let seen = 0
  const walk = (current: string, depth: number): void => {
    let stat: ReturnType<typeof lstatSync>
    try {
      stat = lstatSync(current)
    } catch {
      return
    }
    newest = Math.max(newest, stat.mtimeMs / 1000)
    if (!stat.isDirectory() || depth >= NESTED_WALK_LIMITS.depth || current.endsWith('/node_modules')) return
    for (const name of readdirSync(current)) {
      if (++seen > NESTED_WALK_LIMITS.entries) return
      walk(join(current, name), depth + 1)
    }
  }
  walk(path, 0)
  return newest
}

const ageOutcomes = (
  target: string,
  area: '+' | '-',
  limitDays: number,
  keepList: readonly string[],
  now: number,
  noun: string
): readonly AuditOutcome[] => {
  const names = entriesOf(target, area)
  const committed = firstCommitted(target, area)
  const keep = new Set(keepList.filter((entry) => entry.startsWith(`${area}/`)))
  const outcomes: AuditOutcome[] = []
  for (const name of names) {
    const subject = `${area}/${name}`
    if (keep.has(subject)) continue
    const first = committed.get(name) ?? newestModified(join(target, area, name))
    const days = Math.floor((now / 1000 - first) / DAY_SECONDS)
    if (days > limitDays)
      outcomes.push({
        status: 'VIOLATION',
        message: `${subject} is ${days} days old, past the ${limitDays}-day limit for ${noun}; ${
          area === '+'
            ? 'finish it, move it to its canonical home, or list it under keep in [skills.ki-repo.working-areas]'
            : 'deliver it to the source store and clear it, or list it under keep in [skills.ki-repo.working-areas]'
        }`,
        subject
      })
  }
  const present = new Set(names.map((name) => `${area}/${name}`))
  for (const entry of keepList)
    if (entry.startsWith(`${area}/`) && !present.has(entry))
      outcomes.push({
        status: 'INFO',
        message: `keep entry ${entry} names nothing in ${area}/; remove the stale keep from [skills.ki-repo.working-areas]`,
        subject: entry
      })
  for (const entry of keepList)
    if (!entry.startsWith('+/') && !entry.startsWith('-/'))
      if (area === '+')
        outcomes.push({
          status: 'INFO',
          message: `keep entry ${entry} is not under +/ or -/; remove it from [skills.ki-repo.working-areas]`,
          subject: entry
        })
  return outcomes.length > 0 ? outcomes : [{ status: 'PASS', message: `no entry in ${area}/ is past its age limit` }]
}

/** `WORK-3`: nothing sits in `+/` for longer than the inbound limit unless kept. */
export const inboundCurrentOutcomes = (
  target: string,
  keep: readonly string[] = [],
  now: number = Date.now()
): readonly AuditOutcome[] => ageOutcomes(target, '+', WORKING_AREA_LIMITS.inboundDays, keep, now, 'inbound material')

/** `WORK-4`: nothing sits in `-/` for longer than the outbound limit unless kept. */
export const outboundAwaitingOutcomes = (
  target: string,
  keep: readonly string[] = [],
  now: number = Date.now()
): readonly AuditOutcome[] => ageOutcomes(target, '-', WORKING_AREA_LIMITS.outboundDays, keep, now, 'outbound material')

/** The first Git checkout or package root in or beneath a path, or undefined; `node_modules` is not entered. */
const findNested = (path: string, budget: { left: number }): string | undefined => {
  const walk = (current: string, depth: number): string | undefined => {
    let names: string[]
    try {
      names = readdirSync(current)
    } catch {
      return undefined
    }
    const marker = names.find((name) => PACKAGE_MARKERS.has(name))
    if (marker) return join(current, marker)
    if (depth >= NESTED_WALK_LIMITS.depth) return undefined
    for (const name of names) {
      if (name === 'node_modules') continue
      if (--budget.left < 0) return undefined
      const child = join(current, name)
      let isDirectory = false
      try {
        isDirectory = lstatSync(child).isDirectory()
      } catch {}
      if (!isDirectory) continue
      const hit = walk(child, depth + 1)
      if (hit) return hit
    }
    return undefined
  }
  return walk(path, 0)
}

/** `WORK-5`: no working copy of another repository or package sits in `+/` or `-/`. */
export const nestedWorkingCopyOutcomes = (target: string): readonly AuditOutcome[] => {
  const outcomes: AuditOutcome[] = []
  for (const area of ['+', '-'] as const) {
    const budget = { left: NESTED_WALK_LIMITS.entries }
    for (const name of entriesOf(target, area)) {
      const path = join(target, area, name)
      let stat: ReturnType<typeof lstatSync>
      try {
        stat = lstatSync(path)
      } catch {
        continue
      }
      const hit = PACKAGE_MARKERS.has(name) ? path : stat.isDirectory() ? findNested(path, budget) : undefined
      if (hit)
        outcomes.push({
          status: 'VIOLATION',
          message: `${hit.slice(target.length + 1)} is a Git checkout or package root inside a working area; working areas hold files, not working copies, so move it out`,
          subject: `${area}/${name}`
        })
    }
  }
  return outcomes.length > 0 ? outcomes : [{ status: 'PASS', message: 'no nested working copy in +/ or -/' }]
}
