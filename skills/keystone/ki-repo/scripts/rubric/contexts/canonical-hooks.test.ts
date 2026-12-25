import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tempDir } from '#temp-dir'
import { generate } from '../../generate/index.ts'
import { canonicalHooks, HOOK_VARIANTS, SHAPE_HOOKS } from './canonical-hooks.ts'
import { inspectFrame } from './hooks.ts'
import type { RepositoryShape } from './shapes.ts'

const BACKPACK = resolve(import.meta.dir, '../../../../../..')
const SHAPES = Object.keys(SHAPE_HOOKS) as RepositoryShape[]

test('every canonical hook passes the frame: refusal before its first command, every tool tested, no bypass', () => {
  for (const shape of SHAPES)
    for (const variant of HOOK_VARIANTS) {
      const hooks = canonicalHooks(shape, variant)
      if (!hooks) continue
      for (const [name, text] of Object.entries(hooks))
        expect(inspectFrame(`${shape} ${variant} ${name}`, text).status, `${shape} ${variant} ${name}`).toBe('PASS')
    }
})

test('each pre-commit exits on an empty index before refusing, and is check-only and offline', () => {
  for (const shape of SHAPES)
    for (const variant of HOOK_VARIANTS) {
      const text = canonicalHooks(shape, variant)?.['pre-commit']
      if (!text) continue
      const lines = text.split('\n')
      const empty = lines.indexOf('git diff --cached --quiet && exit 0')
      const refusal = lines.findIndex((line) => /command -v|node_modules\/\.bin\//.test(line))
      expect(empty, shape).toBeGreaterThan(0)
      expect(empty, shape).toBeLessThan(refusal)
      expect(text).not.toMatch(/--(?:fix|write)\b|\bbunx\b|\btsc\b|\bbun test\b|\bbats\b/)
      expect(text).not.toMatch(/\bki repo (?:audit|conform|repair)\b|quiet_audit/)
    }
})

test('only the dotfiles shape declares no hook, and message validation follows package presence', () => {
  expect(SHAPES.filter((shape) => SHAPE_HOOKS[shape] === null)).toEqual(['ki-repo-dotfiles-chezmoi'])
  expect(canonicalHooks('ki-repo-project', 'package')?.['commit-msg']).toContain('commitlint --edit "$1" || exit 1')
  expect(canonicalHooks('ki-repo-project', 'no-package')?.['commit-msg']).toContain(
    'ki git check-message "$1" || exit 1'
  )
})

test('each shape skill publishes its canonical hooks as committed assets', () => {
  for (const surface of generate(BACKPACK)) {
    const path = join(BACKPACK, surface.path)
    expect(existsSync(path), surface.path).toBe(true)
    expect(readFileSync(path, 'utf8'), surface.path).toBe(surface.content)
  }
})

test('both tools package variants retain the shell checks after their common staged lint', () => {
  for (const variant of HOOK_VARIANTS) {
    const hook = canonicalHooks('ki-repo-tools', variant)?.['pre-commit'] ?? ''
    for (const command of ['shellcheck', 'bash -n', 'mandoc -T lint']) expect(hook, variant).toContain(command)
    const lint = variant === 'package' ? 'syncpack format --check' : 'rumdl check --quiet'
    expect(hook.indexOf(lint), variant).toBeLessThan(hook.indexOf('staged_shell()'))
  }
})

test('no pre-commit calls ki, so the gate needs no ki on PATH and the full audit belongs to CI', () => {
  for (const shape of SHAPES)
    for (const variant of HOOK_VARIANTS) {
      const hook = canonicalHooks(shape, variant)?.['pre-commit']
      if (!hook) continue
      // `.ki.toml`, which the placement check reads, is a file, not the CLI.
      expect(hook, `${shape} ${variant}`).not.toMatch(/(?<![-\w./])ki(?![-\w./])/)
    }
  const project = canonicalHooks('ki-repo-project', 'no-package')?.['pre-commit'] ?? ''
  expect(project).toContain(
    "--find-renames=100% --diff-filter=ACM -z -- '*.md' | xargs -0 -r rumdl check --quiet -- || exit 1"
  )
  expect(project).not.toContain('root=')
})

// The no-history step of the canonical pre-commit: it runs the check and refuses a breach, and refuses where the script is missing.
const provenanceStepOf = (): string => {
  const lines = (canonicalHooks('ki-repo-project', 'package')?.['pre-commit'] ?? '').split('\n')
  const start = lines.findIndex((line) => line.startsWith('# No history in documents'))
  const end = lines.indexOf('fi', start)
  return lines.slice(start, end + 2).join('\n')
}

const runProvenanceStep = (options: { script: boolean; path: string; breach: boolean }) => {
  const root = tempDir('ki-repo-provenance-step-')
  const repository = join(root, 'repository')
  const data = join(root, 'data')
  mkdirSync(repository, { recursive: true })
  mkdirSync(join(data, 'ki/backpacks/knowledgeislands'), { recursive: true })
  if (options.script) symlinkSync(BACKPACK, join(data, 'ki/backpacks/knowledgeislands/ki-agent-backpack'))
  const env = { PATH: options.path, HOME: root, XDG_DATA_HOME: data, GIT_CONFIG_GLOBAL: '/dev/null' }
  const git = (...args: string[]) => spawnSync('git', args, { cwd: repository, env, encoding: 'utf8' })
  git('init', '-q')
  writeFileSync(join(repository, 'a.md'), options.breach ? '# A\n\nKeep it (NAME-STAYS a).\n' : '# A\n\nKeep it.\n')
  git('add', 'a.md')
  return spawnSync('/bin/sh', ['-c', provenanceStepOf()], { cwd: repository, env, encoding: 'utf8' })
}

const BUN_DIR = dirname(process.execPath)

test('the no-history step refuses a breach where the check is available', () => {
  const path = `${BUN_DIR}:/usr/bin:/bin`
  expect(runProvenanceStep({ script: true, path, breach: true }).status).toBe(1)
  expect(runProvenanceStep({ script: true, path, breach: false }).status).toBe(0)
})

test('the no-history step refuses, naming the fix, where its script is missing', () => {
  const missing = runProvenanceStep({ script: false, path: `${BUN_DIR}:/usr/bin:/bin`, breach: false })
  expect(missing.status).toBe(1)
  expect(missing.stderr).toContain('provenance-added-lines.ts is in neither the repository nor the installed backpack')
  expect(missing.stderr).toContain('install the knowledgeislands/ki-agent-backpack backpack')
})

test('each canonical hook refuses before its first command when bun is missing', () => {
  for (const shape of SHAPES)
    for (const variant of HOOK_VARIANTS) {
      const hooks = canonicalHooks(shape, variant)
      if (!hooks) continue
      for (const name of ['pre-commit', 'commit-msg'] as const) {
        const text = hooks[name]
        expect(text, `${shape} ${variant} ${name}`).toMatch(/command -v bun|for tool in [^;]*\bbun\b/)
        expect(text.indexOf('bun'), `${shape} ${variant} ${name}`).toBeLessThan(text.indexOf('provenance-added-lines'))
      }
    }
})
