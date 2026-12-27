import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isHeld, readHeldPaths } from '../../shared/held-paths.ts'
import type {
  AuditOutcome,
  ConformCommand,
  ConformWrite,
  RepositorySkillActivation,
  RubricContextOptions,
  RubricEmitter,
  RubricPublicationContext,
  RubricSession,
  ViolationLevel
} from '../../shared/rubric.ts'
import {
  collectAuditFindings,
  declaresRootTable,
  KI_CONFIGURATION_HEADER,
  KNOWN_RUNTIMES,
  parseHousekeepingJobsFromText,
  parseRepositoryConfiguration,
  parseSupportedRuntimes,
  parseWorkingAreaKeepFromText,
  type RepoAuditCollection,
  type RepoEvidenceFinding,
  type RepositoryConfiguration,
  requiredRuntimeSkills,
  runtimeSkillIgnoreRules
} from './audit.ts'
import { inspectGitignore, managedGitignoreBlocks } from './gitignore.ts'
import { type HooksRubricContext, hookEvidence } from './hooks.ts'
import {
  housekeepingRowOutcomes,
  housekeepingRunsOutcomes,
  readJobsRegister,
  readLastRun,
  repositoryIdentity
} from './housekeeping.ts'
import { declareCapital, territoryEvidence } from './territory.ts'
import { inboundCurrentOutcomes, nestedWorkingCopyOutcomes, outboundAwaitingOutcomes } from './working-areas.ts'

const KI_REPO_TABLE = 'ki-repo'
const KI_AUTHORING_TABLE = 'ki-authoring'
const KI_REPO_DEFAULT = `[skills.${KI_REPO_TABLE}]
repo_type = "project"
primary_shape = "ki-repo-project"
# Required — exact README.md H1
title = ""
# Required — canonical HTTPS GitHub URL of this repository's territory Capital (a Capital names itself)
capital = ""
# Required — exact GitHub and package.json description where present
description = ""
# "public" | "private" — must match the repo's actual GitHub visibility
visibility = "private"
# SPDX id the LICENSE, package.json, and GitHub must match; default MIT. Use "UNLICENSED" for proprietary. Select with https://choosealicense.com/ and validate identifiers at https://spdx.org/licenses/.
license = "MIT"
# Required agent-runtime support surface
supported_runtimes = [
  "claude-code",
  "claude-desktop",
  "chatgpt-codex",
]

# Per-repo check overrides — true = enforce, false = don't. Omit any check to take
# the org default; a repo that fully conforms needs nothing here.
# [skills.${KI_REPO_TABLE}.checks]
# branch-protection = true   # default off — protect \`main\` on this repo
# wiki = false               # default on  — allow this repo's Wiki
`

const KI_AUTHORING_DEFAULT = `# The authoring standard (Markdown/TOML house style) is baseline — every KI repo is
# governed by it. Declared explicitly, not assumed; its presence is the compliance marker.
[skills.${KI_AUTHORING_TABLE}]
`

const runtimeRules = (config: string): string[] | undefined => {
  const parsed = parseSupportedRuntimes(config)
  if (parsed.issue || parsed.runtimes.some((runtime) => !KNOWN_RUNTIMES.includes(runtime))) return undefined
  return runtimeSkillIgnoreRules(parsed.runtimes)
}

const GITHUB_CODES = new Set([
  'FILES-1',
  'FILES-2',
  'FILES-3',
  'FILES-4',
  'FILES-5',
  'FILES-6',
  'FILES-7',
  'FILES-8',
  'FILES-9',
  'FILES-10',
  'GH-1',
  'GH-2',
  'GH-3',
  'PKG-1',
  'MERGE-1',
  'TOGGLE-1',
  'VIS-1',
  'TOPICS-1',
  'BP-1',
  'DEP-1',
  'SEC-1',
  'ACT-1',
  'CHECKS-1',
  'COV-1',
  'STRUCT-1',
  'STRUCT-2',
  'STRUCT-3',
  'STRUCT-4'
])

export type EvidenceRubricContext = {
  evidence: readonly RepoEvidenceFinding[]
}

export type ChecksRubricContext = EvidenceRubricContext & {
  /** CHECKS-2: unknown keys in the owned `[skills.ki-repo]` table. */
  keys: readonly RepoEvidenceFinding[]
}

export type FilesRubricContext = {
  files1: readonly RepoEvidenceFinding[]
  files2: readonly RepoEvidenceFinding[]
  files3: readonly RepoEvidenceFinding[]
  files4: readonly RepoEvidenceFinding[]
  files5: readonly RepoEvidenceFinding[]
  files6: readonly RepoEvidenceFinding[]
  files7: readonly RepoEvidenceFinding[]
  files8: readonly RepoEvidenceFinding[]
  files9: readonly RepoEvidenceFinding[]
  files10: readonly RepoEvidenceFinding[]
  ensureManagedGitignore?: () => void
  removeLegacyKiOutput?: () => void
  ensureRepoConfiguration?: () => void
  ensureAuthoringConfiguration?: () => void
  ensureConfigurationHeader?: () => void
}

export type GhRubricContext = {
  gh1: readonly RepoEvidenceFinding[]
  gh2: readonly RepoEvidenceFinding[]
  gh3: readonly RepoEvidenceFinding[]
}

export type StructureRubricContext = {
  structure1: readonly RepoEvidenceFinding[]
  structure2: readonly RepoEvidenceFinding[]
  structure3: readonly RepoEvidenceFinding[]
  structure4: readonly RepoEvidenceFinding[]
}

export type RuntimesRubricContext = {
  runtimes1: readonly RepoEvidenceFinding[]
  runtimes2: readonly RepoEvidenceFinding[]
  runtimes3: readonly RepoEvidenceFinding[]
  runtimes4: readonly RepoEvidenceFinding[]
  runtimes5: readonly RepoEvidenceFinding[]
  runtimes6: readonly RepoEvidenceFinding[]
  runtimes7: readonly RepoEvidenceFinding[]
  runtimes8: readonly RepoEvidenceFinding[]
  requestRuntimeSkills?: () => void
}

export type TerritoryRubricContext = {
  terr1: readonly AuditOutcome[]
  terr2: readonly AuditOutcome[]
  terr3: readonly AuditOutcome[]
  ensureCapital?: () => void
}

export type KindRubricContext = {
  kind1: readonly RepoEvidenceFinding[]
  kind2: readonly RepoEvidenceFinding[]
  kind3: readonly RepoEvidenceFinding[]
}

