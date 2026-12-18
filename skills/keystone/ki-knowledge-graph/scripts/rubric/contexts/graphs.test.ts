import { afterEach, expect, spyOn, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import * as fs from 'node:fs'
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { heldFolders, readGraphs } from './graphs.ts'

const fixture = (files: Record<string, string>): string => {
  const root = tempDir('ki-graphs-')
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  return root
}

test('the copied card-reader blocks stay level with the ki-skills knowledge-card reader', () => {
  const source = join(import.meta.dir, '../../../../ki-skills/scripts/rubric/contexts/skill.ts')
  if (!existsSync(source)) return
  const original = readFileSync(source, 'utf8')
  const copy = readFileSync(join(import.meta.dir, 'graphs.ts'), 'utf8')
  const blocks = [
    ...copy.matchAll(
      /^\/\/ Copied verbatim from ki-skills[^\n]*\n(?:\/\/[^\n]*\n)*([\s\S]*?)\n\/\/ End of the \w+ copied block\./gm
    )
  ].map((match) => match[1] as string)
  expect(blocks).toHaveLength(2)
  for (const block of blocks) expect(original).toContain(block)
})

test('graphs are read from each _graph.md, with cards owned by the nearest root and only id-named files as cards', () => {
  const repository = fixture({
    'kb/_graph.md':
      '---\nid: kb\ntype: graph\n---\n\n## Card types\n\n## Link vocabulary\n\n| Prefix |\n| --- |\n| `dcterms:` |\n\nUses `skos:related`.\n\n```md\n## Not a heading\n```\n',
    'kb/alpha.md':
      '---\nid: alpha\nlinks:\n  beta:\n    predicate: dcterms:isPartOf\n  gamma: skos:related\n---\n\nSee [beta][beta].\n\n[beta]: ./sub/beta.md#part\n[src]: ../references/sources.md#one\n',
    'kb/notes.md': '---\nid: something-else\n---\n',
    'kb/README.md': 'plain\n',
    'kb/sub/_graph.md': '---\nid: sub\ntype: graph\n---\n',
    'kb/sub/beta.md': '---\nid: beta\n---\n\n[alpha](../alpha.md)\n'
  })
  const graphs = readGraphs(repository)
  expect(graphs.map(({ definition }) => definition)).toEqual(['kb/_graph.md', 'kb/sub/_graph.md'])
  const [outer, inner] = graphs
  expect(outer?.type).toBe('graph')
  expect(outer?.headings).toEqual(['Card types', 'Link vocabulary'])
  expect(outer?.vocabulary).toEqual({ prefixes: ['dcterms'], predicates: ['skos:related'] })
  expect(outer?.cards.map(({ path }) => path)).toEqual(['kb/_graph.md', 'kb/alpha.md'])
  expect(outer?.misnamed).toEqual([{ path: 'kb/notes.md', id: 'something-else' }])
  expect(outer?.cards[1]).toEqual({
    path: 'kb/alpha.md',
    frontMatter: { id: 'alpha', title: null, type: null, status: null },
    predicates: [
      { label: 'beta', predicate: 'dcterms:isPartOf' },
      { label: 'gamma', predicate: 'skos:related' }
    ],
    fragmentLinks: ['./sub/beta.md#part']
  })
  expect(inner?.vocabulary).toBeNull()
  expect(inner?.cards.map(({ path }) => path)).toEqual(['kb/sub/_graph.md', 'kb/sub/beta.md'])
})

test('the root definition’s card types and declared statuses are read from its tables, outside code', () => {
  const definition = [
    '---',
    'id: kb',
    "title: The kb's graph",
    'type: graph',
    'status: proposal',
    '---',
    '',
    '## Card types',
    '',
    '| Type | About |',
    '| --- | --- |',
    '| `graph` | This card |',
    '| `concept`, `term` | An idea |',
    '| source | A plain-named type |',
    '',
    '## Properties',
    '',
    '| Property | Meaning | Values | Required for |',
    '| --- | --- | --- | --- |',
    '| `id`, `status` | As the standard sets | `status`: `proposal` while the spike runs | `concept` |',
    '',
    '## Fact nodes',
    '',
    '| Field | Meaning | Values | Required |',
    '| --- | --- | --- | --- |',
    '| `status` | The ladder | `extracted`, `checked` | `fact` |',
    '',
    '```md',
    '| Property | Values |',
    '| --- | --- |',
    '| `status` | `fenced` |',
    '```',
    ''
  ].join('\n')
  const [graph] = readGraphs(fixture({ 'kb/_graph.md': definition }))
  expect(graph?.cardTypes).toEqual(['graph', 'concept', 'term', 'source'])
  expect(graph?.statuses).toEqual(['proposal', 'extracted', 'checked'])
  expect(graph?.cards[0]?.frontMatter).toEqual({
    id: 'kb',
    title: "The kb's graph",
    type: 'graph',
    status: 'proposal'
  })
})

test('card types come from list items where the section has no table, and are null without the section', () => {
  const [listed] = readGraphs(
    fixture({ 'kb/_graph.md': '---\nid: kb\n---\n\n## Card types\n\n- `graph`: this card\n' })
  )
  expect(listed?.cardTypes).toEqual(['graph'])
  const [none] = readGraphs(fixture({ 'kb/_graph.md': '---\nid: kb\n---\n' }))
  expect(none?.cardTypes).toBeNull()
  expect(none?.statuses).toEqual([])
})

test('a repository without a _graph.md has no graphs', () => {
  expect(readGraphs(fixture({ 'docs/alpha.md': '---\nid: alpha\n---\n' }))).toEqual([])
})

// Held paths: synthetic declarations. A held path is never opened (mode 000 plus spies), and without a declaration
// the same files are read.
const GRAPH_DOC = (id: string): string => `---\nid: ${id}\ntype: graph\n---\n`
const heldFixture = (declared: string, git: boolean): string => {
  const root = fixture({
    '.ki.toml': declared === '' ? '' : `[skills.ki-repo]\nheld_paths = [${declared}]\n`,
    'kb/_graph.md': GRAPH_DOC('kb'),
    'kb/alpha.md': '---\nid: alpha\n---\n',
    'vault/inner/_graph.md': GRAPH_DOC('vault'),
    'vault/inner/beta.md': '---\nid: beta\n---\n',
    'solo/_graph.md': GRAPH_DOC('solo'),
    'solo/held-card.md': '---\nid: held-card\n---\n'
  })
  if (git) {
    execFileSync('git', ['-C', root, 'init', '-q'])
    execFileSync('git', ['-C', root, 'add', '.'])
  }
  return root
}
const lock = (root: string, modes: Record<string, number>): void => {
  for (const [path, mode] of Object.entries(modes)) chmodSync(join(root, path), mode)
}
let unlock: (() => void) | undefined
afterEach(() => {
  unlock?.()
  unlock = undefined
})
/** Runs fn with the fs entry points recorded, and returns every path touched. */
const touched = (fn: () => void): string[] => {
  const paths: string[] = []
  const original = { ...fs }
  const spies = (['readFileSync', 'readdirSync', 'existsSync', 'statSync', 'lstatSync', 'openSync'] as const).map(
    (name) =>
      spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
        paths.push(String(args[0]))
        return (original[name] as (...a: unknown[]) => unknown)(...args)
      }) as never)
  )
  try {
    fn()
  } finally {
    for (const spy of spies) spy.mockRestore()
  }
  return paths
}
const under = (paths: readonly string[], root: string, names: readonly string[]): string[] =>
  paths.filter((path) => names.some((name) => path === join(root, name) || path.startsWith(`${join(root, name)}/`)))

