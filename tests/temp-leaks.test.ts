import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tempDir } from '#temp-dir'

/**
 * The runtime half of the clean-up rule (CLEAN-UP a). `scan-temp-dirs.test.ts` proves how code is written; this proves
 * what a run did. A child `bun test` runs a representative part of the suite with its own `TMPDIR`, an exact folder made
 * here, and anything left inside it afterwards is a leak and fails by name. Only the exact folder made here is removed
 * (by `tempDir`), never a pattern.
 */
const root = resolve(import.meta.dir, '..')
const SAMPLE = ['./hooks', './skills/authoring/ki-diagrams', './skills/repository/ki-git', './skills/repository/ki-engineering']

test('a test run leaves nothing in its own temp folder', () => {
  const sandbox = tempDir('ki-leaks-')
  const run = spawnSync(process.execPath, ['test', '--isolate', '--max-concurrency=1', ...SAMPLE], {
    cwd: root,
    env: { ...process.env, TMPDIR: sandbox },
    encoding: 'utf8'
  })
  expect([run.status, run.stderr.slice(-400)]).toEqual([0, run.stderr.slice(-400)])
  expect(readdirSync(sandbox).map((name) => join(sandbox, name))).toEqual([])
}, 180_000)