const PREVIOUS_WORKING_AREA_READMES = new Map([
  [
    '+/README.md',
    `# Incoming working area

\`+\` is this repository's top-level working area for temporary material received from another repository or external source that needs local triage.

For material prepared here to send elsewhere, use [the matching outbound working area](../-/README.md).

It is not a canonical roadmap, plan, decision record, or knowledge-base destination. Triage each item into its durable home, or remove it when it has no value to retain.
`
  ],
  [
    '-/README.md',
    `# Outgoing working area

\`-\` is this repository's top-level working area for temporary material prepared here for another repository or external recipient.

For material received here to triage, use [the matching inbound working area](../+/README.md).

It is not a canonical roadmap, plan, decision record, or knowledge-base destination. Remove each item after delivery or when it no longer has value to retain.
`
  ]
] as const)

const WORKING_AREA_READMES = [
  {
    path: '+/README.md',
    content: `# Incoming working area

\`+\` is this repository's top-level working area for temporary inputs to further repository work, whether received from elsewhere or created locally.

For produced outputs awaiting use or delivery, use [the matching outbound working area](../-/README.md).

Canonical work, decisions, and knowledge belong in their owning collections. Keep working material only while useful; route durable outcomes to their owners and follow each specialist subarea's retention rule before cleanup.
`
  },
  {
    path: '-/README.md',
    content: `# Outgoing working area

\`-\` is this repository's top-level working area for temporary produced outputs awaiting use or delivery.

For inputs to further repository work, use [the matching inbound working area](../+/README.md).

Canonical work, decisions, and knowledge belong in their owning collections. Keep outputs only while useful; preserve durable outcomes and follow each specialist subarea's delivery and retention rules before cleanup.
`
  }
] as const

const WORKING_AREA_DIRECTORIES = ['+', '-'] as const

export type DocumentationRubricContext = {
  docsPage: readonly AuditOutcome[]
}

export type WorkingAreasRubricContext = {
  workingAreas1: readonly AuditOutcome[]
  workingAreas2: readonly AuditOutcome[]
  workingAreas3: readonly AuditOutcome[]
  workingAreas4: readonly AuditOutcome[]
  workingAreas5: readonly AuditOutcome[]
  ensureWorkingAreaScaffold?: () => void
}

export type HousekeepingRubricContext = {
  house1: readonly AuditOutcome[]
  house2: readonly AuditOutcome[]
}

export type FolderRubricContext = {
  folder1: readonly AuditOutcome[]
  folder2: readonly AuditOutcome[]
}

export type RepoRubricContext = {
  rubric: RubricPublicationContext
  files: FilesRubricContext
  gh: GhRubricContext
  pkg: EvidenceRubricContext
  merge: EvidenceRubricContext
  toggle: EvidenceRubricContext
  visibility: EvidenceRubricContext
  topics: EvidenceRubricContext
  branchProtection: EvidenceRubricContext
  dependencies: EvidenceRubricContext
  secrets: EvidenceRubricContext
  actions: EvidenceRubricContext
  checks: ChecksRubricContext
  coverage: EvidenceRubricContext
  territory: TerritoryRubricContext
  structure: StructureRubricContext
  access: EvidenceRubricContext
  kind: KindRubricContext
  maturity: EvidenceRubricContext
  runtimes: RuntimesRubricContext
  descriptionFit: Record<string, never>
  overrides: Record<string, never>
  synchronisation: Record<string, never>
  workingAreas: WorkingAreasRubricContext
  housekeeping: HousekeepingRubricContext
  documentation: DocumentationRubricContext
  folders: FolderRubricContext
  hooks: HooksRubricContext
}

/**
 * A wholly held repository stands an outcome in for evidence it never read (see `heldRepositoryContext`), so an evidence
 * list may carry a ready outcome, which passes through unchanged.
 */
const isOutcome = (entry: RepoEvidenceFinding | AuditOutcome): entry is AuditOutcome => 'status' in entry

