import { describe, expect, test } from 'bun:test'
import { createKiShapeContext } from '../contexts/contexts.ts'
import { skillMentions } from '../contexts/dependencies.ts'
import { KI_SHAPE } from './ki-shape.ts'

const referenceVocabulary = KI_SHAPE.items.find(({ code }) => code === 'KI-SHAPE-6')

if (!referenceVocabulary?.mechanical) throw new Error('KI-SHAPE-6 mechanical check missing')

describe('KI-SHAPE-6', () => {
  test('checks only top-level Markdown reference names', () => {
    const findings = referenceVocabulary.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          referencePaths: [
            'radar.toml',
            'standard-model-radar.md',
            'standard-formats-change.md',
            'migration-roles.md',
            'notes.md'
          ]
        }
      })
    )

    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      status: 'VIOLATION',
      subject: 'references/notes.md'
    })
  })

  test('warns on a dated report, which is not a reference kind', () => {
    const findings = referenceVocabulary.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          referencePaths: ['standard-mcp-shared-code.md', 'report-20260924-mcp-shared-code-inventory.md']
        }
      })
    )

    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      status: 'VIOLATION',
      level: 'WARN',
      subject: 'references/report-20260924-mcp-shared-code-inventory.md'
    })
  })

  test('rejects the retired plural standards- reference name', () => {
    const findings = referenceVocabulary.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          referencePaths: ['standards-model-radar.md']
        }
      })
    )

    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      status: 'VIOLATION',
      subject: 'references/standards-model-radar.md'
    })
  })

  test('allows non-Markdown reference artifacts', () => {
    const findings = referenceVocabulary.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          referencePaths: ['radar.toml']
        }
      })
    )

    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({ status: 'PASS' })
  })

  test('admits a graph root and cards named by their ids in knowledge/, in subgraph folders', () => {
    const findings = referenceVocabulary.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          kiKind: 'knowledge',
          referencePaths: ['sources.md', 'naming-proposal.md', 'notes.md'],
          knowledgePaths: ['_graph.md', 'industry/industry.session.md', 'specs/mcp/spec.mcp.md', 'stray.md'],
          knowledgeIds: {
            '_graph.md': 'agentic-systems',
            'industry/industry.session.md': 'industry.session',
            'specs/mcp/spec.mcp.md': 'spec.mcp',
            'stray.md': 'other'
          }
        }
      })
    )

    expect(findings).toHaveLength(2)
    expect(findings?.[0]).toMatchObject({ status: 'VIOLATION', subject: 'references/notes.md' })
    expect(findings?.[1]).toMatchObject({ status: 'VIOLATION', subject: 'knowledge/stray.md' })
  })

  test('points a graph card left in references/ to knowledge/', () => {
    const findings = referenceVocabulary.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          kiKind: 'knowledge',
          referencePaths: ['_graph.md', 'industry.session.md', 'sources.md'],
          knowledgePaths: ['_graph.md'],
          knowledgeIds: { '_graph.md': 'agentic-systems' }
        }
      })
    )

    expect(findings).toHaveLength(2)
    for (const finding of findings ?? [])
      expect(finding).toMatchObject({
        status: 'VIOLATION',
        message: expect.stringContaining('belongs in `knowledge/`')
      })
  })

  test('requires a knowledge skill to hold its graph', () => {
    const findings = referenceVocabulary.mechanical?.audit.run(
      createKiShapeContext({
        skill: { knowledgeIslandsSkill: true, kiKind: 'knowledge', referencePaths: ['sources.md'] }
      })
    )

    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({ status: 'VIOLATION' })
  })

  test('requires knowledge/ to be opened by its root definition', () => {
    const findings = referenceVocabulary.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          kiKind: 'governance',
          referencePaths: ['sources.md'],
          knowledgePaths: ['card.md'],
          knowledgeIds: { 'card.md': 'card' }
        }
      })
    )

    expect(findings).toHaveLength(1)
    expect(findings?.[0]).toMatchObject({
      status: 'VIOLATION',
      message: expect.stringContaining('knowledge/_graph.md')
    })
  })
})

const kind = KI_SHAPE.items.find(({ code }) => code === 'KI-SHAPE-3')
const applicability = KI_SHAPE.items.find(({ code }) => code === 'KI-SHAPE-19')

if (!kind?.mechanical) throw new Error('KI-SHAPE-3 mechanical check missing')
if (!applicability?.mechanical) throw new Error('KI-SHAPE-19 mechanical check missing')

