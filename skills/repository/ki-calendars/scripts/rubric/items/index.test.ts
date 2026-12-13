import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome, RubricFamily } from '../../shared/rubric.ts'
import { type CalendarsContext, createCalendarsSession, inspectCalendars } from '../contexts/calendars.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const REGISTRY = `{
  // The programme's dates, in JSON5.
  programme: [
    { id: 'kick-off', title: 'Kick-off', description: 'Opening meeting', start: '2027-01-11', kind: 'meeting',
      status: 'confirmed', sources: [{ source: 'plan' }], time: '10:00', duration: 60, url: 'https://example.org/a' },
    { id: 'report-due', title: 'Report due', start: '2027-03', kind: 'deadline', status: 'target',
      sources: [{ source: 'plan' }] },
  ],
  family: [
    { id: 'renewal', title: 'Renewal', start: '2027-02-01', kind: 'deadline', status: 'confirmed',
      sources: [{ source: 'notes' }] },
  ],
}
`

const NOTE = `---
item_id: lease
title: Flat lease
due_on: '2027-04-30'
review_at: '2027-04-01T09:30'
---

The lease runs to the end of April.
`

const configuration = (): Record<string, unknown> => ({
  time_zone: 'Europe/London',
  uid_domain: 'dates.example.org',
  sets: [
    {
      id: 'programme',
      title: 'Programme',
      description: 'Programme dates',
      code: 'PRG',
      colour: 1,
      availability: 'free',
      audience: 'public',
      source: 'dates'
    },
    {
      id: 'family',
      title: 'Family',
      description: 'Family dates',
      code: 'FAM',
      colour: 2,
      availability: 'free',
      audience: 'private',
      source: 'dates'
    },
    {
      id: 'home',
      title: 'Home',
      description: 'Home dates',
      code: 'HOM',
      colour: 3,
      availability: 'busy',
      audience: 'public',
      group: 'Household',
      source: 'notes'
    }
  ],
  sources: [
    { id: 'dates', shape: 'registry', path: 'calendars/dates.json5' },
    {
      id: 'notes',
      shape: 'frontmatter',
      path: 'Items',
      fields: [
        { field: 'due_on', key: 'due', kind: 'deadline', status: 'confirmed', label: 'due' },
        { field: 'review_at', key: 'review', kind: 'review', status: 'planned' }
      ]
    }
  ],
  targets: [{ id: 'site', visibility: 'public', output: 'site/_data/calendars.json', sets: ['programme', 'home'] }]
})

const fixture = (): string => {
  const repository = tempDir('ki-calendars-')
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, 'calendars'), { recursive: true })
  mkdirSync(join(repository, 'Items', 'Home'), { recursive: true })
  writeFileSync(join(repository, 'calendars', 'dates.json5'), REGISTRY)
  writeFileSync(join(repository, 'Items', 'Home', 'Flat lease.md'), NOTE)
  writeFileSync(join(repository, 'Items', 'Undated.md'), '---\ntitle: Undated\n---\n\nNo dates here, 01632 960 123.\n')
  writeFileSync(join(repository, 'Items', 'Plain.md'), 'No frontmatter at all.\n')
  return repository
}

/** Write each target's regeneration, as CONFORM would. */
const conform = (repository: string, config: Record<string, unknown> = configuration()): void => {
  const { targets } = inspectCalendars(repository, config)
  for (const { target, build } of targets)
    if (build.ok) {
      mkdirSync(join(repository, target.output, '..'), { recursive: true })
      writeFileSync(join(repository, target.output), build.content)
    }
}

const run = (repository: string, config: Record<string, unknown> = configuration()) => {
  const session = createCalendarsSession({
    mode: 'conform',
    repository,
    userHome: tmpdir(),
    configuration: config,
    packageScriptClaims: []
  })
  const context = session.subjects[1]?.context() as CalendarsContext
  const outcomes = new Map<string, readonly AuditOutcome[]>()
  for (const family of catalogue.families as readonly RubricFamily<CalendarsContext, CalendarsContext>[])
    for (const item of family.items)
      if (item.mechanical && family.code !== 'RUBRIC')
        outcomes.set(item.code, item.mechanical.audit.run(family.selectContext(context)))
  return {
    context,
    session,
    outcomes: (code: string) => outcomes.get(code) ?? [],
    statuses: (code: string) => outcomes.get(code)?.map((outcome) => outcome.status)
  }
}

const handoff = (repository: string) => JSON.parse(readFileSync(join(repository, 'site/_data/calendars.json'), 'utf8'))

test('the catalogue declares its families and criteria in order', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-calendars')
  expect(catalogue.families.map((family) => family.code)).toEqual(['CONFIG', 'CAL', 'RUBRIC'])
  const codes = catalogue.families.flatMap((family) => (family.items as readonly { code: string }[]).map((i) => i.code))
  expect(codes).toEqual(['CONFIG-1', 'CAL-1', 'CAL-2', 'CAL-3', 'CAL-4', 'CAL-5', 'CAL-J1', 'CAL-J2', 'RUBRIC-1'])
})

test('a conforming repository passes every mechanical criterion and proposes nothing', () => {
  const repository = fixture()
  conform(repository)
  const { statuses, session, context } = run(repository)
  expect(statuses('CONFIG-1')).toEqual(['PASS'])
  expect(statuses('CAL-1')).toEqual(['PASS', 'PASS'])
  expect(statuses('CAL-2')).toEqual(['PASS'])
  expect(statuses('CAL-3')).toEqual(['PASS'])
  expect(statuses('CAL-4')).toEqual(['PASS'])
  expect(statuses('CAL-5')).toEqual(['PASS'])
  context.conformHandoffs()
  expect(session.proposal()).toEqual({ writes: [] })
})

test('the hand-off is plain Stoa calendar data, projected to the target’s fields', () => {
  const repository = fixture()
  conform(repository)
  const set = handoff(repository)
  expect(set.timeZone).toBe('Europe/London')
  expect(set.uidDomain).toBeUndefined()
  expect(set.calendars.map((calendar: { id: string }) => calendar.id)).toEqual(['programme', 'home'])
  const [programme, home] = set.calendars
  expect(programme).toMatchObject({ code: 'PRG', colour: 1, availability: 'free', title: 'Programme' })
  expect(home.group).toBe('Household')
  // The default fields keep the date's shape and drop the link; a missing description is written empty.
  expect(programme.entries[0]).toEqual({
    id: 'kick-off',
    title: 'Kick-off',
    description: 'Opening meeting',
    start: '2027-01-11',
    kind: 'meeting',
    status: 'confirmed',
    sources: [{ source: 'plan' }],
    time: '10:00',
    duration: 60
  })
  expect(programme.entries[1].description).toBe('')
  // Frontmatter dates: one entry per declared field, the time split off, the note named by title, never by path.
  expect(home.entries).toEqual([
    {
      id: 'lease-due',
      title: 'Flat lease: due',
      description: '',
      start: '2027-04-30',
      kind: 'deadline',
      status: 'confirmed',
      sources: [{ source: 'notes', at: 'Flat lease' }]
    },
    {
      id: 'lease-review',
      title: 'Flat lease',
      description: '',
      start: '2027-04-01',
      time: '09:30',
      kind: 'review',
      status: 'planned',
      sources: [{ source: 'notes', at: 'Flat lease' }]
    }
  ])
  expect(JSON.stringify(set)).not.toContain('Items/')
  // The private set shares the public set's registry, and none of its entries reach the hand-off.
  expect(JSON.stringify(set)).not.toContain('renewal')
})

test('a missing or stale hand-off fails CAL-3 and conform proposes its regeneration', () => {
  const repository = fixture()
  const missing = run(repository)
  expect(missing.statuses('CAL-3')).toEqual(['VIOLATION'])
  missing.context.conformHandoffs()
  expect(missing.session.proposal().writes).toEqual([
    expect.objectContaining({ path: 'site/_data/calendars.json', create: true })
  ])
  conform(repository)
  writeFileSync(join(repository, 'Items', 'Home', 'Flat lease.md'), NOTE.replace('2027-04-30', '2027-05-31'))
  const stale = run(repository)
  expect(stale.statuses('CAL-3')).toEqual(['VIOLATION'])
  stale.context.conformHandoffs()
  const [write] = stale.session.proposal().writes
  expect(write?.create).toBeUndefined()
  expect(write?.content).toContain('2027-05-31')
})

test('a failed or partial read builds nothing, so no empty calendar is ever written', () => {
  const cases: [string, (repository: string) => void][] = [
    ['missing registry', (r) => rmSync(join(r, 'calendars', 'dates.json5'))],
    ['unparseable registry', (r) => writeFileSync(join(r, 'calendars', 'dates.json5'), '{ programme: [')],
    ['registry without the set', (r) => writeFileSync(join(r, 'calendars', 'dates.json5'), '{ programme: [] }')],
    [
      'registry set not a list',
      (r) => writeFileSync(join(r, 'calendars', 'dates.json5'), '{ programme: {}, family: [] }')
    ],
    ['missing folder', (r) => rmSync(join(r, 'Items'), { recursive: true })],
    [
      'dated note without an id',
      (r) => writeFileSync(join(r, 'Items', 'Home', 'Flat lease.md'), NOTE.replace('item_id: lease\n', ''))
    ],
    ['broken frontmatter', (r) => writeFileSync(join(r, 'Items', 'Broken.md'), '---\ndue_on: [unclosed\n---\n')],
    ['unclosed frontmatter', (r) => writeFileSync(join(r, 'Items', 'Open.md'), "---\ndue_on: '2027-01-01'\n")],
    [
      'unquoted date',
      (r) => writeFileSync(join(r, 'Items', 'Home', 'Flat lease.md'), NOTE.replace("'2027-04-30'", '20270430'))
    ]
  ]
  for (const [name, damage] of cases) {
    const repository = fixture()
    conform(repository)
    damage(repository)
    const { statuses, session, context } = run(repository)
    expect({ name, cal1: statuses('CAL-1')?.includes('VIOLATION') }).toEqual({ name, cal1: true })
    expect({ name, cal3: statuses('CAL-3') }).toEqual({ name, cal3: ['NOT_APPLICABLE'] })
    context.conformHandoffs()
    expect({ name, writes: session.proposal().writes }).toEqual({ name, writes: [] })
  }
})

test('a private set is refused on every target, public or private, and nothing is built for it', () => {
  const repository = fixture()
  for (const visibility of ['public', 'private']) {
    const config = configuration()
    config.targets = [{ id: 'site', visibility, output: 'site/_data/calendars.json', sets: ['programme', 'family'] }]
    const { statuses, outcomes, session, context } = run(repository, config)
    expect(statuses('CAL-2')).toEqual(['VIOLATION'])
    expect(outcomes('CAL-2')[0]?.message).toContain('`family`')
    expect(statuses('CAL-3')).toEqual(['NOT_APPLICABLE'])
    context.conformHandoffs()
    expect(session.proposal().writes).toEqual([])
  }
})

test('a field off the target’s allowlist fails CAL-4, and allowing it lets it through', () => {
  const repository = fixture()
  conform(repository)
  const path = join(repository, 'site/_data/calendars.json')
  const set = handoff(repository)
  set.calendars[0].entries[0].url = 'https://example.org/a'
  writeFileSync(path, `${JSON.stringify(set, null, 2)}\n`)
  const breach = run(repository)
  expect(breach.statuses('CAL-4')).toEqual(['VIOLATION'])
  expect(breach.outcomes('CAL-4')[0]?.message).toContain('programme/kick-off.url')
  expect(breach.statuses('CAL-3')).toEqual(['VIOLATION'])
  const config = configuration()
  ;(config.targets as Record<string, unknown>[])[0] = {
    ...(config.targets as Record<string, unknown>[])[0],
    fields: ['end', 'time', 'duration', 'availability', 'url']
  }
  conform(repository, config)
  const allowed = run(repository, config)
  expect(allowed.statuses('CAL-4')).toEqual(['PASS'])
  expect(handoff(repository).calendars[0].entries[0].url).toBe('https://example.org/a')
  writeFileSync(path, '[]\n')
  expect(run(repository, config).statuses('CAL-4')).toEqual(['VIOLATION'])
})

test('contact details in a public hand-off warn; a private target is not checked', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, 'calendars', 'dates.json5'),
    REGISTRY.replace("'Opening meeting'", "'Ring +44 20 7946 0000 or write to someone@example.org'")
  )
  const config = configuration()
  ;(config.targets as Record<string, unknown>[])[0] = {
    ...(config.targets as Record<string, unknown>[])[0],
    fields: []
  }
  conform(repository, config)
  const found = run(repository, config)
  expect(found.statuses('CAL-5')).toEqual(['VIOLATION'])
  expect(found.outcomes('CAL-5')[0]?.message).toContain('email address and telephone number')
  const hidden = configuration()
  hidden.targets = [{ id: 'site', visibility: 'private', output: 'site/_data/calendars.json', sets: ['programme'] }]
  expect(run(repository, hidden).statuses('CAL-5')).toEqual([])
})

test('the declaration is checked for its own shape only', () => {
  const repository = fixture()
  expect(run(repository, {}).statuses('CONFIG-1')).toEqual(['VIOLATION'])
  const broken = (change: (config: Record<string, unknown>) => void): string[] => {
    const config = configuration()
    change(config)
    return run(repository, config)
      .outcomes('CONFIG-1')
      .map((outcome) => outcome.message)
  }
  const sets = (config: Record<string, unknown>) => config.sets as Record<string, unknown>[]
  const sources = (config: Record<string, unknown>) => config.sources as Record<string, unknown>[]
  const targets = (config: Record<string, unknown>) => config.targets as Record<string, unknown>[]
  expect(broken((c) => delete c.time_zone)).toEqual(['[skills.ki-calendars]: `time_zone` is missing'])
  expect(broken((c) => (c.extra = 1))).toEqual(['[skills.ki-calendars]: unknown key `extra`'])
  expect(broken((c) => (sets(c)[0] = { ...sets(c)[0], audience: 'friends' }))).toEqual([
    'sets[0]: `audience` must be `public` or `private`'
  ])
  expect(broken((c) => (sets(c)[0] = { ...sets(c)[0], source: 'nowhere' }))).toEqual([
    'set `programme`: source `nowhere` is not declared'
  ])
  expect(broken((c) => (sets(c)[2] = { ...sets(c)[2], id: 'programme' }))).toEqual([
    'sets: id `programme` is declared twice',
    'target `site`: set `home` is not declared'
  ])
  expect(broken((c) => (sources(c)[0] = { ...sources(c)[0], path: '../outside.json5' }))).toEqual([
    'sources[0]: `path` must be a relative path inside the repository'
  ])
  expect(broken((c) => (sets(c)[1] = { ...sets(c)[1], source: 'notes' }))).toEqual([
    'source `notes`: a frontmatter source serves one set, so each date has one home'
  ])
  // A folder inside another's would hand a private set's notes to a public one.
  expect(
    broken((c) => {
      sources(c).push({ ...sources(c)[1], id: 'inner', path: './Items/Home' })
      sets(c)[1] = { ...sets(c)[1], source: 'inner' }
    })
  ).toEqual(['sources `notes` and `inner`: frontmatter folders overlap, so a note would have two homes'])
  expect(broken((c) => (targets(c)[0] = { ...targets(c)[0], output: 'site/calendars.ics' }))).toEqual([
    'targets[0]: `output` must be a `.json` file'
  ])
  expect(broken((c) => (targets(c)[0] = { ...targets(c)[0], fields: ['parent'] }))[0]).toContain(
    'targets[0]: `fields` must list optional entry fields'
  )
  expect(broken((c) => (targets(c)[0] = { ...targets(c)[0], sets: ['absent'] }))).toEqual([
    'target `site`: set `absent` is not declared'
  ])
  // Stoa's rules are not the declaration's: an out-of-range colour or a long code passes here, for validateSet.
  expect(broken((c) => (sets(c)[0] = { ...sets(c)[0], colour: 42, code: 'TOOLONG' }))).toEqual([
    'the declaration is well formed'
  ])
})
