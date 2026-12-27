import { afterEach, describe, expect, spyOn, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import * as fs from 'node:fs'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync
} from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricContextOptions } from '../../shared/rubric.ts'
import { FILES } from '../items/files.ts'
import definition from '../items/index.ts'
import { RUNTIMES } from '../items/runtimes.ts'
import { STRUCT } from '../items/structure.ts'
import { WORK } from '../items/working-areas.ts'
import {
  COVERAGE_REQUIRED_BY,
  collectAuditFindings,
  detectedCoverageSkills,
  KI_CONFIGURATION_HEADER,
  localTreePaths,
  parseRepositoryConfiguration,
  parseWorkingAreaKeepFromText,
  vendoredPackageSources
} from './audit.ts'
import {
  chatExportFiles,
  chatExportFolders,
  createRepoSession,
  declaredWorkspaceRoots,
  docsPageOutcomes,
  type FilesRubricContext,
  fileNameOutcomes,
  folderNameOutcomes,
  isKebabFileName,
  trackedFiles,
  trackedFolders,
  trackedGraphFolders,
  tradesAreaOutcomes,
  type WorkingAreasRubricContext
} from './repository.ts'
import { inboundCurrentOutcomes, nestedWorkingCopyOutcomes, outboundAwaitingOutcomes } from './working-areas.ts'

const roots: string[] = []

test('ki-detects registry exactly matches executable coverage targets', () => {
  const text = readFileSync(join(import.meta.dir, '../../../SKILL.md'), 'utf8')
  const document = text.match(/^---\n([\s\S]*?)\n---/)?.[1]
  if (!document) throw new Error('ki-repo SKILL.md has no frontmatter')
  const frontmatter = Bun.YAML.parse(document) as Record<string, unknown>
  expect(frontmatter['ki-detects']).toEqual(detectedCoverageSkills())
})

test('coverage requirements match the collection dependency closure', () => {
  const skillsRoot = join(import.meta.dir, '../../../../..')
  const dependsOn = new Map<string, readonly string[]>()
  for (const area of readdirSync(skillsRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory()))
    for (const skill of readdirSync(join(skillsRoot, area.name), { withFileTypes: true })) {
      const path = join(skillsRoot, area.name, skill.name, 'SKILL.md')
      const document = skill.isDirectory() && readFileSync(path, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1]
      if (!document) continue
      const frontmatter = Bun.YAML.parse(document) as Record<string, unknown>
      dependsOn.set(skill.name, (frontmatter['ki-depends-on'] as string[] | undefined) ?? [])
    }
  const closure = (name: string, seen = new Set<string>()): Set<string> => {
    for (const dependency of dependsOn.get(name) ?? [])
      if (!seen.has(dependency)) closure(dependency, seen.add(dependency))
    return seen
  }
  const coverage = new Set(detectedCoverageSkills())
  const expected: Record<string, string[]> = {}
  for (const name of [...dependsOn.keys()].sort())
    for (const dependency of closure(name))
      if (coverage.has(dependency)) expected[dependency] = [...(expected[dependency] ?? []), name]

  expect(COVERAGE_REQUIRED_BY).toEqual(expected)
})

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const repository = (): string => {
  const root = tempDir('ki-repo-session-')
  roots.push(root)
  execFileSync('git', ['init', '--quiet', root])
  return root
}

const options = (root: string, mode: 'audit' | 'conform'): RubricContextOptions => ({
  mode,
  repository: root,
  userHome: root,
  configuration: {}
})

const inspect = (root: string) => ({
  target: root,
  findings: [
    { level: 'FAIL' as const, code: 'FILES-1', message: 'required files are absent' },
    { level: 'FAIL' as const, code: 'FILES-2', message: 'repository identity is absent' },
    { level: 'FAIL' as const, code: 'FILES-3', message: 'authoring marker is absent' },
    { level: 'FAIL' as const, code: 'FILES-4', message: 'runtime skill ignore rules are absent' },
    { level: 'FAIL' as const, code: 'FILES-5', message: 'configuration header is absent' }
  ]
})

const runFilesConform = (context: FilesRubricContext): void => {
  for (const item of FILES.items) item.mechanical?.conform?.run(context)
}

const filesContext = (session: Awaited<ReturnType<typeof createRepoSession>>): FilesRubricContext => {
  const [subject] = session.subjects
  if (!subject) throw new Error('ki-repo session did not expose its repository subject')
  return FILES.selectContext(subject.context())
}

const workingAreasContext = (session: Awaited<ReturnType<typeof createRepoSession>>): WorkingAreasRubricContext => {
  const [subject] = session.subjects
  if (!subject) throw new Error('ki-repo session did not expose its repository subject')
  return WORK.selectContext(subject.context())
}

const runWorkingAreasConform = (context: WorkingAreasRubricContext): void => {
  for (const item of WORK.items) item.mechanical?.conform?.run(context)
}

const runtimesContext = (session: Awaited<ReturnType<typeof createRepoSession>>) => {
  const subject = session.subjects.find(({ families }) => families.includes('RUNTIMES'))
  if (!subject) throw new Error('ki-repo session did not expose its runtime subject')
  return RUNTIMES.selectContext(subject.context())
}

const runRuntimeCoverageConform = (session: Awaited<ReturnType<typeof createRepoSession>>): void => {
  const item = RUNTIMES.items.find(({ code }) => code === 'RUNTIMES-2')
  item?.mechanical?.conform?.run(runtimesContext(session))
}

const applyWrites = (
  root: string,
  writes: ReturnType<Awaited<ReturnType<typeof createRepoSession>>['proposal']>['writes']
): void => {
  for (const write of writes) {
    const path = join(root, write.path)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, write.content)
  }
}

describe('ki-repo session', () => {
  test('gives every family with a mechanical criterion an audit subject', async () => {
    const root = repository()
    const session = await createRepoSession(options(root, 'audit'), inspect)
    const covered = new Set(session.subjects.flatMap(({ families }) => families))
    const mechanical = definition.families
      .filter((family) => family.items.some((item) => item.mechanical))
      .map((family) => family.code)
    expect(mechanical.filter((code) => !covered.has(code))).toEqual([])
  })

  test('coalesces two item actions into one explicit config create plus one gitignore create', async () => {
    const root = repository()
    const session = await createRepoSession(options(root, 'conform'), inspect)
    const context = filesContext(session)
    runFilesConform(context)

    const proposal = session.proposal()
    expect(proposal.writes.map((write) => write.path)).toEqual(['.ki.toml', '.gitignore'])
    expect(proposal.writes[0]?.create).toBe(true)
    expect(
      proposal.writes[0]?.content.startsWith(
        '# Knowledge Islands repository configuration.\n# Its presence declares conformance with the Knowledge Islands repository standard.\n\n'
      )
    ).toBe(true)
    expect(proposal.writes[0]?.content).toContain('[skills.ki-repo]')
    expect(proposal.writes[0]?.content).toContain('[skills.ki-authoring]')
  })

  test('adds only the header and missing exact root markers while preserving original bytes', async () => {
    const root = repository()
    const original = '# retained\n[skills.ki-repo.checks]\nwiki = false\n'
    writeFileSync(join(root, '.ki.toml'), original)
    const session = await createRepoSession(options(root, 'conform'), inspect)
    runFilesConform(filesContext(session))

    const config = session.proposal().writes.find((write) => write.path === '.ki.toml')
    expect(config?.create).toBeUndefined()
    expect(
      config?.content.startsWith(
        '# Knowledge Islands repository configuration.\n# Its presence declares conformance with the Knowledge Islands repository standard.\n\n'
      )
    ).toBe(true)
    expect(config?.content).toContain(original)
    expect(config?.content).toContain('\n[skills.ki-repo]\n')
    expect(config?.content).toContain('\n[skills.ki-authoring]\n')
  })

  test('replaces legacy runtime-skill ignores with the canonical ki-self exception', async () => {
    const root = repository()
    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\nrepo_type = "project"\nprimary_shape = "ki-repo-project"\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n[skills.ki-repo-project]\n'
    )
    mkdirSync(join(root, '.agents', 'skills', 'ki-self'), { recursive: true })
    writeFileSync(join(root, '.agents', 'skills', 'ki-self', 'SKILL.md'), '# KI Self\n')
    writeFileSync(join(root, '.gitignore'), 'node_modules/\n.claude/skills/*\n.agents/skills/\n')
    const session = await createRepoSession(options(root, 'conform'), inspect)
    runFilesConform(filesContext(session))

    const gitignore = session.proposal().writes.find((write) => write.path === '.gitignore')
    expect(gitignore?.create).toBeUndefined()
    expect(gitignore?.content).toContain('# ki-repo:ignore:ki-repo:start')
    expect(gitignore?.content).toContain('reports/')
    expect(gitignore?.content).toContain('tmp/')
    expect(gitignore?.content).toContain('.claude/skills/*')
    expect(gitignore?.content).toContain('!.agents/skills/ki-self/**')
    expect(gitignore?.content).toContain('# Unmanaged repository-specific ignores')
    expect(gitignore?.content).toEndWith('\nnode_modules/\n')
    expect(gitignore?.content).not.toContain('.agents/skills/\n')
  })

  test('accepts only the exact predecessor tools-ki ignore generation during the v0.4.0 bridge', async () => {
    const root = repository()
    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\nrepo_type = "project"\nprimary_shape = "ki-repo-project"\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n[skills.ki-repo-project]\n[skills.ki-engineering]\n'
    )
    const previous = `# Knowledge Islands managed ignores.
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
    writeFileSync(join(root, '.gitignore'), previous)
    expect((await collectAuditFindings([root])).findings).not.toContainEqual(
      expect.objectContaining({ code: 'FILES-6' })
    )

    writeFileSync(join(root, '.gitignore'), previous.replace('node_modules/', 'node-modules/'))
    expect((await collectAuditFindings([root])).findings).toContainEqual(expect.objectContaining({ code: 'FILES-6' }))
  })

  test('derives runtime-skill ignores from supported runtimes while reserving ki-self', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code"]\n')
    writeFileSync(join(root, '.gitignore'), '.agents/skills/*\n')

    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({ code: 'FILES-4', message: expect.stringContaining('.claude/skills/*') })
    )

    writeFileSync(join(root, '.gitignore'), '.claude/skills/*\n')
    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({ code: 'FILES-4', message: expect.stringContaining('!.agents/skills/ki-self/') })
    )

    writeFileSync(join(root, '.gitignore'), '.claude/skills/*\n!.agents/skills/ki-self/\n!.agents/skills/ki-self/**\n')
    expect((await collectAuditFindings([root])).findings).not.toContainEqual(
      expect.objectContaining({ code: 'FILES-4' })
    )

    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["chatgpt-codex"]\n')
    writeFileSync(join(root, '.gitignore'), '.agents/skills/*\n!.agents/skills/ki-self/\n!.agents/skills/ki-self/**\n')
    expect((await collectAuditFindings([root])).findings).not.toContainEqual(
      expect.objectContaining({ code: 'FILES-4' })
    )
  }, 10_000)

  test('audits the exact opening configuration conformance header', async () => {
    const root = repository()
    const configuration = '[skills.ki-repo]\nsupported_runtimes = ["chatgpt-codex"]\n'
    writeFileSync(join(root, '.ki.toml'), configuration)

    expect((await collectAuditFindings([root])).findings).toContainEqual(expect.objectContaining({ code: 'FILES-5' }))

    writeFileSync(
      join(root, '.ki.toml'),
      `# Knowledge Islands repository configuration.\n# Its presence declares conformance with the Knowledge Islands repository standard.\n\n${configuration}`
    )
    expect((await collectAuditFindings([root])).findings).not.toContainEqual(
      expect.objectContaining({ code: 'FILES-5' })
    )
  })

  // Emission is observational: a rubric that reported differently when watched would make
  // progress part of the contract under audit, and a finding that turned on whether a display
  // was attached could not be defended. The inspector is recorded rather than asserted on
  // directly, because the emitter must also reach the evidence gathering, not just the session.
  test('surfaces substantial configuration presentation drift through FILES-9', async () => {
    const root = repository()
    writeFileSync(
      join(root, '.ki.toml'),
      `${KI_CONFIGURATION_HEADER}[repo]\n\n[skills.ki-repo]\n\n[skills.ki-authoring]\n\n[skills.ki-engineering]\n\n[skills.ki-env-binding]\n\n[skills.ki-work]\n`
    )

    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({
        code: 'FILES-9',
        message: expect.stringContaining('substantial .ki.toml must use Foundation')
      })
    )
  })

  test('a recording emitter changes no outcome and still observes the evidence stage', async () => {
    const root = repository()
    const events: unknown[] = []
    const seen: (unknown | undefined)[] = []
    const recording = (target: string, emit?: unknown) => {
      seen.push(emit)
      return inspect(target)
    }

    const silent = await createRepoSession(options(root, 'audit'), recording)
    const watched = await createRepoSession({ ...options(root, 'audit'), emit: (e) => void events.push(e) }, recording)

    const outcomes = (session: Awaited<ReturnType<typeof createRepoSession>>) =>
      session.subjects.flatMap((subject) =>
        FILES.items.map((item) => item.mechanical?.audit.run(FILES.selectContext(subject.context())))
      )
    expect(outcomes(watched)).toEqual(outcomes(silent))
    expect(watched.proposal()).toEqual(silent.proposal())

    expect(seen[0]).toBeUndefined()
    expect(seen[1]).toBeInstanceOf(Function)
    expect(events).toEqual([
      { kind: 'stage', edge: 'start', label: 'repository evidence' },
      { kind: 'stage', edge: 'end', label: 'repository evidence' }
    ])
  })

  test('audit is read-only and unsafe configuration leaves expose no write capability', async () => {
    const root = repository()
    writeFileSync(join(root, 'outside.toml'), '[skills.ki-repo]\n')
    symlinkSync('outside.toml', join(root, '.ki.toml'))

    const audit = await createRepoSession(options(root, 'audit'), inspect)
    expect(audit.proposal()).toEqual({ writes: [] })

    const conform = await createRepoSession(options(root, 'conform'), inspect)
    const context = filesContext(conform)
    expect(context.ensureRepoConfiguration).toBeUndefined()
    expect(context.ensureAuthoringConfiguration).toBeUndefined()
    expect(context.ensureConfigurationHeader).toBeUndefined()
  })

  test('conforms only the generic inbound and outbound working-area scaffold', async () => {
    const root = repository()
    const session = await createRepoSession(options(root, 'conform'), inspect)
    runWorkingAreasConform(workingAreasContext(session))

    const writes = session.proposal().writes
    expect(writes.map((write) => write.path)).toEqual(['+/README.md', '-/README.md'])
    expect(writes.every((write) => write.create)).toBe(true)

    applyWrites(root, writes)
    const audit = await createRepoSession(options(root, 'audit'), inspect)
    const [item] = WORK.items
    expect(item?.mechanical?.audit.run(workingAreasContext(audit))).toEqual([
      { status: 'PASS', message: 'working-area scaffold is present and conformed' }
    ])
  })

  test('accepts the exact predecessor working-area README transition', async () => {
    const root = repository()
    const initial = await createRepoSession(options(root, 'conform'), inspect)
    runWorkingAreasConform(workingAreasContext(initial))
    applyWrites(root, initial.proposal().writes)

    writeFileSync(
      join(root, '+', 'README.md'),
      `# Incoming working area

\`+\` is this repository's top-level working area for temporary material received from another repository or external source that needs local triage.

For material prepared here to send elsewhere, use [the matching outbound working area](../-/README.md).

It is not a canonical roadmap, plan, decision record, or knowledge-base destination. Triage each item into its durable home, or remove it when it has no value to retain.
`
    )
    writeFileSync(
      join(root, '-', 'README.md'),
      `# Outgoing working area

\`-\` is this repository's top-level working area for temporary material prepared here for another repository or external recipient.

For material received here to triage, use [the matching inbound working area](../+/README.md).

It is not a canonical roadmap, plan, decision record, or knowledge-base destination. Remove each item after delivery or when it no longer has value to retain.
`
    )

    const audit = await createRepoSession(options(root, 'audit'), inspect)
    const [item] = WORK.items
    expect(item?.mechanical?.audit.run(workingAreasContext(audit))).toEqual([
      { status: 'PASS', message: 'working-area scaffold is present and conformed' }
    ])
  })

  test('repairs a drifted working-area README without recreating it', async () => {
    const root = repository()
    const initial = await createRepoSession(options(root, 'conform'), inspect)
    runWorkingAreasConform(workingAreasContext(initial))
    applyWrites(root, initial.proposal().writes)
    writeFileSync(join(root, '+', 'README.md'), '# drift\n')

    const session = await createRepoSession(options(root, 'conform'), inspect)
    runWorkingAreasConform(workingAreasContext(session))
    const [write] = session.proposal().writes

    expect(session.proposal().writes).toHaveLength(1)
    expect(write?.path).toBe('+/README.md')
    expect(write?.create).toBeUndefined()
    expect(write?.content).toContain('[the matching outbound working area](../-/README.md)')
    expect(write?.content).toContain('inputs to further repository work')
    expect(write?.content).toContain('whether received from elsewhere or created locally')
  })

  test('does not write a working-area scaffold through an unsafe directory', async () => {
    const root = repository()
    const outside = join(root, 'outside')
    mkdirSync(outside)
    symlinkSync(outside, join(root, '+'), 'dir')

    const session = await createRepoSession(options(root, 'conform'), inspect)
    runWorkingAreasConform(workingAreasContext(session))

    expect(session.proposal().writes).toEqual([])
  })
})

