import { expect, test } from 'bun:test'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { readGraphs } from './graphs.ts'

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
  expect(outer?.cards[1]).toEqual({
    path: 'kb/alpha.md',
    predicates: [
      { label: 'beta', predicate: 'dcterms:isPartOf' },
      { label: 'gamma', predicate: 'skos:related' }
    ],
    fragmentLinks: ['./sub/beta.md#part']
  })
  expect(inner?.vocabulary).toBeNull()
  expect(inner?.cards.map(({ path }) => path)).toEqual(['kb/sub/_graph.md', 'kb/sub/beta.md'])
})

test('a repository without a _graph.md has no graphs', () => {
  expect(readGraphs(fixture({ 'docs/alpha.md': '---\nid: alpha\n---\n' }))).toEqual([])
})
