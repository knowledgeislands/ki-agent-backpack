import { afterEach, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricFamily } from '../../shared/rubric.ts'
import {
  type ChezmoiRubricContext,
  type ChezmoiShapeContext,
  createChezmoiSession,
  headerCarriesCreated,
  missingHeaderParts
} from '../contexts/chezmoi.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
const familyModules = readdirSync(import.meta.dir)
  .filter((file) => file.endsWith('.ts') && file !== 'index.ts' && !file.endsWith('.test.ts'))
  .sort()

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const fixture = (): string => {
  const repository = tempDir('ki-repo-dotfiles-chezmoi-')
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, '.chezmoidata'))
  mkdirSync(join(repository, 'bin'))
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-dotfiles-chezmoi]\n')
  writeFileSync(join(repository, 'dot_zshrc.tmpl'), '{{ .chezmoi.os }}\n')
  writeFileSync(join(repository, 'bin', 'executable_setup'), '#!/bin/sh\n')
  return repository
}

const shapeFamily = (): RubricFamily<ChezmoiRubricContext, ChezmoiShapeContext> =>
  catalogue.families.find((family) => family.code === 'CHEZMOI') as RubricFamily<
    ChezmoiRubricContext,
    ChezmoiShapeContext
  >

test('the catalogue preserves every chezmoi criterion in family order', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-repo-dotfiles-chezmoi')
  expect(catalogue.createSession).toBeFunction()
  expect(catalogue.families.map((family) => family.code)).toEqual([
    'CHEZMOI',
    'BIN',
    'GIT',
    'HEADER',
    'PATTERN',
    'CONFIG',
    'LAYER',
    'SHELL',
    'ETIQ',
    'SYNC',
    'BINDCHEZ',
    'RUBRIC'
  ])
  const codes = catalogue.families.flatMap((family) =>
    (family.items as readonly { code: string }[]).map((item) => item.code)
  )
  expect(codes).toEqual([
    'CHEZMOI-0',
    'CHEZMOI-1',
    'CHEZMOI-2',
    'CHEZMOI-J1',
    'BIN-1',
    'GIT-1',
    'GIT-2',
    'HEADER-1',
    'HEADER-J1',
    'PATTERN-J1',
    'PATTERN-J2',
    'CONFIG-J1',
    'LAYER-J1',
    'SHELL-J1',
    'ETIQ-J1',
    'SYNC-1',
    'BINDCHEZ-1',
    'BINDCHEZ-2',
    'BINDCHEZ-3',
    'BINDCHEZ-4',
    'BINDCHEZ-5',
    'BINDCHEZ-6',
    'BINDCHEZ-7',
    'RUBRIC-1'
  ])
  expect(new Set(codes).size).toBe(codes.length)
})

test('criteria declare complete v1 remediation and review metadata', () => {
  const items = catalogue.families.flatMap((family) => family.items as readonly unknown[]) as readonly {
    mechanical?: { remediation: unknown }
    judgment?: { scope: string; outcomes: readonly string[]; guidance: string }
  }[]
  const mechanical = items.filter((item) => item.mechanical)
  const judgment = items.filter((item) => item.judgment)

  expect(mechanical).toHaveLength(13)
  expect(mechanical.every((item) => item.mechanical?.remediation)).toBe(true)
  expect(judgment).toHaveLength(11)
  for (const item of judgment) {
    expect(item.judgment?.scope).not.toBeEmpty()
    expect(item.judgment?.outcomes.length).toBeGreaterThan(0)
    expect(item.judgment?.guidance).not.toBeEmpty()
  }
})

test('each family module exports one complete family', async () => {
  for (const file of familyModules) {
    const module = (await import(`./${file}`)) as Record<string, unknown>
    expect(Object.keys(module)).toHaveLength(1)
    const family = Object.values(module)[0] as { code?: unknown; items?: unknown }
    expect(typeof family.code).toBe('string')
    expect(Array.isArray(family.items)).toBe(true)
  }
})

test('conform coalesces repeated explicit-create requests for a missing ignore file', () => {
  const repository = fixture()
  const session = createChezmoiSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const root = session.subjects[0]?.context() as ChezmoiRubricContext
  expect(session.subjects[0]?.context()).toBe(root)
  expect(root.shape.hasTemplateFiles).toBe(true)
  expect(root.shape.hasTemplateSupport).toBe(true)
  expect(root.bin.entries).toEqual([{ name: 'executable_setup', physical: true }])

  const context = shapeFamily().selectContext(root)
  const item = shapeFamily().items.find((candidate) => candidate.code === 'CHEZMOI-1')
  expect(item?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
  item?.mechanical?.conform?.run(context)
  item?.mechanical?.conform?.run(context)

  expect(session.proposal().writes).toEqual([
    {
      path: '.chezmoiignore',
      content:
        '# Files/directories chezmoi should never manage.\n# Add repository-specific ignore patterns deliberately.\n',
      create: true
    }
  ])
})

test('audit is read-only and an existing ignore file is never proposed for replacement', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.chezmoiignore'), '# keep\n')
  const session = createChezmoiSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const root = session.subjects[0]?.context() as ChezmoiRubricContext
  expect(root.shape.ignoreState).toBe('physical')
  expect(root.shape.requestIgnoreCreate).toBeUndefined()
  expect(session.proposal().writes).toEqual([])
})

