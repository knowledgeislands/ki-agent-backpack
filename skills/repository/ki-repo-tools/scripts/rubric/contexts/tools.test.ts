import { afterEach, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { chmodSync, lstatSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricContextOptions } from '../../shared/rubric.ts'
import { ASSEMBLE } from '../items/assembled.ts'
import { CONFIG } from '../items/config.ts'
import { MAN } from '../items/manual.ts'
import { SHARED } from '../items/shared-code.ts'
import { SHELL } from '../items/shell.ts'
import { TOOL } from '../items/tool.ts'
import { createToolsSession } from './tools.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporaryDirectory = (prefix: string): string => {
  const directory = tempDir(prefix)
  temporaryDirectories.push(directory)
  return directory
}

const options = (repository: string, mode: 'audit' | 'conform'): RubricContextOptions => ({
  mode,
  repository,
  userHome: tmpdir(),
  configuration: {}
})

const fixture = (): {
  readonly repository: string
  readonly config: string
  readonly executable: string
  readonly install: string
} => {
  const repository = temporaryDirectory('tools-demo-')
  mkdirSync(join(repository, 'bin'))
  const executable = join(repository, 'bin', 'demo')
  writeFileSync(executable, '#!/bin/sh\ncase "$1" in --version) echo demo 0.1.0;; esac\n')
  chmodSync(executable, 0o644)
  const install = join(repository, 'install.sh')
  writeFileSync(install, '#!/bin/sh\n')
  chmodSync(install, 0o644)
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n')
  mkdirSync(join(repository, '.github', 'workflows'), { recursive: true })
  writeFileSync(join(repository, '.github', 'workflows', 'ci.yml'), 'run: shellcheck bin/demo\nrun: bats tests/\n')
  mkdirSync(join(repository, 'tests'))
  writeFileSync(join(repository, 'tests', 'demo.bats'), '@test "version" { run bin/demo --version; }\n')
  const config = join(repository, '.ki.toml')
  writeFileSync(config, '[skills.ki-repo]\n[skills.ki-repo-tools]\n')
  return { repository, config, executable, install }
}

const toolItem = (code: string) => {
  const candidate = TOOL.items.find((entry) => entry.code === code)
  if (!candidate?.mechanical) throw new Error(`${code} mechanical item is missing`)
  return candidate.mechanical
}

const configItem = () => {
  const candidate = CONFIG.items.find((entry) => entry.code === 'CONFIG-1')
  if (!candidate?.mechanical) throw new Error('CONFIG-1 mechanical item is missing')
  return candidate.mechanical
}

const manualItem = () => {
  const candidate = MAN.items.find((entry) => entry.code === 'MAN-LINT')
  if (!candidate?.mechanical) throw new Error('MAN-LINT mechanical item is missing')
  return candidate.mechanical
}

const manualStyleItem = () => {
  const candidate = MAN.items.find((entry) => entry.code === 'MAN-STYLE')
  if (!candidate?.mechanical) throw new Error('MAN-STYLE mechanical item is missing')
  return candidate.mechanical
}

const sharedItem = () => {
  const candidate = SHARED.items.find((entry) => entry.code === 'SHARED-1')
  if (!candidate?.mechanical) throw new Error('SHARED-1 mechanical item is missing')
  return candidate.mechanical
}

test('audit is read-only and prepares one stable focused repository context', () => {
  const { repository, config, executable, install } = fixture()
  const session = createToolsSession(options(repository, 'audit'))
  const subject = session.subjects[0]
  if (!subject) throw new Error('ki-repo-tools session has no repository subject')
  const context = subject.context()

  expect(subject.context()).toBe(context)
  expect(context.tool.requestBinExecutables).toBeUndefined()
  expect(context.tool.requestInstallExecutable).toBeUndefined()
  expect(context.config.requestMarker).toBeUndefined()
  expect(toolItem('TOOL-BIN').audit.run(TOOL.selectContext(context))[0]?.status).toBe('PASS')
  expect(configItem().audit.run(CONFIG.selectContext(context))[0]?.status).toBe('PASS')
  expect(session.proposal()).toEqual({ writes: [] })
  expect(lstatSync(executable).mode & 0o111).toBe(0)
  expect(lstatSync(install).mode & 0o111).toBe(0)
  expect(readFileSync(config, 'utf8')).toBe('[skills.ki-repo]\n[skills.ki-repo-tools]\n')
})