describe('the knowledge kind', () => {
  test('KI-SHAPE-3 accepts governance, process and knowledge and nothing else', () => {
    const status = (kiKind: string) =>
      kind.mechanical?.audit.run(
        createKiShapeContext({ skill: { knowledgeIslandsSkill: true, kiKindPresent: true, kiKind } })
      )[0]?.status
    expect(['governance', 'process', 'knowledge', 'reference'].map(status)).toEqual([
      'PASS',
      'PASS',
      'PASS',
      'VIOLATION'
    ])
  })

  test('KI-SHAPE-19 requires a knowledge skill to be invocation-only', () => {
    const run = (value: string) =>
      applicability.mechanical?.audit.run(
        createKiShapeContext({
          skill: {
            name: 'ki-terms',
            knowledgeIslandsSkill: true,
            kiKind: 'knowledge',
            applicabilityPresent: true,
            applicability: value
          }
        })
      )
    expect(run('invocation-only')?.[0]).toMatchObject({ status: 'PASS' })
    expect(run('declaration-only')?.[0]).toMatchObject({
      status: 'VIOLATION',
      message: 'every knowledge skill must declare `ki-applicability: invocation-only`'
    })
  })
})

const dependencyResolution = KI_SHAPE.items.find(({ code }) => code === 'KI-SHAPE-20')
const bodyReferences = KI_SHAPE.items.find(({ code }) => code === 'KI-SHAPE-21')

if (!dependencyResolution?.mechanical) throw new Error('KI-SHAPE-20 mechanical check missing')
if (!bodyReferences?.mechanical) throw new Error('KI-SHAPE-21 mechanical check missing')

const graph = [
  { name: 'ki-a', dependsOn: ['ki-b'], optionalDependsOn: [] },
  { name: 'ki-b', dependsOn: [], optionalDependsOn: ['ki-c'] },
  { name: 'ki-c', dependsOn: [], optionalDependsOn: [] }
]

describe('KI-SHAPE-20', () => {
  test('passes when declarations resolve to siblings without a cycle', () => {
    const findings = dependencyResolution.mechanical?.audit.run(
      createKiShapeContext({
        skill: { name: 'ki-a', dependsOn: '[ki-b]', optionalDependsOn: '', dependencyGraph: graph }
      })
    )
    expect(findings).toEqual([{ status: 'PASS', message: expect.stringContaining('acyclic') }])
  })

  test('is not applicable without sibling evidence', () => {
    const findings = dependencyResolution.mechanical?.audit.run(
      createKiShapeContext({ skill: { name: 'ki-a', dependsOn: '[ki-b]' } })
    )
    expect(findings?.[0]).toMatchObject({ status: 'NOT_APPLICABLE' })
  })

  test('rejects an unknown, self-referential or doubly declared name', () => {
    const findings = dependencyResolution.mechanical?.audit.run(
      createKiShapeContext({
        skill: { name: 'ki-a', dependsOn: '[ki-zzz]', optionalDependsOn: '', dependencyGraph: graph }
      })
    )
    expect(findings).toEqual([{ status: 'VIOLATION', message: expect.stringContaining('`ki-zzz`') }])

    const self = dependencyResolution.mechanical?.audit.run(
      createKiShapeContext({ skill: { name: 'ki-a', dependsOn: '[ki-a]', dependencyGraph: graph } })
    )
    expect(self?.[0]).toMatchObject({ status: 'VIOLATION', message: expect.stringContaining('itself') })

    const both = dependencyResolution.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          name: 'ki-a',
          dependsOn: '[ki-b]',
          optionalDependsOnPresent: true,
          optionalDependsOn: '[ki-b]',
          dependencyGraph: graph
        }
      })
    )
    expect(both?.[0]).toMatchObject({ status: 'VIOLATION', message: expect.stringContaining('both') })
  })

  test('rejects a malformed optional list', () => {
    const findings = dependencyResolution.mechanical?.audit.run(
      createKiShapeContext({
        skill: { name: 'ki-a', dependsOn: '[]', optionalDependsOnPresent: true, optionalDependsOn: 'ki-b' }
      })
    )
    expect(findings?.[0]).toMatchObject({ status: 'VIOLATION', message: expect.stringContaining('flow list') })
  })

  test('reports a cycle across hard and optional edges', () => {
    const cyclic = [...graph.slice(0, 2), { name: 'ki-c', dependsOn: ['ki-a'], optionalDependsOn: [] }]
    const findings = dependencyResolution.mechanical?.audit.run(
      createKiShapeContext({ skill: { name: 'ki-a', dependsOn: '[ki-b]', dependencyGraph: cyclic } })
    )
    expect(findings).toEqual([
      { status: 'VIOLATION', message: 'dependency declarations form a cycle: `ki-a` → `ki-b` → `ki-c` → `ki-a`' }
    ])
  })
})

