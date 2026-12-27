/**
 * Read-only domain evidence collection for the Knowledge Islands repo rubric.
 *
 * A physical checkout is the primary source for repository files, configuration,
 * tree coverage, and package metadata. A remote `--org` run has no filesystem and
 * reads those same surfaces from the GitHub default branch. Live repository settings
 * come from GitHub through `gh` unless `--offline` or `KI_REPO_OFFLINE=1` selects
 * local-only evidence before authentication. The tree path / `--org` decide which mode
 * applies; a local target never silently falls back to remote file evidence.
 *
 * The standard has three layers (see references/standard-repository.md):
 *   1. FILES   — README, LICENSE, .gitignore, and .ki.toml
 *                (the repo's declared config), from the selected evidence source.
 *                .ki.toml is also the GATE of the coverage cascade: once a
 *                repo is confirmed a ki-repo by carrying it, each other governance
 *                skill whose applicability is detectable in the repo (KB
 *                zones, an eleventy.config, an MCP SDK dep, …) must DECLARE its
 *                `[skills.ki-<skill>]` opt-in table — detected-but-undeclared
 *                WARNs. A non-ki-repo is never coverage-checked (no false positives).
 *   2. GITHUB  — default branch, license, squash-only + linear, auto-delete-branch,
 *                Issues selected by ki-work-github-issues / Wiki+Projects off, non-empty description, visibility
 *                (matches the value DECLARED in .ki.toml — not the name),
 *                and (public) the standard topic set. `main` is open by default;
 *                branch protection is an overridable check (.ki.toml checks).
 *   3. DEEPER  — Dependabot alerts + security updates; "always suggest updating PR
 *                branches" (allow_update_branch); secret scanning + push protection
 *                (public); Actions allowed-actions = all.
 *
 * Each repo's `.ki.toml` declares its `visibility` and, in a
 * `[skills.ki-repo.checks]` sub-table, per-repo overrides — one
 * boolean per overridable check (`true` = enforce, `false` = don't). A check it
 * omits takes the org default (CHECK_DEFAULTS), so a fully-conforming repo writes
 * no overrides; `branch-protection` defaults off, so `main` is open unless opted in.
 *
 * READ-ONLY: never mutates a repo. The one remaining judgment item the collector
 * cannot make — does the description
 * actually match the repo's purpose — is left to the skill's AUDIT mode; that it is
 * SYNCED with package.json is now checked mechanically (description-sync).
 *
 * `gh` is optional: unauthenticated and unavailable GitHub checks become
 * NOT_APPLICABLE evidence while offline local checks still run. The host owns
 * outcome validation, finding conversion, progress, and reporting.
 */
import { execFile, execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync } from 'node:fs'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { promisify } from 'node:util'
import { heldPathProblem, isHeld, readHeldPaths } from '../../shared/held-paths.ts'
import type { RubricEmitter } from '../../shared/rubric.ts'
import { isRepositoryCode } from '../../shared/work-identifiers.ts'
import { inspectConfigurationLayout, inspectConfigurationPresentation } from './configuration-presentation.ts'
import { inspectGitignore, managedGitignoreBlocks } from './gitignore.ts'
import { parseHousekeepingJobs } from './housekeeping.ts'
import { type RepositoryShape, resolveRepositoryShape } from './shapes.ts'
import { parseWorkingAreaKeep } from './working-areas.ts'

const PREVIOUS_TOOLS_KI_GITIGNORE = `# Knowledge Islands managed ignores.
# Edit the owning skill contract, not the marker-bounded blocks below.

# ki-repo:ignore:ki-repo:start
# Generated reports, local metadata, logs, and runtime projections.
reports/
.DS_Store
Thumbs.db
.idea/
*.swp
*.swo
*~
.claude/settings.local.json
*.log
.claude/skills/*
.agents/skills/*
!.agents/skills/ki-self/
!.agents/skills/ki-self/**
# ki-repo:ignore:ki-repo:end

# ki-repo:ignore:ki-engineering:start
# TypeScript/Bun dependencies, build output, caches, logs, and real environment files.
node_modules/
dist/
*.tsbuildinfo
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.env
.env.*
!.env*.example
# ki-repo:ignore:ki-engineering:end

# Unmanaged repository-specific ignores
# These rules are preserved but are not currently reconciled by a KI skill.

# KI-managed repository skill projections are machine-local.
.claude/agents/
`

// ── the standard (keep in sync with references/standard-repository.md) ──────
const DEFAULT_BRANCH = 'main'
// The declared license defaults to MIT when `[skills.ki-repo] license` is unset. Decoupled
// from visibility (a private repo may be MIT; a public repo may be proprietary).
const DEFAULT_LICENSE = 'MIT'
const REQUIRED_CHECK = 'build'
const ALLOWED_ACTIONS = 'all'
// Reference-doc pointer carried on every mechanical finding.
const STD = 'references/standard-repository.md'
// Overridable checks and the org default for each — `true` = enforced by default.
// A repo overrides any of these per-repo in [skills.ki-repo.checks];
// a check it omits takes the default here, so a fully-conforming repo writes none.
// (The other checks — file presence, default branch, license, description, merge,
// delete-branch, visibility, Dependabot — are bedrock: always enforced, no override.)
// `branch-protection` defaults OFF, so `main` is open unless a repo opts in.
const CHECK_DEFAULTS: Record<string, boolean> = {
  'branch-protection': false, // protect `main` (PR + build check + linear history)
  wiki: true, //                Wiki disabled
  projects: true, //            Projects disabled
  topics: true, //              (public) carries the standard topic set
  'secret-scanning': true, //   (public) secret scanning on
  'push-protection': true, //   (public) secret-scanning push protection on
  structure: true, //           carries no retired shape-skill table
  'all-runtimes': true //       declares every recognised runtime
}
const KI_CONFIG = '.ki.toml'
export const KI_CONFIGURATION_HEADER = `# Knowledge Islands repository configuration.
# Its presence declares conformance with the Knowledge Islands repository standard.

`

// Required root files. Each entry is one or more acceptable paths (first found wins).
const REQUIRED_FILES: [id: string, paths: string[]][] = [
  ['readme', ['README.md']],
  ['license-file', ['LICENSE', 'LICENSE.md']],
  ['gitignore', ['.gitignore']],
  ['editorconfig', ['.editorconfig']],
  ['claude-md', ['CLAUDE.md']],
  ['ki-config', [KI_CONFIG]]
]

// `note` is informational (a per-repo override in effect), never a failure.
// Domain evidence levels; the rubric item maps these to typed host outcomes.
type Level = 'FAIL' | 'WARN' | 'INFO' | 'NOT_APPLICABLE' | 'PASS'
// Cited-finding shape: `area` is the rubric code (references/rubric.md), `ref` the
// reference-doc pointer (defaults to the standard STD; the rare judgment finding overrides
// it), `file` the in-repo path a file-scoped finding concerns. Arg order (area, msg, file?,
// ref?) puts the often-set `file` before the usually-defaulted `ref`, so most call sites
// stay two-arg. Matches ki-authoring's Finding shape.
type Finding = { level: Level; area: string; msg: string; ref?: string; file?: string }
export type RepoEvidenceLevel = Level
export type RepoEvidenceFinding = { level: RepoEvidenceLevel; code: string; message: string; subject?: string }
const mk = () => {
  const f: Finding[] = []
  const push =
    (level: Level) =>
    (area: string, msg: string, file?: string, ref: string = STD): void =>
      void f.push({ level, area, msg, ref, file })
  return {
    f,
    fail: push('FAIL'),
    warn: push('WARN'),
    note: push('INFO')
  }
}

// Awaited rather than synchronous: every call here is a network round trip to GitHub, and
// they are the longest blocking spans in the estate. Held synchronous they starve the host's
// progress refresh for the whole run, leaving a live audit indistinguishable from a hang.
const run = promisify(execFile)

// Reports each network round trip as it is made, so a run that is waiting on GitHub says so.
// Set for the duration of a collection and cleared after it; unset means no host is watching.
let ghEmit: RubricEmitter | undefined

