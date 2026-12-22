import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { inspectVitestScripts } from './audit-evidence.ts'

const temporary: string[] = []
afterEach(() => {
  for (const path of temporary.splice(0)) rmSync(path, { recursive: true, force: true })
})

const VERIFY = {
  'self:stoa:verify': 'bun packages/stoa-base-elements/tooling/stoa.js verify',
  'self:kg:verify': 'bun packages/knowledge-graph/src/vendor.ts verify'
}
/** A consumer with two vendored copies: each a root lock, its tool file and its `self:<name>:verify` script. */
const consumer = (files: Record<string, string> = {}) => {
  const root = tempDir('ki-test-entrypoint-')
  temporary.push(root)
  const all: Record<string, string> = {
    'stoa-lock.json': '{}\n',
    'knowledge-graph-lock.json': '{}\n',
    'packages/stoa-base-elements/tooling/stoa.js': 'export {}\n',
    'packages/knowledge-graph/src/vendor.ts': 'export {}\n',
    ...files
  }
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  return root
}
const testLevel = (root: string, scripts: Record<string, unknown>) =>
  inspectVitestScripts(root, {
    'test:coverage': 'vitest run --coverage',
    'test:watch': 'vitest',
    ...scripts
  }).map((finding) => finding.level)

test('TEST-1 accepts the plain runner, and the vendored packages verify steps followed by the runner', () => {
  const root = consumer()
  for (const script of [
    'vitest run',
    'bun run self:stoa:verify && vitest run',
    'bun run self:stoa:verify && bun run self:kg:verify && vitest run'
  ])
    expect([script, testLevel(root, { ...VERIFY, test: script })]).toEqual([script, ['PASS', 'PASS', 'PASS']])
})

test('TEST-1 rejects the runner first, other commands, other separators and a missing or changed runner', () => {
  const root = consumer()
  for (const script of [
    'vitest run && bun run self:stoa:verify',
    'bun run self:stoa:verify && echo ready && vitest run',
    'echo ready && vitest run',
    'bun run build && vitest run',
    'bun run self:stoa:verify || vitest run',
    'bun run self:stoa:verify; vitest run',
    'bun run self:stoa:verify && vitest',
    'bun run self:stoa:verify && vitest run --coverage',
    'bun run self:stoa:verify && turbo run test',
    'bun run self:stoa:verify && bun test',
    'bun run self:stoa:verify',
    'bun run self:stoa:verify && ',
    'turbo run test'
  ])
    expect([script, testLevel(root, { ...VERIFY, test: script })]).toEqual([script, ['FAIL', 'PASS', 'PASS']])
})

test('TEST-1 counts a verify step only for a vendored copy whose script is exactly its tool verify', () => {
  const script = 'bun run self:stoa:verify && vitest run'
  expect(testLevel(consumer(), { ...VERIFY, test: script })[0]).toBe('PASS')
  // npm's own lock is not a vendoring lock, even for a folder named `package-…`.
  const unlocked = consumer({ 'package-lock.json': '{}\n', 'packages/package-stoa/tooling/stoa.js': 'export {}\n' })
  rmSync(join(unlocked, 'stoa-lock.json'))
  expect(testLevel(unlocked, { ...VERIFY, test: script })[0]).toBe('FAIL')
  expect(testLevel(consumer(), { test: script })[0]).toBe('FAIL')
  for (const verify of [
    'bun packages/stoa-base-elements/tooling/stoa.js verify && echo done',
    'bun packages/other/tooling/stoa.js verify',
    'bun packages/stoa-base-elements/tooling/absent.js verify',
    'bun packages/stoa-base-elements/tooling/stoa.js sync',
    'bun packages/stoa-base-elements/../../stoa.js verify',
    'bun packages/package-stoa/tooling/stoa.js verify',
    'bun packages/unlocked/tooling/stoa.js verify',
    'echo verify'
  ])
    expect([verify, testLevel(consumer(), { 'self:stoa:verify': verify, test: script })[0]]).toEqual([verify, 'FAIL'])
})

test('TEST-1 keeps the coverage and watch scripts exact and warns on a missing script', () => {
  const root = consumer()
  const findings = inspectVitestScripts(root, {
    ...VERIFY,
    test: 'bun run self:stoa:verify && vitest run',
    'test:coverage': 'bun run self:stoa:verify && vitest run --coverage'
  })
  expect(findings.map((finding) => finding.level)).toEqual(['PASS', 'FAIL', 'WARN'])
  expect(findings[0]?.message).toBe('test = "bun run self:stoa:verify && vitest run"')
})