test('detected chezmoi shape without the declaration is not applicable and proposes no write', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\n')
  const session = createChezmoiSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const root = session.subjects[0]?.context() as ChezmoiRubricContext
  const declaration = shapeFamily().items.find((candidate) => candidate.code === 'CHEZMOI-0')

  expect(declaration?.mechanical?.audit.run(shapeFamily().selectContext(root))[0]?.status).toBe('NOT_APPLICABLE')
  expect(root.shape.requestIgnoreCreate).toBeUndefined()
  expect(session.proposal().writes).toEqual([])
})

test('CHEZMOI-0 validates its own table: documented keys only, and a boolean mcp_render', () => {
  const declarationOutcomes = (toml: string) => {
    const repository = fixture()
    writeFileSync(join(repository, '.ki.toml'), toml)
    const session = createChezmoiSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
    const root = session.subjects[0]?.context() as ChezmoiRubricContext
    const item = shapeFamily().items.find((candidate) => candidate.code === 'CHEZMOI-0')
    return (item?.mechanical?.audit.run(shapeFamily().selectContext(root)) ?? []).map((outcome) => outcome.status)
  }
  expect(declarationOutcomes('[skills.ki-repo-dotfiles-chezmoi]\nmcp_render = true\n')).toEqual(['PASS'])
  expect(declarationOutcomes('[skills.ki-repo-dotfiles-chezmoi]\nmcp_rendr = true\n')).toEqual(['PASS', 'VIOLATION'])
  expect(declarationOutcomes('[skills.ki-repo-dotfiles-chezmoi]\nmcp_render = "yes"\n')).toEqual(['PASS', 'VIOLATION'])
  expect(
    declarationOutcomes(
      '[skills.ki-repo-dotfiles-chezmoi]\n\n[skills.ki-repo-dotfiles-chezmoi.mcp_render]\non = true\n'
    )
  ).toEqual(['PASS', 'VIOLATION'])
  expect(declarationOutcomes('[skills.ki-repo-dotfiles-chezmoi]\nmcp_render = false\n')).toEqual(['PASS', 'INFO'])
})

test('conform refuses a symlinked or dangling ignore target', () => {
  for (const dangling of [false, true]) {
    const repository = fixture()
    const target = join(repository, dangling ? 'missing-ignore-source' : 'ignore-source')
    if (!dangling) writeFileSync(target, '# source\n')
    symlinkSync(target, join(repository, '.chezmoiignore'))
    const session = createChezmoiSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
    const root = session.subjects[0]?.context() as ChezmoiRubricContext
    expect(root.shape.ignoreState).toBe('unsafe')
    expect(root.shape.requestIgnoreCreate).toBeUndefined()
    expect(session.proposal().writes).toEqual([])
  }
})

test('GIT-2 requires no committed hook and no hooksPath binding', () => {
  const repository = fixture()
  const family = catalogue.families.find((entry) => entry.code === 'GIT') as RubricFamily<ChezmoiRubricContext, unknown>
  const item = family.items.find((entry) => entry.code === 'GIT-2')?.mechanical
  if (!item) throw new Error('GIT-2 mechanical item is missing')
  const outcomes = () => {
    const session = createChezmoiSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
    const subject = session.subjects.find((entry) => entry.families.includes('GIT'))
    if (!subject) throw new Error('chezmoi session has no GIT subject')
    return item.audit.run(family.selectContext(subject.context()))
  }
  const git = (...args: string[]) => spawnSync('git', ['-C', repository, ...args], { encoding: 'utf8' })
  expect(git('init', '--quiet').status).toBe(0)
  expect(outcomes()[0]?.status).toBe('PASS')

  mkdirSync(join(repository, '.githooks'))
  writeFileSync(join(repository, '.githooks', 'pre-commit'), '#!/bin/sh\nki repo audit --staged\n')
  expect(outcomes()[0]?.subject).toBe('.githooks')

  expect(git('config', 'core.hooksPath', '.githooks').status).toBe(0)
  expect(outcomes().map((outcome) => outcome.status)).toEqual(['VIOLATION', 'VIOLATION'])

  rmSync(join(repository, '.githooks'), { recursive: true })
  expect(outcomes()[0]?.message).toContain('core.hooksPath is ".githooks"')
})

const HEADER_TEXT = `#!/usr/bin/env bash
# tidy_leftovers - find and remove what retired tooling left behind.
#
# Old tools leave stale settings behind; this finds them and removes them when asked.
#
# Usage:   tidy_leftovers [-f]
# Runs:    by hand
set -eu
`

