import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { AuditOutcome, RubricContextOptions, RubricSession } from '../../shared/rubric.ts'
import type { ChangeManagementRubricContext } from '../types.ts'
import {
  activated,
  closeOutEvidence,
  ideaStageEvidence,
  noteFieldEvidence,
  type ProjectEvidence,
  plannedEvidence,
  registryFolderEvidence,
  upwardEvidence
} from './closeout.ts'

const TABLE = 'ki-work'
type AdapterDefinition = { readonly skill: string }
type Adapter = 'roadmap' | 'linear'
/** The one local `roadmap` adapter serves both shapes, its records in `docs/roadmap/items/`; `linear` is remote. */
const ADAPTERS: Readonly<Record<Adapter, AdapterDefinition>> = {
  roadmap: { skill: 'ki-work-roadmap' },
  linear: { skill: 'ki-work-linear' }
}
/** The Knowledge Base adapter that gave way to `roadmap`: warned on, never resolved. */
const OLD_ADAPTER = 'kb-streams'
const TOML = (globalThis as unknown as { Bun: { TOML: { parse(text: string): unknown } } }).Bun.TOML

const tableAt = (skills: Record<string, unknown> | undefined, name: string): Record<string, unknown> | undefined => {
  const table = skills?.[name]
  return typeof table === 'object' && table !== null && !Array.isArray(table)
    ? (table as Record<string, unknown>)
    : undefined
}
const isAdapter = (value: unknown): value is Adapter => typeof value === 'string' && Object.hasOwn(ADAPTERS, value)

const auditOutcomes = (evidence: readonly ProjectEvidence[]): readonly AuditOutcome[] =>
  evidence.map(
    ({ level, message, subject }): AuditOutcome => ({
      status: level === 'FAIL' || level === 'WARN' ? 'VIOLATION' : level,
      message,
      ...(subject ? { subject } : {})
    })
  )

export const createChangeManagementSession = (
  { repository }: RubricContextOptions,
  environment: NodeJS.ProcessEnv = process.env
): RubricSession<ChangeManagementRubricContext> => {
  const root = resolve(repository)
  const config = join(root, '.ki.toml')
  let outcomes: AuditOutcome[]

  if (!existsSync(config)) {
    outcomes = [
      { status: 'NOT_APPLICABLE', message: 'No KI repository configuration is present.', subject: '.ki.toml' }
    ]
  } else {
    try {
      const parsed = TOML.parse(readFileSync(config, 'utf8')) as Record<string, unknown>
      const parsedSkills = tableAt(parsed, 'skills')
      const table = tableAt(parsedSkills, TABLE)
      if (!table) {
        outcomes = [{ status: 'VIOLATION', message: '[skills.ki-work] must declare an adapter.', subject: '.ki.toml' }]
      } else {
        const adapter = table.adapter
        const unknown = Object.keys(table).filter((key) => key !== 'adapter')
        const definition = isAdapter(adapter) ? ADAPTERS[adapter] : undefined
        const declaredType = tableAt(parsedSkills, 'ki-repo')?.repo_type
        const violations: AuditOutcome[] = [
          ...(declaredType !== 'project' && declaredType !== 'kb'
            ? [
                {
                  status: 'VIOLATION' as const,
                  message: 'Invalid repository kind: ki-repo requires an explicit repo_type of project or kb.',
                  subject: '.ki.toml'
                }
              ]
            : []),
          ...(unknown.length
            ? [
                {
                  status: 'VIOLATION' as const,
                  message: `Unrecognised change-management configuration key: ${unknown.join(', ')}.`,
                  subject: '.ki.toml'
                }
              ]
            : []),
          ...(adapter === OLD_ADAPTER
            ? [
                {
                  status: 'VIOLATION' as const,
                  level: 'WARN' as const,
                  message:
                    'adapter kb-streams is the old form: a Knowledge Base selects the one roadmap adapter, its records in docs/roadmap/items/.',
                  subject: '.ki.toml'
                }
              ]
            : !definition
              ? [
                  {
                    status: 'VIOLATION' as const,
                    message: 'adapter must be one of: roadmap, linear.',
                    subject: '.ki.toml'
                  }
                ]
              : []),
          ...(definition && !tableAt(parsedSkills, definition.skill)
            ? [
                {
                  status: 'VIOLATION' as const,
                  message: `Selected ${adapter} adapter requires a declared [skills.${definition.skill}] table.`,
                  subject: '.ki.toml'
                }
              ]
            : [])
        ]
        outcomes =
          violations.length > 0
            ? violations
            : [
                {
                  status: 'PASS',
                  message: `Change management selects ${adapter}, resolved to ${definition?.skill}.`,
                  subject: '.ki.toml'
                }
              ]
      }
    } catch {
      outcomes = [{ status: 'VIOLATION', message: 'Cannot parse .ki.toml.', subject: '.ki.toml' }]
    }
  }

  // A Capital's Project registry, in docs/roadmap/projects/ and themes/, gets its registry checks here.
  const roadmap = join(root, 'docs', 'roadmap')
  const planned = plannedEvidence(root, roadmap, environment)
  const writes: { path: string; content: string }[] = []
  // Each `planned` Project named by an open adopted record is moved to active, its note's lifecycle line alone rewritten.
  const activate = (): void => {
    for (const { level, subject } of planned) {
      if (level !== 'WARN' || !subject || writes.some((write) => write.path === subject)) continue
      const content = activated(readFileSync(join(root, subject), 'utf8'))
      if (content) writes.push({ path: subject, content })
    }
  }
  const context: ChangeManagementRubricContext = {
    selection: { outcomes },
    projects: {
      closeOut: auditOutcomes(closeOutEvidence(root, roadmap, environment)),
      ideaStage: auditOutcomes(ideaStageEvidence(root, roadmap, environment)),
      planned: auditOutcomes(planned),
      noteFields: auditOutcomes(noteFieldEvidence(root, roadmap)),
      upward: auditOutcomes(upwardEvidence(root, roadmap)),
      folders: auditOutcomes(registryFolderEvidence(root, roadmap)),
      activate
    }
  }
  return {
    subjects: [{ families: ['SELECT', 'PROJ'], context: () => context }],
    proposal: () => ({ writes })
  }
}
