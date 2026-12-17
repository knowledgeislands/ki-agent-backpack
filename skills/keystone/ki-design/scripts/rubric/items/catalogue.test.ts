import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome } from '../../shared/rubric.ts'
import { createDesignSession, type DesignContext } from '../contexts/design.ts'
import { CATALOGUE_ITEMS } from './catalogue.ts'

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const repository = (files: Record<string, string | object>): string => {
  const root = tempDir('ki-design-catalogue-')
  roots.push(root)
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`)
  }
  return root
}

type Configuration = Record<string, unknown>
const STRICT: Configuration = { strict: true }

const session = (root: string, mode: 'audit' | 'conform' = 'audit', configuration: Configuration = {}) =>
  createDesignSession({ mode, repository: root, userHome: tmpdir(), configuration, packageScriptClaims: [] })

const context = (root: string, configuration: Configuration = {}): DesignContext =>
  session(root, 'audit', configuration).subjects[1]?.context() as DesignContext

const run = (code: string, root: string, configuration: Configuration = {}): AuditOutcome[] => {
  const item = CATALOGUE_ITEMS.find((candidate) => candidate.code === code)
  if (!item?.mechanical) throw new Error(`${code} is not mechanical`)
  return [...item.mechanical.audit.run(context(root, configuration))]
}

/** Runs DESIGN-7's conform action and returns the session's proposed writes. */
const conformWrites = (root: string, configuration: Configuration = {}) => {
  const designSession = session(root, 'conform', configuration)
  const conform = CATALOGUE_ITEMS[0]?.mechanical?.conform
  if (!conform) throw new Error('DESIGN-7 has a conform action')
  conform.run(designSession.subjects[1]?.context() as DesignContext)
  return designSession.proposal().writes
}

const statuses = (outcomes: readonly AuditOutcome[]) => outcomes.map((outcome) => outcome.status)

const entry = (id: string, extra: object = {}) => ({
  id,
  file: `${id}.png`,
  kind: 'board',
  standing: 'current',
  maker: 'actor:alder',
  benefits: ['owner/repo'],
  ...extra
})

const catalogue = (boards: object[], extra: object = {}) => ({
  'ki-document-type': 'design-catalogue',
  repo: 'owner/repo',
  pages: [{ id: 'main', boards }],
  ...extra
})

const conforming = () =>
  repository({
    'docs/design/_index.md': '# Design\n\nWhat stands: `alpha`.\n',
    'docs/design/_index.json': catalogue([entry('alpha'), entry('beta', { standing: 'superseded' })]),
    'docs/design/alpha.png': 'png',
    'docs/design/beta.png': 'png',
    'docs/design/notes.md': 'not a design file'
  })

test('every catalogue criterion is not applicable without docs/design/', () => {
  const root = repository({ 'README.md': '# Repo\n' })
  for (const item of CATALOGUE_ITEMS) {
    const outcomes = item.mechanical?.audit.run(context(root)) ?? []
    expect(statuses(outcomes)).toEqual(['NOT_APPLICABLE'])
    expect(outcomes[0]?.message).toBe('no `docs/design/` folder')
  }
})

test('a conforming design folder passes every catalogue criterion', () => {
  const root = conforming()
  for (const item of CATALOGUE_ITEMS)
    expect(statuses(item.mechanical?.audit.run(context(root, STRICT)) ?? [])).toEqual(['PASS'])
})

test('findings warn until the strict switch is on, and fail after it', () => {
  const root = repository({
    'docs/design/_index.md': '# Design\n',
    'docs/design/_index.json': catalogue([]),
    'docs/design/stray.png': 'png'
  })
  for (const item of CATALOGUE_ITEMS) {
    expect(item.mechanical?.level).toBe('FAIL')
    expect(item.mechanical?.overrideLevels).toEqual(['WARN'])
  }
  expect(run('DESIGN-8', root).map((outcome) => outcome.level)).toEqual(['WARN'])
  expect(run('DESIGN-8', root, { strict: false }).map((outcome) => outcome.level)).toEqual(['WARN'])
  expect(run('DESIGN-8', root, STRICT).map((outcome) => [outcome.status, outcome.level])).toEqual([
    ['VIOLATION', undefined]
  ])
})

test('a repository that passes is told conform turns the checks strict, and conform sets the switch', () => {
  const root = conforming()
  expect(run('DESIGN-7', root).map((outcome) => [outcome.status, outcome.message])).toEqual([
    [
      'INFO',
      'every design folder passes DESIGN-7 to DESIGN-11; conform sets `strict = true` under `[skills.ki-design]`, and they fail from then on'
    ]
  ])
  expect(CATALOGUE_ITEMS[0]?.mechanical).toMatchObject({ conformOn: ['INFO'] })
  expect(conformWrites(root)).toEqual([
    { path: '.ki.toml', content: '[skills.ki-design]\nstrict = true\n', create: true }
  ])

  writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nrepo_type = "project"\n')
  expect(conformWrites(root)).toEqual([
    { path: '.ki.toml', content: '[skills.ki-repo]\nrepo_type = "project"\n\n[skills.ki-design]\nstrict = true\n' }
  ])

  writeFileSync(join(root, '.ki.toml'), '[skills.ki-design]\n\n[skills.ki-repo]\nrepo_type = "project"\n')
  expect(conformWrites(root)).toEqual([
    { path: '.ki.toml', content: '[skills.ki-design]\nstrict = true\n\n[skills.ki-repo]\nrepo_type = "project"\n' }
  ])
})

test('conform leaves the switch alone while findings remain or the owner set it', () => {
  const unlisted = conforming()
  writeFileSync(join(unlisted, 'docs/design/stray.png'), 'png')
  expect(statuses(run('DESIGN-7', unlisted))).toEqual(['PASS'])
  expect(conformWrites(unlisted)).toEqual([])

  const root = conforming()
  expect(statuses(run('DESIGN-7', root, { strict: false }))).toEqual(['PASS'])
  expect(conformWrites(root, { strict: false })).toEqual([])
  expect(statuses(run('DESIGN-7', root, STRICT))).toEqual(['PASS'])
  expect(conformWrites(root, STRICT)).toEqual([])
})

test('a strict switch that is not a boolean fails', () => {
  expect(run('DESIGN-7', conforming(), { strict: 'yes' }).map((outcome) => [outcome.level, outcome.message])).toEqual([
    ['FAIL', '`strict` under `[skills.ki-design]` must be true or false']
  ])
})

test('DESIGN-7 reads only `_index.json`: an index under another name is no sidecar', () => {
  const root = repository({
    'docs/design/index.json': catalogue([]),
    'docs/design/studies/_index.json': catalogue([]),
    'docs/design/older/catalogue.json': catalogue([]),
    'docs/design/older/_index.md': '# Older\n'
  })
  const messages = run('DESIGN-7', root).map((outcome) => `${outcome.subject} ${outcome.message}`)
  expect(messages).toEqual([
    'docs/design/ has no `_index.json` sidecar; conform adds an empty one',
    'docs/design/ has no page; conform adds `_index.md`',
    'docs/design/studies/ has no page; conform adds `_index.md`'
  ])
})

test('DESIGN-7 conform adds missing sidecars and pages and never moves a file', () => {
  const root = repository({
    'docs/design/index.json': catalogue([]),
    'docs/design/studies/_index.json': catalogue([])
  })
  const writes = conformWrites(root)
  expect(writes.map((write) => [write.path, write.create])).toEqual([
    ['docs/design/_index.json', true],
    ['docs/design/_index.md', true],
    ['docs/design/studies/_index.md', true]
  ])
  expect(writes.find((write) => write.path === 'docs/design/studies/_index.md')?.content).toStartWith('# Studies\n')
  expect(readFileSync(join(root, 'docs/design/index.json'), 'utf8')).toContain('design-catalogue')
})

test('DESIGN-7 conform gives a bare docs/design/ an empty sidecar and its page', () => {
  const root = repository({ 'docs/design/cairn.design.md': '# Cairn\n' })
  expect(run('DESIGN-7', root).map((outcome) => outcome.message)).toEqual([
    'has no `_index.json` sidecar; conform adds an empty one',
    'has no page; conform adds `_index.md`'
  ])
  expect(conformWrites(root).map((write) => [write.path, write.create])).toEqual([
    ['docs/design/_index.json', true],
    ['docs/design/_index.md', true]
  ])
})

test('DESIGN-8 flags unlisted design files, missing paths and unreadable indexes', () => {
  const root = repository({
    'docs/design/_index.md': '# Design\n',
    'docs/design/_index.json': catalogue([entry('alpha', { previews: { dark: 'dark/alpha.png' } })], {
      includes: ['broken/_index.json']
    }),
    'docs/design/alpha.png': 'png',
    'docs/design/stray.svg': 'svg',
    'docs/design/wayfinder.design.md': '# Wayfinder\n',
    'docs/design/broken/_index.json': '{ not json',
    'docs/design/broken/_index.md': '# Broken\n',
    'docs/design/broken/lost.png': 'png'
  })
  const messages = run('DESIGN-8', root).map((outcome) => `${outcome.subject} ${outcome.message}`)
  expect(messages).toEqual([
    'docs/design/broken/_index.json is not valid JSON',
    'docs/design/ 2 design file(s) are not listed: stray.svg, wayfinder.design.md',
    'docs/design/broken/ 1 design file(s) are not listed: lost.png',
    'docs/design/_index.json lists `docs/design/dark/alpha.png`, which does not exist'
  ])
})

test('DESIGN-8 accepts a folder entry as listing every file beneath it', () => {
  const root = repository({
    'docs/design/_index.md': '# Design\n',
    'docs/design/_index.json': catalogue([entry('demos', { file: 'demos/', title: 'Generated demo boards' })]),
    'docs/design/demos/one/a.html': '<html></html>',
    'docs/design/demos/b.html': '<html></html>',
    'docs/design/other/c.html': '<html></html>'
  })
  const messages = run('DESIGN-8', root).map((outcome) => `${outcome.subject} ${outcome.message}`)
  expect(messages).toEqual(['docs/design/ 1 design file(s) are not listed: other/c.html'])
})

test('DESIGN-8 reads prose locations and store pointers as descriptions, not paths', () => {
  const root = repository({
    'docs/design/_index.md': '# Design\n',
    'docs/design/_index.json': catalogue([
      entry('pending', { file: undefined, source: 'a workstation, its local state folder: local only' }),
      entry('master', { file: undefined, source: { store: 'sources', path: 'identity/master.psd' } })
    ])
  })
  expect(statuses(run('DESIGN-8', root))).toEqual(['PASS'])
})

test('DESIGN-9 flags duplicate ids, missing required fields and unknown standings, and spares moved stubs', () => {
  const root = repository({
    'docs/design/_index.md': '# Design\n',
    'docs/design/_index.json': catalogue(
      [
        entry('alpha'),
        { id: 'alpha', file: 'alpha.png', kind: 'board', standing: 'current', maker: 'actor:x', benefits: [] },
        { id: 'gamma', file: 'gamma.png' },
        entry('delta', { standing: 'proposed' }),
        { id: 'moved', moved_to: 'other/repo:moved' },
        { title: 'no id' }
      ],
      {
        includes: [{ path: 'boards/index.json', defaults: { privacy: 'estate' } }],
        overlays: { legacy: { kind: 'board', standing: 'current', maker: 'actor:birch', benefits: [] } }
      }
    ),
    'docs/design/boards/index.json': { pages: [{ id: 'old', boards: [{ file: 'legacy.html' }] }] }
  })
  const messages = run('DESIGN-9', root).map((outcome) => `${outcome.subject} ${outcome.message}`)
  expect(messages).toEqual([
    'alpha id is used 2 times: docs/design/_index.json, docs/design/_index.json',
    'docs/design/_index.json 1 entry(ies) have neither id nor file',
    'docs/design/_index.json 2 entry(ies) lack required fields: gamma (kind, standing, maker, benefits), (no id) (kind, standing, maker, benefits)',
    'docs/design/_index.json 1 standing value(s) are not current, alternative, superseded, discounted, obsolete: delta (proposed)'
  ])
})

test('DESIGN-10 flags current designs missing from the page and page links with no entry', () => {
  const root = repository({
    'docs/design/_index.md': '# Design\n\n![Alpha](alpha.png) and [gamma](gamma.html) and [guide](../guides/x.md).\n',
    'docs/design/_index.json': catalogue([entry('alpha'), entry('beta'), entry('old', { standing: 'superseded' })])
  })
  const messages = run('DESIGN-10', root).map((outcome) => `${outcome.subject} ${outcome.message}`)
  expect(messages).toEqual([
    'docs/design/_index.md 1 current design(s) are not named on the page: beta',
    'docs/design/_index.md names design file(s) with no entry: docs/design/gamma.html'
  ])
})

test('DESIGN-11 flags unresolved overlays and relations, and malformed references', () => {
  const root = repository({
    'docs/design/_index.md': '# Design\n',
    'docs/design/_index.json': catalogue(
      [
        entry('alpha', {
          relations: {
            supersedes: ['beta', 'missing'],
            variant_of: 'owner/repo:gone',
            alternative_of: 'other/repo:far'
          }
        }),
        entry('beta', { relations: { superseded_by: 'bad:ref:form' }, benefits: ['not a repo'] })
      ],
      { overlays: { ghost: { standing: 'obsolete' } } }
    )
  })
  const messages = run('DESIGN-11', root).map((outcome) => `${outcome.subject} ${outcome.message}`)
  expect(messages).toEqual([
    'docs/design/_index.json overlays `ghost`, which no entry has',
    'docs/design/_index.json#alpha relation `missing` names no entry in this repository',
    'docs/design/_index.json#alpha relation `owner/repo:gone` names no entry in this repository',
    'docs/design/_index.json#beta relation `bad:ref:form` is not `<owner>/<repo>:<id>`',
    'docs/design/_index.json#beta benefit `not a repo` is not `<owner>/<repo>`'
  ])
})

test('a Knowledge Base keeps its design folder at docs/design/, and its sidecar never lists Pillar or graph-folder material', () => {
  const root = repository({
    'Pillars/Robots/Design/robot.png': 'png',
    'knowledge/cards/robot.svg': 'svg',
    'knowledge/_graph.md': '---\nid: g\ntype: graph\n---\n',
    'research/cards/robot.svg': 'svg',
    'research/_graph.md': '---\nid: r\ntype: graph\n---\n',
    'graph/cards/robot.svg': 'svg',
    'atlas/cards/robot.svg': 'svg',
    'atlas/_Graph.md': '---\nid: a\ntype: graph\n---\n',
    'Resources/_index.md': '# Resources\n',
    'docs/design/_index.md': '# Design\n\nWhat stands: `roadmap-board`.\n',
    'docs/design/_index.json': catalogue([
      entry('roadmap-board'),
      entry('robot', { file: '../../Pillars/Robots/Design/robot.png', standing: 'alternative' }),
      entry('card', { file: '../../knowledge/cards/robot.svg', standing: 'alternative' }),
      entry('research-card', { file: '../../research/cards/robot.svg', standing: 'alternative' }),
      // `graph/` carries no `_graph.md`, so it is plain and may be listed.
      entry('graph-card', { file: '../../graph/cards/robot.svg', standing: 'alternative' }),
      // `_Graph.md` is not `_graph.md`: the name is exact in case, so `atlas/` is plain too.
      entry('atlas-card', { file: '../../atlas/cards/robot.svg', standing: 'alternative' })
    ]),
    'docs/design/roadmap-board.png': 'png'
  })
  expect(statuses(run('DESIGN-7', root))).toEqual(['PASS'])
  expect(run('DESIGN-8', root).map((outcome) => `${outcome.subject} ${outcome.message}`)).toEqual([
    'docs/design/_index.json lists `Pillars/Robots/Design/robot.png`, Pillar material that stays with the knowledge it supports',
    'docs/design/_index.json lists `knowledge/cards/robot.svg`, knowledge graph material that stays with the knowledge it supports',
    'docs/design/_index.json lists `research/cards/robot.svg`, knowledge graph material that stays with the knowledge it supports'
  ])
})

test('a _graph.md at the root does not turn docs/design/ or its files into graph material', () => {
  const root = repository({
    '_graph.md': '---\nid: base\ntype: graph\n---\n',
    'docs/design/_index.md': '# Design\n\nWhat stands: `board`.\n',
    'docs/design/_index.json': catalogue([entry('board')]),
    'docs/design/board.png': 'png'
  })
  expect(statuses(run('DESIGN-8', root))).toEqual(['PASS'])
})

test('a README.md design folder page is the old form: it warns, is not read, and conform adds no page beside it', () => {
  const root = repository({
    'docs/design/README.md': '# Design\n\nWhat stands: `alpha`.\n',
    'docs/design/_index.json': catalogue([entry('alpha')]),
    'docs/design/alpha.png': 'png'
  })
  for (const configuration of [{}, STRICT])
    expect(run('DESIGN-7', root, configuration)).toEqual([
      {
        status: 'VIOLATION',
        level: 'WARN',
        subject: 'docs/design/README.md',
        message: 'is the old form of the folder page `docs/design/_index.md`; the one-time migration renames it'
      }
    ])
  expect(context(root).catalogue.pages.size).toBe(0)
  expect(statuses(run('DESIGN-10', root))).toEqual(['PASS'])
  expect(conformWrites(root)).toEqual([])
})