describe('KI-SHAPE-21', () => {
  test('passes when mentions resolve and reliance is declared', () => {
    const findings = bodyReferences.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          name: 'ki-a',
          dependsOn: '[ki-b]',
          sourceBackpackName: 'ki-agent-backpack',
          dependencyGraph: graph,
          skillMentions: [
            { name: 'ki-b', line: 3, reliance: true },
            { name: 'ki-c', line: 4, reliance: false },
            { name: 'ki-a', line: 5, reliance: true },
            { name: 'ki-agent-backpack', line: 6, reliance: true }
          ]
        }
      })
    )
    expect(findings).toEqual([{ status: 'PASS', message: expect.stringContaining('declared') }])
  })

  test('flags an unresolved name once and an undeclared reliance once', () => {
    const findings = bodyReferences.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          name: 'ki-a',
          dependsOn: '[]',
          dependencyGraph: graph,
          skillMentions: [
            { name: 'ki-coordination', line: 2, reliance: false },
            { name: 'ki-coordination', line: 9, reliance: true },
            { name: 'ki-c', line: 7, reliance: true },
            { name: 'ki-c', line: 8, reliance: true }
          ]
        }
      })
    )
    expect(findings).toEqual([
      { status: 'VIOLATION', message: 'line 2 references `ki-coordination`, which is not a skill in this collection' },
      {
        status: 'VIOLATION',
        message: 'line 7 relies on `ki-c` without declaring it in ki-depends-on or ki-optional-depends-on'
      }
    ])
  })

  test('passes a KI-theme SVG export form name but still flags an unknown skill name', () => {
    const run = (body: string) =>
      bodyReferences.mechanical?.audit.run(
        createKiShapeContext({
          skill: { name: 'ki-a', dependsOn: '[ki-b]', dependencyGraph: graph, skillMentions: skillMentions(body) }
        })
      )
    const forms = 'It exports the `dual`, `light`, `dark`, `ki` and `ki-dark` SVG forms; `ki-night` is an alias.'
    expect(run(forms)).toEqual([{ status: 'PASS', message: expect.stringContaining('declared') }])
    expect(run(`${forms}\nRoute layout questions to \`ki-darkroom\`.`)).toEqual([
      { status: 'VIOLATION', message: 'line 2 references `ki-darkroom`, which is not a skill in this collection' }
    ])
  })
})

const guildMembership = KI_SHAPE.items.find(({ code }) => code === 'KI-SHAPE-22')

if (!guildMembership?.mechanical) throw new Error('KI-SHAPE-22 mechanical check missing')

describe('KI-SHAPE-22', () => {
  const run = (skill: Parameters<typeof createKiShapeContext>[0]['skill']) =>
    (guildMembership.mechanical?.audit.run(createKiShapeContext({ skill })) ?? []).map(({ status, message }) => [
      status,
      message
    ])

  test('passes a member and a lead that declare their guilds', () => {
    expect(run({ knowledgeIslandsSkill: true, name: 'ki-git', guildPresent: true, guild: 'repository' })).toEqual([
      ['PASS', 'guild membership is declared']
    ])
    expect(
      run({
        knowledgeIslandsSkill: true,
        name: 'ki-repo',
        guildPresent: true,
        guild: 'keystone',
        leadsPresent: true,
        leads: 'repository'
      })
    ).toEqual([['PASS', 'guild membership is declared']])
  })

  test('requires the guild key on every canonical skill, never on ki-self', () => {
    expect(run({ knowledgeIslandsSkill: true, name: 'ki-git' })).toEqual([
      ['VIOLATION', 'missing required `ki-guild:` metadata']
    ])
    expect(run({ knowledgeIslandsSkill: true, name: 'ki-self' })[0]?.[0]).toBe('NOT_APPLICABLE')
    expect(run({ knowledgeIslandsSkill: false, name: 'other' })[0]?.[0]).toBe('NOT_APPLICABLE')
  })

  test('keeps every lead in Keystone and Keystone led by ki-keystone alone', () => {
    expect(
      run({
        knowledgeIslandsSkill: true,
        name: 'ki-work',
        guildPresent: true,
        guild: 'work',
        leadsPresent: true,
        leads: 'work'
      })
    ).toEqual([['VIOLATION', 'a lead skill is a member of Keystone and declares `ki-guild: keystone`']])
    expect(
      run({
        knowledgeIslandsSkill: true,
        name: 'ki-repo',
        guildPresent: true,
        guild: 'keystone',
        leadsPresent: true,
        leads: 'keystone'
      })
    ).toEqual([['VIOLATION', 'only `ki-keystone` leads Keystone']])
    expect(run({ knowledgeIslandsSkill: true, name: 'ki-keystone', guildPresent: true, guild: 'keystone' })).toEqual([
      ['VIOLATION', '`ki-keystone` must declare `ki-leads: keystone`']
    ])
    expect(run({ knowledgeIslandsSkill: true, name: 'ki-git', guildPresent: true, guild: 'Repository' })).toEqual([
      ['VIOLATION', '`ki-guild:` must be one kebab-case guild name']
    ])
  })
})

