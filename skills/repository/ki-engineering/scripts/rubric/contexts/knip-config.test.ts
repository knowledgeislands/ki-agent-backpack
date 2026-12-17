import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { tempDir } from '#temp-dir'
import { createEngineeringSession, type EngineeringRubricContext } from './engineering.ts'
import { knipScaffold } from './knip-config.ts'

const write = (repository: string, path: string, content: string): void => {
  mkdirSync(join(repository, path, '..'), { recursive: true })
  writeFileSync(join(repository, path), content)
}

test('the Knip scaffold names only source roots that exist and ignores the managed discovery trees', () => {
  const repository = tempDir('ki-knip-config-')
  try {
    write(repository, 'package.json', '{}')
    write(repository, 'tests/e2e/a.ts', 'export {}\n')
    const configuration = JSON.parse(knipScaffold(repository))
    expect(configuration.entry).toBeUndefined()
    expect(configuration.project).toEqual(['tests/**/*.ts'])
    expect(configuration.ignore).toEqual(['.claude/skills/**', '.claude/agents/**', '.agents/skills/**'])
  } finally {
    rmSync(repository, { recursive: true, force: true })
  }
})

test('the Knip scaffold writes no entry for a repository with no source at all', () => {
  const repository = tempDir('ki-knip-config-')
  try {
    write(repository, 'package.json', '{}')
    const configuration = JSON.parse(knipScaffold(repository))
    expect(configuration.entry).toBeUndefined()
    expect(configuration.project).toBeUndefined()
    expect(configuration.workspaces).toBeUndefined()
    expect(configuration.ignore).toContain('.claude/skills/**')
  } finally {
    rmSync(repository, { recursive: true, force: true })
  }
})

test('the Knip scaffold derives per-workspace entries from the declared workspaces', () => {
  const repository = tempDir('ki-knip-config-')
  try {
    write(repository, 'package.json', JSON.stringify({ workspaces: ['apps/*', 'ingress'] }))
    write(repository, 'apps/site/package.json', '{}')
    write(repository, 'apps/site/src/index.ts', 'export {}\n')
    write(repository, 'apps/docs/package.json', '{}')
    write(repository, 'ingress/package.json', '{}')
    write(repository, 'ingress/src/worker.ts', 'export {}\n')
    const configuration = JSON.parse(knipScaffold(repository))
    expect(configuration.workspaces).toEqual({
      'apps/site': { entry: ['src/index.ts'], project: ['src/**/*.ts'] },
      ingress: { project: ['src/**/*.ts'] }
    })
    expect(configuration.entry).toBeUndefined()
    expect(configuration.husky).toEqual({ config: ['.githooks/pre-commit', '.githooks/commit-msg'] })
  } finally {
    rmSync(repository, { recursive: true, force: true })
  }
})

test('conform writes devDependencies in the order syncpack format leaves them', async () => {
  const repository = tempDir('ki-sorted-dev-')
  try {
    write(
      repository,
      'package.json',
      JSON.stringify({ scripts: { a: 'b' }, name: 'x', devDependencies: { zod: '^4.0.0', ajv: '^8.0.0' } }, null, 2)
    )
    const session = await createEngineeringSession(
      { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
      () => [{ level: 'FAIL', code: 'PKG-5', message: 'missing toolchain' }]
    )
    const context = session.subjects[1]?.context() as EngineeringRubricContext
    context.package.synchronise?.()
    const output = session.proposal().writes.find((candidate) => candidate.path === 'package.json')
    if (!output) throw new Error('no package.json proposal')
    writeFileSync(join(repository, 'package.json'), output.content)
    const keys = Object.keys(JSON.parse(readFileSync(join(repository, 'package.json'), 'utf8')).devDependencies)
    expect(keys).toEqual([...keys].sort())
    expect(keys.indexOf('knip')).toBeLessThan(keys.indexOf('lint-staged'))
    expect(keys.at(-1)).toBe('zod')
    const dependencies = resolve(import.meta.dir, '../../../../../../node_modules')
    symlinkSync(dependencies, join(repository, 'node_modules'))
    const result = spawnSync(join(dependencies, '.bin/syncpack'), ['format', '--check'], {
      cwd: repository,
      encoding: 'utf8'
    })
    expect(result.status, result.stdout + result.stderr).toBe(0)
  } finally {
    rmSync(repository, { recursive: true, force: true })
  }
})
