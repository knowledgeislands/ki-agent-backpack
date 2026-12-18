import { expect, test } from 'bun:test'
import type { GraphCard, GraphEvidence } from '../contexts/graphs.ts'
import type { KnowledgeGraphContext } from '../contexts/knowledge-graph.ts'
import { CARD } from './cards.ts'
import { GRAPH } from './graph.ts'

const SECTIONS = ['Card types', 'Link vocabulary', 'Properties', 'Constraints', 'Subgraphs', 'Extent and limitations']

const card = (
  path: string,
  frontMatter: Partial<GraphCard['frontMatter']> = {},
  rest: Partial<Omit<GraphCard, 'path' | 'frontMatter'>> = {}
): GraphCard => ({
  path,
  frontMatter: {
    id: path.replace(/^.*\//, '').replace(/\.md$/, ''),
    title: 'A card',
    type: 'concept',
    status: 'agreed',
    ...frontMatter
  },
  predicates: [],
  fragmentLinks: [],
  ...rest
})

const graph = (overrides: Partial<GraphEvidence> = {}): GraphEvidence => ({
  definition: 'knowledge/_graph.md',
  type: 'graph',
  headings: SECTIONS,
  vocabulary: { prefixes: ['skos', 'dcterms'], predicates: ['skos:related', 'ex:listed'] },
  cardTypes: ['graph', 'concept'],
  statuses: ['extracted'],
  cards: [card('knowledge/_graph.md', { id: 'kb', type: 'graph' })],
  misnamed: [],
  ...overrides
})

const context = (graphs: readonly GraphEvidence[], held: readonly string[] = []): KnowledgeGraphContext => ({
  configurationKeys: [],
  rubric: { publication: undefined },
  graphs: () => graphs,
  held: () => held
})

const run = (
  family: typeof CARD | typeof GRAPH,
  code: string,
  graphs: readonly GraphEvidence[],
  held: readonly string[] = []
) => {
  const item = family.items.find((candidate) => candidate.code === code)
  if (!item || !('mechanical' in item) || !item.mechanical) throw new Error(`${code} has no mechanical aspect`)
  if ('verdict' in item) throw new Error(`${code} is mechanical and must not carry a verdict`)
  return item.mechanical.audit.run(context(graphs, held))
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
    [CARD, 'CARD-1'],
    [CARD, 'CARD-2'],
    [CARD, 'CARD-5'],
    [CARD, 'CARD-6']
  ] as const)
    expect(run(family, code, []).map(({ status }) => status)).toEqual(['NOT_APPLICABLE'])
})

// Negative fixtures: held scope is reported as held, not evaluated, and never as a clean or inapplicable result.
test('a graph criterion with held scope and no readable graph is not reported as not applicable', () => {
  for (const [family, code] of [
    [GRAPH, 'GRAPH-5'],
    [CARD, 'CARD-1'],
    [CARD, 'CARD-2'],
    [CARD, 'CARD-5'],
    [CARD, 'CARD-6']
  ] as const) {
    const outcomes = run(family, code, [], ['curated/vault'])
    expect(outcomes.map(({ status }) => status)).toEqual(['INFO'])
    expect(outcomes[0]?.subject).toBe('curated/vault')
    expect(outcomes[0]?.message).toContain('held, not evaluated')
  }
})

test('a wholly held repository reports every graph and card criterion as held, not evaluated', () => {
  for (const [family, code] of [
    [GRAPH, 'GRAPH-5'],
    [CARD, 'CARD-1'],
    [CARD, 'CARD-2'],
    [CARD, 'CARD-5'],
    [CARD, 'CARD-6']
  ] as const) {
    const outcomes = run(family, code, [], ['.'])
    expect(outcomes.map(({ status }) => status)).toEqual(['INFO'])
    expect(outcomes[0]?.message).toBe(
      'the whole repository is held, not evaluated: nothing in it was read, so this result does not cover it'
    )
  }
})

test('a clean graph beside held scope still reports the held folder as not evaluated', () => {
  const headings = SECTIONS
  const outcomes = run(GRAPH, 'GRAPH-5', [graph({ headings })], ['curated/vault'])
  expect(outcomes.map(({ status }) => status)).toEqual(['PASS', 'INFO'])
  expect(outcomes[1]?.message).toContain('not evaluated')
})