describe('runtime environment coverage', () => {
  const runtimeFindings = async (configuration: string) => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), configuration)
    return (await collectAuditFindings([root])).findings.filter(
      ({ code }) => code === 'RUNTIMES-1' || code === 'RUNTIMES-2' || code === 'RUNTIMES-3'
    )
  }

  test('requires the portable and runtime-specific environment tables', async () => {
    expect(await runtimeFindings('[skills.ki-repo]\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n')).toEqual([
      {
        level: 'FAIL',
        code: 'RUNTIMES-2',
        message:
          'supported runtime coverage requires missing table(s): [skills.ki-env-binding], [skills.ki-env-housekeeping], [skills.ki-env-tokenomics]',
        subject: expect.any(String)
      }
    ])
  })

  test('requests one exact host-native activation group for missing both-runtime coverage', async () => {
    const root = repository()
    const inspected: string[][] = []
    const requested: string[][] = []
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n')

    const session = await createRepoSession({
      ...options(root, 'conform'),
      repositorySkills: {
        inspect: (names) => {
          inspected.push([...names])
          return names.map((name) => ({ name, status: 'missing' as const, message: 'not activated' }))
        },
        propose: (names) => requested.push([...names])
      }
    })
    runRuntimeCoverageConform(session)

    const expected = ['ki-env-binding', 'ki-env-housekeeping', 'ki-env-tokenomics']
    expect(inspected).toEqual([expected])
    expect(requested).toEqual([expected])
    expect(session.proposal()).toEqual({ writes: [] })
  })

  test('does not request active, blocked, unavailable, or invalid runtime coverage', async () => {
    const complete = `[skills.ki-repo]
supported_runtimes = ["claude-code", "chatgpt-codex"]

[skills.ki-env-housekeeping]


[skills.ki-env-binding]

[skills.ki-env-tokenomics]
`
    const activeRoot = repository()
    const activeRequests: string[][] = []
    writeFileSync(join(activeRoot, '.ki.toml'), complete)
    const active = await createRepoSession({
      ...options(activeRoot, 'conform'),
      repositorySkills: {
        inspect: (names) => names.map((name) => ({ name, status: 'active' as const, message: 'activated' })),
        propose: (names) => activeRequests.push([...names])
      }
    })
    runRuntimeCoverageConform(active)
    expect(activeRequests).toEqual([])
    expect(RUNTIMES.items[1]?.mechanical?.audit.run(runtimesContext(active))).toEqual([
      { status: 'PASS', message: 'criterion satisfied' }
    ])

    const blockedRoot = repository()
    const blockedRequests: string[][] = []
    writeFileSync(join(blockedRoot, '.ki.toml'), complete)
    const blocked = await createRepoSession({
      ...options(blockedRoot, 'conform'),
      repositorySkills: {
        inspect: (names) =>
          names.map((name, index) => ({
            name,
            status: index === 0 ? ('blocked' as const) : ('active' as const),
            message: index === 0 ? 'provider is ambiguous' : 'activated'
          })),
        propose: (names) => blockedRequests.push([...names])
      }
    })
    runRuntimeCoverageConform(blocked)
    expect(blockedRequests).toEqual([])

    const unavailableRoot = repository()
    writeFileSync(join(unavailableRoot, '.ki.toml'), complete)
    const unavailable = await createRepoSession(options(unavailableRoot, 'conform'))
    expect(runtimesContext(unavailable).requestRuntimeSkills).toBeUndefined()

    const invalidRoot = repository()
    let invalidInspected = false
    writeFileSync(join(invalidRoot, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["unknown"]\n')
    await createRepoSession({
      ...options(invalidRoot, 'conform'),
      repositorySkills: {
        inspect: () => {
          invalidInspected = true
          return []
        },
        propose: () => {}
      }
    })
    expect(invalidInspected).toBe(false)
  }, 10_000)

  test('accepts the complete environment matrix when Claude Desktop is declared', async () => {
    expect(
      await runtimeFindings(`[skills.ki-repo]
supported_runtimes = ["claude-code", "claude-desktop", "chatgpt-codex"]

[skills.ki-env-tokenomics]

[skills.ki-env-binding]

[skills.ki-env-housekeeping]

`)
    ).toEqual([])
  })

  test('warns on a narrower runtime list unless it is a declared exception', async () => {
    const runtimesSeven = async (configuration: string) => {
      const root = repository()
      writeFileSync(join(root, '.ki.toml'), configuration)
      return (await collectAuditFindings([root])).findings.filter(({ code }) => code === 'RUNTIMES-7')
    }
    expect(await runtimesSeven('[skills.ki-repo]\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n')).toEqual([
      {
        level: 'WARN',
        code: 'RUNTIMES-7',
        message:
          '[skills.ki-repo] supported_runtimes omits claude-desktop: declare every runtime, or record the evidenced exception as all-runtimes = false in [skills.ki-repo.checks]',
        subject: expect.any(String)
      }
    ])
    expect(
      await runtimesSeven('[skills.ki-repo]\nsupported_runtimes = ["claude-code", "claude-desktop", "chatgpt-codex"]\n')
    ).toEqual([])
    expect(
      await runtimesSeven(
        '[skills.ki-repo]\nsupported_runtimes = ["chatgpt-codex"]\n\n[skills.ki-repo.checks]\nall-runtimes = false\n'
      )
    ).toEqual([])
  })

  test('rejects the retired Codex runtime identifier with recovery guidance', async () => {
    expect(await runtimeFindings('[skills.ki-repo]\nsupported_runtimes = ["codex"]\n')).toEqual([
      {
        level: 'FAIL',
        code: 'RUNTIMES-1',
        message: '[skills.ki-repo] supported_runtimes uses retired runtime(s): codex; use chatgpt-codex',
        subject: expect.any(String)
      }
    ])
  })

  test('accepts a canonical ki-self with the Claude projection for declared runtimes', async () => {
    const root = repository()
    mkdirSync(join(root, '.agents', 'skills', 'ki-self'), { recursive: true })
    writeFileSync(join(root, '.agents', 'skills', 'ki-self', 'SKILL.md'), '# KI Self\n')
    mkdirSync(join(root, '.claude', 'skills'), { recursive: true })
    symlinkSync('../../.agents/skills/ki-self', join(root, '.claude', 'skills', 'ki-self'), 'dir')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n')

    expect((await collectAuditFindings([root])).findings.filter(({ code }) => code === 'RUNTIMES-3')).toEqual([])
  })

  test('requires a Claude projection only when Claude Code is declared', async () => {
    const root = repository()
    mkdirSync(join(root, '.agents', 'skills', 'ki-self'), { recursive: true })
    writeFileSync(join(root, '.agents', 'skills', 'ki-self', 'SKILL.md'), '# KI Self\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code"]\n')

    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({
        code: 'RUNTIMES-3',
        message: expect.stringContaining('declares claude-code but lacks')
      })
    )
  })

  test('rejects copied and undeclared Claude projections', async () => {
    const root = repository()
    mkdirSync(join(root, '.agents', 'skills', 'ki-self'), { recursive: true })
    mkdirSync(join(root, '.claude', 'skills', 'ki-self'), { recursive: true })
    writeFileSync(join(root, '.agents', 'skills', 'ki-self', 'SKILL.md'), '# KI Self\n')
    writeFileSync(join(root, '.claude', 'skills', 'ki-self', 'SKILL.md'), '# KI Self\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code"]\n')

    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({
        code: 'RUNTIMES-3',
        message: expect.stringContaining('must be a relative symbolic link')
      })
    )

    rmSync(join(root, '.claude'), { recursive: true, force: true })
    mkdirSync(join(root, '.claude', 'skills'), { recursive: true })
    symlinkSync('../../.agents/skills/ki-self', join(root, '.claude', 'skills', 'ki-self'), 'dir')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["chatgpt-codex"]\n')

    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({ code: 'RUNTIMES-3', message: expect.stringContaining('claude-code is not declared') })
    )
  })
})

describe('vendored skill copies', () => {
  const vendored = async (
    meeting: string,
    runtimes = '["claude-code", "chatgpt-codex"]',
    layout: (root: string) => void = (root) => {
      mkdirSync(join(root, '.agents', 'skills', 'ki-meeting'), { recursive: true })
      writeFileSync(join(root, '.agents', 'skills', 'ki-meeting', 'SKILL.md'), '---\nname: ki-meeting\n---\n')
      mkdirSync(join(root, '.claude', 'skills'), { recursive: true })
      symlinkSync('../../.agents/skills/ki-meeting', join(root, '.claude', 'skills', 'ki-meeting'), 'dir')
    }
  ) => {
    const root = repository()
    layout(root)
    writeFileSync(
      join(root, '.ki.toml'),
      `[skills.ki-repo]\nsupported_runtimes = ${runtimes}\n\n[skills.ki-meeting]\n${meeting}\n`
    )
    return (await collectAuditFindings([root])).findings
      .filter(({ code }) => code === 'RUNTIMES-6')
      .map(({ message }) => message)
  }

  test('accepts a committed copy with its relative Claude link and a full commit', async () => {
    expect(await vendored(`mode = "vendored"\ncommit = "${'a'.repeat(40)}"`)).toEqual([])
  })

  test('ignores a current skill and a skill without mode, whatever its own keys', async () => {
    expect(await vendored('mode = "current"\ncommit = "kept"', '["claude-code"]', () => {})).toEqual([])
    expect(await vendored('commit = "kept"', '["claude-code"]', () => {})).toEqual([])
  })

  test('rejects an unknown mode and a short commit', async () => {
    expect(await vendored('mode = "vendor"')).toEqual(['[skills.ki-meeting] mode must be "current" or "vendored"'])
    expect(await vendored('mode = "vendored"\ncommit = "063b219"')).toEqual([
      '[skills.ki-meeting] commit must be a full lower-case Git commit hash'
    ])
  })

  test('requires a physical source that names the skill', async () => {
    expect(await vendored('mode = "vendored"', '["chatgpt-codex"]', () => {})).toEqual([
      'vendored ki-meeting must keep a physical .agents/skills/ki-meeting/ containing SKILL.md'
    ])
    expect(
      await vendored('mode = "vendored"', '["chatgpt-codex"]', (root) => {
        mkdirSync(join(root, '.agents', 'skills', 'ki-meeting'), { recursive: true })
        writeFileSync(join(root, '.agents', 'skills', 'ki-meeting', 'SKILL.md'), '---\nname: ki-other\n---\n')
      })
    ).toEqual(['.agents/skills/ki-meeting/SKILL.md must name ki-meeting in its front matter'])
  })

  test('rejects a Claude link left behind when Claude Code is not declared', async () => {
    expect(await vendored('mode = "vendored"', '["chatgpt-codex"]')).toEqual([
      '.claude/skills/ki-meeting is present but claude-code is not declared in supported_runtimes'
    ])
  })

  test('requires a relative Claude link that resolves to the source only when Claude Code is declared', async () => {
    const source = (root: string) => {
      mkdirSync(join(root, '.agents', 'skills', 'ki-meeting'), { recursive: true })
      writeFileSync(join(root, '.agents', 'skills', 'ki-meeting', 'SKILL.md'), '---\nname: "ki-meeting"\n---\n')
    }
    expect(await vendored('mode = "vendored"', '["chatgpt-codex"]', source)).toEqual([])
    expect(await vendored('mode = "vendored"', '["claude-code"]', source)).toEqual([
      'declares claude-code, so .claude/skills/ki-meeting must be a relative link to .agents/skills/ki-meeting'
    ])
    expect(
      await vendored('mode = "vendored"', '["claude-code"]', (root) => {
        source(root)
        mkdirSync(join(root, '.claude', 'skills'), { recursive: true })
        symlinkSync(join(root, '.agents', 'skills', 'ki-meeting'), join(root, '.claude', 'skills', 'ki-meeting'), 'dir')
      })
    ).toEqual([
      'declares claude-code, so .claude/skills/ki-meeting must be a relative link to .agents/skills/ki-meeting'
    ])
    expect(
      await vendored('mode = "vendored"', '["claude-code"]', (root) => {
        source(root)
        mkdirSync(join(root, '.claude', 'skills'), { recursive: true })
        symlinkSync('../../.agents/skills/ki-missing', join(root, '.claude', 'skills', 'ki-meeting'), 'dir')
      })
    ).toEqual(['.claude/skills/ki-meeting must resolve to .agents/skills/ki-meeting'])
  })

  test('never accepts a vendored ki-repo', async () => {
    const root = repository()
    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\nsupported_runtimes = ["chatgpt-codex"]\nmode = "vendored"\n'
    )

    expect(
      (await collectAuditFindings([root])).findings
        .filter(({ code }) => code === 'RUNTIMES-6')
        .map(({ message }) => message)
    ).toEqual(['[skills.ki-repo] audits vendored copies and cannot be vendored'])
  })

  test('never accepts a vendored ki-self', async () => {
    const root = repository()
    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\nsupported_runtimes = ["chatgpt-codex"]\n\n[skills.ki-self]\nmode = "vendored"\n'
    )

    expect(
      (await collectAuditFindings([root])).findings
        .filter(({ code }) => code === 'RUNTIMES-6')
        .map(({ message }) => message)
    ).toEqual(['[skills.ki-self] is repository-local and cannot be vendored'])
  })
})