async function gh(args: string[]): Promise<string> {
  ghEmit?.({ kind: 'step', label: `gh ${args[0] === 'api' ? (args[1] ?? 'api') : args.join(' ')}` })
  const { stdout } = await run('gh', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  return stdout
}
// gh authentication is a precondition for every GitHub-touching check. In CI there is
// no token (the workflow runs this gate for its offline vendor-integrity value only —
// see ci.yml), so an unauthenticated `gh` must degrade the GitHub checks to a skip, not
// hard-FAIL. Cached: `gh auth status` is one process, and auth does not change mid-run.
let ghAuthedCache: boolean | null = null
async function ghAuthed(): Promise<boolean> {
  if (ghAuthedCache === null) {
    try {
      await run('gh', ['auth', 'status'])
      ghAuthedCache = true
    } catch {
      ghAuthedCache = false
    }
  }
  return ghAuthedCache
}
const ghOk = async (apiPath: string): Promise<boolean> => {
  try {
    await gh(['api', apiPath])
    return true
  } catch {
    return false
  }
}
const ghJSON = async (apiPath: string): Promise<unknown> => JSON.parse(await gh(['api', apiPath]))
// File content as raw text, or null on 404.
const ghRaw = async (nwo: string, path: string): Promise<string | null> => {
  try {
    return await gh(['api', `repos/${nwo}/contents/${path}`, '-H', 'Accept: application/vnd.github.raw'])
  } catch {
    return null
  }
}
// Set of the repo's root-level paths (one call), for presence checks.
async function rootPaths(nwo: string, branch: string): Promise<Set<string>> {
  try {
    const t = (await ghJSON(`repos/${nwo}/git/trees/${branch}`)) as { tree?: { path: string }[] }
    return new Set((t.tree ?? []).map((e) => e.path))
  } catch {
    return new Set()
  }
}

const topicNames = (t: unknown): string[] =>
  Array.isArray(t) ? t.map((x) => (typeof x === 'string' ? x : (x?.name ?? x?.topic?.name))).filter(Boolean) : []

// GitHub normalises a topic to lowercase-hyphenated form; package.json "keywords" are
// compared through the same normalisation so the two lists can agree byte-for-byte.
const normaliseTopic = (k: string): string => k.trim().toLowerCase().replace(/\s+/g, '-')
const pkgKeywords = (pkg: Pkg | null): string[] =>
  Array.isArray(pkg?.keywords) ? pkg.keywords.filter((k): k is string => typeof k === 'string').map(normaliseTopic) : []

// The repo's parsed package.json (or null if absent / unparseable), read once from
// the selected local checkout or GitHub default branch and reused for the
// description-sync check and the MCP-dependency coverage signal.
type Pkg = {
  name?: unknown
  version?: unknown
  description?: unknown
  author?: unknown
  license?: unknown
  private?: unknown
  repository?: unknown
  homepage?: unknown
  bugs?: unknown
  keywords?: unknown
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}
function parsePkg(text: string | null): Pkg | null {
  if (text == null) return null
  try {
    return JSON.parse(text) as Pkg
  } catch {
    return null
  }
}
async function readRemotePkg(nwo: string, files: Set<string>): Promise<Pkg | null> {
  return files.has('package.json') ? parsePkg(await ghRaw(nwo, 'package.json')) : null
}
// package.json `description` (the in-repo source of truth the GitHub description must
// be SYNCED with), or null when there is none / it isn't a non-empty string.
const pkgDescription = (pkg: Pkg | null): string | null =>
  typeof pkg?.description === 'string' && pkg.description.trim() ? pkg.description.trim() : null
// Does package.json declare `name` among its dependencies or devDependencies?
const pkgHasDep = (pkg: Pkg | null, name: string): boolean =>
  Boolean(pkg?.dependencies?.[name] ?? pkg?.devDependencies?.[name])

// The repo's full tree (recursive) as a set of paths, for the coverage signals that
// look below the root (`apps/site/wrangler.jsonc`, `skills/*/SKILL.md`, runtime subagent projections).
// One API call; empty set on error or truncation. `rootPaths` stays the top-level
// view the file-presence checks use.
async function treePaths(nwo: string, branch: string): Promise<Set<string>> {
  try {
    const t = (await ghJSON(`repos/${nwo}/git/trees/${branch}?recursive=1`)) as { tree?: { path: string }[] }
    return new Set((t.tree ?? []).map((e) => e.path))
  } catch {
    return new Set()
  }
}

// A local audit reads the checkout's current repository content. `git ls-files`
// covers tracked, staged, and untracked non-ignored paths without traversing
// dependency directories or `.git`; it is deliberately not a GitHub fallback.
export function localTreePaths(dir: string): Set<string> {
  const output = execFileSync('git', ['-C', dir, 'ls-files', '--cached', '--others', '--exclude-standard'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  })
  return new Set(output.split(/\r?\n/).filter(Boolean))
}

const localRootPaths = (tree: ReadonlySet<string>): Set<string> =>
  new Set([...tree].map((path) => path.split('/')[0]).filter((path): path is string => Boolean(path)))

/**
 * The held scope of the local checkout being read, set for the synchronous local reads of one target. A held path is
 * never opened: every local read tests it first, and a check whose subject is held reports held, not evaluated.
 */
let heldScope: { readonly dir: string; readonly held: readonly string[] } | undefined
const withHeldReads = <T>(dir: string, held: readonly string[], read: () => T): T => {
  const previous = heldScope
  heldScope = { dir, held }
  try {
    return read()
  } finally {
    heldScope = previous
  }
}
/** Whether an absolute or repository-relative path is held in the current scope; always false outside one. */
const heldHere = (path: string): boolean =>
  heldScope !== undefined && isHeld(heldScope.held, isAbsolute(path) ? relative(heldScope.dir, path) : path)
const HELD_NOT_EVALUATED = 'held, not evaluated'
const heldNote = (what: string, file: string): Finding => ({
  level: 'INFO',
  area: 'ACCESS-1',
  msg: `${HELD_NOT_EVALUATED}: ${what} is held by the repository's \`held_paths\` declaration and was not opened`,
  ref: STD,
  file
})

const localRaw = (dir: string, path: string): string | null => {
  if (heldHere(join(dir, path))) return null
  try {
    return readFileSync(join(dir, path), 'utf8')
  } catch {
    return null
  }
}

// `.ki.toml` is a shared per-repo file; each skill reads its own [table].
// This skill owns the [skills.ki-repo] table. The default block
// (written by `--educate`) is the authoritative key list — authoring a repo emits it.
// A declaration is a bare skill name under `[skills]`; the providing backpack is resolved from
// `[repo] backpacks` rather than repeated in every key.
const skillTable = (name: string): string => name
/** The declared skill tables, or an empty map where the file declares none. */
const declaredSkills = (document: Record<string, unknown>): Record<string, unknown> => {
  const skills = document.skills
  return skills && typeof skills === 'object' && !Array.isArray(skills) ? (skills as Record<string, unknown>) : {}
}
const KI_SECTION = skillTable('ki-repo')
const KI_REPO_DEFAULT = `[skills.${KI_SECTION}]
repo_type = "project"
primary_shape = "ki-repo-project"
# Required — canonical HTTPS GitHub home, for example https://github.com/owner/repository
repository = ""
# Required — exact README.md H1
title = ""
# Required — canonical HTTPS GitHub URL of this repository's territory Capital (a Capital names itself)
capital = ""
# Required — exact GitHub and package.json description where present
description = ""
# "public" | "private" — must match the repo's actual GitHub visibility
visibility = "private"
# Declared island maturity, lowest first: "founding" | "growing" | "settled" | "thriving"
# maturity = ""
# SPDX id the LICENSE, package.json, and GitHub must match; default MIT. Use "UNLICENSED" for proprietary. Pick one at https://choosealicense.com/
license = "MIT"
# Required agent-runtime support surface
supported_runtimes = [
  "claude-code",
  "claude-desktop",
  "chatgpt-codex",
]

# Per-repo check overrides — true = enforce, false = don't. Omit any check to take
# the org default; a repo that fully conforms needs nothing here.
# [skills.${KI_SECTION}.checks]
# branch-protection = true   # default off — protect \`main\` on this repo
# wiki = false               # default on  — allow this repo's Wiki
`

const KI_AUTHORING_DEFAULT = `# The authoring standard (Markdown/TOML house style) is baseline — every KI repo is
# governed by it. Declared explicitly, not assumed; its presence is the compliance marker.
[skills.${skillTable('ki-authoring')}]
`
const KI_DEFAULT = `${KI_CONFIGURATION_HEADER}${KI_REPO_DEFAULT}\n${KI_AUTHORING_DEFAULT}`

// Parse the owned table with Bun's TOML parser so quoted table keys, comments,
// and multiline strings cannot be mistaken for schema. Returns null when the
// document is invalid or has no object-valued [skills.ki-repo] table.
type KiConfig = {
  repository?: string
  title?: string
  capital?: string
  /** The declared kind and shape as written, for KIND-3; KIND-1 judges their validity. */
  repoType?: unknown
  primaryShape?: unknown
  description?: string
  repoCode?: string
  visibility?: string
  license?: string
  /** The declared maturity as written, kept raw so a non-string value can be reported. */
  maturity?: unknown
  checks: Record<string, boolean>
  /** One problem line per invalid `held_paths` entry or shape, for CHECKS-2. */
  heldPathProblems: string[]
  /** Keys in the table that are not documented `[skills.ki-repo]` keys, in written order. */
  unknownKeys: string[]
}
/**
 * The documented keys of `[skills.ki-repo]`: identity, `homepage` and `keywords` (set by the repository standard),
 * maturity, shape, `repo_code` (set by ki-work-roadmap's standard), territory and the `checks` sub-table. The retired
 * `territory` sub-table is left to TERR-1, which names its move.
 */
export const KI_REPO_KEYS: readonly string[] = [
  'repository',
  'title',
  'capital',
  'description',
  'visibility',
  'license',
  'homepage',
  'keywords',
  'maturity',
  'repo_type',
  'primary_shape',
  'store_roles',
  'repo_code',
  'supported_runtimes',
  'territory_name',
  'territory_members',
  'territory_prefix',
  'working-areas',
  'housekeeping',
  'held_paths',
  'checks'
]
const RETIRED_KI_REPO_KEYS = new Set(['territory'])
/** The island maturity scale, lowest first; declared, ordinal and subjective by design. */
export const MATURITY_LEVELS = ['founding', 'growing', 'settled', 'thriving'] as const
export type RepositoryType = 'project' | 'kb'
export type RepositoryConfiguration = {
  repositoryType: RepositoryType
  storeRoles: readonly string[]
  rootTables: readonly string[]
  primaryShape?: RepositoryShape
  issue?: string
}
/** `shared` names a partial knowledge base the host links in: a role, never a path, read only by its audit. */
const KB_STORE_ROLES = ['notes', 'shared', 'sources', 'legacy'] as const
/** A Project may keep a sources store, and no other: its own files are its notes. */
const PROJECT_STORE_ROLES = ['sources'] as const
const GITHUB_REPOSITORY =
  /^https:\/\/github\.com\/([a-z0-9](?:[a-z0-9._-]*[a-z0-9])?)\/([a-z0-9](?:[a-z0-9._-]*[a-z0-9])?)$/
const CHECKS_SECTION = `${KI_SECTION}.checks`
const TOML = (globalThis as unknown as { Bun: { TOML: { parse(text: string): unknown } } }).Bun.TOML
function heldPathProblems(declared: unknown): string[] {
  if (declared === undefined) return []
  if (!Array.isArray(declared)) return ['held_paths must be an array of repository-relative paths']
  return declared.flatMap((entry) => {
    const problem = heldPathProblem(entry)
    return problem ? [`held_paths entry ${JSON.stringify(entry)} ${problem}`] : []
  })
}
function parseKiConfig(text: string): KiConfig | null {
  let document: Record<string, unknown>
  try {
    document = TOML.parse(text) as Record<string, unknown>
  } catch {
    return null
  }
  const value = declaredSkills(document)[KI_SECTION]
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const table = value as Record<string, unknown>
  const out: KiConfig = {
    checks: {},
    heldPathProblems: heldPathProblems(table.held_paths),
    unknownKeys: Object.keys(table).filter((key) => !KI_REPO_KEYS.includes(key) && !RETIRED_KI_REPO_KEYS.has(key))
  }
  if (typeof table.repository === 'string') out.repository = table.repository
  if (typeof table.title === 'string') out.title = table.title
  if (typeof table.capital === 'string') out.capital = table.capital
  out.repoType = table.repo_type
  out.primaryShape = table.primary_shape
  if (typeof table.description === 'string') out.description = table.description
  if (typeof table.repo_code === 'string') out.repoCode = table.repo_code
  if (typeof table.visibility === 'string') out.visibility = table.visibility
  if (typeof table.license === 'string') out.license = table.license
  if (table.maturity !== undefined) out.maturity = table.maturity
  if (table.checks && typeof table.checks === 'object' && !Array.isArray(table.checks)) {
    for (const [key, check] of Object.entries(table.checks as Record<string, unknown>)) {
      if (typeof check === 'boolean') out.checks[key] = check
    }
  }
  return out
}

/** The `jobs` list under `[skills.ki-repo.housekeeping]`: register ids of the repository's declared housekeeping. */
export function parseHousekeepingJobsFromText(text: string): readonly string[] {
  try {
    const table = declaredSkills(TOML.parse(text) as Record<string, unknown>)[KI_SECTION]
    if (!table || typeof table !== 'object' || Array.isArray(table)) return []
    return parseHousekeepingJobs((table as Record<string, unknown>).housekeeping)
  } catch {
    return []
  }
}

/** The `keep` list under `[skills.ki-repo.working-areas]`: working-area entries the owner keeps past the age limits. */
export function parseWorkingAreaKeepFromText(text: string): readonly string[] {
  try {
    const table = declaredSkills(TOML.parse(text) as Record<string, unknown>)[KI_SECTION]
    if (!table || typeof table !== 'object' || Array.isArray(table)) return []
    return parseWorkingAreaKeep((table as Record<string, unknown>)['working-areas'])
  } catch {
    return []
  }
}

/**
 * Parse the portable repository-kind contract owned by ki-repo.  A repository
 * explicitly declares `repo_type` and `primary_shape`. Store roles are identities, not
 * paths: `notes` names the KB repository itself, a Project may name only `sources`, and
 * external bindings stay in user-local tooling.
 */
export function parseRepositoryConfiguration(text: string): RepositoryConfiguration {
  let document: Record<string, unknown>
  try {
    document = TOML.parse(text) as Record<string, unknown>
  } catch {
    return { repositoryType: 'project', storeRoles: [], rootTables: [], issue: 'must be valid TOML' }
  }
  const rootTables = Object.entries(declaredSkills(document))
    .filter(([, value]) => value && typeof value === 'object' && !Array.isArray(value))
    .map(([name]) => name)
  const value = declaredSkills(document)[KI_SECTION]
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return {
      repositoryType: 'project',
      storeRoles: [],
      rootTables,
      issue: `must contain a [skills.${KI_SECTION}] table`
    }
  const table = value as Record<string, unknown>
  const rawType = table.repo_type
  if (rawType !== 'project' && rawType !== 'kb')
    return {
      repositoryType: 'project',
      storeRoles: [],
      rootTables,
      issue: 'repo_type is required and must be "project" or "kb"'
    }
  const repositoryType: RepositoryType = rawType
  const shape = resolveRepositoryShape(rootTables, table.primary_shape, repositoryType)
  if (shape.issue) return { repositoryType, storeRoles: [], rootTables, ...shape }
  for (const [name, configuration] of Object.entries(declaredSkills(document))) {
    if (name === KI_SECTION || !configuration || typeof configuration !== 'object') continue
    if ('repo_type' in configuration || 'primary_shape' in configuration)
      return {
        repositoryType,
        storeRoles: [],
        rootTables,
        issue: `repo_type and primary_shape belong only in [skills.${KI_SECTION}], not [skills.${name}]`
      }
  }
  const rawRoles = table.store_roles
  if (rawRoles === undefined) {
    if (repositoryType === 'kb')
      return { repositoryType, storeRoles: [], rootTables, issue: 'KB repo_type requires store_roles including notes' }
    return { repositoryType, storeRoles: [], rootTables, ...shape }
  }
  if (!Array.isArray(rawRoles) || rawRoles.some((role) => typeof role !== 'string'))
    return { repositoryType, storeRoles: [], rootTables, issue: 'store_roles must be an array of role names' }
  const storeRoles = rawRoles as string[]
  if (new Set(storeRoles).size !== storeRoles.length)
    return { repositoryType, storeRoles, rootTables, issue: 'store_roles must not repeat a role' }
  if (repositoryType === 'project') {
    if (storeRoles.length !== 1 || storeRoles[0] !== PROJECT_STORE_ROLES[0])
      return {
        repositoryType,
        storeRoles,
        rootTables,
        issue: 'a Project may declare only store_roles = ["sources"]; notes, shared and legacy are a Knowledge Base\'s'
      }
    return { repositoryType, storeRoles, rootTables, ...shape }
  }
  const unknown = storeRoles.filter((role) => !(KB_STORE_ROLES as readonly string[]).includes(role))
  if (unknown.length)
    return {
      repositoryType,
      storeRoles,
      rootTables,
      issue: `store_roles names unknown role(s): ${unknown.join(', ')} (known: ${KB_STORE_ROLES.join(', ')})`
    }
  if (!storeRoles.includes('notes'))
    return { repositoryType, storeRoles, rootTables, issue: 'KB store_roles must include notes' }
  return { repositoryType, storeRoles, rootTables, ...shape }
}

type Repo = {
  nameWithOwner: string
  visibility: 'PUBLIC' | 'PRIVATE'
  isArchived: boolean
  defaultBranchRef: { name: string } | null
  mergeCommitAllowed: boolean
  squashMergeAllowed: boolean
  rebaseMergeAllowed: boolean
  deleteBranchOnMerge: boolean
  hasIssuesEnabled: boolean
  hasProjectsEnabled: boolean
  hasWikiEnabled: boolean
  repositoryTopics: unknown
  licenseInfo: { key: string } | null
  description: string
}
const REPO_FIELDS =
  'nameWithOwner,visibility,isArchived,defaultBranchRef,mergeCommitAllowed,squashMergeAllowed,rebaseMergeAllowed,deleteBranchOnMerge,hasIssuesEnabled,hasProjectsEnabled,hasWikiEnabled,repositoryTopics,licenseInfo,description'

// ── coverage cascade ──────────────────────────────────────────────────────────
// Once the gate confirms a repo is a ki-repo (it carries .ki.toml), each
// other governance skill whose APPLICABILITY is detectable from the repo must be
// DECLARED — its `[skills.ki-<skill>]` opt-in table present. This is the
// single registry of {skill → detection signal → opt-in table}. `repo` reads only
// table PRESENCE here (validate-down still owns table CONTENTS); a detected-but-
// undeclared signal FAILs, a declared-but-undetected table WARNs as possibly stale.
// `authoring` is baseline (every KI repo) and so is not a *detected* coverage signal —
// it is checked directly as a required declaration above (authoring-baseline), not here.
const WRANGLER = ['wrangler.jsonc', 'wrangler.json', 'wrangler.toml']
const ELEVENTY = ['eleventy.config.ts', 'eleventy.config.js', 'eleventy.config.cjs', 'eleventy.config.mjs']
const VITE = ['vite.config.ts', 'vite.config.js', 'vite.config.mjs', 'vite.config.mts']
const DEFAULT_SITE_ROOT = 'apps/site'
type WebsiteRoot = { path: string | null; declared: boolean }
type Signals = {
  root: Set<string>
  tree: Set<string>
  pkg: Pkg | null
  siteRoot: WebsiteRoot
  sitePkg: Pkg | null
  // Wrangler configs the repository declares by `wrangler-configs` under [skills.ki-repo-website-cloudflare], as paths
  // from the repository root: deliberately non-default file names Wrangler never picks up on its own.
  declaredWrangler: readonly string[]
  // The root AGENTS.md, read for its orientation section (ki-work-package's standard, 4.18).
  agents: string | null
}

const safeSiteRoot = (value: unknown): value is string =>
  typeof value === 'string' &&
  (value === '.' ||
    (value.length > 0 &&
      !isAbsolute(value) &&
      !/^[A-Za-z]:[\\/]/.test(value) &&
      !value.includes('\\') &&
      value.split('/').every((part) => part.length > 0 && part !== '.' && part !== '..')))

const websiteRoot = (text: string | null): WebsiteRoot => {
  if (text === null) return { path: DEFAULT_SITE_ROOT, declared: false }
  try {
    const document = TOML.parse(text) as Record<string, unknown>
    const value = declaredSkills(document)[skillTable('ki-repo-website')]
    if (value === undefined) return { path: DEFAULT_SITE_ROOT, declared: false }
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { path: null, declared: true }
    const raw = (value as Record<string, unknown>)['site-root']
    if (raw === undefined) return { path: DEFAULT_SITE_ROOT, declared: true }
    return { path: safeSiteRoot(raw) ? raw : null, declared: true }
  } catch {
    return { path: null, declared: false }
  }
}

const DECLARED_WRANGLER_NAME = /^wrangler[A-Za-z0-9._-]*\.(jsonc|json|toml)$/

// A malformed declaration yields none: the hosting skill's own audit reports it, and it detects nothing here.
const declaredWranglerConfigs = (text: string | null, root: WebsiteRoot): readonly string[] => {
  if (text === null || root.path === null) return []
  try {
    const table = declaredSkills(TOML.parse(text) as Record<string, unknown>)[skillTable('ki-repo-website-cloudflare')]
    const value =
      table && typeof table === 'object' && !Array.isArray(table)
        ? (table as Record<string, unknown>)['wrangler-configs']
        : undefined
    if (!Array.isArray(value)) return []
    const names = value.filter(
      (entry): entry is string => typeof entry === 'string' && DECLARED_WRANGLER_NAME.test(entry)
    )
    return names.length === value.length ? names.map((name) => atWebsiteRoot(root.path as string, name)) : []
  } catch {
    return []
  }
}

const atWebsiteRoot = (root: string, file: string): string => (root === '.' ? file : `${root}/${file}`)

const hasNamedConfig = (signals: Signals, names: readonly string[]): boolean =>
  names.some((file) => signals.root.has(file)) ||
  [...signals.tree].some((path) => names.some((file) => path.endsWith(`/${file}`)))

const hasContentWebsite = (signals: Signals): boolean => hasNamedConfig(signals, ELEVENTY)
const hasAppAt = (signals: Signals, root: string, pkg: Pkg | null): boolean =>
  VITE.some((file) => signals.tree.has(atWebsiteRoot(root, file))) && pkgHasDep(pkg, 'react') && pkgHasDep(pkg, 'vite')
const hasAppWebsite = (signals: Signals): boolean =>
  (signals.siteRoot.path !== null && hasAppAt(signals, signals.siteRoot.path, signals.sitePkg)) ||
  (!signals.siteRoot.declared && hasAppAt(signals, '.', signals.pkg))
type ContentSource = 'local checkout' | 'GitHub default branch'
type ContentEvidence = {
  files: Set<string>
  kiText: string | null
  ki: KiConfig | null
  readme: string | null
  gitignore: string | null
  signals: Signals
  source: ContentSource
  /** Root files the repository holds: never read, so no finding about their content is made. */
  heldFiles?: readonly string[]
}

function localContentEvidence(dir: string, held: readonly string[] = []): ContentEvidence {
  return withHeldReads(dir, held, () => readLocalContentEvidence(dir))
}

function readLocalContentEvidence(dir: string): ContentEvidence {
  const tree = localTreePaths(dir)
  if (!heldHere(join(dir, '.ki')) && existsSync(join(dir, '.ki'))) tree.add('.ki')
  const files = localRootPaths(tree)
  const kiText = files.has(KI_CONFIG) ? localRaw(dir, KI_CONFIG) : null
  const siteRoot = websiteRoot(kiText)
  const sitePackagePath = siteRoot.path === null ? null : atWebsiteRoot(siteRoot.path, 'package.json')
  const pkg = files.has('package.json') ? parsePkg(localRaw(dir, 'package.json')) : null
  const sitePkg =
    sitePackagePath === null
      ? null
      : sitePackagePath === 'package.json'
        ? pkg
        : tree.has(sitePackagePath)
          ? parsePkg(localRaw(dir, sitePackagePath))
          : null
  return {
    files,
    kiText,
    ki: kiText == null ? null : parseKiConfig(kiText),
    readme: files.has('README.md') ? localRaw(dir, 'README.md') : null,
    gitignore: files.has('.gitignore') ? localRaw(dir, '.gitignore') : null,
    signals: {
      root: files,
      tree,
      pkg,
      siteRoot,
      sitePkg,
      declaredWrangler: declaredWranglerConfigs(kiText, siteRoot),
      agents: files.has('AGENTS.md') ? localRaw(dir, 'AGENTS.md') : null
    },
    source: 'local checkout',
    heldFiles: [...files].filter((name) => heldHere(join(dir, name)))
  }
}

async function remoteContentEvidence(nwo: string, branch: string): Promise<ContentEvidence> {
  const files = await rootPaths(nwo, branch)
  const kiText = files.has(KI_CONFIG) ? await ghRaw(nwo, KI_CONFIG) : null
  const siteRoot = websiteRoot(kiText)
  // Independent round trips, so they overlap rather than queue: the content reads do not
  // depend on one another, and the tree call is the slowest of them.
  const [readme, gitignore, agents, tree, pkg] = await Promise.all([
    files.has('README.md') ? ghRaw(nwo, 'README.md') : null,
    files.has('.gitignore') ? ghRaw(nwo, '.gitignore') : null,
    files.has('AGENTS.md') ? ghRaw(nwo, 'AGENTS.md') : null,
    treePaths(nwo, branch),
    readRemotePkg(nwo, files)
  ])
  const sitePackagePath = siteRoot.path === null ? null : atWebsiteRoot(siteRoot.path, 'package.json')
  const sitePkg =
    sitePackagePath === null
      ? null
      : sitePackagePath === 'package.json'
        ? pkg
        : tree.has(sitePackagePath)
          ? parsePkg(await ghRaw(nwo, sitePackagePath))
          : null
  return {
    files,
    kiText,
    ki: kiText == null ? null : parseKiConfig(kiText),
    readme,
    gitignore,
    signals: {
      root: files,
      tree,
      pkg,
      siteRoot,
      sitePkg,
      declaredWrangler: declaredWranglerConfigs(kiText, siteRoot),
      agents
    },
    source: 'GitHub default branch'
  }
}

// A subagent role file under `subagents/`: any Markdown there except a folder's own page, `_index.md`, or the
// `README.md` it opened on before, which describe the shelf rather than declare a role.
const isSubagentRole = (path: string): boolean =>
  /^subagents\/.+\.md$/.test(path) && !/(^|\/)(README|_index)\.md$/i.test(path)
// The orientation section every repository's AGENTS.md carries names the Cairn store work package the
// repository serves (ki-work-package's standard, 4.18): "It serves the work package `<id>` in the Cairn store".
// Only the `Orientation` section is read, up to the next heading at its level or above.
const SERVES_STORE_PACKAGE = /\bserves\s+the\s+work\s+package\s+`[^`\s]+`\s+in\s+the\s+Cairn\s+store\b/iu
const orientationSection = (agents: string): string | null => {
  const lines = agents.split(/\r?\n/u)
  const start = lines.findIndex((line) => /^#{1,6}\s+Orientation\s*$/iu.test(line))
  if (start < 0) return null
  const level = (lines[start] ?? '').match(/^#+/u)?.[0].length ?? 2
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((line) => {
    const heading = line.match(/^(#{1,6})\s/u)
    return heading !== null && (heading[1] ?? '').length <= level
  })
  return (end < 0 ? rest : rest.slice(0, end)).join('\n')
}
export const servesStorePackage = (agents: string | null): boolean => {
  const section = agents === null ? null : orientationSection(agents)
  return section !== null && SERVES_STORE_PACKAGE.test(section)
}
// `detect` is the signal that requires the table; `backs`, where present, is further evidence that keeps a
// declared table from reading as a stale opt-in without itself requiring the table.
type CoverageEntry = {
  skill: string
  table: string
  artifact: string
  detect: (s: Signals) => boolean
  backs?: (s: Signals) => boolean
  // The remedy a declared but unbacked table's warning names, in place of asking whether it is stale.
  unbacked?: string
  // A selection within a declared table, in place of the table's presence: `declared` reads it, `governs`
  // names what the signal detects and `missing` the declaration it expects. A selection has no stale-opt-in
  // side, which the table's own entry carries.
  selection?: { declared: (kiText: string) => boolean; governs: string; missing: string }
}
// A package repository holds `packages/<name>/` folders that ship their own lock tool (`tooling/lock.*`, or
// `lock.*` beside the sources). A consumer holds a vendored copy of the same folder, lock tool included, but
// also keeps `<name>-lock.json` at its root; that lock is what tells the two apart. A family lock,
// `<family>-lock.json` over `packages/<family>/` and `packages/<family>-*/`, covers each of its folders.
const LOCK_TOOL = /^packages\/([^/]+)\/(?:tooling\/)?lock\.(?:js|mjs|cjs|ts)$/
const lockedByRootLock = (root: ReadonlySet<string>, folder: string): boolean =>
  [...root].some((entry) => {
    const family = /^(.+)-lock\.json$/.exec(entry)?.[1]
    return family !== undefined && (folder === family || folder.startsWith(`${family}-`))
  })
export const vendoredPackageSources = (s: Pick<Signals, 'root' | 'tree'>): string[] =>
  [...s.tree].flatMap((path) => {
    const name = LOCK_TOOL.exec(path)?.[1]
    return name !== undefined && !lockedByRootLock(s.root, name) ? [name] : []
  })
const hasVendoredPackageSource = (s: Signals): boolean => vendoredPackageSources(s).length > 0
// A consumer holds a root `<name>-lock.json` beside its vendored `packages/<name>/` copy, and is held to the
// consumer standard by the same overlay.
export const consumedPackageLocks = (s: Pick<Signals, 'root' | 'tree'>): string[] =>
  [...s.root].flatMap((entry) => {
    const name = /^(.+)-lock\.json$/.exec(entry)?.[1]
    return name !== undefined &&
      [...s.tree].some((path) => path.startsWith(`packages/${name}/`) || path.startsWith(`packages/${name}-`))
      ? [name]
      : []
  })
const COVERAGE: CoverageEntry[] = [
  {
    skill: 'decision-records',
    table: skillTable('ki-decision-records'),
    artifact: 'docs/decisions/** or admin/governance/decisions/**',
    // A base not yet migrated keeps the old `Admin/Governance/Decisions/` spelling, read as a fallback.
    detect: (s) =>
      [...s.tree].some(
        (p) =>
          p.startsWith('docs/decisions/') ||
          p.startsWith('admin/governance/decisions/') ||
          p.startsWith('Admin/Governance/Decisions/')
      )
  },
  {
    skill: 'specs',
    table: skillTable('ki-specs'),
    artifact: 'docs/specs/**',
    detect: (s) => [...s.tree].some((p) => p.startsWith('docs/specs/'))
  },
  {
    skill: 'guides',
    table: skillTable('ki-guides'),
    artifact: 'docs/guides/**',
    detect: (s) => [...s.tree].some((p) => p.startsWith('docs/guides/'))
  },
  {
    skill: 'design',
    table: skillTable('ki-design'),
    artifact: 'docs/design/**',
    detect: (s) => [...s.tree].some((p) => p.startsWith('docs/design/'))
  },
  {
    skill: 'engineering',
    table: skillTable('ki-engineering'),
    artifact: 'package.json',
    detect: (s) => s.root.has('package.json')
  },
  {
    skill: 'kb',
    table: skillTable('ki-repo-kb'),
    artifact: 'KB zones (pillars/ + resources/)',
    // A base not yet migrated keeps the old `Pillars/` and `Resources/` spellings, read as a fallback.
    detect: (s) =>
      (s.root.has('pillars') || s.root.has('Pillars')) && (s.root.has('resources') || s.root.has('Resources'))
  },
  {
    skill: 'website',
    table: skillTable('ki-repo-website'),
    artifact: 'a content or app website implementation',
    detect: (s) => hasContentWebsite(s) || hasAppWebsite(s)
  },
  // Each implementation signal also asks for its own selection, so a site built one way never passes under the
  // other's. A declared static stack selects neither and stands in for both.
  {
    skill: 'website-content',
    table: skillTable('ki-repo-website'),
    artifact: 'eleventy.config.*',
    detect: hasContentWebsite,
    selection: {
      declared: (kiText) => selectsWebsiteImplementation(kiText, 'content'),
      governs: 'the content website implementation',
      missing: 'implementation = "content" under [skills.ki-repo-website]'
    }
  },
  {
    skill: 'website-interactive',
    table: skillTable('ki-repo-website'),
    artifact: 'Vite config with React and Vite dependencies',
    detect: hasAppWebsite,
    selection: {
      declared: (kiText) => selectsWebsiteImplementation(kiText, 'interactive'),
      governs: 'the interactive website implementation',
      missing: 'implementation = "interactive" under [skills.ki-repo-website]'
    }
  },
  {
    skill: 'website-cloudflare',
    table: skillTable('ki-repo-website-cloudflare'),
    artifact: 'wrangler config',
    detect: (s) =>
      WRANGLER.some((f) => s.root.has(f)) ||
      [...s.tree].some((p) => WRANGLER.some((f) => p.endsWith(`/${f}`))) ||
      s.declaredWrangler.some((path) => s.tree.has(path))
  },
  {
    skill: 'mcp',
    table: skillTable('ki-repo-mcp'),
    artifact: '@modelcontextprotocol/sdk or @modelcontextprotocol/server dependency',
    detect: (s) => pkgHasDep(s.pkg, '@modelcontextprotocol/sdk') || pkgHasDep(s.pkg, '@modelcontextprotocol/server')
  },
  {
    skill: 'tools',
    table: skillTable('ki-repo-tools'),
    artifact: 'install.sh + bin/<exe>, or a tap Formula/*.rb',
    // ki-repo-tools took in the Homebrew tap as its distribution standard.
    detect: (s) =>
      (s.root.has('install.sh') && [...s.tree].some((p) => /^bin\/[^/]+$/.test(p))) ||
      [...s.tree].some((p) => /^Formula\/[^/]+\.rb$/.test(p))
  },
  {
    skill: 'packages',
    table: skillTable('ki-repo-packages'),
    artifact:
      'a packages/<name>/ folder with a lock tool and no <name>-lock.json at the root, or a root <name>-lock.json beside packages/<name>/',
    detect: (s) => hasVendoredPackageSource(s) || consumedPackageLocks(s).length > 0
  },
  {
    skill: 'skills',
    table: skillTable('ki-skills'),
    artifact: 'skills/**/SKILL.md',
    detect: (s) => [...s.tree].some((p) => /^skills\/.+\/SKILL\.md$/.test(p))
  },
  {
    skill: 'subagents',
    table: skillTable('ki-subagents'),
    artifact: 'subagents/**/*.md or .codex/agents/**/*.toml',
    detect: (s) => [...s.tree].some((p) => isSubagentRole(p) || /^\.codex\/agents\/.+\.toml$/.test(p))
  },
  {
    skill: 'work-package',
    table: skillTable('ki-work-package'),
    artifact: 'old +/_CHECKPOINTS/ subarea',
    detect: (s) => [...s.tree].some((p) => p.startsWith('+/_CHECKPOINTS/')),
    // A repository whose packages live in the Cairn store names the one it serves in its AGENTS.md orientation.
    backs: (s) => servesStorePackage(s.agents),
    unbacked: 'add the AGENTS.md orientation section (ki-work-package 4.18), or remove the opt-in'
  }
]
// The declared skills whose `ki-depends-on` closure requires each coverage table. A required
// table is not a stale opt-in while a dependent is declared: the host refuses to run without
// it. Mirrors the collection's SKILL.md frontmatter; repository.test.ts checks it for drift.
export const COVERAGE_REQUIRED_BY: Readonly<Record<string, readonly string[]>> = {
  'ki-decision-records': ['ki-repo-backpack'],
  'ki-engineering': ['ki-repo-mcp'],
  'ki-repo-website': ['ki-repo-website-cloudflare'],
  'ki-skills': ['ki-repo-backpack'],
  'ki-subagents': ['ki-repo-backpack'],
  'ki-work-package': ['ki-agentic-bots', 'ki-coordination', 'ki-work-forge']
}
const requiredByDeclared = (kiText: string, table: string): boolean =>
  (COVERAGE_REQUIRED_BY[table] ?? []).some((dependent) => declaresTable(kiText, dependent))
// Thread-model working areas read for the work model's tolerance window, each warned with its new home.
const LEGACY_WORKING_AREAS = ['+/_CHECKPOINTS/', '+/_THREADS/'] as const
// A work package lives in the Cairn store; a `+/_WORK/` copy is out of place.
const EARLIER_PACKAGE_AREA = '+/_WORK/'
const COVERAGE_SKILLS = new Set(COVERAGE.map((c) => c.skill))
export const detectedCoverageSkills = (): readonly string[] => [...new Set(COVERAGE.map((entry) => entry.table))].sort()
/** A declared table for a retired skill the host skipped, with the skill that takes in its settings. */
export type RetiredSkillTable = { readonly skill: string; readonly successor: string | null }
// The retired skill tables the `ki` command skipped for this run. Its retired list is the one source of these
// names; this audit only reports what it hands over.
let retiredSkillTables: readonly RetiredSkillTable[] = []
// The settings a retired Knowledge Base satellite's table may carry, each kept under [skills.ki-repo-kb].
const KB_SETTINGS = ' (process_note, activities_dir, backpack, artifacts_dir or sync_threshold_hours)'
// Extra remediation for a retired table whose settings need more than a move under the successor's table.
const RETIRED_TABLE_GUIDANCE: Readonly<Record<string, string>> = {
  'ki-repo-project': '; primary_shape alone selects the structure',
  'ki-repo-homebrew-tap': '; primary_shape alone selects the structure',
  'ki-repo-specifications': '; primary_shape alone selects the structure',
  'ki-repo-kb-activities': KB_SETTINGS,
  'ki-repo-kb-live-artifacts': KB_SETTINGS,
  'ki-repo-kb-principal': KB_SETTINGS,
  'ki-repo-kb-streams': KB_SETTINGS,
  'ki-trades': '; no repository keeps a trades area',
  'ki-env-binding-chezmoi':
    '; where the repository renders MCP servers, set mcp_render = true under [skills.ki-repo-dotfiles-chezmoi]',
  'ki-env-tokenomics-claude':
    '; where supported_runtimes does not declare claude-code, set claude_evidence = true there instead',
  'ki-env-tokenomics-chatgpt':
    '; where supported_runtimes does not declare chatgpt-codex, set chatgpt_evidence = true there instead',
  'ki-work-linear':
    ', giving each setting the linear_ prefix and moving its lifecycle table to [skills.ki-work.linear_lifecycle]',
  'ki-repo-website-content':
    '; set implementation = "content" under [skills.ki-repo-website], and move any sites subset there as implementation-sites',
  'ki-repo-website-interactive': '; set implementation = "interactive" under [skills.ki-repo-website]'
}
const retiredTableMessage = ({ skill, successor }: RetiredSkillTable): string =>
  successor === null
    ? `declares the retired [skills.${skill}], whose settings no skill takes in — remove it and its child tables${RETIRED_TABLE_GUIDANCE[skill] ?? ''}`
    : `declares the retired [skills.${skill}], whose settings belong to ${successor} — remove it, moving any setting it needs under [skills.${successor}]${RETIRED_TABLE_GUIDANCE[skill] ?? ''}`
// The purpose-specific implementations a website core selects with its `implementation` key.
const WEBSITE_IMPLEMENTATIONS: readonly unknown[] = ['content', 'interactive']
type MultilineDelimiter = '"""' | "'''"
function tripleClose(line: string, delimiter: MultilineDelimiter, from: number): number {
  let at = line.indexOf(delimiter, from)
  while (at !== -1) {
    const backslashes = line.slice(0, at).match(/\\+$/)?.[0].length ?? 0
    if (delimiter === "'''" || backslashes % 2 === 0) return at
    at = line.indexOf(delimiter, at + delimiter.length)
  }
  return -1
}

function declaredTables(text: string): Array<{ root: string; exact: boolean }> {
  const tables: Array<{ root: string; exact: boolean }> = []
  let multiline: MultilineDelimiter | null = null
  for (const raw of text.split(/\r?\n/)) {
    if (multiline) {
      if (tripleClose(raw, multiline, 0) !== -1) multiline = null
      continue
    }
    let code = ''
    let quote: '"' | "'" | null = null
    let escaped = false
    for (let i = 0; i < raw.length; i++) {
      const delimiter = raw.startsWith('"""', i) ? '"""' : raw.startsWith("'''", i) ? "'''" : null
      if (!quote && delimiter) {
        if (tripleClose(raw, delimiter, i + delimiter.length) === -1) multiline = delimiter
        break
      }
      const char = raw[i] as string
      if (!quote && char === '#') break
      code += char
      if (quote === '"') {
        if (!escaped && char === '"') quote = null
        escaped = !escaped && char === '\\'
      } else if (quote === "'") {
        if (char === "'") quote = null
      } else if (char === '"' || char === "'") {
        quote = char
        escaped = false
      }
    }
    // A declaration is the key beneath `[skills]`; the namespace itself is not a declared table, so
    // a header that names anything else (`[repo]`, say) contributes nothing here.
    const match = code.trim().match(/^\[\s*skills\s*\.\s*(?:"([^"\\]+)"|'([^']+)'|([A-Za-z0-9_-]+))\s*(\.|\])/)
    const root = match?.[1] ?? match?.[2] ?? match?.[3]
    if (root) tables.push({ root, exact: match?.[4] === ']' })
  }
  return tables
}

const declaresTable = (kiText: string, table: string): boolean =>
  declaredTables(kiText).some(({ root }) => root === table)
/** The value `[skills.ki-repo-website]` gives its `implementation` key, or `undefined` when it gives none. */
const declaredWebsiteImplementation = (kiText: string): unknown => {
  try {
    const skills = (TOML.parse(kiText) as { skills?: Record<string, unknown> }).skills
    const website = skills?.['ki-repo-website']
    return website && typeof website === 'object' ? (website as { implementation?: unknown }).implementation : undefined
  } catch {
    return undefined
  }
}
/** Whether `[skills.ki-repo-website]` declares `stack = "static"`, a plain static site with no purpose-specific implementation. */
const declaresStaticWebsiteStack = (kiText: string): boolean => {
  try {
    const skills = (TOML.parse(kiText) as { skills?: Record<string, unknown> }).skills
    const website = skills?.['ki-repo-website']
    return Boolean(website && typeof website === 'object' && (website as { stack?: unknown }).stack === 'static')
  } catch {
    return false
  }
}
/** Whether `[skills.ki-repo-website]` selects `implementation`, or declares the static stack that selects none. */
const selectsWebsiteImplementation = (kiText: string, implementation: string): boolean =>
  declaresTable(kiText, skillTable('ki-repo-website')) &&
  (declaresStaticWebsiteStack(kiText) || declaredWebsiteImplementation(kiText) === implementation)
export const declaresRootTable = (kiText: string, table: string): boolean =>
  declaredTables(kiText).some(({ root, exact }) => root === table && exact)

export type GitHubIssuesPolicy = Readonly<{
  enabled: boolean
  bugsUrl: string | null
}>

export const githubIssuesPolicy = (kiText: string | null, nameWithOwner: string): GitHubIssuesPolicy => {
  const enabled = declaresRootTable(kiText ?? '', skillTable('ki-work-github-issues'))
  return {
    enabled,
    bugsUrl: enabled ? `https://github.com/${nameWithOwner}/issues` : null
  }
}

