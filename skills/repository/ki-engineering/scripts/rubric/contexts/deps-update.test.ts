import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { DEPS_UPDATE_SCRIPT } from './deps-update.ts'

/** A `bun` that forwards `-e` to the real one and otherwise bumps every range, as `bun update --latest` would. */
const fakeBun = (directory: string): void => {
  const path = join(directory, 'bun')
  writeFileSync(
    path,
    `#!${process.execPath}
const fs = require('fs')
const args = process.argv.slice(2)
if (args[0] === '-e') {
  const run = Bun.spawnSync([${JSON.stringify(process.execPath)}, ...args], { stdio: ['inherit', 'inherit', 'inherit'] })
  process.exit(run.exitCode)
}
fs.appendFileSync(process.env.FAKE_BUN_LOG, args.join(' ') + '\\n')
if (args[0] === 'update')
  for (const file of ['package.json', 'packages/a/package.json']) {
    if (!fs.existsSync(file)) continue
    const json = JSON.parse(fs.readFileSync(file, 'utf8'))
    for (const kind of ['dependencies', 'devDependencies'])
      for (const name of Object.keys(json[kind] ?? {})) json[kind][name] = '^9.9.9'
    fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\\n')
  }
`
  )
  chmodSync(path, 0o755)
}

const run = (repository: string, bin: string) =>
  spawnSync('sh', ['-c', DEPS_UPDATE_SCRIPT], {
    cwd: repository,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, FAKE_BUN_LOG: join(bin, 'log') }
  })

test('the canonical ki:deps:update program holds no single quote, so one shell word carries it', () => {
  expect(DEPS_UPDATE_SCRIPT.slice(8, -1)).not.toContain("'")
})

test('ki:deps:update writes held ranges back in the root and workspace packages, then re-installs', () => {
  const repository = tempDir('ki-deps-update-')
  const bin = tempDir('ki-deps-bin-')
  try {
    fakeBun(bin)
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-engineering]\ndependency_holds = ["vitest — 5 breaks the pool", "bun — runtime"]\n'
    )
    writeFileSync(
      join(repository, 'package.json'),
      JSON.stringify({
        workspaces: ['packages/*'],
        devDependencies: { vitest: '^4.1.12', zod: '^4.0.0' }
      })
    )
    mkdirSync(join(repository, 'packages/a'), { recursive: true })
    writeFileSync(
      join(repository, 'packages/a/package.json'),
      JSON.stringify({ dependencies: { vitest: '~4.0.0', ajv: '^8.0.0' } })
    )
    const result = run(repository, bin)
    expect(result.status, result.stderr).toBe(0)
    const root = JSON.parse(readFileSync(join(repository, 'package.json'), 'utf8'))
    const workspace = JSON.parse(readFileSync(join(repository, 'packages/a/package.json'), 'utf8'))
    expect(root.devDependencies).toEqual({ vitest: '^4.1.12', zod: '^9.9.9' })
    expect(workspace.dependencies).toEqual({ vitest: '~4.0.0', ajv: '^9.9.9' })
    expect(readFileSync(join(bin, 'log'), 'utf8')).toBe('update --latest --recursive\ninstall\n')
  } finally {
    rmSync(repository, { recursive: true, force: true })
    rmSync(bin, { recursive: true, force: true })
  }
})

test('ki:deps:update with no holds runs the plain update and does not re-install', () => {
  const repository = tempDir('ki-deps-update-')
  const bin = tempDir('ki-deps-bin-')
  try {
    fakeBun(bin)
    writeFileSync(join(repository, 'package.json'), JSON.stringify({ devDependencies: { zod: '^4.0.0' } }))
    const result = run(repository, bin)
    expect(result.status, result.stderr).toBe(0)
    expect(JSON.parse(readFileSync(join(repository, 'package.json'), 'utf8')).devDependencies).toEqual({
      zod: '^9.9.9'
    })
    expect(readFileSync(join(bin, 'log'), 'utf8')).toBe('update --latest --recursive\n')
  } finally {
    rmSync(repository, { recursive: true, force: true })
    rmSync(bin, { recursive: true, force: true })
  }
})