for (const git of [true, false]) {
  const mode = git ? 'git checkout' : 'plain folder'

  test(`a held folder holding a graph is never opened and is named as held (${mode})`, () => {
    const root = heldFixture('"vault"', git)
    lock(root, { vault: 0o000 })
    unlock = () => lock(root, { vault: 0o755 })
    let found: string[] = []
    let held: readonly string[] = []
    const paths = touched(() => {
      found = readGraphs(root).map(({ definition }) => definition)
      held = heldFolders(root)
    })
    expect(found).toEqual(['kb/_graph.md', 'solo/_graph.md'])
    expect(held).toEqual(['vault'])
    expect(under(paths, root, ['vault'])).toEqual([])
  })

  test(`a held single file is never opened, its graph keeps its other cards (${mode})`, () => {
    const root = heldFixture('"solo/held-card.md"', git)
    lock(root, { 'solo/held-card.md': 0o000 })
    unlock = () => lock(root, { 'solo/held-card.md': 0o644 })
    let cards: string[] = []
    const paths = touched(() => {
      cards = (readGraphs(root).find(({ definition }) => definition === 'solo/_graph.md')?.cards ?? []).map(
        ({ path }) => path
      )
      expect(heldFolders(root)).toEqual(['solo/held-card.md'])
    })
    expect(cards).toEqual(['solo/_graph.md'])
    expect(under(paths, root, ['solo/held-card.md'])).toEqual([])
  })

  test(`a graph root that is held is not found and nothing under it is opened (${mode})`, () => {
    const root = heldFixture('"kb", "solo"', git)
    lock(root, { kb: 0o000, solo: 0o000 })
    unlock = () => lock(root, { kb: 0o755, solo: 0o755 })
    let found: string[] = []
    const paths = touched(() => {
      found = readGraphs(root).map(({ definition }) => definition)
    })
    expect(found).toEqual(['vault/inner/_graph.md'])
    expect(under(paths, root, ['kb', 'solo'])).toEqual([])
  })

  test(`a held whole repository skips every read and is named held (${mode})`, () => {
    const root = heldFixture('"."', git)
    lock(root, { kb: 0o000, vault: 0o000, solo: 0o000 })
    unlock = () => lock(root, { kb: 0o755, vault: 0o755, solo: 0o755 })
    let found: readonly unknown[] = ['unset']
    let held: readonly string[] = []
    const paths = touched(() => {
      found = readGraphs(root)
      held = heldFolders(root)
    })
    expect(found).toEqual([])
    expect(held).toEqual(['.'])
    expect(under(paths, root, ['kb', 'vault', 'solo'])).toEqual([])
    expect(paths.filter((path) => path !== join(root, '.ki.toml'))).toEqual([])
  })

  test(`without a declaration nothing is held and the same graphs are read (${mode})`, () => {
    const root = heldFixture('', git)
    let found: string[] = []
    const paths = touched(() => {
      found = readGraphs(root).map(({ definition }) => definition)
    })
    expect(found).toEqual(['kb/_graph.md', 'solo/_graph.md', 'vault/inner/_graph.md'])
    expect(heldFolders(root)).toEqual([])
    expect(under(paths, root, ['vault']).length).toBeGreaterThan(0)
  })
}
