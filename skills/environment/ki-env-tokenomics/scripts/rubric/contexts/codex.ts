import { existsSync, lstatSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'
import { CODEX_RUNTIMES, type RuntimeDeclaration, undeclaredRuntime } from './runtimes.ts'

const physical = (path: string): boolean => existsSync(path) && !lstatSync(path).isSymbolicLink()
const result = (status: AuditOutcome['status'], message: string, subject?: string): AuditOutcome => ({
  status,
  message,
  ...(subject ? { subject } : {})
})
const toml = (root: string, path: string, label: string): AuditOutcome => {
  if (!physical(path) || !lstatSync(path).isFile())
    return result('NOT_APPLICABLE', `${label} is absent or non-physical.`, relative(root, path))
  try {
    const value = Bun.TOML.parse(readFileSync(path, 'utf8'))
    return value && typeof value === 'object' && !Array.isArray(value)
      ? result(
          'PASS',
          `${label} is a directly observed parseable source; values are not reported.`,
          relative(root, path)
        )
      : result('VIOLATION', `${label} must contain a TOML table.`, relative(root, path))
  } catch {
    return result('VIOLATION', `${label} is malformed.`, relative(root, path))
  }
}
const directory = (root: string, path: string, label: string): AuditOutcome => {
  if (!physical(path) || !lstatSync(path).isDirectory())
    return result('NOT_APPLICABLE', `${label} is absent or non-physical.`, relative(root, path))
  const count = readdirSync(path, { withFileTypes: true }).filter((entry) => !entry.isSymbolicLink()).length
  return result('PASS', `Observed ${count} physical entry(s) in ${label}.`, relative(root, path))
}
/** Codex stops adding project instruction files at `project_doc_max_bytes`, 32 KiB by default (sources.md). */
export const PROJECT_DOC_MAX_BYTES = 32 * 1024
const instructionFiles = (root: string): { surfaces: AuditOutcome[]; cap: AuditOutcome[] } => {
  const surfaces: AuditOutcome[] = []
  const cap: AuditOutcome[] = []
  let total = 0
  let loaded = false
  for (const name of ['AGENTS.override.md', 'AGENTS.md']) {
    const path = join(root, name)
    if (!physical(path) || !lstatSync(path).isFile()) {
      surfaces.push(result('NOT_APPLICABLE', `Selected repository ${name} is absent or non-physical.`, name))
      continue
    }
    // An override file replaces AGENTS.md in its directory, so only the first present file counts toward the cap.
    const counted = !loaded
    if (counted) total += statSync(path).size
    loaded = true
    surfaces.push(result('PASS', `Selected repository ${name} is a directly observed physical source.`, name))
    if (counted && total > PROJECT_DOC_MAX_BYTES)
      cap.push(
        result(
          'VIOLATION',
          `Instruction files total ${total} bytes, over Codex's ${PROJECT_DOC_MAX_BYTES}-byte project-doc cap; the excess is not loaded.`,
          name
        )
      )
  }
  return { surfaces, cap }
}
export type CodexEvidenceContext = {
  /** The not-applicable outcome where neither `supported_runtimes` nor `chatgpt_evidence` selects this runtime. */
  readonly notApplicable: readonly AuditOutcome[] | null
  readonly surfaces: readonly AuditOutcome[]
  readonly cap: readonly AuditOutcome[]
  readonly unavailable: readonly AuditOutcome[]
}
/** The `chatgpt` runtime reference's evidence from the selected repository only. */
export const codexContext = (
  repository: string,
  runtimes: RuntimeDeclaration,
  optedIn = false
): CodexEvidenceContext => {
  const repo = resolve(repository)
  const docs = instructionFiles(repo)
  return {
    notApplicable: undeclaredRuntime(runtimes, CODEX_RUNTIMES, 'Codex', optedIn),
    surfaces: [
      toml(repo, join(repo, '.codex', 'config.toml'), 'Trusted project Codex configuration'),
      directory(repo, join(repo, '.codex', 'agents'), 'Project custom-agent source directory'),
      directory(repo, join(repo, '.agents', 'skills'), 'Repository agent-skills directory'),
      ...docs.surfaces
    ],
    cap: docs.cap,
    unavailable: [
      'Effective model and profile',
      'Loaded instruction hierarchy',
      'Active MCP tools and server instructions',
      'Trust and permission state',
      'Memory use',
      'Transcript and compaction state',
      'Billing and tool-schema token metrics'
    ].map((fact) => result('NOT_APPLICABLE', `${fact} are unavailable without separately authorised session evidence.`))
  }
}