export const auditEvidence = (
  evidence: readonly (RepoEvidenceFinding | AuditOutcome)[],
  defaultLevel: ViolationLevel,
  overrideLevels?: readonly ViolationLevel[]
): readonly AuditOutcome[] =>
  evidence.map((finding): AuditOutcome => {
    if (isOutcome(finding)) return finding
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

const isSafeRegularFile = (path: string): boolean => {
  if (!existsSync(path)) return false
  const metadata = lstatSync(path)
  return metadata.isFile() && !metadata.isSymbolicLink()
}

const isSafeDirectory = (path: string): boolean => {
  if (!existsSync(path)) return false
  const metadata = lstatSync(path)
  return metadata.isDirectory() && !metadata.isSymbolicLink()
}

const pathState = (path: string): ReturnType<typeof lstatSync> | undefined => {
  try {
    return lstatSync(path)
  } catch {
    return undefined
  }
}

/** `docs/` opens on `_index.md` in either shape, like every folder below it; a `README.md` page is in an old position. */
export const docsPageOutcomes = (target: string): readonly AuditOutcome[] => {
  const docs = join(target, 'docs')
  if (!isSafeDirectory(docs))
    return [{ status: 'NOT_APPLICABLE', message: 'The repository has no docs/ folder.', subject: 'docs' }]
  const page = isSafeRegularFile(join(docs, '_index.md'))
  const readme = existsSync(join(docs, 'README.md'))
  if (readme)
    return [
      {
        status: 'VIOLATION',
        message: page
          ? 'A README.md sits beside docs/_index.md; a docs folder has _index.md alone.'
          : 'docs/README.md is in an old position: docs/ opens on _index.md, and the one-time migration renames it.',
        subject: 'docs/README.md'
      }
    ]
  return [
    page
      ? { status: 'PASS', message: 'docs/ opens on _index.md.', subject: 'docs/_index.md' }
      : {
          status: 'VIOLATION',
          message: 'docs/ has no folder page; add docs/_index.md, the folder page.',
          subject: 'docs/_index.md'
        }
  ]
}

const workingAreaOutcomes = (target: string): readonly AuditOutcome[] => {
  const outcomes: AuditOutcome[] = []
  for (const directory of WORKING_AREA_DIRECTORIES) {
    const path = join(target, directory)
    if (!isSafeDirectory(path)) {
      outcomes.push({
        status: 'VIOLATION',
        message: `required working-area directory ${directory}/ is absent or unsafe`,
        subject: directory
      })
    }
  }
  for (const readme of WORKING_AREA_READMES) {
    const path = join(target, readme.path)
    if (!isSafeRegularFile(path)) {
      outcomes.push({
        status: 'VIOLATION',
        message: `required working-area README ${readme.path} is absent or unsafe`,
        subject: readme.path
      })
    } else {
      const contents = readFileSync(path, 'utf8')
      if (contents === readme.content || contents === PREVIOUS_WORKING_AREA_READMES.get(readme.path)) continue
      outcomes.push({
        status: 'VIOLATION',
        message: `working-area README ${readme.path} differs from the canonical ki-repo orientation`,
        subject: readme.path
      })
    }
  }
  return outcomes.length > 0
    ? outcomes
    : [{ status: 'PASS', message: 'working-area scaffold is present and conformed' }]
}

/** No repository keeps a trades area: a `_TRADES/` or `trades/` folder directly in `+/` or `-/` warns. */
export const tradesAreaOutcomes = (target: string): readonly AuditOutcome[] => {
  const outcomes: AuditOutcome[] = []
  for (const directory of WORKING_AREA_DIRECTORIES) {
    const path = join(target, directory)
    if (!isSafeDirectory(path)) continue
    for (const entry of readdirSync(path, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)))
      if (entry.isDirectory() && (entry.name === '_TRADES' || entry.name === 'trades'))
        outcomes.push({
          status: 'VIOLATION',
          message: `${directory}/${entry.name}/ is a trades area, and no repository keeps one; the one-time migration parks its material in the estate Harbour, ki-cairn-harbour`,
          subject: `${directory}/${entry.name}`
        })
  }
  return outcomes.length > 0 ? outcomes : [{ status: 'PASS', message: 'no trades area in +/ or -/' }]
}

/** Folders whose names an outside tool fixes: Homebrew reads a tap's root `Formula/` and `Casks/`. */
const OUTSIDE_TOOL_FOLDERS = new Set(['Formula', 'Casks'])
/** Code source trees, whose folder case is a code convention: `apps/`, `packages/` and `src/` at the root. */
const CODE_TREE_ROOTS = ['apps', 'packages', 'src']
/** FOLDER-1 names at most this many folders, then counts the rest, so a large tree stays readable. */
const FOLDER_FINDING_LIMIT = 20

/** Every tracked file, from `git ls-files`; undefined without a Git checkout. */
export const trackedFiles = (target: string): readonly string[] | undefined => {
  try {
    return execFileSync('git', ['-C', target, 'ls-files', '-z'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 256 * 1024 * 1024
    })
      .split('\0')
      .filter(Boolean)
  } catch {
    return undefined
  }
}

/** Every folder that holds a tracked file, from `git ls-files`; undefined without a Git checkout. */
export const trackedFolders = (target: string): readonly string[] | undefined => {
  const files = trackedFiles(target)
  if (!files) return undefined
  const folders = new Set<string>()
  for (const file of files) {
    const segments = file.split('/').slice(0, -1)
    for (let depth = 1; depth <= segments.length; depth++) folders.add(segments.slice(0, depth).join('/'))
  }
  return [...folders].sort()
}

/**
 * The graph folders: every folder that holds a tracked `_graph.md`, at any depth and under any name, whose contents
 * no check reads, the repository root as `''` when it holds one, which makes the whole repository a graph; undefined
 * without a Git checkout.
 */
export const trackedGraphFolders = (target: string): readonly string[] | undefined => {
  let output: string
  try {
    output = execFileSync('git', ['-C', target, 'ls-files', '-z', '--', '_graph.md', '**/_graph.md'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 256 * 1024 * 1024
    })
  } catch {
    return undefined
  }
  return output
    .split('\0')
    .filter(Boolean)
    .map((file) => file.split('/').slice(0, -1).join('/'))
    .sort()
}

/**
 * The roots of the workspaces a root `package.json` declares, as `tools/*` gives `tools`: each is a code
 * source tree. A glob segment ends the root, and a declaration that cannot be read declares none.
 */
export const declaredWorkspaceRoots = (target: string): readonly string[] => {
  let manifest: unknown
  try {
    manifest = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'))
  } catch {
    return []
  }
  const declared =
    manifest && typeof manifest === 'object' && 'workspaces' in manifest ? manifest.workspaces : undefined
  const patterns = Array.isArray(declared)
    ? declared
    : declared && typeof declared === 'object' && 'packages' in declared && Array.isArray(declared.packages)
      ? declared.packages
      : []
  return patterns
    .filter((pattern): pattern is string => typeof pattern === 'string')
    .map((pattern) => {
      const segments = pattern.replace(/^\.\//u, '').split('/')
      const literal = segments.findIndex((segment) => /[*?[{!]/u.test(segment))
      return (literal === -1 ? segments : segments.slice(0, literal)).join('/').replace(/\/+$/u, '')
    })
    .filter((root) => root.length > 0 && root !== '.')
}

const insideTree = (path: string, root: string): boolean => path === root || path.startsWith(`${root}/`)

/**
 * A file naming a chat export: the `_chat.txt` of one, or a `WhatsApp Chat with ....txt`. Mirrors `ki repo
 * rename-files` (tools-ki `src/core/repository/rename-skips.ts`, `CHAT_EXPORT_FILE`), which a rubric cannot import;
 * keep the two identical.
 */
const CHAT_EXPORT_FILE = /^(?:_chat\.txt|WhatsApp Chat.*\.txt)$/iu
/** A file named as WhatsApp names an attachment, `IMG-20200101-WA0001.jpg`; mirrors `rename-files`' `WHATSAPP_ATTACHMENT`. */
const WHATSAPP_ATTACHMENT = /-WA\d{4}\./u

/** Files that mark a folder as something the repository owns, so a chat marker inside it does not make it received content. */
const OWNED_UNIT_MARKERS = new Set([
  '.ki.toml',
  '_graph.md',
  '_index.md',
  'agents.md',
  'claude.md',
  'package.json',
  'skill.md',
  'readme.md'
])

/** Reads a tracked file's text, or nothing when it cannot be read. */
type ReadTracked = (path: string) => string | undefined

/** The attachment names a chat text itself references: `<attached: NAME>` lines and `NAME (file attached)` lines. */
const referencedAttachments = (text: string): readonly string[] => [
  ...[...text.matchAll(/<attached:\s*([^>\n]+?)\s*>/gu)].flatMap((match) => (match[1] ? [match[1]] : [])),
  ...[...text.matchAll(/(?:^|\u200e|\s)([^\n\u200e]+?)\s*\(file attached\)/gu)].flatMap((match) =>
    match[1] ? [match[1].trim()] : []
  )
]

type ChatExportScope = { readonly folders: readonly string[]; readonly files: readonly string[] }

/**
 * The received content of each bounded chat export: a folder below the repository root holding a `_chat.txt` or a
 * `WhatsApp Chat*.txt`, or named `WhatsApp` (in any case) and holding a file named as a WhatsApp attachment. Only the export's
 * own content is exempt: the chat text, files named as WhatsApp names an attachment and files the chat text references.
 * An authored neighbour, a note beside the chat file or in a subfolder, is read as usual, and so is a subfolder holding one.
 * A chat file at the repository root marks no folder, and a folder whose tree holds a repository-owned unit (a README, a
 * `.ki.toml`, a `package.json`, a graph or index, an `AGENTS.md`, a `SKILL.md`) is not a received export. The file test is
 * the one `ki repo rename-files` applies, applied to bounded content only.
 */
const chatExportScope = (files: readonly string[] | undefined, read?: ReadTracked): ChatExportScope => {
  const all = files ?? []
  const units = new Set<string>()
  for (const file of all) {
    const name = basename(file)
    const folder = dirname(file).replace(/^\.$/u, '')
    if (folder === '') continue
    if (
      CHAT_EXPORT_FILE.test(name) ||
      (basename(folder).toLowerCase() === 'whatsapp' && WHATSAPP_ATTACHMENT.test(name))
    )
      units.add(folder)
  }
  const bounded = [...units].filter(
    (unit) => !all.some((file) => insideTree(file, unit) && OWNED_UNIT_MARKERS.has(basename(file).toLowerCase()))
  )
  const exemptFiles = new Set<string>()
  for (const unit of bounded) {
    const inside = all.filter((file) => insideTree(file, unit))
    const referenced = new Set<string>()
    for (const file of inside)
      if (CHAT_EXPORT_FILE.test(basename(file)))
        for (const name of referencedAttachments(read?.(file) ?? '')) referenced.add(name)
    for (const file of inside) {
      const name = basename(file)
      if (CHAT_EXPORT_FILE.test(name) || WHATSAPP_ATTACHMENT.test(name) || referenced.has(name)) exemptFiles.add(file)
    }
  }
  // A unit's own folder keeps the name it arrived under; a folder beneath it does only when everything in it is export content.
  const exemptFolders = new Set<string>(bounded)
  for (const unit of bounded)
    for (const file of all.filter((candidate) => candidate.startsWith(`${unit}/`))) {
      const segments = dirname(file).split('/')
      for (let depth = unit.split('/').length + 1; depth <= segments.length; depth++) {
        const folder = segments.slice(0, depth).join('/')
        if (
          all.filter((candidate) => candidate.startsWith(`${folder}/`)).every((candidate) => exemptFiles.has(candidate))
        )
          exemptFolders.add(folder)
      }
    }
  return { folders: [...exemptFolders].sort(), files: [...exemptFiles].sort() }
}

/** The folders FOLDER-1 leaves alone because they hold only a received chat export's content, as `chatExportScope` bounds it. */
export const chatExportFolders = (files: readonly string[] | undefined, read?: ReadTracked): readonly string[] =>
  chatExportScope(files, read).folders
/** The files FOLDER-2 leaves alone: a received chat export's own content, as `chatExportScope` bounds it. */
export const chatExportFiles = (files: readonly string[] | undefined, read?: ReadTracked): readonly string[] =>
  chatExportScope(files, read).files

/** Reads a tracked file of the checkout, bounded in size. */
const readTrackedFrom =
  (target: string): ReadTracked =>
  (path) => {
    try {
      const absolute = join(target, path)
      const state = lstatSync(absolute)
      return state.isFile() && !state.isSymbolicLink() && state.size <= 5_000_000
        ? readFileSync(absolute, 'utf8')
        : undefined
    } catch {
      return undefined
    }
  }
/** Whether a path is one the export scope names exactly. */
const insideChatExport = (path: string, exempt: string): boolean => path === exempt
/** The folders a root `_graph.md` leaves plain: the working areas and `docs/`, which is management, never knowledge. */
const ROOT_GRAPH_PLAIN = new Set(['+', '-', 'docs'])
/** A graph root of `''` is the repository root: a root `_graph.md` makes the whole repository a graph, bar its plain folders. */
const insideGraph = (path: string, root: string): boolean =>
  root === '' ? !ROOT_GRAPH_PLAIN.has(path.split('/')[0] ?? '') : insideTree(path, root)

const exemptFolder = (
  path: string,
  configuration: RepositoryConfiguration | undefined,
  workspaces: readonly string[],
  graphs: readonly string[] = [],
  chatExports: readonly string[] = []
): boolean => {
  const segments = path.split('/')
  const [top = ''] = segments
  if (segments.some((segment) => segment.startsWith('.'))) return true
  if (chatExports.some((root) => insideChatExport(path, root))) return true
  if ([...CODE_TREE_ROOTS, ...workspaces].some((root) => insideTree(path, root))) return true
  if (configuration?.primaryShape === 'ki-repo-dotfiles-chezmoi') return true
  if (graphs.some((root) => insideGraph(path, root))) return true
  if (receivedArea(segments) || RECORD_FOLDERS.some((root) => insideTree(path, root))) return true
  return segments.length === 1 && OUTSIDE_TOOL_FOLDERS.has(top)
}

/**
 * Folder names are lowercase, bar a base's zones and everything inside a graph folder, a folder carrying `_graph.md`.
 * Code source trees are skipped: their case is a code convention, and the one-time migration leaves them alone. A
 * chat-export folder and everything beneath it is skipped too (`chatExportFolders`).
 */
const readFolderNames = (
  folders: readonly string[] | undefined,
  configuration: RepositoryConfiguration | undefined,
  workspaces: readonly string[] = [],
  graphs: readonly string[] = [],
  chatExports: readonly string[] = []
): readonly AuditOutcome[] => {
  if (!folders)
    return [{ status: 'NOT_APPLICABLE', message: 'No Git checkout to read tracked folders from.', subject: '.' }]
  const failing = (path: string): boolean => !WORKING_AREA_TOPS.has(path.split('/')[0] ?? '')
  // Failing folders first, so the twenty named are the failing ones.
  const uppercase = folders
    .filter(
      (path) =>
        oddFolderName(path.split('/').pop() ?? '') &&
        !exemptFolder(path, configuration, workspaces, graphs, chatExports)
    )
    .sort((a, b) => Number(failing(b)) - Number(failing(a)))
  if (uppercase.length === 0) return [{ status: 'PASS', message: 'tracked folder names are lowercase' }]
  const named = uppercase.slice(0, FOLDER_FINDING_LIMIT).map(
    (path): AuditOutcome => ({
      status: 'VIOLATION',
      level: failing(path) ? 'FAIL' : 'WARN',
      message: `${path}/ has an uppercase letter or a space; folder names are lowercase, and its territory renames it`,
      subject: path
    })
  )
  const rest = uppercase.length - named.length
  return rest > 0
    ? [
        ...named,
        {
          status: 'VIOLATION',
          level: uppercase.slice(named.length).some(failing) ? 'FAIL' : 'WARN',
          message: `${rest} more tracked folder(s) have an uppercase letter or a space; folder names are lowercase`,
          subject: '.'
        }
      ]
    : named
}

/**
 * File names whose spelling a tool or a standard fixes, kept as they are: the root and orientation files, the agent
 * entry files bots and Orca read by exact path, the licence and notice files, and the build files tools find by name.
 * A name starting with `_`, such as `_index.md`, is read without its underscore.
 */
const FIXED_FILE_NAMES = new Set([
  'README.md',
  'AGENTS.md',
  'CLAUDE.md',
  'SKILL.md',
  'CHANGELOG.md',
  'ROADMAP.md',
  'MEMORY.md',
  // Agent entry files that bots and Orca read by exact path, as they read AGENTS.md and CLAUDE.md.
  'BOTS.md',
  'SOUL.md',
  'STORE.md',
  'VOICE.md',
  // The capture-prompt file, which prompts pasted into ChatGPT and other tools read on GitHub by this exact name.
  'CAPTURE.md',
  'LICENSE',
  'LICENSE.md',
  'NOTICE',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CODEOWNERS',
  'Dockerfile',
  'Makefile',
  'Brewfile',
  'Gemfile',
  'Podfile',
  'Procfile'
])
/**
 * Record folders whose file names are the records' identifiers, such as `ADR-KI-HARNESS-001-...md`, kept as written:
 * `ki-decision-records` FILENAME-1 requires the uppercase ID in both its decisions folders, a Project's and a base's.
 */
const RECORD_FOLDERS = ['docs/roadmap/items', 'docs/decisions', 'admin/governance/decisions', 'docs/housekeeping']
/** An ISO 8601 basic timestamp, such as `20261130T2019Z`, keeps its `T` and `Z`. */
const BASIC_TIMESTAMP = /\d{8}T\d{4,6}Z/gu
/** Lowercase kebab-case, with any extensions: `change-format.change.md`. */
const KEBAB_FILE_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/u

/**
 * A name that carries a record identifier, such as the roadmap code in `PERSONAL-DOTFILES-UE-107` or
 * `ADR-KI-HARNESS-001-title.md`: capitalised segments joined by hyphens, ending in a number. The identifier is read as
 * one lowercase unit, and whatever follows it must still be kebab-case.
 */
const RECORD_IDENTIFIER = /^(?:[A-Z][A-Z0-9]*-)+\d+/u
/** The harbour's intake and received areas keep the names the material arrived under. */
const RECEIVED_SEGMENTS = new Set(['intake', 'received'])
const receivedArea = (segments: readonly string[]): boolean =>
  segments.some((segment) => RECEIVED_SEGMENTS.has(segment.toLowerCase()))
/** What a held scope reports: named as held and not evaluated, never as a clean or a not-applicable result. */
const HELD_NOT_EVALUATED = 'held, not evaluated'

/** What a wholly held repository reports for a name check: nothing was listed or read. */
const heldRepositoryOutcomes = (): readonly AuditOutcome[] => [
  {
    status: 'INFO',
    message: `${HELD_NOT_EVALUATED}: this repository declares itself held in \`held_paths\`, so no name in it was read and this audit says nothing about it.`,
    subject: '.'
  }
]

/**
 * The names read outside the held scope, with the held scope reported beside them: a pass covers only what was read,
 * and an INFO outcome says how many tracked paths were held, not evaluated. Only the count is reported, never a path.
 */
const withHeldScope = (outcomes: readonly AuditOutcome[], held: number, what: string): readonly AuditOutcome[] => {
  if (held === 0) return outcomes
  return [
    ...outcomes.map((outcome) =>
      outcome.status === 'PASS' ? { ...outcome, message: `${outcome.message}, outside the held scope` } : outcome
    ),
    {
      status: 'INFO',
      message: `${HELD_NOT_EVALUATED}: ${held} tracked ${what} are held by the repository's \`held_paths\` declaration; their names were not read and this audit says nothing about them.`,
      subject: '.'
    }
  ]
}

/** Splits tracked paths into the read ones and the held count; a held path is dropped before anything reads it. */
const outsideHeld = (
  paths: readonly string[] | undefined,
  held: readonly string[]
): { read: readonly string[] | undefined; held: number } => {
  if (!paths || held.length === 0) return { read: paths, held: 0 }
  const read = paths.filter((path) => !isHeld(held, path))
  return { read, held: paths.length - read.length }
}

export const folderNameOutcomes = (
  folders: readonly string[] | undefined,
  configuration: RepositoryConfiguration | undefined,
  workspaces: readonly string[] = [],
  graphs: readonly string[] = [],
  chatExports: readonly string[] = [],
  held: readonly string[] = []
): readonly AuditOutcome[] => {
  if (isHeld(held, '.')) return heldRepositoryOutcomes()
  const scope = outsideHeld(folders, held)
  return withHeldScope(
    readFolderNames(scope.read, configuration, workspaces, graphs, chatExports),
    scope.held,
    'folder(s)'
  )
}

export const fileNameOutcomes = (
  files: readonly string[] | undefined,
  configuration: RepositoryConfiguration | undefined,
  workspaces: readonly string[] = [],
  graphs: readonly string[] = [],
  chatExports: readonly string[] = [],
  held: readonly string[] = []
): readonly AuditOutcome[] => {
  if (isHeld(held, '.')) return heldRepositoryOutcomes()
  const scope = outsideHeld(files, held)
  return withHeldScope(readFileNames(scope.read, configuration, workspaces, graphs, chatExports), scope.held, 'file(s)')
}

/** A folder name with an uppercase letter or whitespace, a record identifier aside. */
const oddFolderName = (name: string): boolean => /[\p{Lu}\s]/u.test(name.replace(RECORD_IDENTIFIER, 'x'))
/** The working areas keep the names material arrived under, so their folders stay a warning. */
const WORKING_AREA_TOPS = new Set(['+', '-'])

/** Whether a file name is lowercase kebab-case, a leading underscore and ISO basic timestamps aside. */
export const isKebabFileName = (name: string): boolean =>
  KEBAB_FILE_NAME.test(name.replace(/^_/u, '').replace(BASIC_TIMESTAMP, 'x').replace(RECORD_IDENTIFIER, 'x'))

const exemptFile = (
  path: string,
  configuration: RepositoryConfiguration | undefined,
  workspaces: readonly string[],
  graphs: readonly string[],
  chatExports: readonly string[]
): boolean => {
  const segments = path.split('/')
  const [top = ''] = segments
  const name = segments.at(-1) ?? ''
  if (FIXED_FILE_NAMES.has(name)) return true
  // The chat file of an export keeps the name it arrived under, wherever it sits.
  if (CHAT_EXPORT_FILE.test(name)) return true
  // A chat export's files, notes included, are received chat content and keep the names the export gave them.
  if (chatExports.some((root) => insideChatExport(path, root))) return true
  // A Python module is imported by its file name, which is snake case by that language's convention, so it keeps it.
  if (name.endsWith('.py')) return true
  if (receivedArea(segments.slice(0, -1))) return true
  if (segments.some((segment) => segment.startsWith('.'))) return true
  if ([...CODE_TREE_ROOTS, ...workspaces].some((root) => insideTree(path, root))) return true
  if (configuration?.primaryShape === 'ki-repo-dotfiles-chezmoi') return true
  if (graphs.some((root) => insideGraph(path, root))) return true
  // Inbound and outbound material keeps the name it arrived or leaves under: the name is part of the record. The
  // session-digest folder is the exception, since the system names each digest it writes; read in any spelling, as
  // `ki-repo-kb` reads `-/_DIGESTS/`, so its old-form digests warn while names migrate.
  if (top === '+' || top === '-') return !(top === '-' && segments[1]?.toLowerCase() === '_digests')
  if (RECORD_FOLDERS.some((root) => insideTree(path, root))) return true
  return segments.length > 1 && OUTSIDE_TOOL_FOLDERS.has(top)
}

/**
 * File names are lowercase kebab-case. Names a tool or a standard fixes, Python modules (`.py`), which are imported by name, hidden files, code source trees, graph folders,
 * chat-export folders, the working areas `+/` and `-/`, the session-digest folder `-/_digests/` aside, and the record folders are not read.
 * A finding is a warning, never a failure, while the existing names migrate, and conform renames nothing: a rename
 * breaks the links that point at the old name.
 */
const readFileNames = (
  files: readonly string[] | undefined,
  configuration: RepositoryConfiguration | undefined,
  workspaces: readonly string[] = [],
  graphs: readonly string[] = [],
  chatExports: readonly string[] = []
): readonly AuditOutcome[] => {
  if (!files)
    return [{ status: 'NOT_APPLICABLE', message: 'No Git checkout to read tracked files from.', subject: '.' }]
  const isNote = (path: string): boolean => path.endsWith('.md')
  // Notes first, so the twenty named are the failing ones.
  const odd = files
    .filter(
      (path) =>
        !isKebabFileName(path.split('/').at(-1) ?? '') &&
        !exemptFile(path, configuration, workspaces, graphs, chatExports)
    )
    .sort((a, b) => Number(isNote(b)) - Number(isNote(a)))
  if (odd.length === 0) return [{ status: 'PASS', message: 'tracked file names are lowercase kebab-case' }]
  const named = odd.slice(0, FOLDER_FINDING_LIMIT).map(
    (path): AuditOutcome => ({
      status: 'VIOLATION',
      // A note fails; another file type, such as a page or a data file, stays a warning.
      level: isNote(path) ? 'FAIL' : 'WARN',
      message: `${path} is not lowercase kebab-case; name new files so, and migrate this one by its territory, never by conform`,
      subject: path
    })
  )
  const rest = odd.length - named.length
  return rest > 0
    ? [
        ...named,
        {
          status: 'VIOLATION',
          level: odd.slice(named.length).some(isNote) ? 'FAIL' : 'WARN',
          message: `${rest} more tracked file(s) are not lowercase kebab-case`,
          subject: '.'
        }
      ]
    : named
}

const canConformWorkingAreaScaffold = (target: string): boolean =>
  [...WORKING_AREA_DIRECTORIES].every((directory) => {
    const state = pathState(join(target, directory))
    return !state || (state.isDirectory() && !state.isSymbolicLink())
  }) &&
  WORKING_AREA_READMES.every((readme) => {
    const state = pathState(join(target, readme.path))
    return !state || (state.isFile() && !state.isSymbolicLink())
  })

const appendBlocks = (source: string, blocks: readonly string[]): string => {
  if (blocks.length === 0) return source
  const separator = source.length === 0 ? '' : source.endsWith('\n\n') ? '' : source.endsWith('\n') ? '\n' : '\n\n'
  return `${source}${separator}${blocks.join('\n')}`
}

const findingsByCode = (findings: readonly RepoEvidenceFinding[]) => {
  const grouped = new Map<string, RepoEvidenceFinding[]>()
  for (const finding of findings) grouped.set(finding.code, [...(grouped.get(finding.code) ?? []), finding])
  const githubUnavailable = findings.some(
    (finding) => finding.code === 'ACCESS-1' && finding.level === 'NOT_APPLICABLE'
  )
  return (code: string): readonly RepoEvidenceFinding[] => {
    const matched = grouped.get(code)
    if (matched?.length) return matched
    if (githubUnavailable && GITHUB_CODES.has(code))
      return [{ level: 'NOT_APPLICABLE', code, message: 'GitHub evidence was unavailable for this run' }]
    return [{ level: 'PASS', code, message: 'criterion satisfied' }]
  }
}

export type RepoEvidenceInspector = (
  repository: string,
  emit?: RubricEmitter
) => RepoAuditCollection | Promise<RepoAuditCollection>

type RuntimeActivationEvidence = {
  findings: readonly RepoEvidenceFinding[]
  missing: readonly string[]
  requestable: boolean
}

const runtimeActivationEvidence = (
  names: readonly string[],
  capability?: RepositorySkillActivation
): RuntimeActivationEvidence => {
  if (names.length === 0) return { findings: [], missing: [], requestable: false }
  if (!capability)
    return {
      findings: [
        {
          level: 'NOT_APPLICABLE',
          code: 'RUNTIMES-2',
          message: 'host-managed repository-skill activation evidence is unavailable'
        }
      ],
      missing: [],
      requestable: false
    }

  let states: ReturnType<RepositorySkillActivation['inspect']>
  try {
    states = capability.inspect(names)
  } catch {
    return {
      findings: [
        {
          level: 'NOT_APPLICABLE',
          code: 'RUNTIMES-2',
          message: 'host-managed repository-skill activation evidence could not be inspected'
        }
      ],
      missing: [],
      requestable: false
    }
  }

  const expected = new Set(names)
  const seen = new Set<string>()
  let valid = states.length === names.length
  for (const { name, status, message } of states) {
    if (
      !expected.has(name) ||
      seen.has(name) ||
      (status !== 'active' && status !== 'missing' && status !== 'blocked') ||
      message.trim().length === 0
    ) {
      valid = false
      break
    }
    seen.add(name)
  }
  if (!valid)
    return {
      findings: [
        {
          level: 'NOT_APPLICABLE',
          code: 'RUNTIMES-2',
          message: 'host-managed repository-skill activation evidence was incomplete or malformed'
        }
      ],
      missing: [],
      requestable: false
    }

  const missing = states
    .filter(({ status }) => status === 'missing')
    .map(({ name }) => name)
    .sort()
  const blocked = states.filter(({ status }) => status === 'blocked')
  const findings = states.flatMap(({ name, status, message }): RepoEvidenceFinding[] =>
    status === 'active'
      ? []
      : [
          {
            level: 'FAIL',
            code: 'RUNTIMES-2',
            message: `${name} repository activation is ${status}: ${message}`,
            subject: '.ki.toml'
          }
        ]
  )
  return { findings, missing, requestable: missing.length > 0 && blocked.length === 0 }
}

/** The families audited against the repository context; the RUBRIC family has its own subject. */
const CONTEXT_FAMILIES: readonly string[] = [
  'FILES',
  'GH',
  'PKG',
  'MERGE',
  'TOGGLE',
  'VIS',
  'TOPICS',
  'BP',
  'DEP',
  'SEC',
  'ACT',
  'CHECKS',
  'COV',
  'TERR',
  'STRUCT',
  'ACCESS',
  'KIND',
  'MATURITY',
  'RUNTIMES',
  'DESCFIT',
  'OVR',
  'SYNC',
  'WORK',
  'HOUSE',
  'DOC',
  'FOLDER',
  'HOOK'
]

/**
 * The context of a wholly held repository: every outcome is held, not evaluated, and no conform action exists. It is a
 * stand-in for evidence that was never read, so nothing about the held repository is built from its files.
 */
const heldRepositoryContext = (): RepoRubricContext => {
  const group = new Proxy(
    {},
    {
      get: (_target, key) =>
        typeof key === 'string' && /^(?:ensure|request|remove|apply|propose)/u.test(key)
          ? undefined
          : // A plain outcome, never one carrying a level: the runtime rejects a level outside VIOLATION, and
            // `auditEvidence` passes an outcome through where a family reads its context as evidence.
            heldRepositoryOutcomes()
    }
  )
  return new Proxy({}, { get: () => group }) as unknown as RepoRubricContext
}

export const createRepoSession = async (
  { mode, repository, userHome, publication, emit, repositorySkills, retiredSkills }: RubricContextOptions,
  inspect: RepoEvidenceInspector = (target, report) => collectAuditFindings([target], report, retiredSkills ?? [])
): Promise<RubricSession<RepoRubricContext>> => {
  const target = resolve(repository)
  emit?.({ kind: 'stage', edge: 'start', label: 'repository evidence' })
  const evidence = findingsByCode((await inspect(target, emit)).findings)
  emit?.({ kind: 'stage', edge: 'end', label: 'repository evidence' })
  const mutable = mode === 'conform'
  // A repository that declares itself held is reported held, not evaluated: nothing beyond its declaration is read.
  if (isHeld(readHeldPaths(target), '.'))
    return {
      subjects: [
        // The generated rubric is the skill's own artefact, not the held repository's content.
        { families: ['RUBRIC'], context: () => ({ rubric: { publication } }) as RepoRubricContext },
        { families: [...CONTEXT_FAMILIES], context: heldRepositoryContext }
      ],
      proposal: () => ({ writes: [], commands: [] })
    }
  const configPath = join(target, '.ki.toml')
  const configExists = existsSync(configPath)
  const configSource = !configExists ? '' : isSafeRegularFile(configPath) ? readFileSync(configPath, 'utf8') : undefined
  const gitignorePath = join(target, '.gitignore')
  const gitignoreExists = existsSync(gitignorePath)
  const gitignoreSource = !gitignoreExists
    ? ''
    : isSafeRegularFile(gitignorePath)
      ? readFileSync(gitignorePath, 'utf8')
      : undefined
  const declaredRuntimeRules = configSource === undefined ? undefined : runtimeRules(configSource || KI_REPO_DEFAULT)
  const parsedRepositoryConfiguration =
    configSource === undefined ? undefined : parseRepositoryConfiguration(configSource || KI_REPO_DEFAULT)
  // Held paths are declared in the tracked .ki.toml; a held path is never opened, so every read below checks first.
  const heldPaths = configSource ? readHeldPaths(target) : []
  const heldRepository = isHeld(heldPaths, '.')
  const readUnheld: ReadTracked = (path) => (isHeld(heldPaths, path) ? undefined : readTrackedFrom(target)(path))
  const heldOutsideFiles = (): readonly string[] | undefined => outsideHeld(trackedFiles(target), heldPaths).read
  const heldWorkspaceRoots = (): readonly string[] =>
    isHeld(heldPaths, 'package.json') ? [] : declaredWorkspaceRoots(target)
  const housekeepingJobs = configSource ? parseHousekeepingJobsFromText(configSource) : []
  const jobsRegister = configSource ? readJobsRegister() : { path: '' }
  const housekeepingInput = {
    declared: housekeepingJobs,
    repository: repositoryIdentity(target),
    source: jobsRegister,
    lastRun: readLastRun(jobsRegister),
    now: new Date()
  }
  const workingAreaKeep = configSource ? parseWorkingAreaKeepFromText(configSource) : []
  const gitignoreBlocks =
    declaredRuntimeRules && parsedRepositoryConfiguration && !parsedRepositoryConfiguration.issue
      ? managedGitignoreBlocks(parsedRepositoryConfiguration.rootTables, declaredRuntimeRules)
      : undefined
  const gitignoreInspection =
    gitignoreSource === undefined || !gitignoreBlocks ? undefined : inspectGitignore(gitignoreSource, gitignoreBlocks)
  const parsedRuntimeConfiguration = configSource === undefined ? undefined : parseSupportedRuntimes(configSource)
  const runtimeSkillNames =
    parsedRuntimeConfiguration &&
    !parsedRuntimeConfiguration.issue &&
    parsedRuntimeConfiguration.runtimes.every((runtime) => KNOWN_RUNTIMES.includes(runtime))
      ? requiredRuntimeSkills(parsedRuntimeConfiguration.runtimes)
      : []
  const runtimeActivation = runtimeActivationEvidence(runtimeSkillNames, repositorySkills)
  const territory = territoryEvidence(configSource, userHome)
  const capitalDeclaration =
    configSource && territory.inferredCapital ? declareCapital(configSource, territory.inferredCapital) : undefined
  let repoConfigurationRequested = false
  let authoringConfigurationRequested = false
  let configurationHeaderRequested = false
  let managedGitignoreRequested = false
  let legacyKiCleanupRequested = false
  let workingAreaScaffoldRequested = false
  let capitalRequested = false

  const context: RepoRubricContext = {
    rubric: { publication },
    files: {
      files1: evidence('FILES-1'),
      files2: evidence('FILES-2'),
      files3: evidence('FILES-3'),
      files4: evidence('FILES-4'),
      files5: evidence('FILES-5'),
      files6: evidence('FILES-6'),
      files7: evidence('FILES-7'),
      files8: evidence('FILES-8'),
      files9: evidence('FILES-9'),
      // Layout findings fail in the Knowledge Islands territory and warn elsewhere.
      files10: evidence('FILES-10').map((finding) =>
        territory.enforcingTerritory && finding.level === 'WARN' ? { ...finding, level: 'FAIL' } : finding
      ),
      ...(mutable && gitignoreInspection && !gitignoreInspection.malformed && !gitignoreInspection.conforming
        ? {
            ensureManagedGitignore: () => {
              managedGitignoreRequested = true
            }
          }
        : {}),
      ...(mutable && existsSync(join(target, '.ki'))
        ? {
            removeLegacyKiOutput: () => {
              legacyKiCleanupRequested = true
            }
          }
        : {}),
      ...(mutable && configSource !== undefined
        ? {
            ensureRepoConfiguration: () => {
              repoConfigurationRequested = true
            },
            ensureAuthoringConfiguration: () => {
              authoringConfigurationRequested = true
            },
            ensureConfigurationHeader: () => {
              configurationHeaderRequested = true
            }
          }
        : {})
    },
    gh: { gh1: evidence('GH-1'), gh2: evidence('GH-2'), gh3: evidence('GH-3') },
    pkg: { evidence: evidence('PKG-1') },
    merge: { evidence: evidence('MERGE-1') },
    toggle: { evidence: evidence('TOGGLE-1') },
    visibility: { evidence: evidence('VIS-1') },
    topics: { evidence: evidence('TOPICS-1') },
    branchProtection: { evidence: evidence('BP-1') },
    dependencies: { evidence: evidence('DEP-1') },
    secrets: { evidence: evidence('SEC-1') },
    actions: { evidence: evidence('ACT-1') },
    checks: { evidence: evidence('CHECKS-1'), keys: evidence('CHECKS-2') },
    coverage: { evidence: evidence('COV-1') },
    territory: {
      terr1: territory.terr1,
      terr2: territory.terr2,
      terr3: territory.terr3,
      ...(mutable && capitalDeclaration
        ? {
            ensureCapital: () => {
              capitalRequested = true
            }
          }
        : {})
    },
    structure: {
      structure1: evidence('STRUCT-1'),
      structure2: evidence('STRUCT-2'),
      structure3: evidence('STRUCT-3'),
      structure4: evidence('STRUCT-4')
    },
    access: { evidence: evidence('ACCESS-1') },
    kind: { kind1: evidence('KIND-1'), kind2: evidence('KIND-2'), kind3: evidence('KIND-3') },
    maturity: { evidence: evidence('MATURITY-1') },
    runtimes: {
      runtimes1: evidence('RUNTIMES-1'),
      runtimes2: [...evidence('RUNTIMES-2'), ...runtimeActivation.findings],
      runtimes3: evidence('RUNTIMES-3'),
      runtimes4: evidence('RUNTIMES-4'),
      runtimes5: evidence('RUNTIMES-5'),
      runtimes6: evidence('RUNTIMES-6'),
      runtimes7: evidence('RUNTIMES-7'),
      runtimes8: evidence('RUNTIMES-8'),
      ...(mutable && repositorySkills && runtimeActivation.requestable
        ? {
            requestRuntimeSkills: () => repositorySkills.propose(runtimeActivation.missing)
          }
        : {})
    },
    descriptionFit: {},
    overrides: {},
    synchronisation: {},
    workingAreas: {
      workingAreas1: workingAreaOutcomes(target),
      workingAreas2: tradesAreaOutcomes(target),
      workingAreas3: inboundCurrentOutcomes(target, workingAreaKeep),
      workingAreas4: outboundAwaitingOutcomes(target, workingAreaKeep),
      workingAreas5: nestedWorkingCopyOutcomes(target),
      ...(mutable && canConformWorkingAreaScaffold(target)
        ? {
            ensureWorkingAreaScaffold: () => {
              workingAreaScaffoldRequested = true
            }
          }
        : {})
    },
    housekeeping: {
      house1: housekeepingRowOutcomes(housekeepingInput),
      house2: housekeepingRunsOutcomes(housekeepingInput)
    },
    documentation: { docsPage: docsPageOutcomes(target) },
    folders: {
      folder1: heldRepository
        ? heldRepositoryOutcomes()
        : folderNameOutcomes(
            trackedFolders(target),
            configSource ? parsedRepositoryConfiguration : undefined,
            heldWorkspaceRoots(),
            trackedGraphFolders(target) ?? [],
            chatExportFolders(heldOutsideFiles(), readUnheld),
            heldPaths
          ),
      folder2: heldRepository
        ? heldRepositoryOutcomes()
        : fileNameOutcomes(
            trackedFiles(target),
            configSource ? parsedRepositoryConfiguration : undefined,
            heldWorkspaceRoots(),
            trackedGraphFolders(target) ?? [],
            chatExportFiles(heldOutsideFiles(), readUnheld),
            heldPaths
          )
    },
    hooks: hookEvidence(target, configSource ? parsedRepositoryConfiguration?.primaryShape : undefined)
  }

  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: [...CONTEXT_FAMILIES], context: () => context }
    ],
    proposal: () => {
      const writes: ConformWrite[] = []
      const commands: ConformCommand[] = []
      if (configSource !== undefined) {
        const blocks = [
          repoConfigurationRequested && !declaresRootTable(configSource, KI_REPO_TABLE) ? KI_REPO_DEFAULT : '',
          authoringConfigurationRequested && !declaresRootTable(configSource, KI_AUTHORING_TABLE)
            ? KI_AUTHORING_DEFAULT
            : ''
        ].filter(Boolean)
        const appended = appendBlocks(
          capitalRequested && capitalDeclaration ? capitalDeclaration : configSource,
          blocks
        )
        const content =
          (configurationHeaderRequested || (!configExists && appended.length > 0)) &&
          !appended.startsWith(KI_CONFIGURATION_HEADER)
            ? `${KI_CONFIGURATION_HEADER}${appended}`
            : appended
        if (content !== configSource)
          writes.push({ path: '.ki.toml', content, ...(!configExists ? { create: true } : {}) })
      }
      if (managedGitignoreRequested && gitignoreInspection && gitignoreSource !== undefined) {
        if (gitignoreInspection.content !== gitignoreSource)
          writes.push({
            path: '.gitignore',
            content: gitignoreInspection.content,
            ...(!gitignoreExists ? { create: true } : {})
          })
      }
      if (legacyKiCleanupRequested) {
        commands.push({
          program: 'node',
          arguments: [fileURLToPath(new URL('../../internal/remove-legacy-ki.ts', import.meta.url)), target]
        })
      }
      if (workingAreaScaffoldRequested) {
        for (const readme of WORKING_AREA_READMES) {
          const path = join(target, readme.path)
          if (isSafeRegularFile(path) && readFileSync(path, 'utf8') === readme.content) continue
          writes.push({ path: readme.path, content: readme.content, ...(!pathState(path) ? { create: true } : {}) })
        }
      }
      return { writes, ...(commands.length ? { commands } : {}) }
    }
  }
}
