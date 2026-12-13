import { expect, test } from 'bun:test'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

/**
 * Source scan (clean-up rule CLEAN-UP a: a test or tool removes the temporary folders it makes, by their exact paths). No
 * test, source or script makes a temp folder or a Chrome profile except through `tests/temp-dir.ts` (`tempDir`, removed
 * when the test file ends and when the process exits or is signalled) or through an owner that removes the exact folder it
 * made, listed below with the text that proves it. A file that names `--user-data-dir` must make its folder with
 * `tempDir` or be an owner. Anything else that says `mkdtemp` fails here.
 */
const root = resolve(import.meta.dir, '..')
const OWNERS: Record<string, RegExp[]> = {
  'tests/temp-dir.ts': [/afterAll\(removeAllTempDirs\)/, /process\.on\('exit', removeAllTempDirs\)/, /rmSync\(dir, \{ recursive: true/],
  'evals/harness.ts': [/process\.on\('exit', removeCwd\)/, /rmSync\(cwd, \{ recursive: true/],
  'skills/authoring/ki-diagrams/scripts/export-svg.ts': [/await rm\(staging, \{ recursive: true/],
  'skills/authoring/ki-diagrams/scripts/internal/chrome.ts': [/Browser\.close/, /rmSync\(this\.profileRoot, \{ recursive: true/],
  'skills/authoring/ki-diagrams/scripts/internal/chrome.test.ts': [/--user-data-dir=\/tmp\/profile/],
  'skills/repository/ki-engineering/scripts/rubric/contexts/boundaries.ts': [/rm\(snapshot, \{ recursive: true/],
  'skills/repository/ki-repo-tools/scripts/rubric/contexts/assembled.ts': [/rmSync\(temporary, \{ recursive: true/],
  // Vendored from packages-tessera (drift-checked), so it is not edited here; it removes its base in afterAll.
  'packages/tessera-tokens/tooling/tooling.test.ts': [/afterAll\(\(\) => rmSync\(base, \{ recursive: true/],
  'packages/tessera-tokens/tooling/tessera.ts': [/rmSync\(staging, \{ recursive: true/]
}
const TOP = ['skills', 'hooks', 'evals', 'packages', 'tests']
const SELF = 'tests/scan-temp-dirs.test.ts'

function sources(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules') continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) out.push(...sources(path))
    else if (/\.(ts|js|mjs)$/.test(name)) out.push(path)
  }
  return out
}

const files = TOP.flatMap((d) => sources(join(root, d)))
  .map((f) => relative(root, f))
  .filter((rel) => rel !== SELF)
const text = (rel: string) => readFileSync(join(root, rel), 'utf8')
const body = (rel: string) => text(rel).replace(/^import .*$/gm, '')

test('the scan sees the test, source, script and tooling files', () => {
  expect(files.length).toBeGreaterThan(300)
})

test('no file makes a temp folder except through tempDir or an owner that removes its own', () => {
  const found = files.filter((rel) => !(rel in OWNERS) && /\bmkdtemp(Sync)?\b/.test(body(rel)))
  expect(found).toEqual([])
})

test('a file that names a Chrome profile makes its folder with tempDir', () => {
  const found = files
    .filter((rel) => !(rel in OWNERS) && /--user-data-dir/.test(body(rel)))
    .filter((rel) => !/\btempDir\(/.test(text(rel)))
  expect(found).toEqual([])
})

test('each owner removes the exact folder it made', () => {
  for (const [rel, needs] of Object.entries(OWNERS))
    for (const re of needs) expect([rel, re.test(text(rel))]).toEqual([rel, true])
})

test('every file that uses tempDir imports it from the one helper', () => {
  const bad = files
    .filter((rel) => !(rel in OWNERS))
    .filter((rel) => /\btempDir\(/.test(text(rel)) && !/from '#temp-dir'/.test(text(rel)))
  expect(bad).toEqual([])
})
