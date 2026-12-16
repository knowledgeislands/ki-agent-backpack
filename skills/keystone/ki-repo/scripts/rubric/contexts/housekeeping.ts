import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'

/** Where the rendered jobs register sits by default (JOBS-READ, chezmoi `docs/specs/jobs-register.md`). */
export const DEFAULT_JOBS_REGISTER = join('.config', 'rig', 'jobs.json')
/** Where the chezmoi-deployed `scheduled/status` command sits by default; `KI_JOBS_STATUS` overrides it. */
export const DEFAULT_JOBS_STATUS = join('bin', 'scheduled', 'status')
/** An owner the register carries as found while its owners settle it; it names nobody. */
const UNNAMED_OWNERS = new Set(['', 'not named', 'none', 'unknown', 'tbc'])
/** Run statuses that mean the job failed; any other word the runner uses (`ok`, `findings`, `completed`, `skipped_precheck`) means it ran. */
const FAILED_STATUSES = new Set(['failed', 'error', 'errored', 'cancelled', 'canceled', 'timed_out', 'timeout'])
/** A job is stale when its last run is older than this many of its longest scheduled gaps. */
const STALE_GAPS = 2

/** A Rig job's `cadence`: an interval in seconds, or calendar entries whose weekday (0 is Sunday), hour and minute are each a number or a list. */
export type JobCadence = {
  interval?: number
  calendar?: readonly {
    weekday?: number | readonly number[]
    hour?: number | readonly number[]
    minute?: number | readonly number[]
  }[]
}
/** One register row as `HOUSE-1` and `HOUSE-2` read it; fields the contract lists as optional or unknown are ignored. */
export type JobRow = { runner?: string; owner?: string; enabled?: boolean; repository?: string; cadence?: JobCadence }
export type JobsRegister = ReadonlyMap<string, JobRow>
export type RegisterSource = { path: string; register?: JobsRegister }

/** The result of `scheduled/status --last-run <id>` (JOBS-READ-003); `unknown-id` is exit 65, `unavailable` any other failure. */
export type LastRun =
  | { kind: 'run'; source: string; at: string | null; status: string | null }
  | { kind: 'unknown-id' }
  | { kind: 'unavailable' }
/** Reads one row's last run. Injected in tests so they never touch the machine. */
export type LastRunReader = (id: string) => LastRun

/** The `jobs` list of `[skills.ki-repo.housekeeping]`: the register ids of the repository's declared housekeeping. */
export const parseHousekeepingJobs = (table: unknown): readonly string[] => {
  if (!table || typeof table !== 'object' || Array.isArray(table)) return []
  const jobs = (table as Record<string, unknown>).jobs
  if (!Array.isArray(jobs)) return []
  return jobs.filter((entry): entry is string => typeof entry === 'string' && entry.trim() !== '').map((e) => e.trim())
}

/** The local KI registry file: `$KI_STATE_HOME`, else `$XDG_STATE_HOME/ki`, else `~/.local/state/ki`, `registry.toml` (REGISTRY-PATHS a). */
export const kiRegistryPath = (
  env: Record<string, string | undefined> = process.env,
  home: string = homedir()
): string => join(env.KI_STATE_HOME || join(env.XDG_STATE_HOME || join(home, '.local', 'state'), 'ki'), 'registry.toml')

/**
 * The repository as the register names it, `<territory>/<name>`: found by matching the checkout against the `path` of
 * a `[repositories.<name>]` table in the local KI registry, the territory being the folder that holds the registered
 * checkout. Undefined for a checkout the registry does not hold, or when the registry cannot be read.
 */
