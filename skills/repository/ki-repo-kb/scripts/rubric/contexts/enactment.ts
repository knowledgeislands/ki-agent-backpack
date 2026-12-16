/**
 * The one Enactment gate's anchor in a Knowledge Base. The gate is required once the base holds roadmap records, which
 * sit in `docs/roadmap/items/` under `ki-work-roadmap`.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { AuditOutcome, ViolationLevel } from '../../shared/rubric.ts'
import { exactFile } from './layout.ts'

const ROADMAP_ITEMS = 'docs/roadmap/items'

export type EnactmentEvidence = {
  level: 'FAIL' | 'WARN' | 'INFO' | 'NOT_APPLICABLE' | 'PASS'
  message: string
  subject?: string
}

export type EnactmentRubricContext = {
  anchor: readonly EnactmentEvidence[]
}

export const auditEvidence = (
  evidence: readonly EnactmentEvidence[],
  defaultLevel: ViolationLevel,
  overrideLevels?: readonly ViolationLevel[]
): readonly AuditOutcome[] =>
  evidence.map((finding): AuditOutcome => {
    if (finding.level === 'FAIL' || finding.level === 'WARN') {
      const level = finding.level
      return {
        status: 'VIOLATION',
        message: finding.message,
        ...(finding.subject ? { subject: finding.subject } : {}),
        ...(level !== defaultLevel && overrideLevels?.includes(level) ? { level } : {})
      }
    }
    return {
      status: finding.level,
      message: finding.message,
      ...(finding.subject ? { subject: finding.subject } : {})
    }
  })

const directory = (path: string): boolean => existsSync(path) && lstatSync(path).isDirectory()

/** The Enactment gate's anchor for one base. */
export const enactmentEvidence = (repository: string): EnactmentRubricContext => {
  const root = resolve(repository)
  if (!directory(root)) return { anchor: [{ level: 'FAIL', message: 'Target is not a directory.', subject: root }] }
  const items = join(root, ROADMAP_ITEMS)
  const hasRoadmapRecords =
    directory(items) &&
    readdirSync(items, { withFileTypes: true }).some((entry) => entry.isFile() && entry.name.endsWith('.md'))
  // Each anchor is read in its exact case from the root's listing, so a case-insensitive file system agrees with Git.
  const anchorFiles = ['CLAUDE.md', 'AGENTS.md'].filter((name) => exactFile(root, name))
  const anchored = anchorFiles.some((name) => {
    const content = readFileSync(join(root, name), 'utf8')
    return /Enactment[ -]Process|docs\/roadmap/i.test(content) && /Roadmap|canonical/i.test(content)
  })
  return {
    anchor: [
      {
        level: !hasRoadmapRecords ? 'NOT_APPLICABLE' : anchored ? 'PASS' : 'WARN',
        message: !hasRoadmapRecords
          ? 'No roadmap records yet; the gate is not required.'
          : anchored
            ? 'Enactment gate is anchored.'
            : 'Enactment gate is not anchored in root CLAUDE.md or AGENTS.md; anchor it to route canonical changes through ki-work.',
        ...(anchorFiles.length ? { subject: anchorFiles.join(', ') } : {})
      }
    ]
  }
}