const readmeTitle = (text: string | null): string | null =>
  text?.match(/^#\s+(.+?)(?:\s+#+)?\s*$/m)?.[1]?.trim() || null

const RUNTIME_SKILL_IGNORE_RULES = [
  '.claude/skills/*',
  '.agents/skills/*',
  '!.agents/skills/ki-self/',
  '!.agents/skills/ki-self/**'
]

function hasRuntimeSkillIgnoreRules(gitignore: string | null, expected: readonly string[]): boolean {
  if (gitignore == null) return false
  const lines = gitignore.split(/\r?\n/).map((line) => line.trim())
  const actual = lines.filter((line) => RUNTIME_SKILL_IGNORE_RULES.includes(line))
  return (
    actual.length === expected.length &&
    actual.every((line, index) => line === expected[index]) &&
    !lines.includes('.claude/skills/') &&
    !lines.includes('.agents/skills/')
  )
}

async function auditRepo(
  r: Repo,
  files: Set<string>,
  ki: KiConfig | null,
  kiText: string | null,
  readme: string | null,
  gitignore: string | null,
  signals: Signals,
  evidenceMode: 'hosted' | 'content-only' = 'hosted'
): Promise<Finding[]> {
  const hosted = evidenceMode === 'hosted'
  const { f, fail, warn, note } = mk()
  const pkgDesc = pkgDescription(signals.pkg)
  if (hosted && r.isArchived) {
    warn('ACCESS-1', 'repo is archived — skipping remaining checks')
    return f
  }

  for (const path of [...signals.tree].filter((path) => /(^|\/)\.claude\/CLAUDE\.md$/u.test(path)).sort())
    fail('RUNTIMES-5', 'Claude orientation belongs at repository root, not inside .claude/', path)

  // ── layer 1: files (presence on the default branch) ── FILES-1
  for (const [, paths] of REQUIRED_FILES) {
    if (!paths.some((p) => files.has(p))) fail('FILES-1', `no ${paths.join(' / ')}`, paths[0])
  }
  // ── layer 1: legible configuration conformance marker ── FILES-5
  if (files.has(KI_CONFIG) && kiText != null && !kiText.startsWith(KI_CONFIGURATION_HEADER))
    fail('FILES-5', `${KI_CONFIG} must open with the Knowledge Islands conformance header`, KI_CONFIG)
  if (files.has(KI_CONFIG) && kiText?.startsWith(KI_CONFIGURATION_HEADER)) {
    for (const issue of inspectConfigurationPresentation(kiText).issues)
      warn('FILES-9', `configuration presentation: ${issue}`, KI_CONFIG)
    if (files.has(KI_CONFIG) && kiText?.startsWith(KI_CONFIGURATION_HEADER))
      for (const issue of inspectConfigurationLayout(kiText))
        warn('FILES-10', `configuration layout: ${issue}`, KI_CONFIG)
  }
  // ── layer 1: runtime skill ignore contract (gated on the ki-repo marker) ── FILES-4
  const runtimeDeclaration = kiText == null ? undefined : parseSupportedRuntimes(kiText)
  const runtimeRules =
    runtimeDeclaration &&
    !runtimeDeclaration.issue &&
    runtimeDeclaration.runtimes.every((runtime) => KNOWN_RUNTIMES.includes(runtime))
      ? runtimeSkillIgnoreRules(runtimeDeclaration.runtimes)
      : undefined
  if (files.has(KI_CONFIG) && runtimeRules && !hasRuntimeSkillIgnoreRules(gitignore, runtimeRules))
    fail(
      'FILES-4',
      `.gitignore must declare the generated skill rules for supported_runtimes: ${runtimeRules.join(', ')}`,
      '.gitignore'
    )
  // ── layer 1: compositional ignore contract and unmanaged inventory ── FILES-6/7
  if (files.has(KI_CONFIG) && kiText != null && runtimeRules) {
    const repositoryConfiguration = parseRepositoryConfiguration(kiText)
    if (!repositoryConfiguration.issue && gitignore != null) {
      const inspection = inspectGitignore(
        gitignore,
        managedGitignoreBlocks(repositoryConfiguration.rootTables, runtimeRules)
      )
      const previousToolsKiGeneration = gitignore === PREVIOUS_TOOLS_KI_GITIGNORE
      if (inspection.malformed && !previousToolsKiGeneration)
        fail('FILES-6', `.gitignore managed markers are malformed: ${inspection.malformed}`, '.gitignore')
      else if (!inspection.conforming && !previousToolsKiGeneration)
        fail('FILES-6', '.gitignore managed blocks or terminal unmanaged section are not reconciled', '.gitignore')
      if (!inspection.malformed && inspection.unmanagedRules.length)
        note(
          'FILES-7',
          `.gitignore has ${inspection.unmanagedRules.length} unmanaged rule(s): ${inspection.unmanagedRules.join(', ')}`,
          '.gitignore'
        )
    }
  }
  // ── layer 1: retired local output tree ── FILES-8
  if (files.has('.ki'))
    fail(
      'FILES-8',
      'retired .ki output exists; only proven untracked .ki/audits and .ki/conform content may be removed automatically',
      '.ki'
    )
  // ── layer 1: declared authoring baseline (gated on the ki-repo marker) ── FILES-3
  // A confirmed ki-repo declares the baseline authoring standard explicitly.
  // Native self-check resolution is a host precondition, not repository-local evidence.
  if (files.has(KI_CONFIG)) {
    if (!declaresRootTable(kiText ?? '', skillTable('ki-authoring')))
      fail(
        'FILES-3',
        `${KI_CONFIG} does not declare [skills.ki-authoring] — the authoring standard is baseline (run --educate)`,
        KI_CONFIG
      )
  }
  // ── layer 1: declared repository identity ── FILES-2
  if (!ki) fail('FILES-2', `${KI_CONFIG} has no [skills.${KI_SECTION}] table`, KI_CONFIG)
  else {
    if (!ki.repository || !GITHUB_REPOSITORY.test(ki.repository))
      fail('FILES-2', `${KI_CONFIG} must declare a canonical HTTPS GitHub \`repository\` URL`, KI_CONFIG)
    else if (`https://github.com/${r.nameWithOwner.toLowerCase()}` !== ki.repository)
      fail('FILES-2', `${KI_CONFIG} repository must equal the canonical GitHub home for ${r.nameWithOwner}`, KI_CONFIG)
    if (!ki.title?.trim()) fail('FILES-2', `${KI_CONFIG} must declare a non-empty \`title\``, KI_CONFIG)
    else if (readmeTitle(readme) !== ki.title.trim())
      fail('FILES-2', `README.md H1 must equal ${KI_CONFIG} title`, 'README.md')
    if (!ki.description?.trim()) fail('FILES-2', `${KI_CONFIG} must declare a non-empty \`description\``, KI_CONFIG)
    if (declaresRootTable(kiText ?? '', skillTable('ki-work-roadmap')) && !isRepositoryCode(ki.repoCode))
      fail(
        'FILES-2',
        `${KI_CONFIG} ki-repo repo_code must be a stable uppercase identifier when ki-work-roadmap is declared`,
        KI_CONFIG
      )
  }

  // ── repository kind and named KB store roles ── KIND-1/2
  if (kiText != null) {
    const configuration = parseRepositoryConfiguration(kiText)
    if (configuration.issue) fail('KIND-1', `[skills.${KI_SECTION}] ${configuration.issue}`, KI_CONFIG)
    else if (configuration.repositoryType === 'kb') {
      if (!declaresRootTable(kiText, skillTable('ki-repo-kb')))
        fail('KIND-2', 'repo_type = "kb" requires the [skills.ki-repo-kb] structure declaration', KI_CONFIG)
    } else if (declaresRootTable(kiText, skillTable('ki-repo-kb')))
      fail('KIND-2', '[skills.ki-repo-kb] requires repo_type = "kb"', KI_CONFIG)
  }

  // ── a principal repository is a Knowledge Base ── KIND-3
  // A Capital names itself; a principal repository is one, or is named `*-principal`.
  if (ki) {
    const name = (ki.repository ?? r.nameWithOwner).split('/').pop() ?? ''
    const capital = ki.capital !== undefined && ki.capital === ki.repository
    if ((capital || name.endsWith('-principal')) && (ki.repoType !== 'kb' || ki.primaryShape !== 'ki-repo-kb'))
      warn(
        'KIND-3',
        `${capital ? 'a Capital' : `${name}, a principal repository,`} is a Knowledge Base: declare repo_type = "kb" and primary_shape = "ki-repo-kb"`,
        KI_CONFIG
      )
  }

  // ── island maturity ── MATURITY-1
  if (ki) {
    const levels = MATURITY_LEVELS.join(', ')
    if (ki.maturity === undefined)
      warn('MATURITY-1', `${KI_CONFIG} declares no \`maturity\`; declare one of ${levels}`, KI_CONFIG)
    else if (typeof ki.maturity !== 'string' || !(MATURITY_LEVELS as readonly string[]).includes(ki.maturity))
      fail(
        'MATURITY-1',
        `${KI_CONFIG} \`maturity\` must be one of ${levels} (got ${JSON.stringify(ki.maturity)})`,
        KI_CONFIG
      )
  }

  // ── layer 2: core GitHub ── GH-1
  const issuesPolicy = githubIssuesPolicy(kiText, r.nameWithOwner)
  if (hosted && r.defaultBranchRef?.name !== DEFAULT_BRANCH)
    fail('GH-1', `default branch is "${r.defaultBranchRef?.name ?? '?'}" (want ${DEFAULT_BRANCH})`)
  // License is the declared SPDX id from `[skills.ki-repo] license` (default MIT), decoupled
  // from visibility. The live GitHub license and package.json "license" must match the
  // declared id. A proprietary declaration (`UNLICENSED`/`proprietary`/`none`) expects
  // no recognised OSI license on GitHub and `"UNLICENSED"` in package.json.
  const declaredLicense = ki?.license ?? DEFAULT_LICENSE
  const proprietary = /^(unlicensed|proprietary|none)$/i.test(declaredLicense)
  const declaredKey = declaredLicense.toLowerCase()
  const liveKey = r.licenseInfo?.key ?? null
  // GH-2: declared license, cross-checked against live GitHub + package.json
  if (hosted) {
    if (proprietary) {
      if (liveKey && !['other', 'noassertion', 'unlicensed'].includes(liveKey))
        fail('GH-2', `${KI_CONFIG} declares a proprietary license but GitHub reports "${liveKey}"`)
    } else if (liveKey !== declaredKey) {
      fail('GH-2', `license is "${liveKey ?? 'none'}" (want ${declaredLicense} per ${KI_CONFIG})`)
    }
  }
  if (signals.pkg != null) {
    const pkgLicense = typeof signals.pkg.license === 'string' ? signals.pkg.license : null
    const wantPkg = proprietary ? 'UNLICENSED' : declaredLicense
    if (pkgLicense !== wantPkg)
      fail(
        'GH-2',
        `package.json "license" is ${JSON.stringify(pkgLicense)} (want ${JSON.stringify(wantPkg)} per ${KI_CONFIG})`,
        'package.json'
      )
  }
  // ── layer 2: package.json identity & metadata (the repo skill's manifest keys) ── PKG-1
  // engineering's coverage manifest assigns the identity/metadata keys to this skill;
  // here we check their presence/format. The keys: name, version, description, author,
  // license (above, GH-2), private, repository, homepage, bugs, keywords.
  if (signals.pkg != null) {
    const p = signals.pkg
    const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0
    const urlOf = (v: unknown): string | null =>
      isStr(v) ? v : v && typeof v === 'object' ? ((v as { url?: unknown }).url as string) : null
    if (!isStr(p.name)) fail('PKG-1', 'package.json "name" missing', 'package.json')
    if (typeof p.version !== 'string' || !/^\d+\.\d+\.\d+/.test(p.version))
      fail('PKG-1', `package.json "version" must be semver, got ${JSON.stringify(p.version)}`, 'package.json')
    if (!isStr(p.author) && !(p.author != null && typeof p.author === 'object'))
      fail('PKG-1', 'package.json "author" missing', 'package.json')
    const repoUrl = urlOf(p.repository)
    if (!isStr(repoUrl)) fail('PKG-1', 'package.json "repository" missing a url', 'package.json')
    else if (!repoUrl.includes(r.nameWithOwner))
      warn(
        'PKG-1',
        `package.json "repository" url should reference ${r.nameWithOwner}\n      got: ${repoUrl}`,
        'package.json'
      )
    if (r.visibility === 'PRIVATE' && p.private !== true)
      fail('PKG-1', 'private repo: package.json must set "private": true', 'package.json')
    // A package repository's root is a private workspace that is never released; its vendored packages are.
    // A consumer declares the same table, but its own package.json is no vendored workspace.
    const vendoredWorkspace =
      kiText != null &&
      declaresRootTable(kiText, skillTable('ki-repo-packages')) &&
      vendoredPackageSources(signals).length > 0
    if (r.visibility === 'PUBLIC' && p.private === true && !vendoredWorkspace)
      fail('PKG-1', 'public repo: package.json must not set "private": true', 'package.json')
    const bugsUrl = urlOf(p.bugs)
    if (issuesPolicy.bugsUrl == null && p.bugs !== undefined)
      fail(
        'PKG-1',
        'package.json "bugs" must be absent unless [skills.ki-work-github-issues] is declared',
        'package.json'
      )
    else if (issuesPolicy.bugsUrl != null && bugsUrl !== issuesPolicy.bugsUrl)
      fail(
        'PKG-1',
        `package.json "bugs" url is ${JSON.stringify(bugsUrl)} (want ${JSON.stringify(issuesPolicy.bugsUrl)})`,
        'package.json'
      )
    if (!isStr(p.homepage)) warn('PKG-1', 'package.json "homepage" missing', 'package.json')
    if (!Array.isArray(p.keywords) || p.keywords.length === 0)
      warn('PKG-1', 'package.json "keywords" should be a non-empty array', 'package.json')
  }
  // GH-3: description is declared in the ki-repo table, then synchronised with
  // GitHub and package.json when each surface exists.
  const declaredDescription = ki?.description?.trim()
  if (!declaredDescription) fail('GH-3', `${KI_CONFIG} must declare a non-empty \`description\``)
  else if (hosted && !r.description?.trim()) fail('GH-3', 'GitHub description is empty')
  else if (hosted && r.description.trim() !== declaredDescription)
    fail(
      'GH-3',
      `GitHub description ≠ ${KI_CONFIG} description\n      github: ${JSON.stringify(r.description.trim())}\n      config: ${JSON.stringify(declaredDescription)}`
    )
  else if (pkgDesc != null && pkgDesc !== declaredDescription)
    fail(
      'GH-3',
      `package.json description ≠ ${KI_CONFIG} description\n      package.json: ${JSON.stringify(pkgDesc)}\n      config: ${JSON.stringify(declaredDescription)}`,
      'package.json'
    )
  if (hosted) {
    // MERGE-1: squash-only + auto-delete-branch.
    if (r.mergeCommitAllowed || r.rebaseMergeAllowed || !r.squashMergeAllowed)
      fail(
        'MERGE-1',
        `merge methods M/S/R = ${r.mergeCommitAllowed ? 'M' : '-'}/${r.squashMergeAllowed ? 'S' : '-'}/${r.rebaseMergeAllowed ? 'R' : '-'} (want -/S/-)`
      )
    if (!r.deleteBranchOnMerge) fail('MERGE-1', 'auto-delete head branch on merge is off')

    // VIS-1: visibility declared in .ki.toml, checked against live GitHub
    const declared = ki?.visibility?.toUpperCase()
    if (!ki)
      fail('VIS-1', `cannot verify visibility — ${KI_CONFIG} has no [skills.${KI_SECTION}] table (run --educate)`)
    else if (declared !== 'PUBLIC' && declared !== 'PRIVATE')
      fail('VIS-1', `${KI_CONFIG} does not declare a valid \`visibility\` (got ${JSON.stringify(ki.visibility)})`)
    else if (declared !== r.visibility)
      fail('VIS-1', `visibility is ${r.visibility} but ${KI_CONFIG} declares ${declared}`)
  }

  // CHECKS-1 / COV-1 / BP-1 / TOGGLE-1 / TOPICS-1 / SEC-1: per-repo overrides — a check's
  // effective state is its [..checks] value, else the org default. Surface every active
  // override as a note (citing the overridden check's own code); advise dropping one that
  // merely restates the default; and WARN (CHECKS-1) a key that names no overridable check.
  // A `coverage-<skill>` key (default on) opts a repo out of one coverage signal (COV-1).
  const enforced = (id: string): boolean => ki?.checks[id] ?? CHECK_DEFAULTS[id] ?? true
  // Maps an overridable check id (CHECK_DEFAULTS key) to the rubric code that governs it,
  // so the note() below cites the SAME code the check itself fails/passes under.
  const AREA_FOR_CHECK: Record<string, string> = {
    'branch-protection': 'BP-1',
    wiki: 'TOGGLE-1',
    projects: 'TOGGLE-1',
    topics: 'TOPICS-1',
    'secret-scanning': 'SEC-1',
    'push-protection': 'SEC-1',
    structure: 'STRUCT-2',
    'all-runtimes': 'RUNTIMES-7'
  }
  for (const [id, v] of Object.entries(ki?.checks ?? {})) {
    if (id.startsWith('coverage-')) {
      const sk = id.slice('coverage-'.length)
      if (!COVERAGE_SKILLS.has(sk))
        warn('CHECKS-1', `"${id}" names no coverage skill (one of: ${[...COVERAGE_SKILLS].join(', ')})`)
      else if (!v) note('COV-1', `override: ki-${sk} coverage not enforced for this repo`)
      else
        note(
          'COV-1',
          `redundant: coverage-${sk} is enforced by default — can be dropped from [skills.${CHECKS_SECTION}]`
        )
    } else if (!(id in CHECK_DEFAULTS))
      warn(
        'CHECKS-1',
        `"${id}" is not an overridable check (overridable: ${Object.keys(CHECK_DEFAULTS).join(', ')}, or coverage-<skill>)`
      )
    else if (v !== CHECK_DEFAULTS[id])
      note(
        AREA_FOR_CHECK[id] ?? 'CHECKS-1',
        `override: ${v ? 'enforced' : 'not enforced'} for this repo (org default: ${CHECK_DEFAULTS[id] ? 'on' : 'off'})`
      )
    else
      note(
        AREA_FOR_CHECK[id] ?? 'CHECKS-1',
        `redundant: matches the org default (${v ? 'on' : 'off'}) — can be dropped from [skills.${CHECKS_SECTION}]`
      )
  }

  // CHECKS-2: validate down — every key in the owned table is a documented one, so a typo or stale option surfaces.
  for (const key of ki?.unknownKeys ?? [])
    warn(
      'CHECKS-2',
      `"${key}" is not a documented [skills.${KI_SECTION}] key (documented: ${KI_REPO_KEYS.join(', ')}) — correct or remove it`,
      KI_CONFIG
    )
  for (const problem of ki?.heldPathProblems ?? []) warn('CHECKS-2', problem, KI_CONFIG)

  // ── coverage cascade (gated on the ki-repo marker) ──
  // Only a confirmed ki-repo (.ki.toml present) is checked for declaring the
  // other governance skills that apply to it. A repo without the marker already
  // FAILed `ki-config` above and is NOT a ki-repo, so it is never told to opt in —
  // that would be a false positive on a plain git repo that merely looks similar.
  if (files.has(KI_CONFIG)) {
    const text = kiText ?? ''
    for (const c of COVERAGE) {
      if (!enforced(`coverage-${c.skill}`)) continue
      const declared = c.selection ? c.selection.declared(text) : declaresTable(text, c.table)
      const detected = c.detect(signals)
      const backed = detected || (c.backs?.(signals) ?? false)
      if (detected && !declared)
        fail(
          'COV-1',
          c.selection
            ? `looks governed by ${c.selection.governs} (${c.artifact}) but declares no ${c.selection.missing} — opt in, or set coverage-${c.skill} = false`
            : `looks governed by ki-${c.skill} (${c.artifact}) but declares no [skills.${c.table}] — opt in, or set coverage-${c.skill} = false`
        )
      else if (!c.selection && declared && !backed && !requiredByDeclared(text, c.table))
        warn(
          'COV-1',
          c.unbacked
            ? `declares [skills.${c.table}] but its AGENTS.md has no orientation section naming the Cairn store work package it serves — ${c.unbacked}`
            : `declares [skills.${c.table}] but no ${c.artifact} found — stale opt-in?`
        )
    }
    for (const area of LEGACY_WORKING_AREAS)
      if ([...signals.tree].some((p) => p.startsWith(area)))
        warn(
          'COV-1',
          `${area} is a thread-model working area, read for the tolerance window — its territory's migration moves it to the Cairn store's work/<territory>/<id>/`
        )
    if ([...signals.tree].some((p) => p.startsWith(EARLIER_PACKAGE_AREA)))
      warn(
        'COV-1',
        `${EARLIER_PACKAGE_AREA} holds an earlier copy of a work package and is out of place — a package lives in the Cairn store's work/<territory>/<id>/`
      )

    // ── primary structure ── STRUCT-1/2
    // Project and KB are mutually exclusive primaries: a Project declares no Knowledge Base
    // structure. Repository specialisations compose with either primary and do not count.
    const declaredKind = parseRepositoryConfiguration(text).repositoryType
    if (declaredKind === 'project' && declaresTable(text, skillTable('ki-repo-kb')))
      fail(
        'STRUCT-1',
        'repo_type = "project" declares the Knowledge Base structure [skills.ki-repo-kb] — choose Project or Knowledge Base, not both'
      )
    else if (declaredKind === 'kb' && declaresTable(text, skillTable('ki-repo-project')))
      fail(
        'STRUCT-1',
        'repo_type = "kb" declares the Project structure [skills.ki-repo-project] — choose Project or Knowledge Base, not both'
      )
    // A table for a retired skill the host skipped is stale; the host's retired list names it and its successor.
    if (enforced('structure'))
      for (const retired of retiredSkillTables)
        if (declaresTable(text, retired.skill)) warn('STRUCT-2', retiredTableMessage(retired))

    // ── website implementation ── STRUCT-3/4
    // A website selects one purpose-specific implementation with the core's `implementation` key.
    // Hosting adapters compose independently and are deliberately excluded.
    if (declaresTable(text, skillTable('ki-repo-website'))) {
      const implementation = declaredWebsiteImplementation(text)
      // `stack = "static"` stands in for the implementation: a plain static site selects neither.
      const staticStack = declaresStaticWebsiteStack(text)
      if (implementation !== undefined && !WEBSITE_IMPLEMENTATIONS.includes(implementation))
        fail(
          'STRUCT-3',
          `declares implementation = ${JSON.stringify(implementation)} under [skills.ki-repo-website] — choose content or interactive`
        )
      else if (staticStack && implementation !== undefined)
        warn(
          'STRUCT-4',
          `declares stack = "static" and implementation = "${String(implementation)}" — a static site selects no implementation; remove one`
        )
      else if (!staticStack && implementation === undefined)
        warn(
          'STRUCT-4',
          'declares [skills.ki-repo-website] but no implementation — set implementation = "content" or "interactive" under it, or declare stack = "static" for a plain static site'
        )
    }
  }

  for (const finding of dependabotPolicyFindings(signals.tree))
    (finding.level === 'FAIL' ? fail : warn)('DEP-1', finding.message, finding.subject)

  // Hosted checks must never execute during a local-content audit.
  if (hosted) {
    // TOGGLE-1: GitHub Issues follows the selected adapter; Wiki and Projects stay off.
    if (r.hasIssuesEnabled !== issuesPolicy.enabled)
      fail(
        'TOGGLE-1',
        `Issues are ${r.hasIssuesEnabled ? 'enabled' : 'disabled'} (want ${issuesPolicy.enabled ? 'enabled' : 'disabled'} because [skills.ki-work-github-issues] is ${issuesPolicy.enabled ? 'declared' : 'not declared'})`
      )
    if (enforced('wiki') && r.hasWikiEnabled) fail('TOGGLE-1', 'Wiki is enabled (want off)')
    if (enforced('projects') && r.hasProjectsEnabled) fail('TOGGLE-1', 'Projects are enabled (want off)')

    // TOPICS-1: topics are per-repo discovery metadata, not a fixed org set. A public
    // repo carries a non-empty topic set; where package.json declares "keywords" the two
    // lists must agree modulo GitHub's normalisation (keywords are the in-repo source of
    // truth and also reach any published npm package).
    if (r.visibility === 'PUBLIC' && enforced('topics')) {
      const topics = new Set(topicNames(r.repositoryTopics).map(normaliseTopic))
      const keywords = new Set(pkgKeywords(signals.pkg))
      if (topics.size === 0)
        fail('TOPICS-1', 'no topics — set discovery topics (sync package.json "keywords" where present)')
      else if (keywords.size) {
        const missing = [...keywords].filter((k) => !topics.has(k))
        const extra = [...topics].filter((t) => !keywords.has(t))
        if (missing.length || extra.length)
          fail(
            'TOPICS-1',
            `topics and package.json "keywords" differ — missing on GitHub: ${missing.join(', ') || '—'}; not in keywords: ${extra.join(', ') || '—'}`
          )
      }
    }

    // BP-1: branch-protection — default OFF — `main` is open unless this repo sets it true.
    if (enforced('branch-protection')) {
      let bp: {
        required_pull_request_reviews?: unknown
        required_status_checks?: { contexts?: string[]; checks?: { context: string }[] }
        required_linear_history?: { enabled?: boolean }
      } | null
      try {
        bp = (await ghJSON(`repos/${r.nameWithOwner}/branches/${DEFAULT_BRANCH}/protection`)) as typeof bp
      } catch {
        bp = null
      }
      if (!bp) fail('BP-1', `no branch protection on ${DEFAULT_BRANCH}`)
      else {
        if (bp.required_pull_request_reviews == null) fail('BP-1', 'does not require a pull request')
        const presentChecks =
          bp.required_status_checks?.checks?.map((c) => c.context) ?? bp.required_status_checks?.contexts ?? []
        if (!presentChecks.includes(REQUIRED_CHECK)) fail('BP-1', `required checks omit "${REQUIRED_CHECK}"`)
        if (bp.required_linear_history?.enabled !== true) fail('BP-1', 'does not require linear history')
      }
    }

    // ── layer 3: deeper GitHub ── DEP-1: Dependabot alerts/updates + PR-branch freshness
    if (!(await ghOk(`repos/${r.nameWithOwner}/vulnerability-alerts`))) fail('DEP-1', 'Dependabot alerts are off')
    try {
      if (
        ((await ghJSON(`repos/${r.nameWithOwner}/automated-security-fixes`)) as { enabled?: boolean }).enabled !== true
      )
        fail('DEP-1', 'Dependabot security updates are off')
    } catch {
      warn('DEP-1', 'could not read automated-security-fixes')
    }
    // "Always suggest updating pull request branches" — keeps PRs (Dependabot's included)
    // current with the base before merge, so a green PR is green against today's main.
    // REST-only: not exposed in the GraphQL `gh repo view` fields.
    try {
      if (
        ((await ghJSON(`repos/${r.nameWithOwner}`)) as { allow_update_branch?: boolean }).allow_update_branch !== true
      )
        fail('DEP-1', 'allow_update_branch is off ("Always suggest updating pull request branches")')
    } catch {
      warn('DEP-1', 'could not read allow_update_branch')
    }
    // SEC-1: secret scanning + push protection (public).
    if (r.visibility === 'PUBLIC' && (enforced('secret-scanning') || enforced('push-protection'))) {
      try {
        const sa = (
          (await ghJSON(`repos/${r.nameWithOwner}`)) as {
            security_and_analysis?: {
              secret_scanning?: { status?: string }
              secret_scanning_push_protection?: { status?: string }
            }
          }
        ).security_and_analysis
        if (enforced('secret-scanning') && sa?.secret_scanning?.status !== 'enabled')
          fail('SEC-1', 'secret scanning is off')
        if (enforced('push-protection') && sa?.secret_scanning_push_protection?.status !== 'enabled')
          fail('SEC-1', 'secret-scanning push protection is off')
      } catch {
        warn('SEC-1', 'could not read security_and_analysis')
      }
    }
    // ACT-1
    try {
      const al = ((await ghJSON(`repos/${r.nameWithOwner}/actions/permissions`)) as { allowed_actions?: string })
        .allowed_actions
      if (al && al !== ALLOWED_ACTIONS) warn('ACT-1', `allowed_actions is "${al}" (standard: ${ALLOWED_ACTIONS})`)
    } catch {
      /* not always readable */
    }
  }
  return f
}

// The agent runtimes the bootstrap linkers know how to install for. A repo may
// declare a subset in `[skills.ki-repo] supported_runtimes`; anything outside this set has no
// discovery path, so the linker would silently do nothing for it (RUNTIMES-1).
// DEP-1 file policy: Dependabot is a security signal, not an update channel. A workflow
// named for Dependabot auto-merge FAILs (unreviewed dependency merges are a supply-chain
// risk); a Dependabot configuration file WARNs, since it may tune security updates only.
// Routine version updates come from `bun run ki:deps:update`.
const DEPENDABOT_CONFIG = /^\.github\/dependabot\.ya?ml$/u
const DEPENDABOT_AUTO_MERGE_WORKFLOW = /^\.github\/workflows\/[^/]*dependabot[^/]*auto-?merge[^/]*\.ya?ml$/iu
export const dependabotPolicyFindings = (tree: ReadonlySet<string>): RepoEvidenceFinding[] =>
  [...tree].sort().flatMap((path): RepoEvidenceFinding[] => {
    if (DEPENDABOT_AUTO_MERGE_WORKFLOW.test(path))
      return [
        {
          level: 'FAIL',
          code: 'DEP-1',
          message: 'Dependabot auto-merge workflow present — remove it; dependency PRs need human review',
          subject: path
        }
      ]
    if (DEPENDABOT_CONFIG.test(path))
      return [
        {
          level: 'WARN',
          code: 'DEP-1',
          message:
            'Dependabot version-update configuration present — routine updates come from `bun run ki:deps:update`; keep it only to tune security updates',
          subject: path
        }
      ]
    return []
  })

export const KNOWN_RUNTIMES = ['claude-code', 'claude-desktop', 'chatgpt-codex']
const LOCAL_SELF_SOURCE = '.agents/skills/ki-self'
const CLAUDE_SELF_PROJECTION = '.claude/skills/ki-self'

export const runtimeSkillIgnoreRules = (runtimes: readonly string[]): string[] => [
  ...(runtimes.includes('claude-code') ? ['.claude/skills/*'] : []),
  ...(runtimes.includes('chatgpt-codex') ? ['.agents/skills/*'] : []),
  '!.agents/skills/ki-self/',
  '!.agents/skills/ki-self/**'
]

// Parse `supported_runtimes = ["a", "b"]` from the [skills.ki-repo] table only (the documented
// home of the key — table-aware, unlike the bootstrap resolver's tolerant match).
// Returns null when the key is absent (the ["claude-code"] default applies, nothing to
// check), else the declared list (possibly empty).
export function parseSupportedRuntimes(text: string): { runtimes: string[]; rootTables: string[]; issue?: string } {
  let document: Record<string, unknown>
  try {
    document = TOML.parse(text) as Record<string, unknown>
  } catch {
    return { runtimes: [], rootTables: [], issue: 'must be valid TOML' }
  }
  const rootTables = Object.entries(declaredSkills(document))
    .filter(([, value]) => value && typeof value === 'object' && !Array.isArray(value))
    .map(([name]) => name)
  const table = declaredSkills(document)[KI_SECTION]
  if (!table || typeof table !== 'object' || Array.isArray(table))
    return { runtimes: [], rootTables, issue: `must contain a [skills.${KI_SECTION}] table` }
  const runtimes = (table as Record<string, unknown>).supported_runtimes
  if (runtimes === undefined) return { runtimes: [], rootTables, issue: 'is required' }
  if (!Array.isArray(runtimes)) return { runtimes: [], rootTables, issue: 'must be an array of runtime names' }
  if (runtimes.length === 0) return { runtimes: [], rootTables, issue: 'must not be empty' }
  if (runtimes.some((runtime) => typeof runtime !== 'string'))
    return { runtimes: [], rootTables, issue: 'must contain only runtime names' }
  const list = runtimes as string[]
  if (new Set(list).size !== list.length) return { runtimes: [], rootTables, issue: 'must not repeat a runtime' }
  return { runtimes: list, rootTables }
}

const localState = (path: string): ReturnType<typeof lstatSync> | undefined => {
  if (heldHere(path)) return undefined
  try {
    return lstatSync(path)
  } catch {
    return undefined
  }
}

const localKiSelfFindings = (dir: string, runtimes: readonly string[]): Finding[] => {
  const { f, fail } = mk()
  const source = join(dir, LOCAL_SELF_SOURCE)
  const projection = join(dir, CLAUDE_SELF_PROJECTION)
  if (heldHere(source) || heldHere(projection))
    return [heldNote('the repository-local ki-self skill', LOCAL_SELF_SOURCE)]
  const sourceState = localState(source)
  const projectionState = localState(projection)

  // A repository-local ki-self is optional. Once either the canonical source or
  // runtime projection exists, however, its ownership and runtime shape are fixed.
  if (!sourceState && !projectionState) return f

  const sourceSkill = join(source, 'SKILL.md')
  const sourceIsCanonical = Boolean(
    sourceState?.isDirectory() && !sourceState.isSymbolicLink() && localState(sourceSkill)?.isFile()
  )
  if (!sourceIsCanonical) {
    fail('RUNTIMES-3', `${LOCAL_SELF_SOURCE}/ must be a physical directory containing SKILL.md`, LOCAL_SELF_SOURCE)
    return f
  }

  if (runtimes.includes('claude-code')) {
    if (!projectionState) {
      fail(
        'RUNTIMES-3',
        `declares claude-code but lacks the ${CLAUDE_SELF_PROJECTION} projection`,
        CLAUDE_SELF_PROJECTION
      )
      return f
    }
    if (!projectionState.isSymbolicLink()) {
      fail(
        'RUNTIMES-3',
        `${CLAUDE_SELF_PROJECTION} must be a relative symbolic link to ${LOCAL_SELF_SOURCE}`,
        CLAUDE_SELF_PROJECTION
      )
      return f
    }
    const target = readlinkSync(projection)
    if (isAbsolute(target)) {
      fail(
        'RUNTIMES-3',
        `${CLAUDE_SELF_PROJECTION} must use a relative symbolic link to ${LOCAL_SELF_SOURCE}`,
        CLAUDE_SELF_PROJECTION
      )
      return f
    }
    try {
      if (realpathSync(projection) !== realpathSync(source))
        fail('RUNTIMES-3', `${CLAUDE_SELF_PROJECTION} must resolve to ${LOCAL_SELF_SOURCE}`, CLAUDE_SELF_PROJECTION)
    } catch {
      fail(
        'RUNTIMES-3',
        `${CLAUDE_SELF_PROJECTION} must be a non-broken relative symbolic link to ${LOCAL_SELF_SOURCE}`,
        CLAUDE_SELF_PROJECTION
      )
    }
  } else if (projectionState) {
    fail(
      'RUNTIMES-3',
      `${CLAUDE_SELF_PROJECTION} is present but claude-code is not declared in supported_runtimes`,
      CLAUDE_SELF_PROJECTION
    )
  }

  return f
}

const VENDORED_SKILL_ROOT = '.agents/skills'
const CLAUDE_SKILL_ROOT = '.claude/skills'
const COMMIT_NAME = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/
const VENDORED_STD = 'references/standard-configuration.md#434-vendored-skills'

/** The `name` a SKILL.md front matter declares, or undefined where it declares none. */
const skillFrontMatterName = (text: string): string | undefined => {
  const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(text)?.[1] ?? ''
  return /^name:[ \t]*["']?([^"'\r\n]*?)["']?[ \t]*$/mu.exec(frontMatter)?.[1]
}

// RUNTIMES-6: a skill declared `mode = "vendored"` is the repository's committed copy. Its
// `.agents/skills/<name>/` source is physical and names the skill, and a declared claude-code
// runtime reaches it through a relative `.claude/skills/<name>` link. `mode` and `commit` are the
// `.ki.toml` contract's host-owned keys; the host compares the copy with `commit` itself.
const vendoredSkillFindings = (dir: string, text: string, runtimes: readonly string[]): Finding[] => {
  const { f, fail } = mk()
  let document: Record<string, unknown>
  try {
    document = TOML.parse(text) as Record<string, unknown>
  } catch {
    // parseSupportedRuntimes has already reported unparseable TOML.
    return f
  }
  const push = (message: string, file = KI_CONFIG): void => fail('RUNTIMES-6', message, file, VENDORED_STD)
  for (const [name, table] of Object.entries(declaredSkills(document))) {
    if (!table || typeof table !== 'object' || Array.isArray(table)) continue
    const { mode, commit } = table as { mode?: unknown; commit?: unknown }
    if (mode === undefined || mode === 'current') continue
    if (mode !== 'vendored') {
      push(`[skills.${name}] mode must be "current" or "vendored"`)
      continue
    }
    if (commit !== undefined && (typeof commit !== 'string' || !COMMIT_NAME.test(commit)))
      push(`[skills.${name}] commit must be a full lower-case Git commit hash`)
    if (name === 'ki-self') {
      push('[skills.ki-self] is repository-local and cannot be vendored')
      continue
    }
    if (name === 'ki-repo') {
      push('[skills.ki-repo] audits vendored copies and cannot be vendored')
      continue
    }
    const sourcePath = `${VENDORED_SKILL_ROOT}/${name}`
    const source = join(dir, sourcePath)
    const projectionHeld = heldHere(join(dir, `${CLAUDE_SKILL_ROOT}/${name}`))
    if (heldHere(source) || projectionHeld) {
      f.push(heldNote(`vendored skill ${name}`, sourcePath))
      continue
    }
    const sourceState = localState(source)
    const skillState = localState(join(source, 'SKILL.md'))
    if (!sourceState?.isDirectory() || !skillState?.isFile()) {
      push(`vendored ${name} must keep a physical ${sourcePath}/ containing SKILL.md`, sourcePath)
      continue
    }
    if (skillFrontMatterName(readFileSync(join(source, 'SKILL.md'), 'utf8')) !== name)
      push(`${sourcePath}/SKILL.md must name ${name} in its front matter`, sourcePath)
    const projectionPath = `${CLAUDE_SKILL_ROOT}/${name}`
    const projection = join(dir, projectionPath)
    const projectionState = localState(projection)
    if (!runtimes.includes('claude-code')) {
      if (projectionState)
        push(`${projectionPath} is present but claude-code is not declared in supported_runtimes`, projectionPath)
      continue
    }
    if (!projectionState?.isSymbolicLink() || isAbsolute(readlinkSync(projection))) {
      push(`declares claude-code, so ${projectionPath} must be a relative link to ${sourcePath}`, projectionPath)
      continue
    }
    let resolved: string | undefined
    try {
      resolved = realpathSync(projection)
    } catch {
      resolved = undefined
    }
    if (resolved !== realpathSync(source)) push(`${projectionPath} must resolve to ${sourcePath}`, projectionPath)
  }
  return f
}

// RUNTIMES-8: a repository-local skill link that does not resolve is a leftover of a skill the
// backpack has since retired, renamed or moved. The links are machine-local, so the check reads
// the checkout in front of it; the host's `ki repo repair` re-points or removes them.
const skillLinkFindings = (dir: string, text: string): Finding[] => {
  const { f, warn } = mk()
  let vendored = new Set<string>()
  try {
    vendored = new Set(
      Object.entries(declaredSkills(TOML.parse(text) as Record<string, unknown>))
        .filter(([, table]) => (table as { mode?: unknown } | null)?.mode === 'vendored')
        .map(([name]) => name)
    )
  } catch {
    // parseSupportedRuntimes has already reported unparseable TOML.
  }
  for (const root of [VENDORED_SKILL_ROOT, CLAUDE_SKILL_ROOT]) {
    if (heldHere(join(dir, root))) {
      f.push(heldNote(`the ${root} skill links`, root))
      continue
    }
    let names: string[]
    try {
      names = readdirSync(join(dir, root)).sort()
    } catch {
      continue
    }
    for (const name of names) {
      // Only `ki-` links are KI's: `ki repo repair` leaves other entries to the tools that own them.
      // ki-self is RUNTIMES-3's and a vendored copy RUNTIMES-6's.
      if (!name.startsWith('ki-') || name === 'ki-self' || vendored.has(name)) continue
      const path = join(dir, root, name)
      if (heldHere(path)) continue
      if (!localState(path)?.isSymbolicLink() || existsSync(path)) continue
      warn(
        'RUNTIMES-8',
        `${root}/${name} is a link to ${readlinkSync(path)}, which does not exist: its skill was retired, renamed or moved in the backpack; run \`ki repo repair\` to re-point or remove it`,
        `${root}/${name}`,
        'references/standard-repository.md'
      )
    }
  }
  return f
}

const HEADROOM_LEARN_START = '<!-- headroom:learn:start -->'
const HEADROOM_LEARN_END = '<!-- headroom:learn:end -->'

const withoutCompleteHeadroomBlocks = (text: string): string => {
  let remaining = text
  let start = remaining.indexOf(HEADROOM_LEARN_START)
  while (start >= 0) {
    const end = remaining.indexOf(HEADROOM_LEARN_END, start + HEADROOM_LEARN_START.length)
    if (end < 0) break
    remaining = `${remaining.slice(0, start)}${remaining.slice(end + HEADROOM_LEARN_END.length)}`
    start = remaining.indexOf(HEADROOM_LEARN_START)
  }
  return remaining
}

const substantiveOrientationLineCount = (text: string): number =>
  withoutCompleteHeadroomBlocks(text)
    .replace(/<!--[\s\S]*?-->/gu, '')
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#') && !/^@[A-Z0-9][A-Z0-9._/-]*\.md$/iu.test(line)).length

const localRuntimeOrientationFindings = (dir: string, runtimes: readonly string[]): Finding[] => {
  const { f, warn } = mk()
  if (!runtimes.some((runtime) => runtime !== 'claude-code')) return f

  const agentsPath = join(dir, 'AGENTS.md')
  if (heldHere(agentsPath)) return [heldNote('the root AGENTS.md', 'AGENTS.md')]
  const agentsState = localState(agentsPath)
  if (!agentsState?.isFile() || agentsState.isSymbolicLink()) {
    warn('RUNTIMES-4', 'multi-runtime repository requires a physical root AGENTS.md', 'AGENTS.md')
    return f
  }

  const agentsSource = readFileSync(agentsPath, 'utf8')
  const agentsLines = agentsSource
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('<!--'))
  const agentsProse = agentsLines.filter((line) => !line.startsWith('#'))
  const agentsText = agentsProse.join('\n')
  const reverseImport = agentsLines.includes('@CLAUDE.md')
  const redirectShaped =
    agentsProse.length <= 2 && /CLAUDE\.md/iu.test(agentsText) && /\b(read|see|orientation)\b/iu.test(agentsText)
  if (reverseImport || redirectShaped) {
    warn('RUNTIMES-4', 'root AGENTS.md redirects shared orientation to CLAUDE.md', 'AGENTS.md')
  }

  const claudePath = join(dir, 'CLAUDE.md')
  const claudeState = localState(claudePath)
  if (heldHere(claudePath)) {
    f.push(heldNote('the root CLAUDE.md', 'CLAUDE.md'))
  } else if (claudeState && (!claudeState.isFile() || claudeState.isSymbolicLink())) {
    warn('RUNTIMES-4', 'root CLAUDE.md must be a physical file when present', 'CLAUDE.md')
  } else if (claudeState?.isFile()) {
    const claudeSource = readFileSync(claudePath, 'utf8')
    if (!claudeSource.split(/\r?\n/u).includes('@AGENTS.md')) {
      warn('RUNTIMES-4', 'root CLAUDE.md must contain a bare @AGENTS.md import line', 'CLAUDE.md')
    } else {
      const agentsWeight = substantiveOrientationLineCount(agentsSource)
      const claudeWeight = substantiveOrientationLineCount(claudeSource)
      if (claudeWeight >= 8 && claudeWeight > agentsWeight * 2) {
        warn(
          'RUNTIMES-4',
          'root CLAUDE.md appears to contain shared repository orientation that belongs in AGENTS.md',
          'CLAUDE.md'
        )
      }
    }
  }

  return f
}