export const repositoryIdentity = (
  path: string,
  env: Record<string, string | undefined> = process.env,
  home: string = homedir()
): string | undefined => {
  try {
    const registry = kiRegistryPath(env, home)
    if (!existsSync(registry)) return undefined
    const parsed = Bun.TOML.parse(readFileSync(registry, 'utf8')) as {
      repositories?: Record<string, { path?: unknown }>
    }
    const here = realpathSync(path)
    for (const [name, entry] of Object.entries(parsed.repositories ?? {})) {
      if (typeof entry?.path !== 'string' || !existsSync(entry.path)) continue
      const registered = realpathSync(entry.path)
      if (registered === here) return `${basename(dirname(registered))}/${name}`
    }
    return undefined
  } catch {
    return undefined
  }
}

const asList = (value: unknown, all: readonly number[]): readonly number[] =>
  typeof value === 'number' ? [value] : Array.isArray(value) ? value.filter((v) => typeof v === 'number') : all

/** The longest gap, in seconds, between runs the cadence schedules; undefined when it states none. */
export const longestGapSeconds = (cadence: JobCadence | undefined): number | undefined => {
  if (!cadence) return undefined
  if (typeof cadence.interval === 'number' && cadence.interval > 0) return cadence.interval
  if (!Array.isArray(cadence.calendar) || cadence.calendar.length === 0) return undefined
  const slots = new Set<number>()
  for (const entry of cadence.calendar)
    for (const day of asList(entry.weekday, [0, 1, 2, 3, 4, 5, 6]))
      for (const hour of asList(entry.hour, [0]))
        for (const minute of asList(entry.minute, [0])) slots.add(day * 1440 + hour * 60 + minute)
  const sorted = [...slots].sort((a, b) => a - b)
  if (sorted.length === 0) return undefined
  let gap = sorted.length === 1 ? 7 * 1440 : 7 * 1440 - (sorted.at(-1) as number) + (sorted[0] as number)
  for (let i = 1; i < sorted.length; i++) gap = Math.max(gap, (sorted[i] as number) - (sorted[i - 1] as number))
  return gap * 60
}

const rowFrom = (value: unknown): JobRow => {
  const row = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
  const cadence =
    row.cadence && typeof row.cadence === 'object' && !Array.isArray(row.cadence) ? row.cadence : undefined
  return {
    ...(typeof row.runner === 'string' ? { runner: row.runner } : {}),
    ...(typeof row.owner === 'string' ? { owner: row.owner } : {}),
    ...(typeof row.enabled === 'boolean' ? { enabled: row.enabled } : {}),
    ...(typeof row.repository === 'string' ? { repository: row.repository } : {}),
    ...(cadence ? { cadence: cadence as JobCadence } : {})
  }
}

/**
 * Read the rendered jobs register (JOBS-READ-001 and 002): `{ schema, here, jobs: { <id>: { runner, ref, macs, owner,
 * enabled, cadence, repository? } } }`, unknown fields ignored. The path is `KI_JOBS_REGISTER` when set, otherwise
 * `~/.config/rig/jobs.json`. Undefined means there is no register to read here (not found, unreadable, or a `schema`
 * newer than 1), which the items report and never fail.
 */
export const readJobsRegister = (
  env: Record<string, string | undefined> = process.env,
  home: string = homedir()
): RegisterSource => {
  const path = env.KI_JOBS_REGISTER?.trim() || join(home, DEFAULT_JOBS_REGISTER)
  if (!existsSync(path)) return { path }
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8')) as { schema?: unknown; jobs?: Record<string, unknown> }
    if (!parsed || typeof parsed.jobs !== 'object' || parsed.jobs === null || Array.isArray(parsed.jobs))
      return { path }
    if (typeof parsed.schema === 'number' && parsed.schema !== 1) return { path }
    return { path, register: new Map(Object.entries(parsed.jobs).map(([id, value]) => [id, rowFrom(value)])) }
  } catch {
    return { path }
  }
}

/**
 * Run `scheduled/status --last-run <id>` (JOBS-READ-003) and read its one JSON line. The command is `KI_JOBS_STATUS`
 * when set, otherwise `~/bin/scheduled/status`; it is pointed at the same register as the audit reads. Exit 65 is an
 * id the register does not hold; a missing command, any other failure or unreadable output is unavailable.
 */