const graphCards = KI_SHAPE.items.find(({ code }) => code === 'KI-SHAPE-23')
const nextLinks = KI_SHAPE.items.find(({ code }) => code === 'KI-SHAPE-24')

if (!graphCards?.mechanical) throw new Error('KI-SHAPE-23 mechanical check missing')
if (!nextLinks?.mechanical) throw new Error('KI-SHAPE-24 mechanical check missing')

const card = (
  type: string | null,
  status: string | null,
  next: string[] | null = null,
  brokenLinks: string[] = []
) => ({
  type,
  status,
  next,
  brokenLinks
})

describe('KI-SHAPE-23, a knowledge graph’s cards', () => {
  const graph = (
    cards: Record<string, ReturnType<typeof card>>,
    ids: Record<string, string>,
    types = ['graph', 'term']
  ) =>
    graphCards.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          kiKind: 'knowledge',
          knowledgePaths: Object.keys(cards),
          knowledgeIds: ids,
          knowledgeCards: cards,
          knowledgeCardTypes: types
        }
      })
    )

  test('passes a well-formed graph', () => {
    const findings = graph(
      { '_graph.md': card('graph', 'agreed'), 'industry/industry.model.md': card('term', 'proposal') },
      { '_graph.md': 'g', 'industry/industry.model.md': 'industry.model' }
    )
    expect(findings).toEqual([{ status: 'PASS', message: expect.any(String) }])
  })

  test('checks the root, each card’s id, type and status, and its links', () => {
    const findings = graph(
      {
        '_graph.md': card('term', 'agreed'),
        'a.md': card('concept', 'draft', null, ['../missing.md']),
        'b.md': card(null, null)
      },
      { '_graph.md': 'g', 'a.md': 'other' }
    )
    const messages = (findings ?? []).map(({ message }) => message)
    expect(findings?.every(({ status }) => status === 'VIOLATION')).toBe(true)
    expect(messages).toEqual([
      'the root definition is a card of type `graph`',
      "the card's id `other` differs from its file name",
      "the card's type `concept` is not one its root definition declares",
      "the card's status `draft` is not `proposal`, `future-concept` or `agreed`",
      'the link to `../missing.md` resolves to no file',
      'the card has no front-matter `id`',
      'the card has no front-matter `type`',
      'the card has no front-matter `status`'
    ])
  })

  test('does not apply without a graph', () => {
    const findings = graphCards.mechanical?.audit.run(
      createKiShapeContext({ skill: { knowledgeIslandsSkill: true, kiKind: 'governance' } })
    )
    expect(findings?.[0]?.status).toBe('NOT_APPLICABLE')
  })
})

describe('KI-SHAPE-24, the Next link', () => {
  const run = (cards: Record<string, ReturnType<typeof card>>) =>
    nextLinks.mechanical?.audit.run(
      createKiShapeContext({
        skill: {
          knowledgeIslandsSkill: true,
          kiKind: 'knowledge',
          knowledgePaths: ['_graph.md', ...Object.keys(cards)],
          knowledgeCards: { '_graph.md': card('graph', 'agreed'), ...cards }
        }
      })
    )

  test('exempts the last card of a chain', () => {
    const findings = run({
      'a.md': card('term', 'agreed', ['b.md']),
      'b.md': card('term', 'agreed', ['c.md']),
      'c.md': card('term', 'agreed', [])
    })
    expect(findings).toEqual([{ status: 'PASS', message: expect.any(String) }])
  })

  test('warns on a Next section that links nothing and ends no chain', () => {
    const findings = run({
      'a.md': card('term', 'agreed', ['b.md']),
      'b.md': card('term', 'agreed', []),
      'stray.md': card('term', 'agreed', [])
    })
    expect(findings).toEqual([{ status: 'VIOLATION', message: expect.any(String), subject: 'knowledge/stray.md' }])
    expect(nextLinks.mechanical?.level).toBe('WARN')
  })

  test('does not apply to a graph read in no order', () => {
    expect(run({ 'a.md': card('term', 'agreed') })?.[0]?.status).toBe('NOT_APPLICABLE')
  })
})
