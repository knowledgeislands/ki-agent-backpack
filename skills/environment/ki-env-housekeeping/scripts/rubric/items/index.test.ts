import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome, RubricContextOptions } from '../../shared/rubric.ts'
import { familyApplies, familyConfiguration } from '../contexts/runtimes.ts'
import definition from './index.ts'

// The Claude checker reads these from the process, so a test run inside a Claude session must not inherit them.
const runtimeEnvironment = [
  'CLAUDE_CODE_DISABLE_AUTO_MEMORY',
  'CLAUDE_CONFIG_DIR',
  'CLAUDE_CODE_PROJECT_DIR_NAME'
] as const
const originalEnvironment = Object.fromEntries(runtimeEnvironment.map((name) => [name, process.env[name]]))

beforeEach(() => {
  for (const name of runtimeEnvironment) delete process.env[name]
})

afterEach(() => {
  for (const name of runtimeEnvironment) {
    const value = originalEnvironment[name]
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }
})

const fixture = (runtimes: readonly string[] | null, configuration: Record<string, unknown> = {}) => {
  const root = tempDir('ki-env-housekeeping-session-')
  const repository = join(root, 'repository')
  const userHome = join(root, 'home')
  mkdirSync(repository)
  mkdirSync(join(userHome, '.claude'), { recursive: true })
  writeFileSync(join(userHome, '.claude', 'settings.json'), '{"autoMemoryEnabled": false}\n')
  if (runtimes)
    writeFileSync(
      join(repository, '.ki.toml'),
      `[skills.ki-repo]\nsupported_runtimes = [${runtimes.map((runtime) => `"${runtime}"`).join(', ')}]\n`
    )
  const options: RubricContextOptions = {
    mode: 'audit',
    repository,
    userHome,
    configuration,
    packageScriptClaims: []
  }
  return { root, options }
}

const statuses = (outcomes: readonly AuditOutcome[]): readonly string[] => outcomes.map(({ status }) => status)

describe('ki-env-housekeeping rubric catalogue', () => {
  test('exports one complete ordered user-home definition', () => {
    expect(definition.contract).toBe(1)
    expect(definition.name).toBe('ki-env-housekeeping')
    expect(definition.scope).toEqual({
      kind: 'user-home',
      paths: [
        '.claude/projects',
        '.claude/backups',
        '.claude/plugins',
        '.claude/cache',
        '.claude/debug',
        'Library/Application Support/Claude/local-agent-mode-sessions',
        'Library/Application Support/Claude/vm_bundles',
        'Library/Application Support/Code/User/workspaceStorage'
      ]
    })
    expect(definition.families.map((family) => family.code)).toEqual([
      'RUBRIC',
      'HOUSE',
      'SELECT',
      'IDX',
      'FM',
      'LINK',
      'DOC',
      'STATE',
      'MEMORY'
    ])
    const codes = definition.families.flatMap((family) => family.items.map((item) => item.code))
    expect(codes).toHaveLength(32)
    expect(new Set(codes).size).toBe(codes.length)
    expect(codes.filter((code) => /^(?:RUBRIC|HOUSE|STATE|MEMORY)-/.test(code))).toEqual([
      'RUBRIC-1',
      'HOUSE-1',
      'HOUSE-2',
      'HOUSE-3',
      'HOUSE-4',
      'STATE-1',
      'STATE-2',
      'STATE-3',
      'STATE-4',
      'MEMORY-1',
      'MEMORY-2',
      'MEMORY-3'
    ])
  })

  test('the catalogue entrypoint and family modules expose narrow public surfaces', async () => {
    expect(Object.keys(await import('./index.ts'))).toEqual(['default'])
    expect(Object.keys(await import('./housekeeping.ts'))).toEqual(['HOUSE'])
    expect(Object.keys(await import('./indexing.ts'))).toEqual(['INDEX'])
    expect(Object.keys(await import('./frontmatter.ts'))).toEqual(['FRONTMATTER'])
    expect(Object.keys(await import('./link.ts'))).toEqual(['LINK'])
    expect(Object.keys(await import('./doc.ts'))).toEqual(['DOC'])
    expect(Object.keys(await import('./publication.ts'))).toEqual(['RUBRIC'])
    expect(Object.keys(await import('./selection.ts'))).toEqual(['SELECTION'])
    expect(Object.keys(await import('./memory.ts'))).toEqual(['MEMORY'])
    expect(Object.keys(await import('./safety.ts'))).toEqual(['STATE'])
  })

  test('shared, session-state and document criteria stay judgment, reviewed by a reader', () => {
    for (const code of ['HOUSE', 'STATE', 'DOC']) {
      const family = definition.families.find((candidate) => candidate.code === code)
      expect(family?.items.every((item) => !('mechanical' in item) && 'judgment' in item)).toBe(true)
    }
  })
})