export const readLastRun =
  (
    source: RegisterSource,
    env: Record<string, string | undefined> = process.env,
    home: string = homedir()
  ): LastRunReader =>
  (id) => {
    const command = env.KI_JOBS_STATUS?.trim() || join(home, DEFAULT_JOBS_STATUS)
    if (!existsSync(command)) return { kind: 'unavailable' }
    const result = spawnSync(command, ['--last-run', id], {
      encoding: 'utf8',
      timeout: 20_000,
      env: { ...env, SCHEDULED_JOBS_REGISTER: source.path }
    })
    if (result.status === 65) return { kind: 'unknown-id' }
    if (result.status !== 0) return { kind: 'unavailable' }
    try {
      const line = JSON.parse(result.stdout.trim().split('\n').at(-1) ?? '') as Record<string, unknown>
      if (typeof line.source !== 'string' || line.id !== id) return { kind: 'unavailable' }
      return {
        kind: 'run',
        source: line.source,
        at: typeof line.at === 'string' ? line.at : null,
        status: typeof line.status === 'string' ? line.status : null
      }
    } catch {
      return { kind: 'unavailable' }
    }
  }

const notChecked = (path: string): readonly AuditOutcome[] => [
  {
    status: 'INFO',
    message: `no readable jobs register at ${path} (set KI_JOBS_REGISTER to point at it), so the housekeeping is not checked here`
  }
]

export type HousekeepingInput = {
  /** The register ids under `[skills.ki-repo.housekeeping]`. */
  declared: readonly string[]
  /** The repository as the register names it, or undefined for a checkout the KI registry does not hold. */
  repository: string | undefined
  source: RegisterSource
  lastRun: LastRunReader
  now: Date
}

/** The register ids that are this repository's housekeeping: the declared ones and every row naming the repository. */
const jobIds = (input: HousekeepingInput): readonly string[] => {
  const ids = new Set(input.declared)
  if (input.repository)
    for (const [id, row] of input.source.register ?? []) if (row.repository === input.repository) ids.add(id)
  return [...ids]
}

/**
 * `HOUSE-1`: housekeeping and register rows agree. Every declared job has a row that names this repository, and
 * every row naming this repository is declared.
 */
export const housekeepingRowOutcomes = (input: HousekeepingInput): readonly AuditOutcome[] => {
  const { declared, repository, source } = input
  if (!source.register)
    return declared.length === 0
      ? [{ status: 'NOT_APPLICABLE', message: 'no housekeeping declared in [skills.ki-repo.housekeeping]' }]
      : notChecked(source.path)
  const register = source.register
  const outcomes: AuditOutcome[] = []
  for (const id of declared) {
    const row = register.get(id)
    if (!row)
      outcomes.push({
        status: 'VIOLATION',
        message: `declared housekeeping job ${id} has no row in the jobs register; add one naming its owner, home and repository, or remove it from [skills.ki-repo.housekeeping]`,
        subject: id
      })
    else if (repository && row.repository !== repository)
      outcomes.push({
        status: 'VIOLATION',
        message: row.repository
          ? `declared housekeeping job ${id} has a register row naming ${row.repository}, not ${repository}; correct the row's repository or the declaration`
          : `declared housekeeping job ${id} has a register row that names no repository; set its repository to ${repository}`,
        subject: id
      })
  }
  if (repository)
    for (const [id, row] of register)
      if (row.repository === repository && !declared.includes(id))
        outcomes.push({
          status: 'VIOLATION',
          message: `register row ${id} names ${repository} but the repository does not declare it; add it to [skills.ki-repo.housekeeping]`,
          subject: id
        })
  if (outcomes.length > 0) return outcomes
  if (declared.length === 0)
    return [
      { status: 'NOT_APPLICABLE', message: 'no housekeeping declared, and no register row names this repository' }
    ]
  return [
    {
      status: 'PASS',
      message: repository
        ? 'declared housekeeping and the register rows naming this repository agree'
        : "every declared housekeeping job has a row in the jobs register (the checkout is not in the KI registry, so the rows' repository is not compared)"
    }
  ]
}