describe('root runtime orientation', () => {
  const findings = async (
    runtimes: string,
    agents?: string,
    claude?: string
  ): Promise<readonly { code: string; level: string; message: string; subject?: string }[]> => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), `[skills.ki-repo]\nsupported_runtimes = ${runtimes}\n`)
    if (agents !== undefined) writeFileSync(join(root, 'AGENTS.md'), agents)
    if (claude !== undefined) writeFileSync(join(root, 'CLAUDE.md'), claude)
    return (await collectAuditFindings([root])).findings.filter(({ code }) => code === 'RUNTIMES-4')
  }

  test('requires a physical root AGENTS.md only for multi-runtime repositories', async () => {
    expect(await findings('["claude-code", "chatgpt-codex"]')).toEqual([
      expect.objectContaining({
        code: 'RUNTIMES-4',
        level: 'WARN',
        message: expect.stringContaining('requires a physical root AGENTS.md'),
        subject: expect.stringContaining('AGENTS.md')
      })
    ])
    expect(await findings('["claude-code"]')).toEqual([])
  })

  test('requires a bare Claude import and rejects reverse orientation', async () => {
    expect(await findings('["claude-code", "chatgpt-codex"]', '# Shared\n\nUseful guidance.\n', '# Claude\n')).toEqual([
      expect.objectContaining({
        code: 'RUNTIMES-4',
        message: expect.stringContaining('bare @AGENTS.md import line')
      })
    ])
    expect(
      await findings(
        '["claude-code", "chatgpt-codex"]',
        '# Orientation\n\nRead `CLAUDE.md` for repository orientation.\n',
        '@AGENTS.md\n'
      )
    ).toEqual([
      expect.objectContaining({
        code: 'RUNTIMES-4',
        message: expect.stringContaining('redirects shared orientation')
      })
    ])
  })

  test('accepts substantive shared orientation and a thin Claude import', async () => {
    expect(
      await findings(
        '["claude-code", "chatgpt-codex"]',
        '# Orientation\n\nShared repository guidance.\n\n`CLAUDE.md` may add Claude-only notes.\n',
        '@AGENTS.md\n\n# Claude-only notes\n'
      )
    ).toEqual([])
  })
})

test('fails for .claude/CLAUDE.md at root and nested package scope', async () => {
  const root = repository()
  writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n')
  writeFileSync(join(root, 'CLAUDE.md'), '@AGENTS.md\n')
  const audit = async () => (await collectAuditFindings([root])).findings.filter(({ code }) => code === 'RUNTIMES-5')

  expect(await audit()).toEqual([])

  mkdirSync(join(root, '.claude'), { recursive: true })
  mkdirSync(join(root, 'packages', 'tool', '.claude'), { recursive: true })
  writeFileSync(join(root, '.claude', 'CLAUDE.md'), 'Root misplaced guidance.\n')
  writeFileSync(join(root, 'packages', 'tool', '.claude', 'CLAUDE.md'), 'Nested misplaced guidance.\n')

  expect(localTreePaths(root)).toContain('.claude/CLAUDE.md')
  expect(localTreePaths(root)).toContain('packages/tool/.claude/CLAUDE.md')
  const findings = await audit()
  expect(findings).toHaveLength(2)
  for (const path of ['.claude/CLAUDE.md', 'packages/tool/.claude/CLAUDE.md'])
    expect(findings).toContainEqual(
      expect.objectContaining({ code: 'RUNTIMES-5', level: 'FAIL', subject: expect.stringContaining(path) })
    )
})

describe('root orientation inversion evidence', () => {
  const findings = async (
    agents: string,
    claude: string
  ): Promise<readonly { code: string; level: string; message: string; subject?: string }[]> => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n')
    writeFileSync(join(root, 'AGENTS.md'), agents)
    writeFileSync(join(root, 'CLAUDE.md'), claude)
    return (await collectAuditFindings([root])).findings.filter(({ code }) => code === 'RUNTIMES-4')
  }

  test('warns when substantial unmanaged orientation remains inverted', async () => {
    const claudeOrientation = [
      '@AGENTS.md',
      ...Array.from({ length: 8 }, (_, index) => `Shared detail ${index + 1}.`)
    ].join('\n')

    expect(
      await findings(
        '# Orientation\n\nShared repository guidance.\n\nCommit focused changes.\n',
        `${claudeOrientation}\n`
      )
    ).toEqual([
      expect.objectContaining({
        code: 'RUNTIMES-4',
        level: 'WARN',
        message: expect.stringContaining('shared repository orientation'),
        subject: expect.stringContaining('CLAUDE.md')
      })
    ])
  })

  test('excludes complete Headroom blocks but counts incomplete blocks as orientation evidence', async () => {
    const learnedLines = Array.from({ length: 8 }, (_, index) => `- Learned detail ${index + 1}.`).join('\n')
    const complete = `@AGENTS.md\n\n# Claude-only notes\n\n<!-- headroom:learn:start -->\n${learnedLines}\n<!-- headroom:learn:end -->\n`
    const incomplete = `@AGENTS.md\n\n# Claude-only notes\n\n<!-- headroom:learn:start -->\n${learnedLines}\n`
    const agents = '# Orientation\n\nShared repository guidance.\n\nCommit focused changes.\n'

    expect(await findings(agents, complete)).toEqual([])
    expect(await findings(agents, incomplete)).toEqual([
      expect.objectContaining({
        code: 'RUNTIMES-4',
        message: expect.stringContaining('shared repository orientation')
      })
    ])
  })

  test('allows a small Claude-specific appendix', async () => {
    const appendix = [
      '@AGENTS.md',
      '# Claude-only notes',
      ...Array.from({ length: 7 }, (_, index) => `Note ${index + 1}.`)
    ].join('\n')

    expect(await findings('# Orientation\n\nShared repository guidance.\n', `${appendix}\n`)).toEqual([])
  })
})

describe('repository kind and Knowledge Base stores', () => {
  const project =
    '[skills.ki-repo]\nrepo_type = "project"\nprimary_shape = "ki-repo-project"\n[skills.ki-repo-project]\n'
  const kb =
    '[skills.ki-repo]\nrepo_type = "kb"\nprimary_shape = "ki-repo-kb"\nstore_roles = ["notes"]\n[skills.ki-repo-kb]\n'

  test('requires an explicit supported kind with no default or aliases', () => {
    expect(parseRepositoryConfiguration(project)).toMatchObject({
      repositoryType: 'project',
      primaryShape: 'ki-repo-project'
    })
    expect(parseRepositoryConfiguration(project).issue).toBeUndefined()
    expect(parseRepositoryConfiguration('[skills.ki-repo]').issue).toContain('repo_type is required')
    for (const kind of ['repository', 'mcp', ''])
      expect(
        parseRepositoryConfiguration(project.replace('repo_type = "project"', `repo_type = "${kind}"`)).issue
      ).toContain('repo_type is required')
  })

  test('requires an explicit shape even when there is only one declared candidate', () => {
    for (const config of [project, kb])
      expect(parseRepositoryConfiguration(config.replace(/primary_shape = "[^"]+"\n/, '')).issue).toContain(
        'primary_shape is required'
      )
    expect(parseRepositoryConfiguration(project.replace('"ki-repo-project"\n', '42\n')).issue).toContain(
      'primary_shape is required'
    )
  })

  test('accepts declared specialised shapes without inferring from additional capabilities', () => {
    const config =
      '[skills.ki-repo]\nrepo_type = "project"\nprimary_shape = "ki-repo-mcp"\n[skills.ki-repo-mcp]\n[skills.ki-repo-tools]\n[skills.ki-engineering]\n'
    expect(parseRepositoryConfiguration(config).primaryShape).toBe('ki-repo-mcp')
    expect(parseRepositoryConfiguration(config).issue).toBeUndefined()
    const website = `${config.replaceAll('ki-repo-mcp', 'ki-repo-website')}[skills.ki-repo-website-cloudflare]\n`
    expect(parseRepositoryConfiguration(website).primaryShape).toBe('ki-repo-website')
    expect(parseRepositoryConfiguration(website).issue).toBeUndefined()
    expect(parseRepositoryConfiguration(`${project}[skills.ki-repo-tools]\n`).primaryShape).toBe('ki-repo-project')
  })

  test('rejects undeclared and kind-incompatible shapes', () => {
    expect(
      parseRepositoryConfiguration(
        project.replace('primary_shape = "ki-repo-project"', 'primary_shape = "ki-repo-tools"')
      ).issue
    ).toContain('requires a declared [skills.ki-repo-tools]')
    expect(
      parseRepositoryConfiguration(project.replace('primary_shape = "ki-repo-project"', 'primary_shape = "ki-repo-kb"'))
        .issue
    ).toContain('a Project primary_shape')
    expect(
      parseRepositoryConfiguration(kb.replace('primary_shape = "ki-repo-kb"', 'primary_shape = "ki-repo-project"'))
        .issue
    ).toContain('a Knowledge Base requires')
    expect(
      parseRepositoryConfiguration(
        project.replace('primary_shape = "ki-repo-project"', 'primary_shape = "ki-repo-website-interactive"')
      ).issue
    ).toContain('a Project primary_shape')
  })

  test('warns on a retired Knowledge Base satellite table and needs none for shared roadmap configuration', async () => {
    const root = repository()
    const roadmap = '[skills.ki-work-roadmap]\nareas.KM = "knowledge-management"\n'
    const cases = [
      { configuration: kb, retired: [] },
      { configuration: kb + roadmap, retired: [] },
      {
        configuration: `${kb}[skills.ki-repo-kb-streams]\n${roadmap}`,
        retired: [{ skill: 'ki-repo-kb-streams', successor: 'ki-repo-kb' }]
      },
      {
        configuration: `${kb}[skills.ki-repo-kb-activities]\nactivities_dir = "Admin"\n`,
        retired: [{ skill: 'ki-repo-kb-activities', successor: 'ki-repo-kb' }]
      }
    ]
    for (const fixture of cases) {
      writeFileSync(join(root, '.ki.toml'), fixture.configuration)
      const findings = (await collectAuditFindings([root], undefined, fixture.retired)).findings
      expect(findings.filter((finding) => finding.code === 'KIND-2')).toEqual([])
      expect(findings.filter((finding) => finding.code === 'STRUCT-2')).toEqual(
        fixture.retired.map(({ skill }) =>
          expect.objectContaining({
            level: 'WARN',
            message: expect.stringContaining(
              `declares the retired [skills.${skill}], whose settings belong to ki-repo-kb — remove it, moving any setting it needs under [skills.ki-repo-kb] (process_note`
            )
          })
        )
      )
    }
  }, 10_000)

  test('requires KB notes stores and allows a Project the sources role alone', () => {
    expect(parseRepositoryConfiguration(kb).issue).toBeUndefined()
    expect(
      parseRepositoryConfiguration(kb.replace('["notes"]', '["notes", "sources", "legacy"]')).issue
    ).toBeUndefined()
    // A host Knowledge Base names its partial knowledge base by the shared role, never by a path.
    expect(
      parseRepositoryConfiguration(kb.replace('["notes"]', '["notes", "shared", "sources"]')).issue
    ).toBeUndefined()
    expect(parseRepositoryConfiguration(kb.replace('["notes"]', '["notes", "../team-shared"]')).issue).toContain(
      'unknown role(s): ../team-shared (known: notes, shared, sources, legacy)'
    )
    expect(parseRepositoryConfiguration(kb.replace('store_roles = ["notes"]\n', '')).issue).toContain(
      'requires store_roles'
    )
    expect(parseRepositoryConfiguration(kb.replace('["notes"]', '["sources"]')).issue).toContain('must include notes')
    const projectRoles = (roles: string) =>
      parseRepositoryConfiguration(
        project.replace('repo_type = "project"', `repo_type = "project"\nstore_roles = ${roles}`)
      )
    expect(projectRoles('["sources"]')).toMatchObject({ storeRoles: ['sources'], primaryShape: 'ki-repo-project' })
    expect(projectRoles('["sources"]').issue).toBeUndefined()
    for (const roles of [
      '[]',
      '["notes"]',
      '["legacy"]',
      '["shared"]',
      '["sources", "legacy"]',
      '["notes", "sources"]'
    ])
      expect(projectRoles(roles).issue).toContain('only store_roles = ["sources"]')
    expect(projectRoles('["sources", "sources"]').issue).toContain('must not repeat')
  })

  test('warns on a principal repository that is not declared a Knowledge Base', async () => {
    const root = repository()
    const identity = (name: string, capital: string) =>
      `repository = "https://github.com/owner/${name}"\ncapital = "https://github.com/owner/${capital}"\n`
    const cases = [
      { configuration: project.replace('\n', `\n${identity('family-principal', 'ki-principal')}`), fails: true },
      { configuration: project.replace('\n', `\n${identity('capital-repo', 'capital-repo')}`), fails: true },
      { configuration: project.replace('\n', `\n${identity('tools-example', 'ki-principal')}`), fails: false },
      { configuration: kb.replace('\n', `\n${identity('family-principal', 'family-principal')}`), fails: false }
    ]
    for (const fixture of cases) {
      writeFileSync(join(root, '.ki.toml'), fixture.configuration)
      const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'KIND-3')
      expect(findings).toEqual(
        fixture.fails
          ? [expect.objectContaining({ level: 'WARN', message: expect.stringContaining('is a Knowledge Base') })]
          : []
      )
    }
  }, 10_000)

  test('warns on a leftover ki-trades table as retired', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), `${project}[skills.ki-trades]\n\n[skills.ki-trades.territory]\nmode = "x"\n`)
    expect(
      (await collectAuditFindings([root], undefined, [{ skill: 'ki-trades', successor: null }])).findings.filter(
        (finding) => finding.code === 'STRUCT-2'
      )
    ).toEqual([
      expect.objectContaining({
        level: 'WARN',
        message: expect.stringContaining(
          'declares the retired [skills.ki-trades], whose settings no skill takes in — remove it and its child tables; no repository keeps a trades area'
        )
      })
    ])
  })

  test('maps a leftover tokenomics adapter table to its family evidence key', async () => {
    const root = repository()
    for (const [family, runtime] of [
      ['claude', 'claude-code'],
      ['chatgpt', 'chatgpt-codex']
    ] as const) {
      const skill = `ki-env-tokenomics-${family}`
      writeFileSync(join(root, '.ki.toml'), `${project}[skills.${skill}]\n`)
      expect(
        (await collectAuditFindings([root], undefined, [{ skill, successor: 'ki-env-tokenomics' }])).findings.filter(
          (finding) => finding.code === 'STRUCT-2'
        )
      ).toEqual([
        expect.objectContaining({
          level: 'WARN',
          message: expect.stringContaining(
            `declares the retired [skills.${skill}], whose settings belong to ki-env-tokenomics — remove it, moving any setting it needs under [skills.ki-env-tokenomics]; where supported_runtimes does not declare ${runtime}, set ${family}_evidence = true there instead`
          )
        })
      ])
    }
  })

  test('warns on a leftover ki-work-linear table, naming the linear_ prefix and the lifecycle table', async () => {
    const root = repository()
    writeFileSync(
      join(root, '.ki.toml'),
      `${project}[skills.ki-work-linear]\nteam = "KI"\n\n[skills.ki-work-linear.lifecycle]\nready = "Todo"\n`
    )
    expect(
      (
        await collectAuditFindings([root], undefined, [{ skill: 'ki-work-linear', successor: 'ki-work' }])
      ).findings.filter((finding) => finding.code === 'STRUCT-2')
    ).toEqual([
      expect.objectContaining({
        level: 'WARN',
        message:
          'declares the retired [skills.ki-work-linear], whose settings belong to ki-work — remove it, moving any setting it needs under [skills.ki-work], giving each setting the linear_ prefix and moving its lifecycle table to [skills.ki-work.linear_lifecycle]'
      })
    ])
  })

  test('warns on a retired skill table the ki command skipped, naming the skill that takes its settings', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), `${project}[skills.ki-old-widget]\n`)
    expect(
      (
        await collectAuditFindings([root], undefined, [{ skill: 'ki-old-widget', successor: 'ki-widget' }])
      ).findings.filter((finding) => finding.code === 'STRUCT-2')
    ).toEqual([
      expect.objectContaining({
        level: 'WARN',
        message:
          'declares the retired [skills.ki-old-widget], whose settings belong to ki-widget — remove it, moving any setting it needs under [skills.ki-widget]'
      })
    ])
  })

  test('draws no retired-skill warning without a retired-skill input from the ki command', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), `${project}[skills.ki-old-widget]\n[skills.ki-trades]\n`)
    expect((await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'STRUCT-2')).toEqual([])
  })

  test('passes the ki command retired-skill input from the session through to STRUCT-2', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), `${project}[skills.ki-old-widget]\n`)
    const struct2 = async (retiredSkills?: RubricContextOptions['retiredSkills']) => {
      const session = await createRepoSession({ ...options(root, 'audit'), retiredSkills })
      const subject = session.subjects.find(({ families }) => families.includes('STRUCT'))
      if (!subject) throw new Error('ki-repo session did not expose its structure subject')
      const item = STRUCT.items.find(({ code }) => code === 'STRUCT-2')
      return item?.mechanical?.audit?.run(STRUCT.selectContext(subject.context())) ?? []
    }
    expect(await struct2([{ skill: 'ki-old-widget', successor: 'ki-widget' }])).toEqual([
      expect.objectContaining({
        status: 'VIOLATION',
        message: expect.stringContaining(
          'declares the retired [skills.ki-old-widget], whose settings belong to ki-widget — remove it, moving any setting it needs under [skills.ki-widget]'
        )
      })
    ])
    expect((await struct2()).filter(({ status }) => status === 'VIOLATION')).toEqual([])
  })

  test('rejects declarations outside the owning table', () => {
    for (const field of ['repo_type = "kb"', 'primary_shape = "ki-repo-tools"'])
      expect(parseRepositoryConfiguration(`${project}[skills.ki-decision-records]\n${field}\n`).issue).toContain(
        'belong only in [skills.ki-repo]'
      )
  })

  test('audits missing fields and incompatible structure without assuming a kind', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n[skills.ki-repo-project]\n')
    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({ code: 'KIND-1', message: expect.stringContaining('repo_type is required') })
    )
    writeFileSync(join(root, '.ki.toml'), `${kb}[skills.ki-repo-project]\n`)
    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({ code: 'STRUCT-1', level: 'FAIL' })
    )
    writeFileSync(join(root, '.ki.toml'), `${project}[skills.ki-repo-kb]\n`)
    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({ code: 'KIND-2', message: expect.stringContaining('requires repo_type = "kb"') })
    )
  })

  test('warns on an undeclared maturity and fails one off the scale', async () => {
    const root = repository()
    const cases = [
      { configuration: project, level: 'WARN', message: 'declares no `maturity`' },
      { configuration: project.replace('[skills.ki-repo]\n', '[skills.ki-repo]\nmaturity = "settled"\n') },
      {
        configuration: project.replace('[skills.ki-repo]\n', '[skills.ki-repo]\nmaturity = "ruined"\n'),
        level: 'FAIL',
        message: '(got "ruined")'
      },
      {
        configuration: project.replace('[skills.ki-repo]\n', '[skills.ki-repo]\nmaturity = 3\n'),
        level: 'FAIL',
        message: '(got 3)'
      }
    ]
    for (const fixture of cases) {
      writeFileSync(join(root, '.ki.toml'), fixture.configuration)
      const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'MATURITY-1')
      expect(findings).toEqual(
        fixture.level
          ? [expect.objectContaining({ level: fixture.level, message: expect.stringContaining(fixture.message) })]
          : []
      )
    }
  }, 10_000)

  test('warns on each undocumented key in its own table, accepting homepage and keywords and leaving the retired territory table to TERR-1', async () => {
    const root = repository()
    writeFileSync(
      join(root, '.ki.toml'),
      `${project.replace(
        '[skills.ki-repo]\n',
        '[skills.ki-repo]\nvisiblity = "private"\nhomepage = "https://example.test"\nkeywords = ["x"]\nmaturity = "settled"\n'
      )}\n[skills.ki-repo.territory]\nname = "Old"\n\n[skills.ki-repo.checks]\nwiki = false\n`
    )
    const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'CHECKS-2')
    expect(findings).toEqual([
      expect.objectContaining({ level: 'WARN', message: expect.stringContaining('"visiblity" is not a documented') })
    ])
    writeFileSync(join(root, '.ki.toml'), project)
    expect((await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'CHECKS-2')).toEqual([])
  }, 10_000)

  test('accepts held_paths and warns on a glob, an absolute path or a parent segment', async () => {
    const root = repository()
    const declare = (entries: string) =>
      writeFileSync(
        join(root, '.ki.toml'),
        project.replace('[skills.ki-repo]\n', `[skills.ki-repo]\nheld_paths = ${entries}\n`)
      )
    const checks = async () =>
      (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'CHECKS-2')
    declare('["vault", "notes/a.md", "."]')
    expect(await checks()).toEqual([])
    declare('["vault/*", "/abs", "../up", "ok"]')
    expect(await checks()).toHaveLength(3)
    declare('"vault"')
    expect(await checks()).toEqual([expect.objectContaining({ message: expect.stringContaining('must be an array') })])
  }, 10_000)
})