test('developer delivery guides are required as regular files without prescribing content', () => {
  const { repository } = fixture()
  const item = toolItem('TOOL-DEVELOPER-GUIDES')
  const audit = () => {
    const context = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
    if (!context) throw new Error('ki-repo-tools session has no repository context')
    return item.audit.run(TOOL.selectContext(context))
  }

  expect(audit().map(({ status, subject }) => ({ status, subject }))).toEqual([
    { status: 'VIOLATION', subject: 'docs/guides/developer/definition-of-done.md' },
    { status: 'VIOLATION', subject: 'docs/guides/developer/releasing.md' }
  ])

  const developerGuides = join(repository, 'docs', 'guides', 'developer')
  mkdirSync(developerGuides, { recursive: true })
  writeFileSync(join(developerGuides, 'definition-of-done.md'), '')
  writeFileSync(join(developerGuides, 'releasing.md'), '')

  expect(audit().map(({ status, subject }) => ({ status, subject }))).toEqual([
    { status: 'PASS', subject: 'docs/guides/developer/definition-of-done.md' },
    { status: 'PASS', subject: 'docs/guides/developer/releasing.md' }
  ])

  rmSync(join(developerGuides, 'releasing.md'))
  mkdirSync(join(developerGuides, 'releasing.md'))
  expect(audit()[1]).toMatchObject({
    status: 'VIOLATION',
    subject: 'docs/guides/developer/releasing.md'
  })
})

