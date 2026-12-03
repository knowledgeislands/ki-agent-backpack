import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type DeclarationResult, readDeclaration, type TargetDeclaration } from '../../calendars/declaration.ts'
import { type Build, buildTarget, privateSetsIn, readSources, type SourceRead } from '../../calendars/handoff.ts'
import type {
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'

/** One target's evidence: what the declaration would build for it now, and what is committed at its output. */
export type TargetEvidence = {
  readonly target: TargetDeclaration
  readonly privateSets: readonly string[]
  readonly build: Build
  /** The committed hand-off, or `null` when its output is not a file. */
  readonly committed: string | null
}

export type CalendarsContext = {
  readonly rubric: RubricPublicationContext
  readonly declaration: DeclarationResult
  readonly reads: readonly SourceRead[]
  readonly targets: readonly TargetEvidence[]
  /** Requests each stale or missing hand-off's regeneration. */
  readonly conformHandoffs: () => void
}

const readCommitted = (path: string): string | null => {
  try {
    const state = lstatSync(path)
    return state.isFile() && !state.isSymbolicLink() ? readFileSync(path, 'utf8') : null
  } catch {
    return null
  }
}

/** Gather the declaration, every source read and every target's build once; the criteria only read them. */
export const inspectCalendars = (repository: string, configuration: Readonly<Record<string, unknown>>) => {
  const declaration = readDeclaration(configuration)
  if (declaration.state !== 'valid') return { declaration, reads: [], targets: [] }
  const reads = readSources(repository, declaration.declaration)
  const targets = declaration.declaration.targets.map((target) => ({
    target,
    privateSets: privateSetsIn(declaration.declaration, target),
    build: buildTarget(declaration.declaration, reads, target),
    committed: readCommitted(join(repository, target.output))
  }))
  return { declaration, reads, targets }
}

/** The writes that bring each built target's committed hand-off up to date. */
export const planHandoffs = (targets: readonly TargetEvidence[]): readonly ConformWrite[] =>
  targets.flatMap(({ target, build, committed }) =>
    build.ok && build.content !== committed
      ? [{ path: target.output, content: build.content, ...(committed === null ? { create: true } : {}) }]
      : []
  )

export const createCalendarsSession = ({
  publication,
  repository,
  configuration
}: RubricContextOptions): RubricSession<CalendarsContext> => {
  const evidence = inspectCalendars(repository, configuration)
  let planned: readonly ConformWrite[] = []
  const context: CalendarsContext = {
    rubric: { publication },
    ...evidence,
    conformHandoffs: () => {
      planned = planHandoffs(evidence.targets)
    }
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['CONFIG', 'CAL'], context: () => context }
    ],
    proposal: () => ({ writes: planned })
  }
}