// RUNTIMES-1: validate the required `[skills.ki-repo] supported_runtimes` declaration. A pure
// local .ki.toml read — offline-safe, sitting beside vendor-integrity. Every
// name must be a runtime the linkers recognise; the support surface is never inferred.
export const requiredRuntimeSkills = (runtimes: readonly string[]): readonly string[] => {
  const required = new Set(['ki-env-binding', 'ki-env-tokenomics'])
  if (runtimes.includes('claude-code') || runtimes.includes('chatgpt-codex')) required.add('ki-env-housekeeping')
  return [...required].sort()
}

function localConfigFindings(dir: string, held: readonly string[] = []): Finding[] {
  return withHeldReads(dir, held, () => readLocalConfigFindings(dir))
}

function readLocalConfigFindings(dir: string): Finding[] {
  const { f, fail, warn } = mk()
  const cfgPath = join(dir, KI_CONFIG)
  if (!existsSync(cfgPath)) return f
  const parsed = parseSupportedRuntimes(readFileSync(cfgPath, 'utf8'))
  if (parsed.issue) {
    fail('RUNTIMES-1', `[skills.${KI_SECTION}] supported_runtimes ${parsed.issue}`, KI_CONFIG)
    return f
  }
  const retired = parsed.runtimes.filter((rt) => rt === 'codex')
  if (retired.length)
    fail(
      'RUNTIMES-1',
      `[skills.${KI_SECTION}] supported_runtimes uses retired runtime(s): ${retired.join(', ')}; use chatgpt-codex`,
      KI_CONFIG
    )
  if (retired.length) return f
  const unknown = parsed.runtimes.filter((rt) => !KNOWN_RUNTIMES.includes(rt))
  if (unknown.length)
    fail(
      'RUNTIMES-1',
      `[skills.${KI_SECTION}] supported_runtimes names unknown runtime(s): ${unknown.join(', ')} (known: ${KNOWN_RUNTIMES.join(', ')})`,
      KI_CONFIG
    )
  if (unknown.length) return f

  // RUNTIMES-7: every repository declares every runtime; a narrower list is an
  // evidenced exception, the declared divergence `all-runtimes = false`, which the override
  // notes report, so only an undeclared narrower list warns.
  const missingRuntimes = KNOWN_RUNTIMES.filter((rt) => !parsed.runtimes.includes(rt))
  const narrowerDeclared = parseKiConfig(readFileSync(cfgPath, 'utf8'))?.checks['all-runtimes'] === false
  if (missingRuntimes.length && !narrowerDeclared)
    warn(
      'RUNTIMES-7',
      `[skills.${KI_SECTION}] supported_runtimes omits ${missingRuntimes.join(', ')}: declare every runtime, or record the evidenced exception as all-runtimes = false in [skills.${CHECKS_SECTION}]`,
      KI_CONFIG,
      'references/standard-configuration.md#431-declaring-backpacks-and-skills'
    )

  const required = requiredRuntimeSkills(parsed.runtimes)
  const declared = new Set(parsed.rootTables)
  const missing = required.filter((skill) => !declared.has(skill))
  if (missing.length)
    fail(
      'RUNTIMES-2',
      `supported runtime coverage requires missing table(s): ${missing.map((skill) => `[skills.${skill}]`).join(', ')}`,
      KI_CONFIG
    )
  f.push(...localKiSelfFindings(dir, parsed.runtimes))
  f.push(...vendoredSkillFindings(dir, readFileSync(cfgPath, 'utf8'), parsed.runtimes))
  f.push(...skillLinkFindings(dir, readFileSync(cfgPath, 'utf8')))
  f.push(...localRuntimeOrientationFindings(dir, parsed.runtimes))
  return f
}

