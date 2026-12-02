import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type {
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { type CatalogueEvidence, inspectCatalogue, planCatalogueConform } from './catalogue.ts'

const CONFIGURATION = '.ki.toml'
const TABLE = '[skills.ki-design]'
const TABLE_HEADER = /^\[skills\.ki-design\][ \t]*(#.*)?$/m
export const STRICT_LINE = 'strict = true'

/**
 * The `strict` switch under `[skills.ki-design]`: DESIGN-7 to DESIGN-11 warn while it is off and fail once it is
 * `true`. Conform sets it when a repository passes them; an owner's explicit `false` is left alone.
 */
export type StrictSwitch = {
  readonly on: boolean
  /** Whether the key is present at all; conform sets only an absent switch. */
  readonly set: boolean
  readonly problem?: string
}

export const readStrict = (configuration: Readonly<Record<string, unknown>>): StrictSwitch => {
  const value = configuration.strict
  if (value === undefined) return { on: false, set: false }
  if (typeof value !== 'boolean')
    return { on: false, set: true, problem: '`strict` under `[skills.ki-design]` must be true or false' }
  return { on: value, set: true }
}

/** The `.ki.toml` write that turns the switch on: into the existing table, or a new table at the end. */
export const strictWrite = (repository: string): ConformWrite => {
  const path = join(repository, CONFIGURATION)
  if (!existsSync(path)) return { path: CONFIGURATION, content: `${TABLE}\n${STRICT_LINE}\n`, create: true }
  const source = readFileSync(path, 'utf8')
  const header = TABLE_HEADER.exec(source)
  if (!header) {
    const before = source.trim() ? source.replace(/\n*$/, '\n\n') : ''
    return { path: CONFIGURATION, content: `${before}${TABLE}\n${STRICT_LINE}\n` }
  }
  const end = header.index + header[0].length
  return { path: CONFIGURATION, content: `${source.slice(0, end)}\n${STRICT_LINE}${source.slice(end)}` }
}

/**
 * The design rubric reads its rubric publication and each design folder's page and sidecar; the rest of design work
 * is reviewed by judgment.
 */
export type DesignContext = {
  readonly rubric: RubricPublicationContext
  readonly catalogue: CatalogueEvidence
  readonly strict: StrictSwitch
  /**
   * Requests the structural repair of the design folders, a missing sidecar or page, and, when the repository
   * already passes DESIGN-7 to DESIGN-11, turns the `strict` switch on.
   */
  readonly conformCatalogue: (passes: boolean) => void
}

export const createDesignSession = ({
  publication,
  repository,
  configuration
}: RubricContextOptions): RubricSession<DesignContext> => {
  const catalogue = inspectCatalogue(repository)
  const strict = readStrict(configuration)
  let planned: readonly ConformWrite[] = []
  const context: DesignContext = {
    rubric: { publication },
    catalogue,
    strict,
    conformCatalogue: (passes) => {
      planned = [...planCatalogueConform(catalogue), ...(passes && !strict.set ? [strictWrite(repository)] : [])]
    }
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['DESIGN'], context: () => context }
    ],
    proposal: () => ({ writes: planned })
  }
}
