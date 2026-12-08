import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'

/** Where the rendered jobs register sits by default: the chezmoi `.chezmoidata/jobs.yaml`, rendered as JSON. */
export const DEFAULT_JOBS_REGISTER = join('.config', 'rig', 'jobs.json')
/** An owner the register carries as found while its owners settle it; it names nobody. */
const UNNAMED_OWNERS = new Set(['', 'not named', 'none', 'unknown', 'tbc'])

/** One register row as `HOUSE-2` reads it. */
export type JobRow = { owner?: string; enabled?: boolean }
export type JobsRegister = ReadonlyMap<string, JobRow>

/** The `jobs` list of `[skills.ki-repo.housekeeping]`: the register ids of the repository's declared housekeeping. */
export const parseHousekeepingJobs = (table: unknown): readonly string[] => {
  if (!table || typeof table !== 'object' || Array.isArray(table)) return []
  const jobs = (table as Record<string, unknown>).jobs
  if (!Array.isArray(jobs)) return []
  return jobs.filter((entry): entry is string => typeof entry === 'string' && entry.trim() !== '').map((e) => e.trim())
}

/**
 * Read the rendered jobs register: `{ jobs: { <id>: { owner, enabled, ... } } }`. The path is `KI_JOBS_REGISTER`
 * when set, otherwise `~/.config/rig/jobs.json`. Undefined means there is no register to read here (not found or
 * unreadable), which the items report and never fail.
 */
export const readJobsRegister = (
  env: Record<string, string | undefined> = process.env,
  home: string = homedir()
): { path: string; register?: JobsRegister } => {
  const path = env.KI_JOBS_REGISTER?.trim() || join(home, DEFAULT_JOBS_REGISTER)
  if (!existsSync(path)) return { path }
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8')) as { jobs?: Record<string, unknown> }
    if (!parsed || typeof parsed.jobs !== 'object' || parsed.jobs === null || Array.isArray(parsed.jobs))
      return { path }
    const rows = new Map<string, JobRow>()
    for (const [id, value] of Object.entries(parsed.jobs)) {
      const row = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
      rows.set(id, {
        ...(typeof row.owner === 'string' ? { owner: row.owner } : {}),
        ...(typeof row.enabled === 'boolean' ? { enabled: row.enabled } : {})
      })
    }
    return { path, register: rows }
  } catch {
    return { path }
  }
}

const notChecked = (path: string): readonly AuditOutcome[] => [
  {
    status: 'INFO',
    message: `no readable jobs register at ${path} (set KI_JOBS_REGISTER to point at it), so the declared housekeeping is not checked here`
  }
]

/** `HOUSE-1`: every declared housekeeping job has one row in the jobs register. */
export const housekeepingRowOutcomes = (
  declared: readonly string[],
  source: { path: string; register?: JobsRegister }
): readonly AuditOutcome[] => {
  if (declared.length === 0)
    return [{ status: 'NOT_APPLICABLE', message: 'no housekeeping declared in [skills.ki-repo.housekeeping]' }]
  if (!source.register) return notChecked(source.path)
  const register = source.register
  const missing = declared.filter((id) => !register.has(id))
  if (missing.length === 0)
    return [{ status: 'PASS', message: `every declared housekeeping job has a row in the jobs register` }]
  return missing.map((id) => ({
    status: 'VIOLATION' as const,
    message: `declared housekeeping job ${id} has no row in the jobs register; add one naming its owner and home, or remove it from [skills.ki-repo.housekeeping]`,
    subject: id
  }))
}

/** `HOUSE-2`: each declared job's row names an owner and is enabled, so the housekeeping runs and failures have an owner. */
export const housekeepingRunsOutcomes = (
  declared: readonly string[],
  source: { path: string; register?: JobsRegister }
): readonly AuditOutcome[] => {
  if (declared.length === 0)
    return [{ status: 'NOT_APPLICABLE', message: 'no housekeeping declared in [skills.ki-repo.housekeeping]' }]
  if (!source.register) return notChecked(source.path)
  const outcomes: AuditOutcome[] = []
  for (const id of declared) {
    const row = source.register.get(id)
    if (!row) continue // HOUSE-1 reports the missing row
    if (row.enabled === false)
      outcomes.push({
        status: 'VIOLATION',
        message: `declared housekeeping job ${id} is disabled in the jobs register, so it does not run; enable it or remove it from [skills.ki-repo.housekeeping]`,
        subject: id
      })
    if (UNNAMED_OWNERS.has((row.owner ?? '').trim().toLowerCase()))
      outcomes.push({
        status: 'VIOLATION',
        message: `declared housekeeping job ${id} names no owner in the jobs register, so its failures have nowhere to go; name the repository's owning bot`,
        subject: id
      })
  }
  return outcomes.length > 0
    ? outcomes
    : [{ status: 'PASS', message: 'every declared housekeeping job is enabled and names an owner' }]
}