describe('local repository evidence', () => {
  test('uses the checkout tree, including unpushed content and excluding ignored dependencies', async () => {
    const root = repository()
    mkdirSync(join(root, 'skills', 'ki-example'), { recursive: true })
    mkdirSync(join(root, 'node_modules', 'ignored'), { recursive: true })
    writeFileSync(join(root, '.gitignore'), 'node_modules/\n')
    writeFileSync(join(root, 'README.md'), '# Local\n')
    writeFileSync(join(root, 'skills', 'ki-example', 'SKILL.md'), '# Example\n')
    writeFileSync(join(root, 'node_modules', 'ignored', 'package.json'), '{}\n')

    expect(localTreePaths(root)).toEqual(new Set(['.gitignore', 'README.md', 'skills/ki-example/SKILL.md']))
  })

  test('labels local-content findings with their checkout source', async () => {
    const root = repository()
    writeFileSync(join(root, 'README.md'), '# Local\n')

    const findings = (await collectAuditFindings([root])).findings
    expect(findings.find((finding) => finding.code === 'FILES-1')?.subject).toContain('[local checkout]')
  })

  test('requires declared identity and keeps roadmap repo_code in the ki-repo table', async () => {
    const root = repository()
    writeFileSync(join(root, 'README.md'), '# Actual title\n')
    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\ntitle = "Configured title"\ndescription = "Configured description."\n\n[skills.ki-work-roadmap]\n'
    )

    const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'FILES-2')
    expect(findings).toContainEqual(
      expect.objectContaining({ message: expect.stringContaining('README.md H1 must equal') })
    )
    expect(findings).toContainEqual(
      expect.objectContaining({ message: expect.stringContaining('repo_code must be a stable uppercase identifier') })
    )
  })

  test('accepts a roadmap repo_code that begins with a digit', async () => {
    const root = repository()
    writeFileSync(join(root, 'README.md'), '# Actual title\n')
    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\ntitle = "Actual title"\ndescription = "Configured description."\nrepo_code = "5GE"\n\n[skills.ki-work-roadmap]\n'
    )

    const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'FILES-2')
    expect(findings.some((finding) => finding.message.includes('repo_code'))).toBe(false)
  })

  test('detects the optional checkpoints subarea without creating or interpreting it', async () => {
    const root = repository()
    mkdirSync(join(root, '+', '_CHECKPOINTS'), { recursive: true })
    writeFileSync(join(root, '+', '_CHECKPOINTS', 'Thread.md'), '# Thread\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

    const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
    expect(findings).toContainEqual(
      expect.objectContaining({ message: expect.stringContaining('looks governed by ki-work-package') })
    )

    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-work-package]\n')
    expect(
      (await collectAuditFindings([root])).findings
        .filter((finding) => finding.code === 'COV-1')
        .map(({ level, message }) => `${level} ${message}`)
    ).toEqual([
      "WARN +/_CHECKPOINTS/ is a thread-model working area, read for the tolerance window — its territory's migration moves it to the Cairn store's work/<territory>/<id>/"
    ])
  })

  test('detects Cloudflare hosting from declared non-default wrangler-configs', async () => {
    const root = repository()
    mkdirSync(join(root, 'apps', 'site'), { recursive: true })
    writeFileSync(join(root, 'apps', 'site', 'wrangler.apex.jsonc'), '{}\n')
    const hosting = (toml: string) =>
      writeFileSync(join(root, '.ki.toml'), `[skills.ki-repo]\n\n[skills.ki-repo-website]\n${toml}`)
    const cov = async () =>
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('ki-repo-website-cloudflare')
      )

    // Declared and present: the table is backed, so it is not read as a stale opt-in.
    hosting('\n[skills.ki-repo-website-cloudflare]\nwrangler-configs = ["wrangler.apex.jsonc"]\n')
    expect(await cov()).toEqual([])

    // Declared with no such file, or a malformed declaration: nothing is detected, so the table is flagged as stale.
    hosting('\n[skills.ki-repo-website-cloudflare]\nwrangler-configs = ["wrangler.gone.jsonc"]\n')
    expect((await cov()).map(({ level }) => level)).toEqual(['WARN'])
    hosting('\n[skills.ki-repo-website-cloudflare]\nwrangler-configs = ["wrangler.apex.jsonc", 3]\n')
    expect((await cov()).map(({ level }) => level)).toEqual(['WARN'])

    // Present but undeclared: still nothing detected, as before, with no table to flag.
    hosting('')
    expect(await cov()).toEqual([])
  })

  test('warns on a work area as out of place, not as a work-package signal', async () => {
    const root = repository()
    mkdirSync(join(root, '+', '_WORK', 'ki.example'), { recursive: true })
    writeFileSync(join(root, '+', '_WORK', 'ki.example', '_index.md'), '# ki.example\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

    expect(
      (await collectAuditFindings([root])).findings
        .filter((finding) => finding.code === 'COV-1')
        .map(({ level, message }) => `${level} ${message}`)
    ).toEqual([
      "WARN +/_WORK/ holds an earlier copy of a work package and is out of place — a package lives in the Cairn store's work/<territory>/<id>/"
    ])
  })

  test('warns on a thread folder as a thread-model working area', async () => {
    const root = repository()
    mkdirSync(join(root, '+', '_THREADS', 'example'), { recursive: true })
    writeFileSync(join(root, '+', '_THREADS', 'example', 'decisions.md'), '# Decisions\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

    expect(
      (await collectAuditFindings([root])).findings
        .filter((finding) => finding.code === 'COV-1')
        .map(({ level, message }) => `${level} ${message}`)
    ).toEqual([
      "WARN +/_THREADS/ is a thread-model working area, read for the tolerance window — its territory's migration moves it to the Cairn store's work/<territory>/<id>/"
    ])
  })

  test('requires documentation skills for their governed roots or explicit coverage opt-outs', async () => {
    const root = repository()
    for (const path of [
      ['docs', 'decisions', 'README.md'],
      ['docs', 'specs', 'index.md'],
      ['docs', 'guides', 'README.md']
    ]) {
      mkdirSync(join(root, ...path.slice(0, -1)), { recursive: true })
      writeFileSync(join(root, ...path), '# Collection\n')
    }
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

    const missing = (await collectAuditFindings([root])).findings.filter(
      (finding) => finding.code === 'COV-1' && finding.level === 'FAIL'
    )
    for (const skill of ['ki-decision-records', 'ki-specs', 'ki-guides']) {
      expect(missing).toContainEqual(expect.objectContaining({ message: expect.stringContaining(skill) }))
    }

    writeFileSync(
      join(root, '.ki.toml'),
      `[skills.ki-repo]

[skills.ki-repo.checks]
coverage-decision-records = false
coverage-specs = false
coverage-guides = false
`
    )
    const optedOut = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
    expect(optedOut).toHaveLength(3)
    expect(optedOut.every((finding) => finding.level === 'INFO')).toBe(true)
  })

  for (const decisions of [
    ['admin', 'governance', 'decisions'],
    ['Admin', 'Governance', 'Decisions']
  ])
    test(`detects the Knowledge Base decision collection path, ${decisions.join('/')}/`, async () => {
      const root = repository()
      mkdirSync(join(root, ...decisions), { recursive: true })
      writeFileSync(join(root, ...decisions, '_index.md'), '# Decisions\n')
      writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

      const coverage = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
      expect(coverage).toContainEqual(
        expect.objectContaining({
          level: 'FAIL',
          message: expect.stringContaining('ki-decision-records')
        })
      )
    })

  for (const zones of [
    ['pillars', 'resources'],
    ['Pillars', 'Resources']
  ])
    test(`detects a Knowledge Base by its zones, ${zones.join('/ and ')}/`, async () => {
      const root = repository()
      for (const zone of zones) {
        mkdirSync(join(root, zone), { recursive: true })
        writeFileSync(join(root, zone, '_index.md'), '# Zone\n')
      }
      writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

      const coverage = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
      expect(coverage).toContainEqual(
        expect.objectContaining({ level: 'FAIL', message: expect.stringContaining('ki-repo-kb') })
      )
    })

  for (const fixture of [
    {
      name: 'legacy-only',
      dependencies: { '@modelcontextprotocol/sdk': '^1.0.0' },
      detected: true
    },
    {
      name: 'modern-only',
      dependencies: { '@modelcontextprotocol/server': '^2.0.0' },
      detected: true
    },
    { name: 'neither-package', dependencies: { hono: '^4.0.0' }, detected: false },
    {
      name: 'both-package',
      dependencies: {
        '@modelcontextprotocol/sdk': '^1.0.0',
        '@modelcontextprotocol/server': '^2.0.0'
      },
      detected: true
    }
  ]) {
    test(`detects MCP coverage for the ${fixture.name} fixture`, async () => {
      const root = repository()
      writeFileSync(join(root, 'package.json'), JSON.stringify({ dependencies: fixture.dependencies }))
      writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-engineering]\n')

      const findings = (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('[skills.ki-repo-mcp]')
      )

      if (!fixture.detected) {
        expect(findings).toEqual([])
        return
      }

      expect(findings).toEqual([
        expect.objectContaining({
          level: 'FAIL',
          message: expect.stringContaining('@modelcontextprotocol/sdk or @modelcontextprotocol/server dependency')
        })
      ])
    })
  }

  test('separates website coverage and enforces one purpose-specific implementation', async () => {
    const root = repository()
    mkdirSync(join(root, 'apps', 'site'), { recursive: true })
    writeFileSync(join(root, 'apps', 'site', 'vite.config.ts'), 'export default {}\n')
    writeFileSync(
      join(root, 'apps', 'site', 'package.json'),
      JSON.stringify({ dependencies: { react: '^19.0.0' }, devDependencies: { vite: '^7.0.0' } })
    )
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

    const coverage = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
    expect(coverage).toContainEqual(expect.objectContaining({ message: expect.stringContaining('ki-website (') }))

    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-website]\nimplementation = "eleventy"\n')
    const structure = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'STRUCT-3')
    expect(structure).toContainEqual(
      expect.objectContaining({ level: 'FAIL', message: expect.stringContaining('choose content or interactive') })
    )
    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\n\n[skills.ki-repo-website]\nimplementation = "interactive"\n'
    )
    const accepted = (await collectAuditFindings([root])).findings.filter((finding) =>
      ['STRUCT-3', 'STRUCT-4'].includes(finding.code)
    )
    expect(accepted).toEqual([])
  })

  test('asks each detected website implementation for its own selection, with its own opt-out', async () => {
    const root = repository()
    writeFileSync(join(root, 'eleventy.config.js'), 'export default {}\n')
    mkdirSync(join(root, 'apps', 'site'), { recursive: true })
    writeFileSync(join(root, 'apps', 'site', 'vite.config.ts'), 'export default {}\n')
    writeFileSync(
      join(root, 'apps', 'site', 'package.json'),
      JSON.stringify({ dependencies: { react: '^19.0.0' }, devDependencies: { vite: '^7.0.0' } })
    )
    const content = expect.objectContaining({
      level: 'FAIL',
      message: expect.stringContaining('declares no implementation = "content" under [skills.ki-repo-website]')
    })
    const interactive = expect.objectContaining({
      level: 'FAIL',
      message: expect.stringContaining('declares no implementation = "interactive" under [skills.ki-repo-website]')
    })
    const coverage = async (configuration: string) => {
      writeFileSync(join(root, '.ki.toml'), configuration)
      return (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
    }

    // Without the core table, each signal is reported beside the core's own.
    const missing = await coverage('[skills.ki-repo]\n')
    expect(missing).toContainEqual(expect.objectContaining({ message: expect.stringContaining('ki-website (') }))
    expect(missing).toContainEqual(content)
    expect(missing).toContainEqual(interactive)

    // The core table declared, each implementation covers only its own signal.
    const asContent = await coverage('[skills.ki-repo]\n\n[skills.ki-repo-website]\nimplementation = "content"\n')
    expect(asContent).not.toContainEqual(content)
    expect(asContent).toContainEqual(interactive)
    const asInteractive = await coverage(
      '[skills.ki-repo]\n\n[skills.ki-repo-website]\nimplementation = "interactive"\n'
    )
    expect(asInteractive).toContainEqual(content)
    expect(asInteractive).not.toContainEqual(interactive)
    const unselected = await coverage('[skills.ki-repo]\n\n[skills.ki-repo-website]\n')
    expect(unselected).toContainEqual(content)
    expect(unselected).toContainEqual(interactive)

    // A static stack selects neither implementation and stands in for both.
    const staticStack = await coverage('[skills.ki-repo]\n\n[skills.ki-repo-website]\nstack = "static"\n')
    expect(staticStack).not.toContainEqual(content)
    expect(staticStack).not.toContainEqual(interactive)

    // Each opt-out switches off only its own signal, and is a valid coverage key.
    const checks = (key: string) =>
      `[skills.ki-repo]\n\n[skills.ki-repo.checks]\n${key} = false\n\n[skills.ki-repo-website]\n`
    for (const [key, off, on] of [
      ['coverage-website-content', content, interactive],
      ['coverage-website-interactive', interactive, content]
    ] as const) {
      writeFileSync(join(root, '.ki.toml'), checks(key))
      const findings = (await collectAuditFindings([root])).findings
      const cov = findings.filter((finding) => finding.code === 'COV-1')
      expect(cov).not.toContainEqual(off)
      expect(cov).toContainEqual(on)
      expect(cov).toContainEqual(
        expect.objectContaining({
          message: `override: ki-${key.slice('coverage-'.length)} coverage not enforced for this repo`
        })
      )
      expect(findings.filter((finding) => finding.code === 'CHECKS-1')).toEqual([])
    }
  })

  test('guides a retired website implementation table to the core implementation key', async () => {
    const root = repository()
    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\n\n[skills.ki-repo-website-content]\nsites = ["apex"]\n\n[skills.ki-repo-website-interactive]\n'
    )
    const findings = (
      await collectAuditFindings([root], undefined, [
        { skill: 'ki-repo-website-content', successor: 'ki-repo-website' },
        { skill: 'ki-repo-website-interactive', successor: 'ki-repo-website' }
      ])
    ).findings.filter((finding) => finding.code === 'STRUCT-2')
    expect(findings).toContainEqual(
      expect.objectContaining({
        message: expect.stringContaining(
          'set implementation = "content" under [skills.ki-repo-website], and move any sites subset there as implementation-sites'
        )
      })
    )
    expect(findings).toContainEqual(
      expect.objectContaining({
        message: expect.stringContaining('set implementation = "interactive" under [skills.ki-repo-website]')
      })
    )
  })

  test('guides a retired chezmoi binding table to the dotfiles render declaration', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-env-binding-chezmoi]\n')
    const findings = (
      await collectAuditFindings([root], undefined, [
        { skill: 'ki-env-binding-chezmoi', successor: 'ki-repo-dotfiles-chezmoi' }
      ])
    ).findings.filter((finding) => finding.code === 'STRUCT-2')
    expect(findings).toContainEqual(
      expect.objectContaining({
        message: expect.stringContaining(
          'where the repository renders MCP servers, set mcp_render = true under [skills.ki-repo-dotfiles-chezmoi]'
        )
      })
    )
  })

  test('accepts a declared static stack as the website implementation', async () => {
    const root = repository()
    const struct4 = async () =>
      (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'STRUCT-4')

    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-website]\n')
    expect(await struct4()).toContainEqual(
      expect.objectContaining({ level: 'WARN', message: expect.stringContaining('declare stack = "static"') })
    )

    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-website]\nstack = "static"\n')
    expect(await struct4()).toEqual([])

    writeFileSync(
      join(root, '.ki.toml'),
      '[skills.ki-repo]\n\n[skills.ki-repo-website]\nstack = "static"\nimplementation = "content"\n'
    )
    expect(await struct4()).toContainEqual(
      expect.objectContaining({
        level: 'WARN',
        message: expect.stringContaining('a static site selects no implementation')
      })
    )

    // Any other value is not the declaration, so the missing implementation is still reported.
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-website]\nstack = "eleventy"\n')
    expect(await struct4()).toHaveLength(1)
  })

  test('uses the website core site root to discover a nested app manifest', async () => {
    const root = repository()
    mkdirSync(join(root, 'web'), { recursive: true })
    writeFileSync(join(root, 'web', 'vite.config.ts'), 'export default {}\n')
    writeFileSync(
      join(root, 'web', 'package.json'),
      JSON.stringify({ dependencies: { react: '^19.0.0' }, devDependencies: { vite: '^7.0.0' } })
    )
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-website]\nsite-root = "web"\n')

    const coverage = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
    expect(coverage).not.toContainEqual(expect.objectContaining({ message: expect.stringContaining('ki-website (') }))
  })

  test('requires ki-subagents alone for Markdown subagent projections', async () => {
    const root = repository()
    mkdirSync(join(root, 'subagents', 'governance'), { recursive: true })
    writeFileSync(join(root, 'subagents', 'governance', 'reviewer.md'), '# Reviewer\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

    const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
    expect(findings).toContainEqual(
      expect.objectContaining({ message: expect.stringContaining('looks governed by ki-subagents (') })
    )
    expect(findings.filter((finding) => finding.message.includes('looks governed by'))).toHaveLength(1)

    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-subagents]\n')
    expect((await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')).toEqual([])
  })

  test('requires ki-subagents alone for TOML subagent projections', async () => {
    const root = repository()
    mkdirSync(join(root, '.codex', 'agents'), { recursive: true })
    writeFileSync(join(root, '.codex', 'agents', 'reviewer.toml'), 'name = "reviewer"\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')

    const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
    expect(findings).toContainEqual(
      expect.objectContaining({ message: expect.stringContaining('looks governed by ki-subagents (') })
    )
    expect(findings.filter((finding) => finding.message.includes('looks governed by'))).toHaveLength(1)

    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-subagents]\n')
    expect((await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')).toEqual([])
  })

  test('a packages folder with its own lock tool detects the package overlay, and so does a consumer holding the lock', async () => {
    const root = repository()
    mkdirSync(join(root, 'packages', 'demo', 'tooling'), { recursive: true })
    writeFileSync(join(root, 'packages', 'demo', 'tooling', 'lock.ts'), 'export {}\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')
    const findings = (await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')
    expect(findings).toContainEqual(
      expect.objectContaining({
        level: 'FAIL',
        message: expect.stringContaining('looks governed by ki-packages (')
      })
    )

    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-packages]\npackages = ["demo"]\n')
    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('ki-repo-packages')
      )
    ).toEqual([])

    // A consumer vendors the same folder, lock tool included, but holds `<name>-lock.json` at its root: it is
    // held to the consumer standard by the same overlay, declared without keys.
    writeFileSync(join(root, 'demo-lock.json'), '{}\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')
    expect((await collectAuditFindings([root])).findings.filter((finding) => finding.code === 'COV-1')).toContainEqual(
      expect.objectContaining({ level: 'FAIL', message: expect.stringContaining('looks governed by ki-packages (') })
    )
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-packages]\n')
    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('ki-packages')
      )
    ).toEqual([])
  })

  test('a family lock covers its renamed folders, so a consumer of one is not read as a package repository', async () => {
    const root = repository()
    mkdirSync(join(root, 'packages', 'stoa-base-elements', 'tooling'), { recursive: true })
    writeFileSync(join(root, 'packages', 'stoa-base-elements', 'tooling', 'lock.ts'), '\n')
    writeFileSync(join(root, 'stoa-lock.json'), '{}\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-packages]\n')
    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('ki-packages')
      )
    ).toEqual([])
    expect(
      vendoredPackageSources({
        root: new Set(['stoa-lock.json']),
        tree: new Set(['packages/stoa-base-elements/tooling/lock.ts'])
      })
    ).toEqual([])
    expect(
      vendoredPackageSources({ root: new Set(), tree: new Set(['packages/stoa-base-elements/tooling/lock.ts']) })
    ).toEqual(['stoa-base-elements'])
  })

  test('a root lock with no vendored folder beside it detects no consumer', async () => {
    const root = repository()
    writeFileSync(join(root, 'bun-lock.json'), '{}\n')
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')
    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('ki-packages')
      )
    ).toEqual([])
  })

  test('a subagents shelf holding only its page, _index.md or README.md, detects no subagent coverage', async () => {
    const root = repository()
    mkdirSync(join(root, 'subagents', 'governance'), { recursive: true })
    writeFileSync(join(root, 'subagents', '_index.md'), '# Subagents\n')
    writeFileSync(join(root, 'subagents', 'governance', '_index.md'), '# Governance\n')
    writeFileSync(join(root, 'subagents', 'governance', 'README.md'), '# Governance\n')

    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('ki-subagents')
      )
    ).toEqual([])
  })

  test('accepts an undetected coverage table that a declared skill requires', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-backpack]\n\n[skills.ki-subagents]\n')

    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('[skills.ki-subagents]')
      )
    ).toEqual([])
  })

  test('still warns on an undetected coverage table that no declared skill requires', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-subagents]\n')

    expect(
      (await collectAuditFindings([root])).findings
        .filter((finding) => finding.code === 'COV-1')
        .map(({ level, message }) => `${level} ${message}`)
    ).toEqual([
      'WARN declares [skills.ki-subagents] but no subagents/**/*.md or .codex/agents/**/*.toml found — stale opt-in?'
    ])
  })

  test('accepts a work-package declaration backed by an AGENTS.md orientation naming its store package', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-work-package]\n')
    writeFileSync(
      join(root, 'AGENTS.md'),
      '# Example\n\n## Orientation\n\nThis repository is part of Knowledge Islands and is worked under the Cairn work model. It serves\nthe work package `tc.summit` in the Cairn store, `work/tc/tc.summit/`, which holds its direction.\n'
    )

    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('[skills.ki-work-package]')
      )
    ).toEqual([])
  })

  test('still warns on a work-package declaration with neither checkpoints nor a store package orientation', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-work-package]\n')
    writeFileSync(join(root, 'AGENTS.md'), '# Example\n\nRepository rules only.\n')

    expect(
      (await collectAuditFindings([root])).findings
        .filter((finding) => finding.code === 'COV-1')
        .map(({ level, message }) => `${level} ${message}`)
    ).toEqual([
      'WARN declares [skills.ki-work-package] but its AGENTS.md has no orientation section naming the Cairn store work package it serves — add the AGENTS.md orientation section (ki-work-package 4.18), or remove the opt-in'
    ])
  })

  test('reads the store package sentence only within the AGENTS.md orientation section', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-work-package]\n')
    writeFileSync(
      join(root, 'AGENTS.md'),
      '# Example\n\n## Orientation\n\nRepository rules only.\n\n## History\n\nIt once served the work package `tc.summit` in the Cairn store; it serves the work package `tc.summit` in the Cairn store no more.\n'
    )

    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('[skills.ki-work-package]')
      )
    ).toHaveLength(1)
  })

  test('a store package orientation alone does not require a work-package declaration', async () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\n')
    writeFileSync(
      join(root, 'AGENTS.md'),
      '# Example\n\n## Orientation\n\nIt serves the work package `tc.summit` in the Cairn store.\n'
    )

    expect(
      (await collectAuditFindings([root])).findings.filter(
        (finding) => finding.code === 'COV-1' && finding.message.includes('ki-work-package')
      )
    ).toEqual([])
  })

  test('fails a selected local target rather than falling back to GitHub content', async () => {
    const root = tempDir('ki-repo-broken-local-')
    roots.push(root)
    writeFileSync(join(root, '.git'), 'not a git directory\n')

    expect((await collectAuditFindings([root])).findings).toContainEqual(
      expect.objectContaining({ level: 'FAIL', code: 'ACCESS-1', subject: expect.stringContaining('[local checkout]') })
    )
  })
})

