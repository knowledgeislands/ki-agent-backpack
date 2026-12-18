import { afterEach, expect, spyOn, test } from 'bun:test'
import * as fs from 'node:fs'
import { chmodSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { heldGuard } from '../rubric/contexts/held.ts'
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

const withHeld = (
  held: readonly string[],
  links: string
): { failures: string[]; deferred: string[]; touched: string[] } => {
  const root = base({ 'README.md': links, 'private/secret.md': '# Secret\n', 'open/Note.md': '# Note\n' })
  chmodSync(join(root, 'private/secret.md'), 0o000)
  if (held.includes('private')) chmodSync(join(root, 'private'), 0o000)
  const touched: string[] = []
  const original = { ...fs }
  const names = ['readFileSync', 'readdirSync', 'statSync', 'lstatSync', 'realpathSync', 'openSync'] as const
  const spies = names.map((name) =>
    spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
      touched.push(String(args[0]))
      return (original[name] as (...a: unknown[]) => unknown)(...args)
    }) as never)
  )
  const deferred: string[] = []
  try {
    const failures = unresolvedInternalLinks(root, ['README.md'], [], heldGuard(root, held), held, (link) =>
      deferred.push(link)
    )
    return { failures, deferred, touched: touched.filter((path) => path.startsWith(join(root, 'private'))) }
  } finally {
    for (const spy of spies) spy.mockRestore()
    chmodSync(join(root, 'private'), 0o755)
    chmodSync(join(root, 'private/secret.md'), 0o644)
  }
}

test('a bare wikilink to a note in a held folder is deferred to the held scope, never called missing', () => {
  const result = withHeld(['private'], '[[secret]] and [[Note]]\n')
  expect(result.failures).toEqual([])
  expect(result.deferred).toEqual(['README.md: [[secret]]'])
  expect(result.touched).toEqual([])
})

test('with a held folder, a bare link that exists nowhere is deferred too: the declaration cannot tell, a stated limit', () => {
  const result = withHeld(['private'], '[[nowhere]]\n')
  expect(result.failures).toEqual([])
  expect(result.deferred).toEqual(['README.md: [[nowhere]]'])
})

test('a held single Markdown file can supply only its own name', () => {
  const result = withHeld(['private/secret.md'], '[[secret]] and [[nowhere]]\n')
  expect(result.deferred).toEqual(['README.md: [[secret]]'])
  expect(result.failures).toEqual(['README.md: [[nowhere]] (missing or wrong case)'])
})

test('without a held scope a bare link that does not exist is still reported missing', () => {
  expect(unresolved('[[nowhere]]\n')).toEqual(['ROADMAP.md: [[nowhere]] (missing or wrong case)'])
})