test('item-owned actions coalesce bounded chmod commands without changing declaration ownership', () => {
  const { repository, config, executable, install } = fixture()
  const session = createToolsSession(options(repository, 'conform'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  for (const code of ['TOOL-EXEC', 'TOOL-INSTALL']) {
    const action = toolItem(code).conform
    action?.run(TOOL.selectContext(context))
    action?.run(TOOL.selectContext(context))
  }
  expect(session.proposal()).toEqual({
    writes: [],
    commands: [
      { program: 'chmod', arguments: ['+x', 'bin/demo'] },
      { program: 'chmod', arguments: ['+x', 'install.sh'] }
    ]
  })
  expect(lstatSync(executable).mode & 0o111).toBe(0)
  expect(lstatSync(install).mode & 0o111).toBe(0)
  expect(readFileSync(config, 'utf8')).toBe('[skills.ki-repo]\n[skills.ki-repo-tools]\n')
})

test('declared source profile renders a missing installer and becomes idempotent', () => {
  const { repository, config, install } = fixture()
  mkdirSync(join(repository, 'man'))
  writeFileSync(join(repository, 'man', 'demo.1'), '.TH demo 1\n')
  writeFileSync(
    config,
    [
      '[skills.ki-repo]',
      '[skills.ki-repo-tools]',
      'profile = "source-script-v1"',
      'tool = "demo"',
      'repository = "knowledgeislands/tools-demo"',
      'env_prefix = "DEMO"',
      'manual_path = "man/demo.1"',
      ''
    ].join('\n')
  )
  rmSync(install)
  const session = createToolsSession(options(repository, 'conform'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  sharedItem().conform?.run(SHARED.selectContext(context))
  const proposal = session.proposal()
  expect(proposal.writes.map((write) => write.path)).toEqual(['install.sh'])
  expect(proposal.commands).toEqual([{ program: 'chmod', arguments: ['+x', 'install.sh'] }])
  const installer = proposal.writes[0]
  if (!installer) throw new Error('installer proposal is missing')
  writeFileSync(join(repository, installer.path), installer.content)
  chmodSync(join(repository, installer.path), 0o755)
  execFileSync('bash', ['-n', join(repository, installer.path)])

  const repeated = createToolsSession(options(repository, 'conform'))
  const repeatedContext = repeated.subjects[0]?.context()
  if (!repeatedContext) throw new Error('ki-repo-tools session has no repository context')
  sharedItem().conform?.run(SHARED.selectContext(repeatedContext))
  expect(repeated.proposal()).toEqual({ writes: [] })
  expect(sharedItem().audit.run(SHARED.selectContext(repeatedContext))).toEqual(
    expect.arrayContaining([expect.objectContaining({ status: 'PASS', subject: 'install.sh' })])
  )
})

test('declared profile refuses modified or obsolete managed scripts', () => {
  const { repository, config, install } = fixture()
  mkdirSync(join(repository, 'man'))
  mkdirSync(join(repository, 'release'))
  writeFileSync(join(repository, 'man', 'demo.1'), '.TH demo 1\n')
  writeFileSync(
    config,
    [
      '[skills.ki-repo]',
      '[skills.ki-repo-tools]',
      'profile = "source-script-v1"',
      'tool = "demo"',
      'repository = "knowledgeislands/tools-demo"',
      'env_prefix = "DEMO"',
      'manual_path = "man/demo.1"',
      ''
    ].join('\n')
  )
  writeFileSync(install, '#!/bin/sh\nmodified\n')
  writeFileSync(
    join(repository, 'release', 'package.sh'),
    '#!/bin/sh\n# @ki-managed ki-repo-tools profile=retired template=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\n'
  )
  const session = createToolsSession(options(repository, 'conform'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  sharedItem().conform?.run(SHARED.selectContext(context))
  expect(session.proposal()).toEqual({ writes: [] })
  expect(sharedItem().audit.run(SHARED.selectContext(context))).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ status: 'VIOLATION', subject: 'install.sh' }),
      expect.objectContaining({ status: 'VIOLATION', subject: 'release/package.sh' })
    ])
  )
})

test('profile configuration rejects parameters outside the selected profile', () => {
  const { repository, config } = fixture()
  mkdirSync(join(repository, 'man'))
  mkdirSync(join(repository, 'release'))
  writeFileSync(join(repository, 'man', 'demo.1'), '.TH demo 1\n')
  writeFileSync(
    join(repository, 'release', 'signing-public.pem'),
    '-----BEGIN PUBLIC KEY-----\nZmFrZQ==\n-----END PUBLIC KEY-----\n'
  )
  writeFileSync(
    config,
    [
      '[skills.ki-repo]',
      '[skills.ki-repo-tools]',
      'profile = "source-script-v1"',
      'tool = "demo"',
      'repository = "knowledgeislands/tools-demo"',
      'env_prefix = "DEMO"',
      'manual_path = "man/demo.1"',
      'public_key_path = "release/signing-public.pem"',
      ''
    ].join('\n')
  )
  const context = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  expect(configItem().audit.run(CONFIG.selectContext(context))).toContainEqual({
    status: 'VIOLATION',
    message: 'The marker contains unknown keys: public_key_path.',
    subject: '.ki.toml'
  })
  expect(sharedItem().audit.run(SHARED.selectContext(context))).toContainEqual({
    status: 'VIOLATION',
    message: 'Invalid or missing profile parameters: public_key_path.',
    subject: '.ki.toml'
  })
})

test('archive profiles render packaging and preserve explicit release extensions', () => {
  for (const profile of ['archive-sha256-v1', 'signed-archive-v1']) {
    const { repository, config, install } = fixture()
    mkdirSync(join(repository, 'man'))
    mkdirSync(join(repository, 'release'))
    writeFileSync(join(repository, 'man', 'demo.1'), '.TH demo 1\n')
    writeFileSync(join(repository, 'release', 'package.test.sh'), '#!/bin/sh\n')
    const profileLines = [
      '[skills.ki-repo]',
      '[skills.ki-repo-tools]',
      `profile = "${profile}"`,
      'tool = "demo"',
      'repository = "knowledgeislands/tools-demo"',
      'env_prefix = "DEMO"',
      'manual_path = "man/demo.1"'
    ]
    if (profile === 'signed-archive-v1') {
      writeFileSync(
        join(repository, 'release', 'signing-public.pem'),
        '-----BEGIN PUBLIC KEY-----\nZmFrZQ==\n-----END PUBLIC KEY-----\n'
      )
      profileLines.push('public_key_path = "release/signing-public.pem"')
    }
    profileLines.push('')
    writeFileSync(config, profileLines.join('\n'))
    rmSync(install)
    const session = createToolsSession(options(repository, 'conform'))
    const context = session.subjects[0]?.context()
    if (!context) throw new Error('ki-repo-tools session has no repository context')

    sharedItem().conform?.run(SHARED.selectContext(context))

    expect(
      session
        .proposal()
        .writes.map((write) => write.path)
        .sort()
    ).toEqual(['install.sh', 'release/package.sh'])
    for (const write of session.proposal().writes) {
      const target = join(repository, write.path)
      writeFileSync(target, write.content)
      execFileSync('bash', ['-n', target])
    }
    expect(sharedItem().audit.run(SHARED.selectContext(context))).toEqual(
      expect.arrayContaining([expect.objectContaining({ status: 'INFO' })])
    )
  }
})

test('signed profile fails closed when the repository-owned public key is invalid', () => {
  const { repository, config, install } = fixture()
  mkdirSync(join(repository, 'man'))
  mkdirSync(join(repository, 'release'))
  writeFileSync(join(repository, 'man', 'demo.1'), '.TH demo 1\n')
  writeFileSync(join(repository, 'release', 'signing-public.pem'), 'not a public key\n')
  writeFileSync(
    config,
    [
      '[skills.ki-repo]',
      '[skills.ki-repo-tools]',
      'profile = "signed-archive-v1"',
      'tool = "demo"',
      'repository = "knowledgeislands/tools-demo"',
      'env_prefix = "DEMO"',
      'manual_path = "man/demo.1"',
      'public_key_path = "release/signing-public.pem"',
      ''
    ].join('\n')
  )
  rmSync(install)
  const session = createToolsSession(options(repository, 'conform'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  sharedItem().conform?.run(SHARED.selectContext(context))

  expect(session.proposal()).toEqual({ writes: [] })
  expect(sharedItem().audit.run(SHARED.selectContext(context))).toContainEqual({
    status: 'VIOLATION',
    message: 'Invalid or missing profile parameters: public_key_path.',
    subject: '.ki.toml'
  })
})

test('static audit never invokes the executable and accepts a physical src/tests directory', () => {
  const { repository, executable } = fixture()
  rmSync(join(repository, 'tests'), { recursive: true })
  mkdirSync(join(repository, 'src', 'tests'), { recursive: true })
  chmodSync(executable, 0o755)

  const session = createToolsSession(options(repository, 'audit'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  expect(context.tool.testDirectories).toEqual(['src/tests/'])
  expect(toolItem('TOOL-TESTS').audit.run(TOOL.selectContext(context))[0]?.status).toBe('PASS')
})

test('the version flag is judged, never executed by the static audit, even for a rejecting executable', () => {
  const { repository, executable } = fixture()
  writeFileSync(executable, '#!/bin/sh\nexit 1\n')
  chmodSync(executable, 0o755)

  const session = createToolsSession(options(repository, 'audit'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  const version = TOOL.items.find((entry) => entry.code === 'TOOL-VERSION')
  expect(version?.mechanical).toBeUndefined()
  expect(version?.judgment?.prompt).toContain('isolated opt-in run')
  expect(TOOL.selectContext(context).applicable).toBe(true)
})

test('release-marker alignment starts at package version 1.0.0', () => {
  const { repository } = fixture()
  writeFileSync(join(repository, 'package.json'), JSON.stringify({ version: '0.2.20' }))
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## Pre-1.0 baseline\n\n### Commands\n\n- `demo`\n')

  const preOne = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!preOne) throw new Error('ki-repo-tools session has no repository context')
  expect(toolItem('TOOL-RELEASE-MARKERS').audit.run(TOOL.selectContext(preOne))).toEqual([
    {
      status: 'NOT_APPLICABLE',
      message: 'Package 0.2.20 is pre-1.0; changelog release-marker alignment is not evaluated.'
    }
  ])

  writeFileSync(join(repository, 'package.json'), JSON.stringify({ version: '1.0.0' }))
  writeFileSync(
    join(repository, 'CHANGELOG.md'),
    '# Changelog\n\n## [Unreleased]\n\n## [1.0.0] - 2026-10-01\n\n## Pre-1.0 baseline\n'
  )
  const aligned = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!aligned) throw new Error('ki-repo-tools session has no repository context')
  expect(toolItem('TOOL-RELEASE-MARKERS').audit.run(TOOL.selectContext(aligned))[0]?.status).toBe('PASS')

  writeFileSync(join(repository, 'package.json'), JSON.stringify({ version: '1.0.1' }))
  const drifted = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!drifted) throw new Error('ki-repo-tools session has no repository context')
  expect(toolItem('TOOL-RELEASE-MARKERS').audit.run(TOOL.selectContext(drifted))[0]?.status).toBe('VIOLATION')
})

const toolStatus = (repository: string, code: string) => {
  const context = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')
  return toolItem(code).audit.run(TOOL.selectContext(context))[0]?.status
}

test('TOOL-ENGINEERING requires a package-bearing tool to declare ki-engineering', () => {
  const { repository, config } = fixture()
  expect(TOOL.items.find((entry) => entry.code === 'TOOL-ENGINEERING')).not.toHaveProperty('verdict')
  expect(toolItem('TOOL-ENGINEERING').remediation.class).toBe('guarded')
  expect(toolStatus(repository, 'TOOL-ENGINEERING')).toBe('NOT_APPLICABLE')
  writeFileSync(join(repository, 'package.json'), JSON.stringify({ version: '0.1.0' }))
  expect(toolStatus(repository, 'TOOL-ENGINEERING')).toBe('VIOLATION')
  writeFileSync(config, '[skills.ki-repo]\n[skills.ki-repo-tools]\n[skills.ki-engineering]\n')
  expect(toolStatus(repository, 'TOOL-ENGINEERING')).toBe('PASS')
})

test('TOOL-CHANGELOG-FORMAT keeps one pre-1.0 baseline and dates 1.0+ release entries', () => {
  const { repository } = fixture()
  expect(TOOL.items.find((entry) => entry.code === 'TOOL-CHANGELOG-FORMAT')).not.toHaveProperty('verdict')
  expect(toolStatus(repository, 'TOOL-CHANGELOG-FORMAT')).toBe('NOT_APPLICABLE')
  // The primary bin is bin/<repository name without tools->; a shell tool carries its <NAME>_VERSION= marker there.
  writeFileSync(
    join(repository, 'bin', basename(repository).replace(/^tools-/, '')),
    '#!/bin/sh\nDEMO_VERSION=0.3.0+dev\n'
  )
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## Pre-1.0 baseline\n\n- `demo`\n')
  expect(toolStatus(repository, 'TOOL-CHANGELOG-FORMAT')).toBe('PASS')
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## 0.3.0 (1 December 2026)\n\n## Pre-1.0 baseline\n')
  expect(toolStatus(repository, 'TOOL-CHANGELOG-FORMAT')).toBe('VIOLATION')
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## Commands\n')
  expect(toolStatus(repository, 'TOOL-CHANGELOG-FORMAT')).toBe('VIOLATION')
  writeFileSync(join(repository, 'package.json'), JSON.stringify({ version: '1.2.0' }))
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## [Unreleased]\n\n## [1.2.0] - 2026-10-01\n')
  expect(toolStatus(repository, 'TOOL-CHANGELOG-FORMAT')).toBe('PASS')
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## [1.2.0]\n\n## [1.1.0] - 2026-09-01\n')
  expect(toolStatus(repository, 'TOOL-CHANGELOG-FORMAT')).toBe('VIOLATION')
})

test('TOOL-VERSION-SOURCE compares the package version with the latest local v* tag', () => {
  const { repository } = fixture()
  const item = TOOL.items.find((entry) => entry.code === 'TOOL-VERSION-SOURCE')
  expect(item).not.toHaveProperty('verdict')
  expect(item?.mechanical?.heuristic).toBe(true)
  expect(toolStatus(repository, 'TOOL-VERSION-SOURCE')).toBe('NOT_APPLICABLE')
  writeFileSync(join(repository, 'package.json'), JSON.stringify({ version: '0.2.0' }))
  const git = (...args: string[]) =>
    execFileSync('git', ['-C', repository, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { stdio: 'ignore' })
  git('init', '-q')
  git('commit', '-q', '--allow-empty', '-m', 'init')
  expect(toolStatus(repository, 'TOOL-VERSION-SOURCE')).toBe('NOT_APPLICABLE')
  git('tag', 'v0.1.0')
  git('tag', 'v0.10.0')
  git('tag', 'tool-v9.0.0')
  expect(toolStatus(repository, 'TOOL-VERSION-SOURCE')).toBe('VIOLATION')
  writeFileSync(join(repository, 'package.json'), JSON.stringify({ version: '0.10.0' }))
  expect(toolStatus(repository, 'TOOL-VERSION-SOURCE')).toBe('PASS')
})

test('a physical manual page requires a mandoc lint workflow gate', () => {
  const { repository } = fixture()
  const beforeManual = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!beforeManual) throw new Error('ki-repo-tools session has no repository context')
  mkdirSync(join(repository, 'man'))
  writeFileSync(join(repository, beforeManual.manual.manualPath), '.TH demo 1\n')

  const missingGate = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!missingGate) throw new Error('ki-repo-tools session has no repository context')
  expect(manualItem().audit.run(MAN.selectContext(missingGate))[0]?.status).toBe('VIOLATION')

  writeFileSync(
    join(repository, '.github', 'workflows', 'ci.yml'),
    `run: mandoc -T lint ${beforeManual.manual.manualPath}\n`
  )
  const gated = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!gated) throw new Error('ki-repo-tools session has no repository context')
  expect(manualItem().audit.run(MAN.selectContext(gated))[0]?.status).toBe('PASS')

  writeFileSync(
    join(repository, 'package.json'),
    JSON.stringify({ scripts: { 'ki:tools:lint-man': `mandoc -T lint ${beforeManual.manual.manualPath}` } })
  )
  writeFileSync(join(repository, '.github', 'workflows', 'ci.yml'), 'run: bun run ki:tools:lint-man\n')
  const scripted = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!scripted) throw new Error('ki-repo-tools session has no repository context')
  expect(manualItem().audit.run(MAN.selectContext(scripted))[0]?.status).toBe('PASS')
})

test('manual heading spacing audits and conforms through one idempotent source write', () => {
  const { repository } = fixture()
  const beforeManual = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!beforeManual) throw new Error('ki-repo-tools session has no repository context')
  const relativeManualPath = beforeManual.manual.manualPath
  const manualPath = join(repository, relativeManualPath)
  mkdirSync(join(repository, 'man'))
  writeFileSync(manualPath, '.TH demo 1\n.SH NAME\ndemo\n.SS COMMANDS\n\\&\n.PP\n.TP\n')

  const auditContext = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!auditContext) throw new Error('ki-repo-tools session has no repository context')
  expect(manualStyleItem().audit.run(MAN.selectContext(auditContext))).toEqual([
    {
      status: 'VIOLATION',
      message: `${relativeManualPath} headings on lines 2, 4 need \\& separation and a non-empty .PP only before prose.`,
      subject: relativeManualPath
    }
  ])

  const conformSession = createToolsSession(options(repository, 'conform'))
  const conformContext = conformSession.subjects[0]?.context()
  if (!conformContext) throw new Error('ki-repo-tools session has no repository context')
  manualStyleItem().conform?.run(MAN.selectContext(conformContext))
  const first = conformSession.proposal().writes.find((write) => write.path === relativeManualPath)
  expect(first?.content).toBe('.TH demo 1\n.SH NAME\n\\&\n.PP\ndemo\n.SS COMMANDS\n\\&\n.TP\n')
  if (!first) throw new Error('manual spacing conform write is missing')
  writeFileSync(manualPath, first.content)

  const secondSession = createToolsSession(options(repository, 'conform'))
  const secondContext = secondSession.subjects[0]?.context()
  if (!secondContext) throw new Error('ki-repo-tools session has no repository context')
  expect(manualStyleItem().audit.run(MAN.selectContext(secondContext))[0]?.status).toBe('PASS')
  manualStyleItem().conform?.run(MAN.selectContext(secondContext))
  expect(secondSession.proposal().writes.find((write) => write.path === relativeManualPath)?.content).toBe(
    first.content
  )
})

