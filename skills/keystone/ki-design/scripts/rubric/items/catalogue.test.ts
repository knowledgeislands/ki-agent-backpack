import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'
import { createDesignSession, type DesignContext } from '../contexts/design.ts'
import { CATALOGUE_ITEMS } from './catalogue.ts'

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const repository = (files: Record<string, string | object>): string => {
  const root = mkdtempSync(join(tmpdir(), 'ki-design-catalogue-'))
  roots.push(root)
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`)
  }
  return root
}

const session = (root: string, mode: 'audit' | 'conform' = 'audit') =>
  createDesignSession({ mode, repository: root, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] })

const context = (root: string): DesignContext => session(root).subjects[1]?.context() as DesignContext

const run = (code: string, root: string): AuditOutcome[] => {
  const item = CATALOGUE_ITEMS.find((candidate) => candidate.code === code)
  if (!item?.mechanical) throw new Error(`${code} is not mechanical`)
  return [...item.mechanical.audit.run(context(root))]
}

const statuses = (outcomes: readonly AuditOutcome[]) => outcomes.map((outcome) => outcome.status)

const entry = (id: string, extra: object = {}) => ({
  id,
  file: `${id}.png`,
  kind: 'board',
  standing: 'current',
  maker: 'actor:limner',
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
    expect(statuses(item.mechanical?.audit.run(context(root)) ?? [])).toEqual(['PASS'])
})

test('DESIGN-7 flags an earlier index name, a missing page and an earlier index beside a sidecar', () => {
  const root = repository({
    'docs/design/index.json': catalogue([]),
    'docs/design/studies/catalogue.json': catalogue([]),
    'docs/design/studies/_index.md': '# Studies\n',
    'docs/design/both/_index.json': catalogue([]),
    'docs/design/both/catalogue.json': catalogue([]),
    'docs/design/both/README.md': '# Both\n',
    'docs/design/plain/catalogue.json': '{"not": "a catalogue"}'
  })
  const messages = run('DESIGN-7', root).map((outcome) => `${outcome.subject} ${outcome.message}`)
  expect(messages).toEqual([
    'docs/design/ its index is `index.json`, the earlier name; conform renames it to `_index.json`',
    'docs/design/ has no page; conform adds `_index.md`',
    'docs/design/both/ keeps `catalogue.json` beside its `_index.json`; merge it into the sidecar by hand',
    'docs/design/studies/ its index is `catalogue.json`, the earlier name; conform renames it to `_index.json`'
  ])
})

test('DESIGN-7 conform renames earlier indexes, rewrites their includes and adds pages', () => {
  const root = repository({
    'docs/design/index.json': catalogue([], { includes: ['studies/catalogue.json', { path: 'boards/index.json' }] }),
    'docs/design/studies/catalogue.json': catalogue([]),
    'docs/design/boards/index.json': { pages: [] }
  })
  const designSession = session(root, 'conform')
  const designContext = designSession.subjects[1]?.context() as DesignContext
  const conform = CATALOGUE_ITEMS[0]?.mechanical?.conform
  if (!conform) throw new Error('DESIGN-7 has a conform action')
  conform.run(designContext)
  const proposal = designSession.proposal()
  expect(proposal.commands).toEqual([
    { program: 'mv', arguments: ['docs/design/index.json', 'docs/design/_index.json'] },
    { program: 'mv', arguments: ['docs/design/studies/catalogue.json', 'docs/design/studies/_index.json'] }
  ])
  const rewritten = proposal.writes.find((write) => write.path === 'docs/design/index.json')
  expect(JSON.parse(rewritten?.content ?? '{}').includes).toEqual([
    'studies/_index.json',
    { path: 'boards/index.json' }
  ])
  expect(proposal.writes.filter((write) => write.create).map((write) => write.path)).toEqual([
    'docs/design/_index.md',
    'docs/design/studies/_index.md'
  ])
  expect(proposal.writes.find((write) => write.path === 'docs/design/studies/_index.md')?.content).toStartWith(
    '# Studies\n'
  )
  expect(readFileSync(join(root, 'docs/design/index.json'), 'utf8')).toContain('studies/catalogue.json')
})

test('DESIGN-7 conform gives a bare docs/design/ an empty sidecar and its page', () => {
  const root = repository({ 'docs/design/cairn.design.md': '# Cairn\n' })
  expect(run('DESIGN-7', root).map((outcome) => outcome.message)).toEqual([
    'has no `_index.json` sidecar; conform adds an empty one',
    'has no page; conform adds `_index.md`'
  ])
  const designSession = session(root, 'conform')
  const designContext = designSession.subjects[1]?.context() as DesignContext
  designContext.conformCatalogue()
  expect(designSession.proposal().writes.map((write) => [write.path, write.create])).toEqual([
    ['docs/design/_index.json', true],
    ['docs/design/_index.md', true]
  ])
  expect(designSession.proposal().commands).toEqual([])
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

test('DESIGN-8 reads prose locations and store pointers as descriptions, not paths', () => {
  const root = repository({
    'docs/design/_index.md': '# Design\n',
    'docs/design/_index.json': catalogue([
      entry('pending', { file: undefined, source: 'sol, ~/.local/state/limner/: local only' }),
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
        overlays: { legacy: { kind: 'board', standing: 'current', maker: 'actor:quire', benefits: [] } }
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

test('a Knowledge Base keeps its design folder at docs/design/, and its sidecar never lists Pillar material', () => {
  const root = repository({
    'Pillars/Robots/Design/robot.png': 'png',
    'Resources/_index.md': '# Resources\n',
    'docs/design/_index.md': '# Design\n\nWhat stands: `roadmap-board`.\n',
    'docs/design/_index.json': catalogue([
      entry('roadmap-board'),
      entry('robot', { file: '../../Pillars/Robots/Design/robot.png', standing: 'alternative' })
    ]),
    'docs/design/roadmap-board.png': 'png'
  })
  expect(statuses(run('DESIGN-7', root))).toEqual(['PASS'])
  expect(run('DESIGN-8', root).map((outcome) => `${outcome.subject} ${outcome.message}`)).toEqual([
    'docs/design/_index.json lists `Pillars/Robots/Design/robot.png`, Pillar material that stays with the knowledge it supports'
  ])
})