describe('docs/ folder page', () => {
  const docsRoot = (files: readonly string[]): string => {
    const root = tempDir('ki-repo-docs-')
    roots.push(root)
    for (const file of files) {
      mkdirSync(dirname(join(root, file)), { recursive: true })
      writeFileSync(join(root, file), '# Docs\n')
    }
    return root
  }

  test('passes _index.md, warns on README.md alone or beside it, and skips a missing docs/', () => {
    expect(docsPageOutcomes(docsRoot(['docs/_index.md'])).map((outcome) => outcome.status)).toEqual(['PASS'])
    expect(docsPageOutcomes(docsRoot(['docs/README.md']))[0]).toMatchObject({
      status: 'VIOLATION',
      subject: 'docs/README.md'
    })
    expect(docsPageOutcomes(docsRoot(['docs/_index.md', 'docs/README.md']))[0]?.message).toContain('beside')
    expect(docsPageOutcomes(docsRoot(['README.md'])).map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
  })

  test('warns when docs/ has neither _index.md nor README.md', () => {
    expect(docsPageOutcomes(docsRoot(['docs/docs.md']))).toEqual([
      {
        status: 'VIOLATION',
        message: 'docs/ has no folder page; add docs/_index.md, the folder page.',
        subject: 'docs/_index.md'
      }
    ])
  })
})

describe('trades area', () => {
  test('warns on a _TRADES/ or trades/ folder directly in +/ or -/', () => {
    const root = repository()
    for (const folder of ['+/_TRADES', '-/trades', '-/_digests', '+/_TRADES_OLD'])
      mkdirSync(join(root, folder), { recursive: true })
    expect(tradesAreaOutcomes(root).map(({ status, subject }) => `${status} ${subject}`)).toEqual([
      'VIOLATION +/_TRADES',
      'VIOLATION -/trades'
    ])
    expect(tradesAreaOutcomes(repository()).map(({ status }) => status)).toEqual(['PASS'])
  })
})

describe('file names', () => {
  const project = parseRepositoryConfiguration(
    '[skills.ki-repo]\nrepo_type = "project"\nprimary_shape = "ki-repo-project"\n'
  )
  const flagged = (files: readonly string[], graphs: readonly string[] = [], workspaces: readonly string[] = []) =>
    fileNameOutcomes(files, project, workspaces, graphs)
      .filter(({ status }) => status === 'VIOLATION')
      .map(({ subject }) => subject)

  test('reads lowercase kebab-case, with extensions, a leading underscore and ISO basic timestamps', () => {
    for (const name of [
      'change-format.change.md',
      '_index.md',
      'package.json',
      'bun.lock',
      '20261130T2019Z-note.md',
      '2026-10-30-note.md'
    ])
      expect(isKebabFileName(name)).toBe(true)
    for (const name of [
      'Working note.md',
      'Charter.md',
      'snake_case.md',
      'two--hyphens.md',
      '-lead.md',
      'trail-.md',
      'Ünï.md'
    ])
      expect(isKebabFileName(name)).toBe(false)
  })

  test('fails each Title Case or otherwise non-kebab note, and warns on another file type', () => {
    const outcomes = fileNameOutcomes(
      [
        'docs/Working note.md',
        'docs/ok-name.md',
        'notes/Snake_case.md',
        'live/Estate Map.html',
        'journal/Daily Note.md'
      ],
      project
    )
    expect(outcomes.map(({ subject, level }) => `${level} ${subject}`)).toEqual([
      'FAIL docs/Working note.md',
      'FAIL notes/Snake_case.md',
      'FAIL journal/Daily Note.md',
      'WARN live/Estate Map.html'
    ])
    expect(fileNameOutcomes(['pillars/travel/trip-notes.md'], project).map(({ status }) => status)).toEqual(['PASS'])
    // Notes are named first; the count of the rest fails only when notes are among them.
    const pages = Array.from({ length: 21 }, (_, index) => `a/Page ${index}.html`)
    expect(fileNameOutcomes([...pages, 'a/Late Note.md'], project).at(-1)?.level).toBe('WARN')
    expect(
      fileNameOutcomes(
        Array.from({ length: 21 }, (_, index) => `a/Note ${index}.md`),
        project
      ).at(-1)?.level
    ).toBe('FAIL')
    expect(fileNameOutcomes(['docs/ok-name.md'], project).map(({ status }) => status)).toEqual(['PASS'])
    expect(fileNameOutcomes(undefined, project).map(({ status }) => status)).toEqual(['NOT_APPLICABLE'])
  })

  test('leaves fixed names, hidden files, code trees, graphs, working areas and record folders alone', () => {
    expect(
      flagged(
        [
          'README.md',
          'AGENTS.md',
          'admin/MEMORY.md',
          'LICENSE',
          'Makefile',
          '.github/Workflows.yml',
          'src/Component.tsx',
          'tools/Cli/Main.ts',
          'graph/Person Card.md',
          '+/Received Contract.pdf',
          '-/Delivered Note.md',
          'docs/roadmap/items/KI-TOOL-KI-CLI-215.md',
          'docs/decisions/ADR-KI-HARNESS-001-x.md',
          'Formula/Tool.rb',
          'pillars/Travel/Trip Notes.md'
        ],
        ['graph'],
        ['tools']
      )
    ).toEqual(['pillars/Travel/Trip Notes.md'])
    // Zones are not exempt: only their subject folders keep their case, never their file names.
    expect(flagged(['docs/Roadmap Notes.md', 'docs/roadmap/Other.md'])).toEqual([
      'docs/Roadmap Notes.md',
      'docs/roadmap/Other.md'
    ])
  })

  test('leaves the agent entry files bots and Orca read by exact path, and reads their Title Case neighbours', () => {
    expect(
      flagged([
        'BOTS.md',
        'SOUL.md',
        'STORE.md',
        'VOICE.md',
        'CAPTURE.md',
        'MEMORY.md',
        'admin/SOUL.md',
        'Bots.md',
        'Soul.md',
        'Store.md',
        'Voice.md',
        'Capture.md',
        'Memory.md'
      ])
    ).toEqual(['Bots.md', 'Soul.md', 'Store.md', 'Voice.md', 'Capture.md', 'Memory.md'])
  })

  test('leaves a Python module, whose snake_case or Title Case name is its import name, and reads its neighbours', () => {
    expect(
      flagged([
        'catalog/dragon-egg/render_scenes.py',
        'catalog/dragon-egg/Render Scenes.py',
        'src/printkit/__init__.py',
        'catalog/dragon-egg/render_scenes.md',
        'catalog/dragon-egg/Render Notes.txt',
        'catalog/dragon-egg/render_scenes.json'
      ])
    ).toEqual([
      'catalog/dragon-egg/render_scenes.md',
      'catalog/dragon-egg/Render Notes.txt',
      'catalog/dragon-egg/render_scenes.json'
    ])
  })

  test('reads the session-digest folder in -/, whose names the system writes, and warns on an old-form digest', () => {
    expect(
      flagged([
        '-/_digests/README.md',
        '-/_digests/.gitkeep',
        '-/_digests/20261216T121500Z-review-pack.md',
        '-/_digests/2026-08-19T224536Z FY Workbooks Review Pack.md',
        '-/_DIGESTS/2026-05-22T003218Z FoF Appeal Filing.md',
        '-/Delivered Note.md',
        '-/tmx-co-005/Board Pack.pdf',
        '+/_digests/Stray Digest.md',
        '+/_harbour/2026-12-05-delivery/Received Note.md'
      ])
    ).toEqual([
      '-/_digests/2026-08-19T224536Z FY Workbooks Review Pack.md',
      '-/_DIGESTS/2026-05-22T003218Z FoF Appeal Filing.md'
    ])
  })

  test('reads a base’s entry points like any name, and leaves the decision records in either decisions folder', () => {
    const kb = parseRepositoryConfiguration('[skills.ki-repo]\nrepo_type = "kb"\nprimary_shape = "ki-repo-kb"\n')
    const files = [
      'admin/governance/Charter.md',
      'admin/governance/Conformance.md',
      'admin/governance/Known Lands.md',
      'admin/operations/processes/Enactment Process.md',
      'admin/governance/charter.md',
      'admin/governance/conformance.md',
      'admin/governance/known-lands.md',
      'admin/operations/processes/enactment-process.md',
      'admin/governance/decisions/GDR-TC-PRINCIPAL-001-adopting-decision-records.md'
    ]
    // The Title Case entry points warn so they migrate; their kebab-case names and the decision records pass.
    const expected = files.slice(0, 4)
    for (const configuration of [kb, project])
      expect(
        fileNameOutcomes(files, configuration)
          .filter(({ status }) => status === 'VIOLATION')
          .map(({ subject }) => subject)
      ).toEqual(expected)
  })

  test('leaves record identifiers and harbour intake and received areas alone', () => {
    expect(
      flagged([
        'docs/roadmap/PERSONAL-DOTFILES-UE-107.md',
        'work/PERSONAL-DOTFILES-UE-107-roadmap-note.md',
        'knowledge/intake/captured/Received Brief.md',
        'knowledge/received/Some Delivery/Board Pack.md',
        'notes/kebab-name.md'
      ])
    ).toEqual([])
    // An identifier is only the lead of a name: what follows must still be kebab-case.
    expect(flagged(['work/PERSONAL-DOTFILES-UE-107 Roadmap Note.md'])).toEqual([
      'work/PERSONAL-DOTFILES-UE-107 Roadmap Note.md'
    ])
  })

  describe('held paths', () => {
    const held = ['vault', 'notes/Held Note.md']
    const heldFolders = ['docs', 'vault', 'vault/Inner Folder', 'notes']
    test('reports a held folder and a held file as held, not evaluated, with a count and no path', () => {
      const folders = folderNameOutcomes(heldFolders, project, [], [], [], held)
      expect(folders.map(({ status }) => status)).toEqual(['PASS', 'INFO'])
      expect(folders[0]?.message).toContain('outside the held scope')
      expect(folders[1]?.message).toContain('held, not evaluated')
      expect(folders[1]?.message).toContain('2 tracked folder(s)')
      expect(folders[1]?.message).not.toContain('Inner Folder')
      const files = fileNameOutcomes(
        ['notes/a-note.md', 'notes/Held Note.md', 'vault/Odd Note.md'],
        project,
        [],
        [],
        [],
        held
      )
      expect(files.map(({ status }) => status)).toEqual(['PASS', 'INFO'])
      expect(files[1]?.message).toContain('2 tracked file(s)')
      expect(files[1]?.message).not.toContain('Odd Note')
    })
    test('without a declaration nothing is held, and a failure outside the hold still fails', () => {
      expect(fileNameOutcomes(['vault/Odd Note.md'], project).map(({ status }) => status)).toEqual(['VIOLATION'])
      expect(
        fileNameOutcomes(['notes/Odd Note.md', 'vault/Held Note.md'], project, [], [], [], held).map(
          ({ status }) => status
        )
      ).toEqual(['VIOLATION', 'INFO'])
    })
    test('a wholly held repository reports held, not evaluated in place of a result', () => {
      for (const outcomes of [
        folderNameOutcomes(['Odd Folder'], project, [], [], [], ['.']),
        fileNameOutcomes(['Odd Folder/Odd Note.md'], project, [], [], [], ['.']),
        folderNameOutcomes(undefined, project, [], [], [], ['.'])
      ]) {
        expect(outcomes.map(({ status }) => status)).toEqual(['INFO'])
        expect(outcomes[0]?.message).toContain('held, not evaluated')
      }
    })
  })

  test('names at most twenty files and counts the rest', () => {
    const files = Array.from({ length: 25 }, (_, index) => `notes/Note ${index}.md`)
    const outcomes = fileNameOutcomes(files, project)
    expect(outcomes).toHaveLength(21)
    expect(outcomes.at(-1)?.message).toContain('5 more')
  })

  test('reads tracked files from Git, and none without a checkout', () => {
    const root = repository()
    writeFileSync(join(root, 'Tracked Note.md'), '# A\n')
    writeFileSync(join(root, 'Untracked Note.md'), '# B\n')
    execFileSync('git', ['-C', root, 'add', 'Tracked Note.md'])
    expect(trackedFiles(root)).toEqual(['Tracked Note.md'])
    const plain = tempDir('ki-repo-no-git-')
    roots.push(plain)
    expect(trackedFiles(plain)).toBeUndefined()
  })
})

describe('folder names', () => {
  const kb = parseRepositoryConfiguration(
    '[skills.ki-repo]\nrepo_type = "kb"\nprimary_shape = "ki-repo-kb"\nstore_roles = ["notes"]\n[skills.ki-repo-kb]\n'
  )
  const project = parseRepositoryConfiguration(
    '[skills.ki-repo]\nrepo_type = "project"\nprimary_shape = "ki-repo-project"\n'
  )
  const flagged = (folders: readonly string[], configuration = project) =>
    folderNameOutcomes(folders, configuration)
      .filter(({ status }) => status === 'VIOLATION')
      .map(({ subject }) => subject)

  test('reads only tracked folders from Git, and nothing without a checkout', () => {
    const root = repository()
    mkdirSync(join(root, 'Docs', 'Notes'), { recursive: true })
    mkdirSync(join(root, 'Untracked'), { recursive: true })
    writeFileSync(join(root, 'Docs', 'Notes', 'a.md'), '# A\n')
    writeFileSync(join(root, 'Untracked', 'b.md'), '# B\n')
    execFileSync('git', ['-C', root, 'add', 'Docs'])
    expect(trackedFolders(root)).toEqual(['Docs', 'Docs/Notes'])
    const plain = tempDir('ki-repo-no-git-')
    roots.push(plain)
    expect(trackedFolders(plain)).toBeUndefined()
    expect(trackedGraphFolders(plain)).toBeUndefined()
    mkdirSync(join(root, 'Docs', 'Cards'), { recursive: true })
    writeFileSync(join(root, 'Docs', 'Cards', '_graph.md'), '---\ntype: graph\n---\n')
    execFileSync('git', ['-C', root, 'add', 'Docs'])
    expect(trackedGraphFolders(root)).toEqual(['Docs/Cards'])
    // A `_graph.md` at the root is the repository root, `''`, which makes the whole repository a graph.
    writeFileSync(join(root, '_graph.md'), '---\ntype: graph\n---\n')
    execFileSync('git', ['-C', root, 'add', '_graph.md'])
    expect(trackedGraphFolders(root)).toEqual(['', 'Docs/Cards'])
    expect(folderNameOutcomes(['Docs', 'lib/Models'], project, [], ['']).map(({ status }) => status)).toEqual(['PASS'])
    // The working areas and docs/ stay plain under a root graph.
    expect(
      folderNameOutcomes(['lib/Models', '+/_Legacy', 'docs/Specs'], project, [], [''])
        .filter(({ status }) => status === 'VIOLATION')
        .map(({ subject, level }) => `${level} ${subject}`)
    ).toEqual(['FAIL docs/Specs', 'WARN +/_Legacy'])
    expect(folderNameOutcomes(undefined, project).map(({ status }) => status)).toEqual(['NOT_APPLICABLE'])
  })

  test('a zone linked in from a shared store is a file in Git and leaves no folder to read', () => {
    const root = repository()
    mkdirSync(join(root, 'target', 'Travel'), { recursive: true })
    writeFileSync(join(root, 'target', 'Travel', 'a.md'), '# A\n')
    symlinkSync(join(root, 'target'), join(root, 'resources'))
    execFileSync('git', ['-C', root, 'add', 'resources'])
    expect(trackedFolders(root)).toEqual([])
    expect(folderNameOutcomes(trackedFolders(root), project).map(({ status }) => status)).toEqual(['PASS'])
  })

  test('warns on each uppercase folder outside the exceptions', () => {
    expect(flagged(['docs', 'docs/roadmap', 'site', 'site/Components', 'Templates'])).toEqual([
      'site/Components',
      'Templates'
    ])
    expect(folderNameOutcomes(['docs'], project).map(({ status }) => status)).toEqual(['PASS'])
  })

  test('fails a Title Case folder beneath a knowledge zone as anywhere else, and leaves graph folders alone', () => {
    const folders = [
      'Pillars',
      'Pillars/Travel',
      'Admin/Governance/Decisions',
      'pillars/Engineering Practice',
      'pillars/engineering-practice',
      'journal/2026/2026-08 August',
      'journal/2026/2026-08-august',
      'admin/governance/Note Templates',
      'resources/Travel/Notes',
      'knowledge/Ideas',
      'graph/People'
    ]
    const flaggedWith = (names: readonly string[], graphs: readonly string[], configuration = project) =>
      folderNameOutcomes(names, configuration, [], graphs)
        .filter(({ status }) => status === 'VIOLATION')
        .map(({ subject }) => subject)
    expect(flaggedWith(folders, ['knowledge', 'graph'], kb)).toEqual([
      'Pillars',
      'Pillars/Travel',
      'Admin/Governance/Decisions',
      'pillars/Engineering Practice',
      'journal/2026/2026-08 August',
      'admin/governance/Note Templates',
      'resources/Travel/Notes'
    ])
    // Only a `_graph.md` makes a graph, in any repository and at any depth; without one the folder is read.
    expect(flaggedWith(['knowledge/Ideas', 'graph/People'], [], kb)).toEqual(['knowledge/Ideas', 'graph/People'])
    expect(flaggedWith(['lib/Cards/Topic', 'lib/Models'], ['lib/Cards'])).toEqual(['lib/Models'])
    // A zone is read in any repository, declared kb or not.
    expect(flagged(['resources', 'resources/Travel/Notes'], project)).toEqual(['resources/Travel/Notes'])
    expect(flagged(['site/Components', 'Templates', 'notes/Resources'], project)).toEqual([
      'site/Components',
      'Templates',
      'notes/Resources'
    ])
    // Every Title Case folder fails; the working areas keep a warning.
    const levels = folderNameOutcomes(['pillars/Engineering Practice', '+/_Legacy', 'docs/Specs'], project).map(
      ({ level, subject }) => `${level} ${subject}`
    )
    expect(levels).toEqual(['FAIL pillars/Engineering Practice', 'FAIL docs/Specs', 'WARN +/_Legacy'])
    expect(flagged(['+/_harbour', '-/_digests', '+/_ACQUIRED_2', '+/_harbour/Inbox'])).toEqual([
      '+/_ACQUIRED_2',
      '+/_harbour/Inbox'
    ])
  })

  test('leaves record identifiers, record folders, harbour intake and received areas alone, and kebab passes', () => {
    expect(
      flagged([
        'docs/roadmap/items/PERSONAL-DOTFILES-UE-107',
        'work/PERSONAL-DOTFILES-UE-107',
        'work/PERSONAL-DOTFILES-UE-107-notes',
        'docs/decisions/Old Records',
        'knowledge/intake/captured/Some Capture',
        'knowledge/intake/Received Material/Sub Folder',
        'pillars/engineering-practice',
        'journal/2026/2026-08-august'
      ])
    ).toEqual([])
    expect(flagged(['work/PERSONAL-DOTFILES-UE-107 Notes'])).toEqual(['work/PERSONAL-DOTFILES-UE-107 Notes'])
    expect(folderNameOutcomes(['docs'], project).map(({ status }) => status)).toEqual(['PASS'])
  })

  test('leaves folders an outside tool names alone', () => {
    expect(flagged(['.obsidian/themes/Minimal', '.github/ISSUE_TEMPLATE', 'Formula', 'Casks', 'lib/Formula'])).toEqual([
      'lib/Formula'
    ])
    const chezmoi = { ...project, primaryShape: 'ki-repo-dotfiles-chezmoi' as const }
    expect(flagged(['Library/Application Support'], chezmoi)).toEqual([])
  })

  test('skips code source trees and declared workspaces', () => {
    const folders = ['apps/web/Components', 'packages/ui/Button', 'src/Models', 'tools/cli/Commands', 'lib/Models']
    expect(flagged(folders)).toEqual(['tools/cli/Commands', 'lib/Models'])
    expect(
      folderNameOutcomes(folders, project, ['tools'])
        .filter(({ status }) => status === 'VIOLATION')
        .map(({ subject }) => subject)
    ).toEqual(['lib/Models'])
    const root = repository()
    writeFileSync(join(root, 'package.json'), JSON.stringify({ workspaces: ['tools/*', './extensions/**', 'site'] }))
    expect(declaredWorkspaceRoots(root)).toEqual(['tools', 'extensions', 'site'])
    writeFileSync(join(root, 'package.json'), JSON.stringify({ workspaces: { packages: ['modules/*'] } }))
    expect(declaredWorkspaceRoots(root)).toEqual(['modules'])
    writeFileSync(join(root, 'package.json'), '{')
    expect(declaredWorkspaceRoots(root)).toEqual([])
  })

  describe('chat-export folders, as `ki repo rename-files` reads them', () => {
    const person = 'pillars/relationships/people/michaela-makulova'
    const flaggedFor = (files: readonly string[]) => {
      const folders = [
        ...new Set(
          files.flatMap((file) =>
            file
              .split('/')
              .slice(0, -1)
              .map((_, i, all) => all.slice(0, i + 1).join('/'))
          )
        )
      ]
      return folderNameOutcomes(folders, project, [], [], chatExportFolders(files))
        .filter(({ status }) => status === 'VIOLATION')
        .map(({ subject }) => subject)
    }

    test('a WhatsApp folder holding WhatsApp media passes', () => {
      expect(
        flaggedFor([`${person}/WhatsApp/IMG-20200101-WA0001.jpg`, `${person}/WhatsApp/PTT-20200101-WA0002.opus`])
      ).toEqual([])
      expect(flaggedFor([`${person}/whatsapp/IMG-20200101-WA0001.jpg`])).toEqual([])
    })

    test('a folder holding a WhatsApp Chat or _chat.txt passes, and so does a subfolder of export content only', () => {
      expect(flaggedFor([`${person}/WhatsApp/WhatsApp Chat with Michaela.txt`])).toEqual([])
      expect(
        flaggedFor([`${person}/Chat Export/_chat.txt`, `${person}/Chat Export/Media Files/IMG-20200101-WA0001.jpg`])
      ).toEqual([])
    })

    test('files the chat text itself references are export content, others beside them are not', () => {
      const files = [
        `${person}/Chat Export/_chat.txt`,
        `${person}/Chat Export/Media Files/00000001-PHOTO-2020-01-01-10-00-00.jpg`,
        `${person}/Chat Export/Media Files/Own Sketch.png`
      ]
      const read = (path: string) =>
        path.endsWith('_chat.txt') ? '[01/01/2020] A: <attached: 00000001-PHOTO-2020-01-01-10-00-00.jpg>\n' : undefined
      expect(chatExportFiles(files, read)).toEqual([
        `${person}/Chat Export/Media Files/00000001-PHOTO-2020-01-01-10-00-00.jpg`,
        `${person}/Chat Export/_chat.txt`
      ])
      // Without the chat text to read, a name the export alone gives is not proven received.
      expect(chatExportFiles(files)).toEqual([`${person}/Chat Export/_chat.txt`])
      // A subfolder holding an unreferenced file is read.
      expect(chatExportFolders(files, read)).toEqual([`${person}/Chat Export`])
    })

    test('a mixed export folder still fails FOLDER-1 and FOLDER-2 for its authored notes', () => {
      const files = [
        `${person}/Chat Export/_chat.txt`,
        `${person}/Chat Export/IMG-20200101-WA0001.jpg`,
        `${person}/Chat Export/My Own Note.md`,
        `${person}/Chat Export/Own Notes/Late Note.md`
      ]
      expect(flaggedFor(files)).toEqual([`${person}/Chat Export/Own Notes`])
      expect(
        fileNameOutcomes(files, project, [], [], chatExportFiles(files))
          .filter(({ status }) => status === 'VIOLATION')
          .map(({ subject }) => subject)
          .sort()
      ).toEqual([`${person}/Chat Export/My Own Note.md`, `${person}/Chat Export/Own Notes/Late Note.md`])
    })

    test("FOLDER-2 leaves an export's own files, and reads the notes inside and beside it", () => {
      const files = [
        `${person}/WhatsApp/IMG-20200101-WA0001.jpg`,
        `${person}/WhatsApp/WhatsApp Chat with Michaela.txt`,
        `${person}/WhatsApp/Chat Note.md`,
        `${person}/Other Note.md`
      ]
      expect(
        fileNameOutcomes(files, project, [], [], chatExportFiles(files))
          .filter(({ status }) => status === 'VIOLATION')
          .map(({ subject }) => subject)
          .sort()
      ).toEqual([`${person}/Other Note.md`, `${person}/WhatsApp/Chat Note.md`])
    })

    test('a chat file at the repository root marks no folder, so it hides no other folder or file', () => {
      expect(chatExportFolders(['_chat.txt', 'WhatsApp Chat with Michaela.txt', 'Other Folder/notes.md'])).toEqual([])
      expect(flaggedFor(['_chat.txt', 'Other Folder/notes.md', 'Other Folder/Deep Folder/a.md'])).toEqual([
        'Other Folder',
        'Other Folder/Deep Folder'
      ])
      const files = ['_chat.txt', 'WhatsApp Chat with Michaela.txt', 'Other Note.md', 'Other Folder/Late Note.md']
      expect(
        fileNameOutcomes(files, project, [], [], chatExportFiles(files))
          .filter(({ status }) => status === 'VIOLATION')
          .map(({ subject }) => subject)
          .sort()
      ).toEqual(['Other Folder/Late Note.md', 'Other Note.md'])
    })

    test('a folder that also holds a repository-owned unit is not a received export', () => {
      for (const marker of ['README.md', 'package.json', '.ki.toml', '_graph.md', 'AGENTS.md']) {
        const files = [`${person}/Owned Unit/_chat.txt`, `${person}/Owned Unit/Sub Folder/${marker}`]
        expect(chatExportFolders(files)).toEqual([])
        expect(flaggedFor(files)).toEqual([`${person}/Owned Unit`, `${person}/Owned Unit/Sub Folder`])
      }
    })

    test('a WhatsApp folder holding only ordinary notes, or media outside it, still fails', () => {
      expect(flaggedFor([`${person}/WhatsApp/notes.md`, `${person}/WhatsApp/photo.jpg`])).toEqual([
        `${person}/WhatsApp`
      ])
      expect(flaggedFor([`${person}/Photos/IMG-20200101-WA0001.jpg`])).toEqual([`${person}/Photos`])
      expect(
        flaggedFor([`${person}/WhatsApp/Old Chats/notes.md`, `${person}/WhatsApp/IMG-20200101-WA0001.jpg`])
      ).toEqual([`${person}/WhatsApp/Old Chats`])
      // An empty folder is untracked in Git, so no file names it; a folder list alone leaves it read.
      expect(folderNameOutcomes([`${person}/WhatsApp`], project, [], [], []).map(({ status }) => status)).toEqual([
        'VIOLATION'
      ])
    })

    test('reads the folders from a Git checkout, and FOLDER-2 leaves their files alone', () => {
      const root = repository()
      mkdirSync(join(root, 'people', 'WhatsApp'), { recursive: true })
      writeFileSync(join(root, 'people', 'WhatsApp', 'IMG-20200101-WA0001.jpg'), 'x')
      writeFileSync(join(root, 'people', 'WhatsApp', 'Chat Note.md'), '# Note\n')
      execFileSync('git', ['-C', root, 'add', 'people'])
      expect(chatExportFolders(trackedFiles(root))).toEqual(['people/WhatsApp'])
      expect(
        folderNameOutcomes(trackedFolders(root), project, [], [], chatExportFolders(trackedFiles(root))).map(
          ({ status }) => status
        )
      ).toEqual(['PASS'])
      // FOLDER-2 leaves the export's own files alone and still reads its authored note.
      expect(
        fileNameOutcomes(trackedFiles(root), project, [], [], chatExportFiles(trackedFiles(root)))
          .filter(({ status }) => status === 'VIOLATION')
          .map(({ level, subject }) => `${level} ${subject}`)
      ).toEqual(['FAIL people/WhatsApp/Chat Note.md'])
      expect(
        fileNameOutcomes(trackedFiles(root), project)
          .filter(({ status }) => status === 'VIOLATION')
          .map(({ level, subject }) => `${level} ${subject}`)
          .sort()
      ).toEqual(['FAIL people/WhatsApp/Chat Note.md', 'WARN people/WhatsApp/IMG-20200101-WA0001.jpg'])
    })
  })

  test('names at most twenty folders and counts the rest', () => {
    const outcomes = folderNameOutcomes(
      Array.from({ length: 25 }, (_, index) => `Folder${index}`),
      project
    )
    expect(outcomes).toHaveLength(21)
    expect(outcomes.at(-1)?.message).toContain('5 more tracked folder(s)')
  })
})

describe('repository skill links', () => {
  const links = async (
    layout: (root: string) => void,
    config = '[skills.ki-repo]\nsupported_runtimes = ["claude-code"]\n'
  ) => {
    const root = repository()
    mkdirSync(join(root, '.agents', 'skills'), { recursive: true })
    mkdirSync(join(root, '.claude', 'skills'), { recursive: true })
    layout(root)
    writeFileSync(join(root, '.ki.toml'), config)
    return (await collectAuditFindings([root])).findings
      .filter(({ code }) => code === 'RUNTIMES-8')
      .map(({ level, message }) => `${level} ${message.split(' is a link')[0]}`)
  }

  test('warns on a dangling link in either folder and names its path', async () => {
    expect(
      await links((root) => {
        symlinkSync('/nowhere/skills/repository/ki-repo-project', join(root, '.claude', 'skills', 'ki-repo-project'))
        symlinkSync('/nowhere/skills/work/ki-trades', join(root, '.agents', 'skills', 'ki-trades'))
      })
    ).toEqual(['WARN .agents/skills/ki-trades', 'WARN .claude/skills/ki-repo-project'])
  })

  test('accepts a link that resolves and a folder with no links', async () => {
    expect(await links(() => {})).toEqual([])
    expect(
      await links((root) => {
        mkdirSync(join(root, 'real'))
        symlinkSync(join(root, 'real'), join(root, '.claude', 'skills', 'ki-git'))
      })
    ).toEqual([])
  })

  test('leaves a link that is not a ki- skill to its owner', async () => {
    expect(
      await links((root) => {
        symlinkSync('/nowhere/other-tool', join(root, '.claude', 'skills', 'other-tool'))
      })
    ).toEqual([])
  })

  test('leaves ki-self and a vendored copy to their own checks', async () => {
    expect(
      await links((root) => {
        symlinkSync('../../.agents/skills/ki-self', join(root, '.claude', 'skills', 'ki-self'))
        symlinkSync('../../.agents/skills/ki-meeting', join(root, '.claude', 'skills', 'ki-meeting'))
      }, '[skills.ki-repo]\nsupported_runtimes = ["claude-code"]\n\n[skills.ki-meeting]\nmode = "vendored"\n')
    ).toEqual([])
  })
})

describe('working-area tidiness', () => {
  const DAY = 86_400_000
  const commitAt = (root: string, daysAgo: number, paths: readonly string[]): void => {
    const date = new Date(Date.now() - daysAgo * DAY).toISOString()
    const env = {
      ...process.env,
      GIT_AUTHOR_DATE: date,
      GIT_COMMITTER_DATE: date,
      GIT_AUTHOR_NAME: 't',
      GIT_AUTHOR_EMAIL: 't@example.com',
      GIT_COMMITTER_NAME: 't',
      GIT_COMMITTER_EMAIL: 't@example.com'
    }
    execFileSync('git', ['add', '-f', '--', ...paths], { cwd: root, env })
    execFileSync('git', ['commit', '--quiet', '--no-verify', '-m', 'x', '--', ...paths], { cwd: root, env })
  }
  const put = (root: string, path: string, daysAgo?: number): void => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), 'x')
    if (daysAgo !== undefined) {
      const when = new Date(Date.now() - daysAgo * DAY)
      utimesSync(join(root, path), when, when)
    }
  }
  const summary = (outcomes: readonly { status: string; subject?: string }[]): string[] =>
    outcomes.map(({ status, subject }) => `${status} ${subject ?? ''}`.trim())

  test('tracked entries are aged from their first commit, either side of each limit', () => {
    const root = repository()
    put(root, '+/old.md')
    put(root, '+/new.md')
    put(root, '-/old.md')
    put(root, '-/new.md')
    commitAt(root, 15, ['+/old.md'])
    commitAt(root, 13, ['+/new.md'])
    commitAt(root, 8, ['-/old.md'])
    commitAt(root, 6, ['-/new.md'])
    expect(summary(inboundCurrentOutcomes(root))).toEqual(['VIOLATION +/old.md'])
    expect(summary(outboundAwaitingOutcomes(root))).toEqual(['VIOLATION -/old.md'])
  })

  test('untracked entries are aged from their newest modification time', () => {
    const root = repository()
    put(root, '+/old/inner.md', 20)
    utimesSync(join(root, '+/old'), new Date(Date.now() - 20 * DAY), new Date(Date.now() - 20 * DAY))
    put(root, '+/touched/a.md', 20)
    put(root, '+/touched/b.md', 1)
    put(root, '-/old.md', 8)
    put(root, '-/new.md', 6)
    expect(summary(inboundCurrentOutcomes(root))).toEqual(['VIOLATION +/old'])
    expect(summary(outboundAwaitingOutcomes(root))).toEqual(['VIOLATION -/old.md'])
  })

  test('a keep is honoured, a stale keep is reported, exempt names are ignored', () => {
    const root = repository()
    put(root, '+/kept.md', 30)
    put(root, '+/README.md', 30)
    put(root, '+/_harbour/x.md', 30)
    put(root, '-/_digests/x.md', 30)
    put(root, '-/README.md', 30)
    expect(summary(inboundCurrentOutcomes(root, ['+/kept.md', '+/gone.md']))).toEqual(['INFO +/gone.md'])
    expect(summary(inboundCurrentOutcomes(root))).toEqual(['VIOLATION +/kept.md'])
    expect(summary(outboundAwaitingOutcomes(root, ['+/kept.md']))).toEqual(['PASS'])
  })

  test('the keep key is read from [skills.ki-repo.working-areas]', () => {
    expect(
      parseWorkingAreaKeepFromText(
        '[skills.ki-repo]\nrepo_type = "project"\n[skills.ki-repo.working-areas]\nkeep = ["+/a", "-/b/"]\n'
      )
    ).toEqual(['+/a', '-/b'])
    expect(parseWorkingAreaKeepFromText('[skills.ki-repo]\n')).toEqual([])
  })

  test('nested .git, package.json and .ki.toml are found at depth, and node_modules is not walked', () => {
    const root = repository()
    mkdirSync(join(root, '+/a/b/c/.git'), { recursive: true })
    put(root, '+/pkg/deep/er/package.json')
    put(root, '-/cfg/x/.ki.toml')
    put(root, '+/plain/file.md')
    put(root, '+/vendor/node_modules/dep/package.json')
    mkdirSync(join(root, '+/_harbour/r/.git'), { recursive: true })
    expect(summary(nestedWorkingCopyOutcomes(root))).toEqual(['VIOLATION +/a', 'VIOLATION +/pkg', 'VIOLATION -/cfg'])
    expect(summary(nestedWorkingCopyOutcomes(repository()))).toEqual(['PASS'])
  })
})