test('CARD-2 accepts SKOS, ki:, declared prefixes and listed predicates, and reports any other', () => {
  const cards = [
    card(
      'knowledge/alpha.md',
      {},
      {
        predicates: [
          { label: 'a', predicate: 'skos:broader' },
          { label: 'b', predicate: 'ki:part-of' },
          { label: 'c', predicate: 'dcterms:isPartOf' },
          { label: 'd', predicate: 'ex:listed' }
        ]
      }
    )
  ]
  expect(run(CARD, 'CARD-2', [graph({ cards })]).map(({ status }) => status)).toEqual(['PASS'])
  const invented = [
    card(
      'knowledge/beta.md',
      {},
      {
        predicates: [
          { label: 'x', predicate: 'prov:wasDerivedFrom' },
          { label: 'y', predicate: 'related' }
        ]
      }
    )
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
  const cards = [card('knowledge/alpha.md', {}, { fragmentLinks: ['./beta.md#part'] })]
  expect(run(CARD, 'CARD-6', [graph({ cards })])).toEqual([
    { status: 'VIOLATION', subject: 'knowledge/alpha.md', message: 'links into part of a card: `./beta.md#part`' }
  ])
})

test('CARD-1 passes cards with id, title, a declared type and a standard or declared status', () => {
  const cards = [
    card('knowledge/_graph.md', { id: 'kb', type: 'graph', status: 'proposal' }),
    card('knowledge/alpha.md'),
    card('knowledge/beta.md', { status: 'extracted' })
  ]
  expect(run(CARD, 'CARD-1', [graph({ cards })])).toEqual([
    {
      status: 'PASS',
      subject: 'knowledge/_graph.md',
      message: 'every card carries id, title, type and status, with a declared type and status (3 cards)'
    }
  ])
})

test('CARD-1 reports missing front matter, an undeclared type and an undeclared status', () => {
  const cards = [
    card('knowledge/_graph.md', { id: 'kb', type: 'graph' }),
    card('knowledge/alpha.md', { title: null, status: null }),
    card('knowledge/beta.md', { type: 'Action', status: 'draft' })
  ]
  expect(run(CARD, 'CARD-1', [graph({ cards })])).toEqual([
    { status: 'VIOLATION', subject: 'knowledge/alpha.md', message: 'front matter lacks `title`, `status`' },
    {
      status: 'VIOLATION',
      subject: 'knowledge/beta.md',
      message:
        'type `Action` is not a card type the root definition declares; status `draft` is neither proposal, future-concept nor agreed, nor a value the root definition declares'
    }
  ])
})

test('CARD-1 leaves the type unchecked where the root definition has no Card types section', () => {
  const cards = [card('knowledge/alpha.md', { type: 'anything' })]
  expect(run(CARD, 'CARD-1', [graph({ cardTypes: null, cards })]).map(({ status }) => status)).toEqual(['PASS'])
})

test('CARD-5 passes id-named, unique, readable ids', () => {
  const cards = [card('knowledge/_graph.md', { id: 'kb', type: 'graph' }), card('knowledge/sub/sub.alpha.md')]
  expect(run(CARD, 'CARD-5', [graph({ cards })])).toEqual([
    {
      status: 'PASS',
      subject: 'knowledge/_graph.md',
      message: 'every card file is named from its id, each id is unique in the graph and none is a UUID'
    }
  ])
})

test('CARD-5 reports an id that is not the file name, a UUID and a duplicate id', () => {
  const uuid = '0f8fad5b-d9cb-469f-a165-70867728950e'
  const cards = [
    card('knowledge/_graph.md', { id: 'kb', type: 'graph' }),
    card(`knowledge/${uuid}.md`),
    card('knowledge/one/alpha.md'),
    card('knowledge/two/alpha.md')
  ]
  const misnamed = [{ path: 'knowledge/actions/C001.md', id: 'action:C001' }]
  expect(run(CARD, 'CARD-5', [graph({ cards, misnamed })])).toEqual([
    {
      status: 'VIOLATION',
      subject: 'knowledge/actions/C001.md',
      message: 'front-matter id `action:C001` is not the file name `C001`, so the file is not a card'
    },
    {
      status: 'VIOLATION',
      subject: `knowledge/${uuid}.md`,
      message: `id \`${uuid}\` is a UUID, not a short readable id`
    },
    {
      status: 'VIOLATION',
      subject: 'knowledge/one/alpha.md',
      message: 'id `alpha` is not unique in the graph: knowledge/one/alpha.md, knowledge/two/alpha.md'
    }
  ])
})