const ageOutcome = (id: string, row: JobRow, at: string, now: Date): AuditOutcome | undefined => {
  const gap = longestGapSeconds(row.cadence)
  const ran = Date.parse(at)
  if (gap === undefined || Number.isNaN(ran)) return undefined
  const ageSeconds = (now.getTime() - ran) / 1000
  if (ageSeconds <= gap * STALE_GAPS) return undefined
  return {
    status: 'VIOLATION',
    message: `housekeeping job ${id} last ran at ${at}, more than ${STALE_GAPS} of its scheduled intervals ago, so it looks stale`,
    subject: id
  }
}

/**
 * `HOUSE-2`: each housekeeping job's row is enabled and names an owner, and its last run (`scheduled/status
 * --last-run`) exists, did not fail and is not stale. A last run that cannot be read here is information.
 */
export const housekeepingRunsOutcomes = (input: HousekeepingInput): readonly AuditOutcome[] => {
  const { source } = input
  const ids = jobIds(input)
  if (ids.length === 0)
    return [{ status: 'NOT_APPLICABLE', message: 'no housekeeping declared in [skills.ki-repo.housekeeping]' }]
  if (!source.register) return notChecked(source.path)
  const outcomes: AuditOutcome[] = []
  for (const id of ids) {
    const row = source.register.get(id)
    if (!row) continue // HOUSE-1 reports the missing row
    if (row.enabled === false)
      outcomes.push({
        status: 'VIOLATION',
        message: `housekeeping job ${id} is disabled in the jobs register, so it does not run; enable it or remove it from [skills.ki-repo.housekeeping]`,
        subject: id
      })
    if (UNNAMED_OWNERS.has((row.owner ?? '').trim().toLowerCase()))
      outcomes.push({
        status: 'VIOLATION',
        message: `housekeeping job ${id} names no owner in the jobs register, so its failures have nowhere to go; name the repository's owning bot`,
        subject: id
      })
    if (row.enabled === false) continue
    const last = input.lastRun(id)
    if (last.kind !== 'run') {
      outcomes.push({
        status: 'INFO',
        message: `the last run of housekeeping job ${id} cannot be read here (scheduled/status --last-run is ${last.kind === 'unknown-id' ? 'not answering for this id' : 'unavailable'}), so it is not checked`,
        subject: id
      })
    } else if (last.source === 'none' && row.runner !== 'rig-job' && last.at === null) {
      outcomes.push({
        status: 'INFO',
        message: `no run of housekeeping job ${id} can be read here (its ${row.runner ?? 'runner'} keeps no record this machine reads), so it is not checked`,
        subject: id
      })
    } else if (last.at === null) {
      outcomes.push({
        status: 'VIOLATION',
        message: `housekeeping job ${id} has never run; check that its runner schedules it`,
        subject: id
      })
    } else if (last.status && FAILED_STATUSES.has(last.status.toLowerCase())) {
      outcomes.push({
        status: 'VIOLATION',
        message: `housekeeping job ${id} last ran at ${last.at} and ${last.status}; its owner needs to look at it`,
        subject: id
      })
    } else {
      const stale = ageOutcome(id, row, last.at, input.now)
      if (stale) outcomes.push(stale)
    }
  }
  const problems = outcomes.filter((o) => o.status === 'VIOLATION')
  if (problems.length > 0 || outcomes.some((o) => o.status === 'INFO')) return outcomes
  return [{ status: 'PASS', message: 'every housekeeping job is enabled, names an owner and has run without failing' }]
}