// ── discovery ────────────────────────────────────────────────────────────────
type Target = { label: string; nameWithOwner: string | null; dir?: string; note?: string }
const GH_REMOTE = /github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/
const gitOrigin = (dir: string): string | null => {
  try {
    return execFileSync('git', ['-C', dir, 'remote', 'get-url', 'origin'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim()
  } catch {
    return null
  }
}
function repoDirsUnder(path: string): string[] {
  if (existsSync(join(path, '.git'))) return [path]
  return readdirSync(path, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules')
    .map((e) => join(path, e.name))
    .filter((d) => existsSync(join(d, '.git')))
    .sort()
}
function localTargets(path: string): Target[] {
  const abs = resolve(path)
  const dirs = repoDirsUnder(abs)
  if (dirs.length === 0) throw new Error(`no git repos found at ${abs}`)
  return dirs.map((dir) => {
    const label = dir.split('/').pop() ?? dir
    const m = gitOrigin(dir)?.match(GH_REMOTE)
    return m
      ? { label, nameWithOwner: `${m[1]}/${m[2]}`, dir }
      : { label, nameWithOwner: null, dir, note: 'origin not on github.com' }
  })
}
async function orgTargets(org: string): Promise<Target[]> {
  const repos: { nameWithOwner: string }[] = JSON.parse(
    await gh(['repo', 'list', org, '--limit', '200', '--json', 'nameWithOwner'])
  )
  return repos
    .map((r) => ({ label: r.nameWithOwner, nameWithOwner: r.nameWithOwner }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

export type RepoAuditCollection = {
  target: string
  findings: readonly RepoEvidenceFinding[]
  educate?: string
}

const evidenceLevel = (level: Level): RepoEvidenceLevel => level

const LIVE_GITHUB_AREAS = new Set([
  'ACCESS-1',
  'GH-1',
  'MERGE-1',
  'TOGGLE-1',
  'VIS-1',
  'TOPICS-1',
  'BP-1',
  'DEP-1',
  'SEC-1',
  'ACT-1'
])
const MIXED_EVIDENCE_AREAS = new Set(['GH-2', 'GH-3', 'PKG-1'])
const CONTENT_AREAS = new Set([
  'DEP-1',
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
  'KIND-1',
  'KIND-2',
  'KIND-3',
  'MATURITY-1',
  'GH-2',
  'GH-3',
  'PKG-1',
  'RUNTIMES-5',
  'CHECKS-1',
  'CHECKS-2',
  'COV-1',
  'STRUCT-1',
  'STRUCT-2',
  'STRUCT-3',
  'STRUCT-4'
])

const findingSource = (area: string, content: ContentSource, live = true): string => {
  if (!live) return content
  if (LIVE_GITHUB_AREAS.has(area)) return 'GitHub live state'
  if (MIXED_EVIDENCE_AREAS.has(area)) return `${content} + GitHub live state`
  return content
}

const scoped = (nwo: string, finding: Finding, content: ContentSource, live = true): string =>
  `${nwo} [${findingSource(finding.area, content, live)}]${finding.file ? `/${finding.file}` : ''}`

const auditLocalContent = async (nwo: string, content: ContentEvidence): Promise<Finding[]> => {
  const visibility = content.ki?.visibility?.toUpperCase() === 'PUBLIC' ? 'PUBLIC' : 'PRIVATE'
  const license = content.ki?.license?.toLowerCase() ?? DEFAULT_LICENSE.toLowerCase()
  const description = content.ki?.description?.trim() ?? ''
  const virtualRepo: Repo = {
    nameWithOwner: nwo,
    visibility,
    isArchived: false,
    defaultBranchRef: { name: DEFAULT_BRANCH },
    mergeCommitAllowed: false,
    squashMergeAllowed: true,
    rebaseMergeAllowed: false,
    deleteBranchOnMerge: true,
    hasIssuesEnabled: githubIssuesPolicy(content.kiText, nwo).enabled,
    hasProjectsEnabled: false,
    hasWikiEnabled: false,
    repositoryTopics: pkgKeywords(content.signals.pkg),
    licenseInfo: { key: license },
    description
  }
  const held = content.heldFiles ?? []
  const findings = (
    await auditRepo(
      virtualRepo,
      content.files,
      content.ki,
      content.kiText,
      content.readme,
      content.gitignore,
      content.signals,
      'content-only'
    )
  ).filter((finding) => CONTENT_AREAS.has(finding.area))
  if (held.length === 0) return findings
  // A finding about a held root file's content would have read it: withhold it, and say so.
  const mentions = (finding: Finding, name: string): boolean =>
    finding.msg.includes(name) || (finding.file?.includes(name) ?? false)
  return [
    ...findings.filter((finding) => !held.some((name) => mentions(finding, name))),
    heldNote(`${held.length} root path(s)`, '.')
  ]
}

// ── evidence collection ───────────────────────────────────────────────────
export const collectAuditFindings = async (
  argv: readonly string[],
  emit?: RubricEmitter,
  retiredSkills: readonly RetiredSkillTable[] = []
): Promise<RepoAuditCollection> => {
  ghEmit = emit
  retiredSkillTables = retiredSkills
  try {
    return await collect(argv)
  } finally {
    ghEmit = undefined
    retiredSkillTables = []
  }
}

const collect = async (argv: readonly string[]): Promise<RepoAuditCollection> => {
  const offline = argv.includes('--offline') || process.env.KI_REPO_OFFLINE === '1'
  // `--educate` prints the default [skills.ki-repo] block for a new repo's
  // .ki.toml (authoring creates the keys; the author edits the values).
  if (argv.includes('--educate')) {
    return { target: resolve('.'), findings: [], educate: KI_DEFAULT }
  }
  const orgIdx = argv.indexOf('--org')
  let targets: Target[]
  try {
    if (orgIdx !== -1) {
      const org = argv[orgIdx + 1]
      if (!org) throw new Error('usage: audit.ts --org <org>')
      if (offline) throw new Error('offline evidence requires a local checkout; --org is unavailable')
      targets = await orgTargets(org)
    } else {
      const path = argv.find((a) => !a.startsWith('-')) ?? '.'
      targets = localTargets(path)
    }
  } catch (e) {
    return {
      target: resolve('.'),
      findings: [
        {
          level: 'FAIL',
          code: 'ACCESS-1',
          message: `could not enumerate audit targets: ${String((e as Error).message ?? e).split('\n')[0]}`
        }
      ]
    }
  }

  const reportTarget = resolve('.')
  const all: { level: Level; area: string; msg: string; ref?: string; file?: string }[] = []
  for (const t of targets) {
    // Runtime declarations are local-checkout evidence only; an `--org` run has no
    // filesystem and therefore does not manufacture it from a remote response.
    // The declaration is the one read of a held repository: a wholly held one is reported, never opened further.
    const held = t.dir ? readHeldPaths(t.dir) : []
    if (t.dir && isHeld(held, '.')) {
      all.push({
        level: 'INFO',
        area: 'ACCESS-1',
        msg: `${HELD_NOT_EVALUATED}: this repository declares itself held in \`held_paths\`, so no file in it was read and this audit says nothing about it`,
        ref: STD,
        file: `${t.label} [local checkout]`
      })
      continue
    }
    const localFindings = t.dir ? localConfigFindings(t.dir, held) : []
    let localContent: ContentEvidence | undefined
    if (t.dir) {
      try {
        localContent = localContentEvidence(t.dir, held)
      } catch (error) {
        all.push({
          level: 'FAIL',
          area: 'ACCESS-1',
          msg: `could not read local checkout evidence: ${String((error as Error).message ?? error).split('\n')[0]}`,
          ref: STD,
          file: `${t.label} [local checkout]`
        })
        continue
      }
    }
    // Decide before authentication: even gh auth status can contact its provider.
    if (offline || !t.nameWithOwner) {
      all.push({
        level: 'NOT_APPLICABLE',
        area: 'ACCESS-1',
        msg: offline ? 'offline local evidence requested — GitHub checks skipped' : (t.note ?? 'GitHub checks skipped'),
        ref: STD,
        file: t.label
      })
      if (localContent) {
        for (const x of await auditLocalContent(t.nameWithOwner ?? t.label, localContent))
          all.push({
            level: x.level,
            area: x.area,
            msg: x.msg,
            ref: x.ref,
            file: scoped(t.label, x, localContent.source, false)
          })
      }
      for (const x of localFindings)
        all.push({ level: x.level, area: x.area, msg: x.msg, ref: x.ref, file: scoped(t.label, x, 'local checkout') })
      continue
    }
    // gh unauthenticated (typically CI): every GitHub-touching check is impossible, so skip
    // them as NOT_APPLICABLE rather than emitting a spurious access-FAIL. The offline vendor-integrity
    // findings above still count — that is the value this gate carries in CI (see ci.yml).
    if (!(await ghAuthed())) {
      const note = 'gh not authenticated — GitHub checks skipped (gh auth login)'
      all.push({ level: 'NOT_APPLICABLE', area: 'ACCESS-1', msg: note, ref: STD, file: t.nameWithOwner })
      if (localContent) {
        for (const x of await auditLocalContent(t.nameWithOwner, localContent))
          all.push({
            level: x.level,
            area: x.area,
            msg: x.msg,
            ref: x.ref,
            file: scoped(t.nameWithOwner, x, localContent.source, false)
          })
      }
      for (const x of localFindings)
        all.push({
          level: x.level,
          area: x.area,
          msg: x.msg,
          ref: x.ref,
          file: scoped(t.nameWithOwner, x, 'local checkout')
        })
      continue
    }
    let findings: Finding[]
    try {
      const r = JSON.parse(await gh(['repo', 'view', t.nameWithOwner, '--json', REPO_FIELDS])) as Repo
      const branch = r.defaultBranchRef?.name ?? DEFAULT_BRANCH
      const content = localContent ?? (await remoteContentEvidence(t.nameWithOwner, branch))
      // overrides are applied inside auditRepo: a not-enforced check simply does not fail
      // and is reported as INFO. No post-filtering here.
      findings = [
        ...(await auditRepo(
          r,
          content.files,
          content.ki,
          content.kiText,
          content.readme,
          content.gitignore,
          content.signals
        )),
        ...localFindings
      ]
      for (const x of findings)
        all.push({
          level: x.level,
          area: x.area,
          msg: x.msg,
          ref: x.ref,
          file: scoped(t.nameWithOwner, x, content.source)
        })
    } catch {
      findings = [
        {
          level: 'NOT_APPLICABLE',
          area: 'ACCESS-1',
          msg: 'Could not read the repository via gh — GitHub checks skipped (network or insufficient scope).',
          ref: STD
        },
        ...localFindings
      ]
      if (localContent) {
        for (const x of await auditLocalContent(t.nameWithOwner, localContent))
          all.push({
            level: x.level,
            area: x.area,
            msg: x.msg,
            ref: x.ref,
            file: scoped(t.nameWithOwner, x, localContent.source, false)
          })
      }
      for (const x of findings) {
        const source = x.area === 'RUNTIMES-1' || x.area === 'RUNTIMES-2' ? 'local checkout' : 'GitHub default branch'
        all.push({ level: x.level, area: x.area, msg: x.msg, ref: x.ref, file: scoped(t.nameWithOwner, x, source) })
      }
    }
  }

  return {
    target: reportTarget,
    findings: all.map(({ level, area, msg, file }) => ({
      level: evidenceLevel(level),
      code: area,
      message: msg,
      ...(file ? { subject: file } : {})
    }))
  }
}