test('symlinked governed paths remain report-only and are never traversed', () => {
  const repository = temporaryDirectory('tools-unsafe-')
  const outside = temporaryDirectory('tools-outside-')
  mkdirSync(join(outside, 'bin'))
  writeFileSync(join(outside, 'bin', 'unsafe'), '#!/bin/sh\n')
  writeFileSync(join(outside, 'config.toml'), '[skills.ki-repo]\n')
  symlinkSync(join(outside, 'bin'), join(repository, 'bin'))
  symlinkSync(join(outside, 'config.toml'), join(repository, '.ki.toml'))
  symlinkSync(outside, join(repository, '.github'))

  const session = createToolsSession(options(repository, 'conform'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')
  toolItem('TOOL-EXEC').conform?.run(TOOL.selectContext(context))
  configItem().conform?.run(CONFIG.selectContext(context))

  expect(context.tool.binState).toBe('unsafe')
  expect(context.tool.workflows).toBe('unsafe')
  expect(context.config.config).toBe('unsafe')
  expect(context.tool.requestBinExecutables).toBeUndefined()
  expect(context.config.requestMarker).toBeUndefined()
  expect(session.proposal()).toEqual({ writes: [] })
  expect(readFileSync(join(outside, 'config.toml'), 'utf8')).toBe('[skills.ki-repo]\n')
})

test('an unrelated physical repository is not applicable', () => {
  const repository = temporaryDirectory('unrelated-')
  const session = createToolsSession(options(repository, 'audit'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  expect(toolItem('TOOL-BIN').audit.run(TOOL.selectContext(context))[0]?.status).toBe('NOT_APPLICABLE')
  expect(configItem().audit.run(CONFIG.selectContext(context))[0]?.status).toBe('NOT_APPLICABLE')
})

test('a tool family reads each package bin and takes the front as its primary bin', () => {
  const { repository } = fixture()
  rmSync(join(repository, 'bin'), { recursive: true })
  const front = basename(repository).replace(/^tools-/, '')
  for (const tool of [front, 'demo-work']) {
    mkdirSync(join(repository, 'packages', tool, 'bin'), { recursive: true })
    writeFileSync(join(repository, 'packages', tool, 'bin', tool), '#!/bin/sh\n')
  }
  chmodSync(join(repository, 'packages', front, 'bin', front), 0o755)
  chmodSync(join(repository, 'packages', 'demo-work', 'bin', 'demo-work'), 0o644)
  mkdirSync(join(repository, 'packages', 'demo-core', 'src'), { recursive: true })

  const session = createToolsSession(options(repository, 'conform'))
  const context = session.subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  expect(context.tool.binDirectories).toEqual([`packages/${front}/bin/`, 'packages/demo-work/bin/'].sort())
  expect(context.tool.primary).toBe(`packages/${front}/bin/${front}`)
  expect(context.shell.shell).toBe(true)
  expect(toolItem('TOOL-BIN').audit.run(TOOL.selectContext(context))[0]).toMatchObject({
    status: 'PASS',
    subject: context.tool.binDirectories.join(', ')
  })
  expect(toolItem('TOOL-EXEC').audit.run(TOOL.selectContext(context))[0]).toMatchObject({
    status: 'VIOLATION',
    message: 'Missing executable bit (chmod +x): packages/demo-work/bin/demo-work.'
  })
  toolItem('TOOL-EXEC').conform?.run(TOOL.selectContext(context))
  expect(session.proposal().commands).toEqual([
    { program: 'chmod', arguments: ['+x', 'packages/demo-work/bin/demo-work'] }
  ])
})

test('a workspace whose packages hold no bin is not a tool family', () => {
  const { repository } = fixture()
  rmSync(join(repository, 'bin'), { recursive: true })
  mkdirSync(join(repository, 'packages', 'demo-core', 'src'), { recursive: true })

  const context = createToolsSession(options(repository, 'audit')).subjects[0]?.context()
  if (!context) throw new Error('ki-repo-tools session has no repository context')

  expect(context.tool.binState).toBe('missing')
  expect(context.tool.primary).toBeNull()
  expect(toolItem('TOOL-BIN').audit.run(TOOL.selectContext(context))[0]).toMatchObject({
    status: 'VIOLATION',
    subject: 'bin/'
  })
})

test('SHELL-HOOK requires the canonical shell checks, check-only, and no bats suite or audit', () => {
  const { repository } = fixture()
  const primary = join(repository, 'bin', basename(repository).replace(/^tools-/, ''))
  writeFileSync(primary, '#!/bin/sh\n')
  const hookItem = SHELL.items.find((entry) => entry.code === 'SHELL-HOOK')?.mechanical
  if (!hookItem) throw new Error('SHELL-HOOK mechanical item is missing')
  const status = () => {
    const subject = createToolsSession(options(repository, 'audit')).subjects[0]
    if (!subject) throw new Error('ki-repo-tools session has no repository subject')
    return hookItem.audit.run(SHELL.selectContext(subject.context()))[0]
  }
  expect(status()?.status).toBe('NOT_APPLICABLE')

  mkdirSync(join(repository, '.githooks'))
  const hook = join(repository, '.githooks', 'pre-commit')
  const canonical = readFileSync(join(import.meta.dir, '../../../assets/githooks/no-package/pre-commit'), 'utf8')
  writeFileSync(hook, canonical)
  expect(status()?.status).toBe('PASS')

  writeFileSync(hook, `${canonical}bats tests/\n`)
  expect(status()?.message).toContain('runs bats')

  writeFileSync(hook, canonical.replace(/^.*mandoc -T lint.*$/m, '# no manual pages'))
  expect(status()?.message).toContain('does not run mandoc -T lint check-only')

  writeFileSync(hook, '#!/bin/sh\nshellcheck bin/demo --fix\nbash -n bin/demo\n')
  expect(status()?.message).toContain('check-only')

  writeFileSync(hook, '#!/bin/sh\nshellcheck bin/demo --format=gcc\nbash -n bin/demo\n')
  expect(status()?.message).toContain('does not run mandoc -T lint check-only')

  writeFileSync(hook, `${canonical}ki repo audit --repo "$root" --staged --skill ki-repo-tools || exit 1\n`)
  expect(status()?.message).toContain('check-only')

  writeFileSync(join(repository, 'package.json'), '{}\n')
  expect(status()?.status).toBe('VIOLATION')
  const packaged = readFileSync(join(import.meta.dir, '../../../assets/githooks/package/pre-commit'), 'utf8')
  writeFileSync(hook, packaged)
  expect(status()?.status).toBe('PASS')
  writeFileSync(hook, `${packaged}bats tests/\n`)
  expect(status()?.message).toContain('runs bats')
  rmSync(join(repository, 'package.json'))

  rmSync(hook)
  symlinkSync(join(repository, 'install.sh'), hook)
  expect(status()?.message).toContain('not a safe regular file')
})

test('ASSEMBLE-1 runs each declared repository check against the artefact and every source', () => {
  const { repository, config } = fixture()
  const item = ASSEMBLE.items[0]?.mechanical
  if (!item) throw new Error('ASSEMBLE-1 mechanical item is missing')
  const outcomes = () => {
    const subject = createToolsSession(options(repository, 'audit')).subjects[0]
    if (!subject) throw new Error('ki-repo-tools session has no repository subject')
    return item.audit.run(ASSEMBLE.selectContext(subject.context()))
  }
  expect(outcomes()[0]?.status).toBe('NOT_APPLICABLE')

  const check = join(repository, 'bin', 'assemble-demo')
  writeFileSync(check, '#!/bin/sh\n[ "$1" = --check ] && cmp -s src/a.sh bin/demo\n')
  chmodSync(check, 0o755)
  mkdirSync(join(repository, 'src'))
  writeFileSync(join(repository, 'src', 'a.sh'), readFileSync(join(repository, 'bin', 'demo'), 'utf8'))
  writeFileSync(
    config,
    '[skills.ki-repo]\n[skills.ki-repo-tools]\nassembled = [{ artifact = "bin/demo", sources = ["src/a.sh"], check = ["bin/assemble-demo", "--check"] }]\n'
  )
  const git = (...args: string[]) => execFileSync('git', ['-C', repository, ...args], { stdio: 'pipe' })
  git('init', '-q')
  git('add', '--', '.ki.toml', 'bin/assemble-demo', 'bin/demo', 'src/a.sh')
  expect(outcomes().map((outcome) => [outcome.status, outcome.subject])).toEqual([
    ['PASS', 'bin/demo'],
    ['PASS', 'src/a.sh'],
    ['PASS', '.ki.toml'],
    ['PASS', 'bin/assemble-demo']
  ])

  writeFileSync(join(repository, 'src', 'a.sh'), '#!/bin/sh\necho changed\n')
  git('add', '--', 'src/a.sh')
  expect(outcomes().map((outcome) => outcome.status)).toEqual(Array(4).fill('VIOLATION'))
  writeFileSync(config, '[skills.ki-repo]\n')
  expect(outcomes().map((outcome) => outcome.status)).toEqual(Array(4).fill('VIOLATION'))

  // The program must be the repository's own file, and the declaration is validated down.
  writeFileSync(
    config,
    '[skills.ki-repo]\n[skills.ki-repo-tools]\nassembled = [{ artifact = "bin/demo", sources = ["src/a.sh"], check = ["/bin/true"] }]\n'
  )
  git('add', '--', '.ki.toml')
  expect(outcomes()[0]?.message).toContain('repository-relative path')
  writeFileSync(
    config,
    '[skills.ki-repo]\n[skills.ki-repo-tools]\nassembled = [{ artifact = "bin/demo", sources = ["src/a.sh"], check = ["bin/missing"] }]\n'
  )
  git('add', '--', '.ki.toml')
  expect(outcomes()[0]?.message).toContain('git-tracked executable regular file')
})

test('SHELL-FATAL warns on each Bats suite whose [[ ]] or ! assertions do not end || false', () => {
  const { repository } = fixture()
  const primary = join(repository, 'bin', basename(repository).replace(/^tools-/, ''))
  writeFileSync(primary, '#!/bin/sh\n')
  const fatalItem = SHELL.items.find((entry) => entry.code === 'SHELL-FATAL')?.mechanical
  if (!fatalItem) throw new Error('SHELL-FATAL mechanical item is missing')
  const outcomes = () => {
    const subject = createToolsSession(options(repository, 'audit')).subjects[0]
    if (!subject) throw new Error('ki-repo-tools session has no repository subject')
    return fatalItem.audit.run(SHELL.selectContext(subject.context()))
  }
  expect(outcomes()[0]?.status).toBe('PASS')

  const suite = join(repository, 'tests', 'demo.bats')
  writeFileSync(
    suite,
    [
      '@test "assertions" {',
      '  run bin/demo --version',
      '  [ "$status" -eq 0 ]',
      '  [[ "$output" == *demo* ]]',
      '  ! grep -q error <<<"$output"',
      '  [[ "$output" != *fail* ]] || false',
      '  ! grep -q warn <<<"$output" || false',
      '  [[ -n "$SKIP" ]] && skip',
      '  # [[ a commented-out assertion ]]',
      '  [[ "$output" == \\',
      '     *0.1.0* ]]',
      '}'
    ].join('\n')
  )
  writeFileSync(join(repository, 'tests', 'other.bats'), '@test "ok" {\n  [[ 1 == 1 ]] || false\n}\n')
  const [demo, other] = outcomes()
  expect(demo?.status).toBe('VIOLATION')
  expect(demo?.subject).toBe('tests/demo.bats')
  expect(demo?.message).toContain('has 3 [[ ]] or ! assertions without a trailing || false (lines 4, 5, 10)')
  expect(other?.status).toBe('PASS')

  rmSync(join(repository, 'tests', 'other.bats'))
  writeFileSync(suite, '@test "one" {\n  [[ 1 == 2 ]]\n}\n')
  expect(outcomes()[0]?.message).toContain('has 1 [[ ]] or ! assertion without a trailing || false (line 2)')

  rmSync(suite)
  expect(outcomes()[0]?.status).toBe('NOT_APPLICABLE')

  writeFileSync(primary, '#!/usr/bin/env bun\n')
  expect(outcomes()[0]?.message).toContain('not a shell entrypoint')
})