// Built from fragments, so this file does not itself spell the names it forbids elsewhere.
const PRIVATE_NAMES = [
  new RegExp(`\\b${['t', 'n'].join('')}-(?:principal|agent-backpack)\\b`, 'u'),
  new RegExp(['UNPARK', 'TN'].join('-'), 'u'),
  new RegExp(`${['PARKED', ''].join('_')}(?:TERRITORY|REPOSITORY)`, 'u'),
  new RegExp(`\\b${['par', 'ked'].join('')}(?:Path|Repository|Outcomes)\\b`, 'u')
]

describe('held paths shared module', () => {
  const skillsRoot = join(import.meta.dir, '../../../../..')
  const module = 'scripts/shared/held-paths.ts'
  const copies = [
    'keystone/ki-repo',
    'keystone/ki-authoring',
    'keystone/ki-knowledge-graph',
    'repository/ki-repo-kb',
    'work/ki-work-package',
    'work/ki-work-roadmap'
  ]
    .map((skill) => join(skillsRoot, skill, module))
    .filter((path) => existsSync(path))

  test('ki-repo carries the module, and every other copy is byte-identical to it', () => {
    const reference = join(import.meta.dir, '../../shared/held-paths.ts')
    expect(copies).toContain(reference)
    for (const copy of copies) expect(readFileSync(copy, 'utf8')).toBe(readFileSync(reference, 'utf8'))
  })

  test('no ki-repo file names a private territory', () => {
    const skill = join(import.meta.dir, '../../..')
    const self = import.meta.path
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.name === 'node_modules'
          ? []
          : entry.isDirectory()
            ? walk(join(dir, entry.name))
            : /\.(?:ts|md|json|toml)$/u.test(entry.name) && join(dir, entry.name) !== self
              ? [join(dir, entry.name)]
              : []
      )
    for (const file of walk(skill)) {
      const text = readFileSync(file, 'utf8')
      for (const name of PRIVATE_NAMES) expect({ file, found: name.test(text) }).toEqual({ file, found: false })
    }
  })
})

