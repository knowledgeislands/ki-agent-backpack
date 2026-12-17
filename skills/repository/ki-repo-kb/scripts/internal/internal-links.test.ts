import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { unresolvedInternalLinks } from './internal-links.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const base = (files: Readonly<Record<string, string>>): string => {
  const root = tempDir('ki-repo-kb-links-')
  temporaryDirectories.push(root)
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  return root
}

const unresolved = (links: string): string[] =>
  unresolvedInternalLinks(base({ 'ROADMAP.md': links, 'docs/roadmap/_index.md': '# Roadmap\n' }), ['ROADMAP.md'])

test('a link to an existing folder resolves with or without a trailing slash', () => {
  expect(
    unresolved('[`docs/roadmap/`](docs/roadmap/), [roadmap](docs/roadmap), [docs](./docs/) and [root](./).\n')
  ).toEqual([])
})

test('a folder link keeps resolving with a fragment or query', () => {
  expect(unresolved('[a](docs/roadmap/#items), [b](docs/roadmap/?view=all) and [c](<docs/roadmap/>).\n')).toEqual([])
})

test('a link to a missing or wrong-case folder still fails', () => {
  expect(unresolved('[a](docs/missing/), [b](docs/Roadmap/) and [c](docs/missing/#x).\n')).toEqual([
    'ROADMAP.md: docs/missing/ (missing or wrong case)',
    'ROADMAP.md: docs/Roadmap/ (missing or wrong case)',
    'ROADMAP.md: docs/missing/#x (missing or wrong case)'
  ])
})

test('a footnote definition is not a link reference definition', () => {
  expect(unresolved('Claim.[^x]\n\n[^x]: The source says so.\n[ref]: missing/page.md\n')).toEqual([
    'ROADMAP.md: missing/page.md (missing or wrong case)'
  ])
})