test('a complete header passes and each missing part is named', () => {
  expect(missingHeaderParts(HEADER_TEXT)).toEqual([])
  expect(missingHeaderParts('#!/bin/sh\nset -eu\n')).toEqual(['first line', 'description', 'Runs'])
  expect(missingHeaderParts('#!/bin/sh\n# tidy - tidy up.\n# Runs: by hand\n')).toEqual(['description'])
  expect(
    missingHeaderParts(
      `#!/usr/bin/env node\n${HEADER_TEXT.split('\n').slice(1).join('\n').replaceAll('# ', '// ').replaceAll('#\n', '//\n')}`
    )
  ).toEqual([])
  expect(missingHeaderParts(`{{- if eq .chezmoi.os "darwin" -}}\n${HEADER_TEXT}`)).toEqual([])
  expect(
    missingHeaderParts(`#!/bin/sh\n{{- if eq .chezmoi.os "darwin" -}}\n${HEADER_TEXT.split('\n').slice(1).join('\n')}`)
  ).toEqual([])
})

test('HEADER-1 covers executables, run and modify scripts and script files but not tests or loader fragments', () => {
  const repository = fixture()
  writeFileSync(join(repository, 'bin', 'executable_tidy_leftovers'), HEADER_TEXT)
  mkdirSync(join(repository, '.chezmoiscripts'))
  writeFileSync(join(repository, '.chezmoiscripts', 'run_onchange_after_install.sh.tmpl'), '#!/bin/sh\necho\n')
  mkdirSync(join(repository, 'dot_zprofile.d'))
  writeFileSync(join(repository, 'dot_zprofile.d', 'path.zsh'), 'export PATH\n')
  mkdirSync(join(repository, 'tests'))
  writeFileSync(join(repository, 'tests', 'bin.test.mjs'), 'import "node:test"\n')
  writeFileSync(join(repository, 'dot_gitconfig'), '[user]\n')
  mkdirSync(join(repository, 'dot_claude'))
  writeFileSync(join(repository, 'dot_claude', 'modify_private_settings.json.tmpl'), '#!/usr/bin/env bash\ncat\n')
  writeFileSync(
    join(repository, 'modify_private_dot_claude.json.tmpl'),
    HEADER_TEXT.replace('tidy_leftovers - find', '.claude.json - keep')
  )
  const family = catalogue.families.find((entry) => entry.code === 'HEADER') as RubricFamily<
    ChezmoiRubricContext,
    unknown
  >
  const item = family.items.find((entry) => entry.code === 'HEADER-1')?.mechanical
  if (!item) throw new Error('HEADER-1 mechanical item is missing')
  const session = createChezmoiSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const subject = session.subjects.find((entry) => entry.families.includes('HEADER'))
  if (!subject) throw new Error('chezmoi session has no HEADER subject')
  const outcomes = item.audit.run(family.selectContext(subject.context()))
  expect(outcomes.map((outcome) => outcome.subject)).toEqual([
    '.chezmoiscripts/run_onchange_after_install.sh.tmpl',
    'bin/executable_setup',
    'dot_claude/modify_private_settings.json.tmpl'
  ])
  expect(outcomes.every((outcome) => outcome.status === 'VIOLATION')).toBe(true)
})

test('a Created line is never counted as the description, and is detected', () => {
  const created = '#!/bin/sh\n# tidy - tidy up.\n# Runs:    by hand\n# Created: 2026-10-30, 02b01eb\n'
  expect(missingHeaderParts(created)).toEqual(['description'])
  expect(headerCarriesCreated(created)).toBe(true)
  expect(headerCarriesCreated(HEADER_TEXT)).toBe(false)
})

const headerOutcomes = (repository: string) => {
  const family = catalogue.families.find((entry) => entry.code === 'HEADER') as RubricFamily<
    ChezmoiRubricContext,
    unknown
  >
  const item = family.items.find((entry) => entry.code === 'HEADER-1')?.mechanical
  if (!item) throw new Error('HEADER-1 mechanical item is missing')
  const session = createChezmoiSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const subject = session.subjects.find((entry) => entry.families.includes('HEADER'))
  if (!subject) throw new Error('chezmoi session has no HEADER subject')
  return { level: item.level, outcomes: item.audit.run(family.selectContext(subject.context())) }
}

test('HEADER-1 warns on a header that carries a Created line', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, 'bin', 'executable_setup'),
    HEADER_TEXT.replace('tidy_leftovers - find', 'setup - find')
  )
  writeFileSync(
    join(repository, 'bin', 'executable_tidy_leftovers'),
    HEADER_TEXT.replace('# Runs:    by hand\n', '# Runs:    by hand\n# Created: 2026-10-30, 02b01eb\n')
  )
  const { level, outcomes } = headerOutcomes(repository)
  expect(level).toBe('WARN')
  expect(outcomes).toEqual([
    {
      status: 'VIOLATION',
      message: 'The header carries a `Created:` line, which Git history holds; delete it.',
      subject: 'bin/executable_tidy_leftovers'
    }
  ])
})

test('HEADER-1 passes complete headers with no Created line', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, 'bin', 'executable_setup'),
    HEADER_TEXT.replace('tidy_leftovers - find', 'setup - find')
  )
  writeFileSync(join(repository, 'bin', 'executable_tidy_leftovers'), HEADER_TEXT)
  const { outcomes } = headerOutcomes(repository)
  expect(outcomes.map((outcome) => outcome.status)).toEqual(['PASS'])
})