describe('held repository sessions never open held paths', () => {
  const heldNames = ['vault', 'held-note.md']
  const write = (root: string, path: string, text: string): void => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  /** Runs the audit with every fs entry point that could open a path recorded, and returns the paths touched. */
  const touched = async (
    root: string
  ): Promise<{ folder1: readonly string[]; folder2: readonly string[]; paths: string[] }> => {
    const paths: string[] = []
    const record = (name: 'readFileSync' | 'readdirSync' | 'existsSync' | 'lstatSync' | 'statSync' | 'openSync') =>
      spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
        paths.push(String(args[0]))
        return (original[name] as (...a: unknown[]) => unknown)(...args)
      }) as never)
    const original = { ...fs }
    const spies = (['readFileSync', 'readdirSync', 'existsSync', 'lstatSync', 'statSync', 'openSync'] as const).map(
      record
    )
    try {
      const session = await createRepoSession(options(root, 'audit'), inspect)
      const subject = session.subjects.find(({ families }) => families.includes('FOLDER'))
      if (!subject) throw new Error('missing repository subject')
      const { folder1, folder2 } = subject.context().folders
      return {
        folder1: folder1.map(({ status, message }) => `${status} ${message}`),
        folder2: folder2.map(({ status, message }) => `${status} ${message}`),
        paths
      }
    } finally {
      for (const spy of spies) spy.mockRestore()
    }
  }
  const fixture = (held: string): string => {
    const root = repository()
    write(root, '.ki.toml', `[skills.ki-repo]\nheld_paths = [${held}]\n`)
    write(root, 'vault/Odd Folder/Odd Note.md', '# Odd\n')
    write(root, 'vault/_chat.txt', '<attached: IMG-1.jpg>\n')
    write(root, 'held-note.md', '# held\n')
    write(root, 'open/Fine Note.md', '# fine\n')
    execFileSync('git', ['-C', root, 'add', '.'])
    return root
  }
  const unreadable = (root: string): void => {
    chmodSync(join(root, 'vault'), 0o000)
    chmodSync(join(root, 'held-note.md'), 0o000)
  }
  const restore = (root: string): void => {
    chmodSync(join(root, 'vault'), 0o755)
    chmodSync(join(root, 'held-note.md'), 0o644)
  }

  test('a held folder and a held single file report held, not evaluated and are never opened', async () => {
    const root = fixture('"vault", "held-note.md"')
    unreadable(root)
    try {
      const result = await touched(root)
      expect(result.folder1.at(-1)).toContain('held, not evaluated')
      expect(result.folder2.at(-1)).toContain('held, not evaluated')
      // The unheld Title Case note is still read and still fails.
      expect(result.folder2.join('\n')).toContain('VIOLATION open/Fine Note.md')
      for (const name of heldNames) expect(result.paths.filter((path) => path.startsWith(join(root, name)))).toEqual([])
    } finally {
      restore(root)
    }
  })

  test('a held whole repository reports held, not evaluated and opens nothing but its declaration', async () => {
    const root = fixture('"."')
    unreadable(root)
    try {
      const result = await touched(root)
      expect(result.folder1.map((line) => line.split(':')[0])).toEqual(['INFO held, not evaluated'])
      expect(result.folder2.map((line) => line.split(':')[0])).toEqual(['INFO held, not evaluated'])
      for (const name of [...heldNames, 'open'])
        expect(result.paths.filter((path) => path.startsWith(join(root, name)))).toEqual([])
    } finally {
      restore(root)
    }
  })

  test('without a declaration nothing is held', async () => {
    const root = fixture('')
    const result = await touched(root)
    expect(result.folder2.join('\n')).toContain('VIOLATION vault/Odd Folder/Odd Note.md')
    // The spy does see opens: the declaration itself is read.
    expect(result.paths.some((path) => path.endsWith('.ki.toml'))).toBe(true)
  })
})