describe('ki-env-housekeeping composite session', () => {
  test('the session supplies one focused generated-rubric publication subject', async () => {
    const { root, options } = fixture(['claude-code', 'chatgpt-codex'])
    const publication = {
      target: 'references/rubric.md',
      rendered: '',
      state: 'stale' as const,
      propose: () => undefined
    }
    try {
      const session = await definition.createSession({ ...options, publication })
      const subjects = session.subjects.filter(({ families }) => families.length === 1 && families[0] === 'RUBRIC')
      expect(subjects).toHaveLength(1)
      expect(subjects[0]?.context().rubric.publication).toBe(publication)
      expect(session.subjects.map(({ families }) => families)).toEqual([
        ['RUBRIC'],
        ['HOUSE'],
        ['SELECT', 'IDX', 'FM', 'LINK', 'DOC'],
        ['STATE'],
        ['MEMORY']
      ])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('a runtime neither declared nor given its own key is not applicable', async () => {
    const { root, options } = fixture(['claude-desktop'], { auto_memory: 'disabled' })
    try {
      const session = await definition.createSession(options)
      const context = session.subjects[0]?.context()
      expect(statuses(context?.claude.selection.selected ?? [])).toEqual(['NOT_APPLICABLE'])
      expect(statuses(context?.claude.index.exists ?? [])).toEqual(['NOT_APPLICABLE'])
      expect(statuses(context?.codex.declaration ?? [])).toEqual(['NOT_APPLICABLE'])
      expect(statuses(context?.codex.reconciliation ?? [])).toEqual(['NOT_APPLICABLE'])
      expect(context?.codex.declaration[0]?.message).toContain('chatgpt_auto_memory')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test("a runtime's own key runs its checks where supported_runtimes does not name it", async () => {
    const { root, options } = fixture(['claude-desktop'], { claude_auto_memory: 'disabled' })
    try {
      const session = await definition.createSession(options)
      const context = session.subjects[0]?.context()
      expect(statuses(context?.claude.selection.selected ?? [])).toEqual(['PASS'])
      expect(statuses(context?.codex.declaration ?? [])).toEqual(['NOT_APPLICABLE'])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('an unreadable runtime declaration runs every runtime and fails closed without a policy', async () => {
    const { root, options } = fixture(null)
    const original = process.env.CODEX_HOME
    delete process.env.CODEX_HOME
    try {
      const session = await definition.createSession(options)
      const context = session.subjects[0]?.context()
      expect(statuses(context?.claude.selection.selected ?? [])).toEqual(['VIOLATION'])
      expect(statuses(context?.codex.declaration ?? [])).toEqual(['VIOLATION'])
    } finally {
      if (original === undefined) delete process.env.CODEX_HOME
      else process.env.CODEX_HOME = original
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('an unreadable runtime declaration still checks a declared policy', async () => {
    const { root, options } = fixture(null, { auto_memory: 'disabled' })
    const original = process.env.CODEX_HOME
    delete process.env.CODEX_HOME
    try {
      const session = await definition.createSession(options)
      const context = session.subjects[0]?.context()
      expect(statuses(context?.claude.selection.selected ?? [])).toEqual(['PASS'])
      expect(statuses(context?.codex.declaration ?? [])).toEqual(['PASS'])
    } finally {
      if (original === undefined) delete process.env.CODEX_HOME
      else process.env.CODEX_HOME = original
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('each declared runtime checks the shared auto_memory policy', async () => {
    const { root, options } = fixture(['claude-code', 'chatgpt-codex'], { auto_memory: 'disabled' })
    const original = process.env.CODEX_HOME
    delete process.env.CODEX_HOME
    try {
      const session = await definition.createSession(options)
      const context = session.subjects[0]?.context()
      expect(statuses(context?.claude.selection.selected ?? [])).toEqual(['PASS'])
      expect(statuses(context?.codex.declaration ?? [])).toEqual(['PASS'])
    } finally {
      if (original === undefined) delete process.env.CODEX_HOME
      else process.env.CODEX_HOME = original
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('an unset policy fails for every declared runtime', async () => {
    const { root, options } = fixture(['claude-code', 'chatgpt-codex'])
    const original = process.env.CODEX_HOME
    delete process.env.CODEX_HOME
    try {
      const session = await definition.createSession(options)
      const context = session.subjects[0]?.context()
      expect(statuses(context?.claude.selection.selected ?? [])).toEqual(['VIOLATION'])
      expect(statuses(context?.codex.declaration ?? [])).toEqual(['VIOLATION'])
    } finally {
      if (original === undefined) delete process.env.CODEX_HOME
      else process.env.CODEX_HOME = original
      rmSync(root, { recursive: true, force: true })
    }
  })
})

describe('per-runtime auto_memory override', () => {
  test("a runtime's own key overrides the shared policy for that runtime only", () => {
    const configuration = { auto_memory: 'disabled', chatgpt_auto_memory: 'transition' }
    expect(familyConfiguration(configuration, 'claude')).toEqual({ auto_memory: 'disabled' })
    expect(familyConfiguration(configuration, 'chatgpt')).toEqual({ auto_memory: 'transition' })
  })

  test("a runtime's own key alone sets that runtime and leaves the other unset", () => {
    const configuration = { claude_auto_memory: 'enabled' }
    expect(familyConfiguration(configuration, 'claude')).toEqual({ auto_memory: 'enabled' })
    expect(familyConfiguration(configuration, 'chatgpt')).toEqual({})
  })

  test("an invalid own key replaces the shared policy, so the runtime's policy check fails", () => {
    expect(familyConfiguration({ auto_memory: 'disabled', claude_auto_memory: 5 }, 'claude')).toEqual({
      auto_memory: 5
    })
  })

  test("the own key's presence selects the runtime whatever supported_runtimes says", () => {
    expect(familyApplies(['claude-desktop'], { chatgpt_auto_memory: 'disabled' }, 'chatgpt')).toBe(true)
    expect(familyApplies(['claude-desktop'], { auto_memory: 'disabled' }, 'chatgpt')).toBe(false)
    expect(familyApplies(['chatgpt-codex'], {}, 'chatgpt')).toBe(true)
    expect(familyApplies(null, {}, 'claude')).toBe(true)
  })
})
