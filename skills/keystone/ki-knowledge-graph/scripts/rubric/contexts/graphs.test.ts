import { expect, test } from 'bun:test'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
// UNPARK-TN: remove when True North is unparked: the parkedPath import
import { heldFolders, parkedPath, readGraphs } from './graphs.ts'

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

// UNPARK-TN: remove when True North is unparked
test('a parked tn folder holds no graph, and a tn-* or tnx folder elsewhere still does', () => {
  const repository = fixture({
    'kb/_graph.md': '---\nid: kb\ntype: graph\n---\n',
    'curated/tn/tn-principal/_graph.md': '---\nid: parked\ntype: graph\n---\n',
    'curated/tn/tn-principal/alpha.md': '---\nid: alpha\n---\n',
    'tnx/_graph.md': '---\nid: tnx\ntype: graph\n---\n',
    'tn-foo/_graph.md': '---\nid: tn-foo\ntype: graph\n---\n'
  })
  expect(
    readGraphs(repository)
      .map(({ definition }) => definition)
      .sort()
  ).toEqual(['kb/_graph.md', 'tn-foo/_graph.md', 'tnx/_graph.md'])
  expect(parkedPath('curated/tn/tn-principal/alpha.md')).toBe(true)
  for (const path of ['tnx/a.md', 'tn-foo/a.md', 'TN/a.md']) expect(parkedPath(path)).toBe(false)
})

test('a held tn folder is named as held and never read, so a graph inside it is not evaluated', () => {
  const repository = fixture({
    'kb/_graph.md': '---\nid: kb\ntype: graph\n---\n',
    'curated/tn/tn-principal/_graph.md': '---\nid: parked\ntype: graph\n---\n',
    'tnx/_graph.md': '---\nid: tnx\ntype: graph\n---\n'
  })
  expect(heldFolders(repository)).toEqual(['curated/tn'])
  expect(heldFolders(fixture({ 'kb/_graph.md': '---\nid: kb\ntype: graph\n---\n', 'tnx/a.md': 'x' }))).toEqual([])
})