describe('the real inspection never opens held paths', () => {
  const write = (root: string, path: string, text: string): void => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  const KI = `[skills.ki-repo]
title = "Fixture"
supported_runtimes = ["claude-code", "chatgpt-codex"]
`
  const fixture = (held: string): string => {
    const root = repository()
    write(root, '.ki.toml', `${KI}held_paths = [${held}]\n`)
    write(root, 'README.md', '# Fixture\n')
    write(root, 'AGENTS.md', '# Agents\n')
    write(root, 'CLAUDE.md', '@AGENTS.md\n')
    write(root, 'package.json', '{"name":"fixture"}\n')
    write(root, '.agents/skills/ki-self/SKILL.md', '---\nname: ki-self\n---\n')
    write(root, 'vault/Odd Note.md', '# Odd\n')
    execFileSync('git', ['-C', root, 'add', '.'])
    return root
  }
  const spied = async (
    root: string
  ): Promise<{ paths: string[]; findings: readonly { level: string; message: string }[] }> => {
    const paths: string[] = []
    const original = { ...fs }
    const names = [
      'readFileSync',
      'readdirSync',
      'existsSync',
      'lstatSync',
      'statSync',
      'openSync',
      'readlinkSync',
      'realpathSync'
    ] as const
    const spies = names.map((name) =>
      spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
        paths.push(String(args[0]))
        return (original[name] as (...a: unknown[]) => unknown)(...args)
      }) as never)
    )
    try {
      const { findings } = await collectAuditFindings([root, '--offline'])
      return { paths, findings }
    } finally {
      for (const spy of spies) spy.mockRestore()
    }
  }
  const under = (root: string, paths: readonly string[], names: readonly string[]): string[] =>
    paths.filter((path) => names.some((name) => path === join(root, name) || path.startsWith(`${join(root, name)}/`)))

  test('a held folder and held files are never opened, and their checks say held, not evaluated', async () => {
    const root = fixture('"vault", "README.md", "AGENTS.md", ".agents/skills"')
    const { paths, findings } = await spied(root)
    expect(under(root, paths, ['vault', 'README.md', 'AGENTS.md', '.agents/skills'])).toEqual([])
    // The unheld files are still read.
    expect(under(root, paths, ['package.json', 'CLAUDE.md']).length).toBeGreaterThan(0)
    const held = findings.filter(({ message }) => message.includes('held, not evaluated'))
    expect(held.map(({ message }) => message).join('\n')).toContain('AGENTS.md')
    // No finding is made about a held file's content or presence, and none names a held folder.
    const rest = findings.filter(({ message }) => !message.includes('held, not evaluated'))
    expect(rest.map(({ message }) => message).join('\n')).not.toMatch(/README|physical root AGENTS|vault/u)
    expect(findings.map(({ message }) => message).join('\n')).not.toContain('vault')
  })

  test('a held whole repository reads only its declaration', async () => {
    const root = fixture('"."')
    const { paths, findings } = await spied(root)
    const inside = paths.filter((path) => path.startsWith(`${root}/`))
    // `.ki.toml` is the declaration; `.git` is the repository probe of target discovery, not held content.
    expect(inside.filter((path) => !path.endsWith('/.ki.toml') && !path.endsWith('/.git'))).toEqual([])
    expect(findings.some(({ message }) => message.includes('held, not evaluated'))).toBe(true)
    expect(findings.filter(({ level }) => level === 'FAIL' || level === 'WARN')).toEqual([])
  })

  test('a held whole repository session audits every family as held, not evaluated, reading only its declaration', async () => {
    const root = fixture('"."')
    const paths: string[] = []
    const original = { ...fs }
    const names = [
      'readFileSync',
      'readdirSync',
      'existsSync',
      'lstatSync',
      'statSync',
      'openSync',
      'realpathSync'
    ] as const
    const spies = names.map((name) =>
      spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
        paths.push(String(args[0]))
        return (original[name] as (...a: unknown[]) => unknown)(...args)
      }) as never)
    )
    const audited: string[] = []
    const levelled: string[] = []
    try {
      // The real inspection: no stub.
      const session = await createRepoSession(options(root, 'conform'))
      for (const subject of session.subjects)
        for (const family of definition.families.filter(
          ({ code }) => code !== 'RUBRIC' && subject.families.includes(code)
        )) {
          const context = (family.selectContext as (context: unknown) => never)(subject.context())
          for (const item of family.items) {
            const outcomes = item.mechanical?.audit?.run(context)
            for (const outcome of outcomes ?? []) {
              audited.push(`${outcome.status} ${outcome.message}`)
              // The runtime refuses a level on any outcome but a VIOLATION, so a held outcome carries none.
              if ('level' in outcome && outcome.status !== 'VIOLATION') levelled.push(item.code)
            }
          }
        }
      expect(session.proposal()).toEqual({ writes: [], commands: [] })
    } finally {
      for (const spy of spies) spy.mockRestore()
    }
    expect(audited.length).toBeGreaterThan(0)
    for (const line of audited) expect(line).toMatch(/^INFO held, not evaluated/u)
    expect(levelled).toEqual([])
    const inside = paths.filter((path) => path.startsWith(`${root}/`))
    expect(inside.filter((path) => !path.endsWith('/.ki.toml') && !path.endsWith('/.git'))).toEqual([])
  })
})
