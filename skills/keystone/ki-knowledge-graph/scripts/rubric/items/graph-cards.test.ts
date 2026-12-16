import { expect, test } from 'bun:test'
import type { GraphEvidence } from '../contexts/graphs.ts'
import type { KnowledgeGraphContext } from '../contexts/knowledge-graph.ts'
import { CARD } from './cards.ts'
import { GRAPH } from './graph.ts'

const SECTIONS = ['Card types', 'Link vocabulary', 'Properties', 'Constraints', 'Subgraphs', 'Extent and limitations']

const graph = (overrides: Partial<GraphEvidence> = {}): GraphEvidence => ({
  definition: 'knowledge/_graph.md',
  type: 'graph',
  headings: SECTIONS,
  vocabulary: { prefixes: ['skos', 'dcterms'], predicates: ['skos:related', 'ex:listed'] },
  cards: [{ path: 'knowledge/_graph.md', predicates: [], fragmentLinks: [] }],
  ...overrides
})

const context = (graphs: readonly GraphEvidence[]): KnowledgeGraphContext => ({
  configurationKeys: [],
  rubric: { publication: undefined },
  graphs: () => graphs
})

const run = (family: typeof CARD | typeof GRAPH, code: string, graphs: readonly GraphEvidence[]) => {
  const item = family.items.find((candidate) => candidate.code === code)
  if (!item || !('mechanical' in item) || !item.mechanical) throw new Error(`${code} has no mechanical aspect`)
  if ('verdict' in item) throw new Error(`${code} is mechanical and must not carry a verdict`)
  return item.mechanical.audit.run(context(graphs))
}

test('GRAPH-5 passes a typed root definition with its six sections in order, extras allowed', () => {
  const headings = ['Contents', ...SECTIONS.slice(0, 4), 'Fact nodes', ...SECTIONS.slice(4)]
  expect(run(GRAPH, 'GRAPH-5', [graph({ headings })]).map(({ status }) => status)).toEqual(['PASS'])
})

test('GRAPH-5 reports a missing type, a missing section and one out of order', () => {
  const headings = ['Link vocabulary', 'Card types', 'Properties', 'Constraints', 'Extent and limitations']
  expect(run(GRAPH, 'GRAPH-5', [graph({ type: 'concept', headings })])).toEqual([
    {
      status: 'VIOLATION',
      subject: 'knowledge/_graph.md',
      message:
        'front matter type is `concept`, not `graph`; section "Link vocabulary" is out of order; section "Subgraphs" is missing'
    }
  ])
})

test('the graph criteria are not applicable without a graph', () => {
  for (const [family, code] of [
    [GRAPH, 'GRAPH-5'],
    [CARD, 'CARD-2'],
    [CARD, 'CARD-6']
  ] as const)
    expect(run(family, code, []).map(({ status }) => status)).toEqual(['NOT_APPLICABLE'])
})

test('CARD-2 accepts SKOS, ki:, declared prefixes and listed predicates, and reports any other', () => {
  const cards = [
    {
      path: 'knowledge/alpha.md',
      predicates: [
        { label: 'a', predicate: 'skos:broader' },
        { label: 'b', predicate: 'ki:part-of' },
        { label: 'c', predicate: 'dcterms:isPartOf' },
        { label: 'd', predicate: 'ex:listed' }
      ],
      fragmentLinks: []
    }
  ]
  expect(run(CARD, 'CARD-2', [graph({ cards })]).map(({ status }) => status)).toEqual(['PASS'])
  const invented = [
    {
      path: 'knowledge/beta.md',
      predicates: [
        { label: 'x', predicate: 'prov:wasDerivedFrom' },
        { label: 'y', predicate: 'related' }
      ],
      fragmentLinks: []
    }
  ]
  expect(run(CARD, 'CARD-2', [graph({ cards: invented })])).toEqual([
    {
      status: 'VIOLATION',
      subject: 'knowledge/beta.md',
      message: 'link `x` uses `prov:wasDerivedFrom`, which no vocabulary in knowledge/_graph.md declares'
    },
    {
      status: 'VIOLATION',
      subject: 'knowledge/beta.md',
      message: 'link `y` uses `related`, which no vocabulary in knowledge/_graph.md declares'
    }
  ])
})

test('CARD-2 leaves a graph without a Link vocabulary section to GRAPH-5', () => {
  expect(run(CARD, 'CARD-2', [graph({ vocabulary: null })]).map(({ status }) => status)).toEqual(['NOT_APPLICABLE'])
})

test('CARD-6 passes whole-card links and reports a link into part of a card', () => {
  expect(run(CARD, 'CARD-6', [graph()]).map(({ status }) => status)).toEqual(['PASS'])
  const cards = [{ path: 'knowledge/alpha.md', predicates: [], fragmentLinks: ['./beta.md#part'] }]
  expect(run(CARD, 'CARD-6', [graph({ cards })])).toEqual([
    { status: 'VIOLATION', subject: 'knowledge/alpha.md', message: 'links into part of a card: `./beta.md#part`' }
  ])
})
