import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { createHousekeepingSession } from './housekeeping.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporaryDirectory = (): string => {
  const directory = tempDir('ki-work-housekeeping-')
  temporaryDirectories.push(directory)
  return directory
}

const options = (repository: string) => ({ mode: 'audit' as const, repository, userHome: tmpdir(), configuration: {} })

const outcomes = (repository: string) => {
  const session = createHousekeepingSession(options(repository))
  const subject = session.subjects.find((candidate) => candidate.families.includes('HOUSE'))
  if (!subject) throw new Error('ki-work housekeeping session did not expose the housekeeping subject')
  return subject.context().templates.outcomes
}

const template = (id = 'KI-HARNESS-HK-001') =>
  [
    '---',
    `ki-id: ${id}`,
    'title: Monthly maintenance',
    'ki-status: active',
    'ki-cadence: P1M',
    'ki-last-run: null',
    'ki-grace: P7D',
    'ki-spawn-policy: when-due',
    'ki-spawn-horizon: next',
    'ki-theme: platform-foundations',
    'ki-active-run: null',
    '---',
    '',
    '# Monthly maintenance',
    '',
    '## Goal',
    '',
    'Keep maintenance current.',
    '',
    '## Procedure',
    '',
    'Run the named maintenance check.',
    '',
    '## Successful-run evidence',
    '',
    'Record the completed check.',
    '',
    '## Obsolescence',
    '',
    'Remove this template when it is replaced.',
    ''
  ].join('\n')

test('accepts a valid non-KB housekeeping template', () => {
  const repository = temporaryDirectory()
  const root = join(repository, 'docs', 'housekeeping')
  mkdirSync(root, { recursive: true })
  writeFileSync(join(root, 'KI-HARNESS-HK-001-monthly-maintenance.md'), template())

  expect(outcomes(repository)).toEqual([
    {
      status: 'PASS',
      message: 'Housekeeping template has a complete lifecycle, identity, schedule, body, and linkage contract.',
      subject: 'docs/housekeeping/KI-HARNESS-HK-001-monthly-maintenance.md'
    }
  ])
})

test('accepts a housekeeping template whose repository code begins with a digit', () => {
  const repository = temporaryDirectory()
  const root = join(repository, 'docs', 'housekeeping')
  mkdirSync(root, { recursive: true })
  writeFileSync(join(root, '5GE-P2-HK-001-monthly-maintenance.md'), template('5GE-P2-HK-001'))

  expect(outcomes(repository)[0]?.status).toBe('PASS')
})

test('reports an invalid schedule without mutating the template', () => {
  const repository = temporaryDirectory()
  const root = join(repository, 'docs', 'housekeeping')
  mkdirSync(root, { recursive: true })
  writeFileSync(
    join(root, 'KI-HARNESS-HK-001-monthly-maintenance.md'),
    template().replace('cadence: P1M', 'cadence: weekly')
  )

  expect(outcomes(repository)).toEqual([
    {
      status: 'VIOLATION',
      message: expect.stringContaining('cadence must be a positive one-unit ISO-8601 duration'),
      subject: 'docs/housekeeping/KI-HARNESS-HK-001-monthly-maintenance.md'
    }
  ])
})

test('optional commit fields are validated while an unevidenced anchor is a schedule diagnostic', () => {
  const repository = temporaryDirectory()
  const root = join(repository, 'docs', 'housekeeping')
  mkdirSync(root, { recursive: true })
  const path = join(root, 'KI-HARNESS-HK-001-monthly-maintenance.md')
  const content = template().replace(
    'last-run: null',
    'last-run: 2026-09-01\nki-commit-threshold: 100\nki-last-run-ref: null'
  )
  writeFileSync(path, content)
  expect(outcomes(repository)[0]?.status).toBe('PASS')
  const session = createHousekeepingSession(options(repository))
  expect(session.subjects[0]?.context().templates.schedules).toContainEqual({
    status: 'VIOLATION',
    subject: 'docs/housekeeping/KI-HARNESS-HK-001-monthly-maintenance.md',
    message: expect.stringContaining('Change-volume evidence is unknown')
  })
  expect(session.proposal()).toEqual({ writes: [] })
  expect(readFileSync(path, 'utf8')).toBe(content)
  for (const fields of [
    'ki-commit-threshold: 0',
    'ki-commit-threshold: 1.5',
    'ki-commit-threshold: 9007199254740992',
    'ki-last-run-ref: HEAD',
    `ki-last-run-ref: ${'a'.repeat(40)}`
  ]) {
    writeFileSync(path, template().replace('last-run: null', `last-run: null\n${fields}`))
    expect(outcomes(repository)[0]?.status).toBe('VIOLATION')
  }
})

const activity = (status = 'active') =>
  [
    '---',
    'ki-note-type: admin/operations/activity',
    'ki-id: KI-BASE-HK-001',
    'title: Weekly review',
    `ki-status: ${status}`,
    'ki-realization: manual',
    'ki-author: Repository owner',
    'tags: [review, maintenance]',
    'ki-housekeeping:',
    '  cadence: P1W',
    '  last_run: null',
    '  last_run_ref: null',
    '  grace: P1D',
    '  spawn_policy: when-due',
    '  spawn_horizon: next',
    '  theme: platform-foundations',
    '  active_run: null',
    '---',
    template().split('\n---\n')[1]
  ].join('\n')

const kbRepository = (location = 'Admin/Operations/Activities') => {
  const repository = temporaryDirectory()
  const root = join(repository, location)
  mkdirSync(root, { recursive: true })
  writeFileSync(
    join(repository, '.ki.toml'),
    `[skills.ki-repo]\nrepo_type = "kb"\n[skills.ki-repo-kb]\nactivities_dir = "${location}"\n[skills.ki-work]\nadapter = "roadmap"\n`
  )
  writeFileSync(join(root, '_index.md'), '# Activities\n')
  return { repository, root }
}

test('reads the default Activities folder at admin/operations/activities/, or its old spelling where it stands', () => {
  for (const location of ['admin/operations/activities', 'Admin/Operations/Activities']) {
    const repository = temporaryDirectory()
    mkdirSync(join(repository, location), { recursive: true })
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo]\nrepo_type = "kb"\n[skills.ki-work]\nadapter = "roadmap"\n'
    )
    writeFileSync(join(repository, location, 'Weekly Review.md'), activity())
    expect(outcomes(repository)[0]?.subject).toBe(`${location}/Weekly Review.md`)
  }
})

test('uses a single recurring Activity with nested fields and ordinary KB metadata', () => {
  const { repository, root } = kbRepository()
  const path = join(root, 'Weekly Review.md')
  const content = activity()
  writeFileSync(path, content)
  expect(outcomes(repository)[0]?.subject).toBe('Admin/Operations/Activities/Weekly Review.md')
  expect(outcomes(repository)[0]?.status).toBe('PASS')
  const session = createHousekeepingSession({ ...options(repository), mode: 'conform' })
  expect(session.subjects[0]?.context().templates.schedules[0]?.message).toContain('spawn')
  expect(session.proposal()).toEqual({ writes: [] })
  expect(readFileSync(path, 'utf8')).toBe(content)
})

test('uses configured Activities placement and safely discovers nested recurring notes', () => {
  const { repository, root } = kbRepository('Admin/Operations/Review Activities')
  mkdirSync(join(root, 'Reviews'))
  writeFileSync(join(root, 'Reviews', 'Weekly.md'), activity())
  writeFileSync(
    join(root, 'Conversation.md'),
    '---\nki-status: active\nki-realization: conversational\n---\n# Conversation\n'
  )
  expect(outcomes(repository)).toHaveLength(1)
  expect(outcomes(repository)[0]).toMatchObject({
    status: 'PASS',
    subject: 'Admin/Operations/Review Activities/Reviews/Weekly.md'
  })
})

test('ordinary Activities do not acquire recurring-work obligations', () => {
  const { repository, root } = kbRepository()
  writeFileSync(
    join(root, 'Daily Report.md'),
    '---\nki-status: active\nki-realization: scheduled-task\nki-schedule-name: daily\n---\n# Report\n'
  )
  expect(outcomes(repository)[0]?.status).toBe('NOT_APPLICABLE')
  expect(createHousekeepingSession(options(repository)).subjects[0]?.context().templates.schedules).toEqual([])
})

test('retired Activities retain their evidence without becoming eligible and cannot hide active work', () => {
  const { repository, root } = kbRepository()
  const path = join(root, 'Weekly.md')
  writeFileSync(path, activity('retired'))
  expect(outcomes(repository)[0]?.status).toBe('PASS')
  expect(
    createHousekeepingSession(options(repository)).subjects[0]?.context().templates.schedules[0]?.message
  ).toContain('no run is eligible')
  writeFileSync(path, activity('retired').replace('active_run: null', 'active_run: KI-BASE-001'))
  expect(outcomes(repository)[0]?.message).toContain('retirement requires explicit disposition')
})

test('recurring Activity rejects malformed profiles, duplicate YAML keys, wrong field spellings and duplicate identities', () => {
  const { repository, root } = kbRepository()
  const path = join(root, 'Weekly.md')
  for (const content of [
    activity().replace('ki-housekeeping:\n', 'ki-housekeeping: true\n'),
    activity().replace('  cadence: P1W', '  cadence: P1W\n  cadence: P1D'),
    activity().replace('  last_run: null', '  last-run: null'),
    activity().replace('  active_run: null', '  active_run: []'),
    activity().replace('  cadence: P1W', '  cadence: [P1W]'),
    activity().replace('  last_run: null', '  last_run: 9999-12-31')
  ]) {
    writeFileSync(path, content)
    expect(outcomes(repository)[0]?.status).toBe('VIOLATION')
  }
  writeFileSync(path, activity())
  writeFileSync(join(root, 'Duplicate.md'), activity())
  expect(outcomes(repository).every((outcome) => outcome.message.includes('identity must be unique'))).toBe(true)
})

test('a recurring Activity whose fields stand in an old form warns once and is not read', () => {
  const { repository, root } = kbRepository()
  const path = join(root, 'Weekly.md')
  for (const [forward, old] of [
    ['ki-housekeeping:', 'housekeeping:'],
    ['ki-id:', 'id:'],
    ['ki-status:', 'status:']
  ] as const) {
    writeFileSync(path, activity().replace(forward, old))
    expect(outcomes(repository)).toEqual([
      {
        status: 'VIOLATION',
        level: 'WARN',
        message: `Activity fields stand in an old form, which the one-time migration renames: ${old.slice(0, -1)} for ${forward.slice(0, -1)}. The Activity is not read until then.`,
        subject: 'Admin/Operations/Activities/Weekly.md'
      }
    ])
    expect(createHousekeepingSession(options(repository)).subjects[0]?.context().templates.schedules).toEqual([])
  }
})

test('recurring Activity shares the roadmap reservation and remains read-only', () => {
  const { repository, root } = kbRepository()
  writeFileSync(join(root, 'Weekly.md'), activity().replace('active_run: null', 'active_run: KI-BASE-001'))
  const roadmap = join(repository, 'docs', 'roadmap', 'items')
  mkdirSync(roadmap, { recursive: true })
  writeFileSync(join(roadmap, '_index.md'), '# Items\n')
  writeFileSync(
    join(roadmap, 'KI-BASE-001-review.md'),
    '---\nki-id: KI-BASE-001\nki-status: draft\nki-housekeeping-template: KI-BASE-HK-001\nki-scheduled-for: 2026-09-28\n---\n'
  )
  expect(outcomes(repository)[0]?.status).toBe('PASS')
  const session = createHousekeepingSession(options(repository))
  expect(session.subjects[0]?.context().templates.schedules[0]?.message).toContain('Schedule action: blocked;')
  expect(session.proposal()).toEqual({ writes: [] })
})

test('a Streams/Housekeeping folder is an old position: warned on, never read, never moved', () => {
  const { repository, root } = kbRepository()
  writeFileSync(join(root, 'Weekly.md'), activity())
  const oldRoot = join(repository, 'Streams', 'Housekeeping')
  mkdirSync(oldRoot, { recursive: true })
  const path = join(oldRoot, 'Retained.md')
  writeFileSync(path, 'retained work')
  expect(outcomes(repository)).toContainEqual(
    expect.objectContaining({ status: 'VIOLATION', level: 'WARN', subject: 'Streams/Housekeeping' })
  )
  expect(outcomes(repository).filter((outcome) => outcome.status === 'VIOLATION')).toHaveLength(1)
  expect(
    createHousekeepingSession(options(repository)).subjects[0]?.context().templates.schedules[0]?.message
  ).toContain('Schedule action:')
  expect(readFileSync(path, 'utf8')).toBe('retained work')
})

test('run records are read only from docs/roadmap/items/ and only in ki- kebab form', () => {
  const { repository, root } = kbRepository()
  writeFileSync(join(root, 'Weekly.md'), activity().replace('active_run: null', 'active_run: KI-BASE-001'))
  const run =
    '---\nki-id: KI-BASE-001\nki-status: draft\nki-housekeeping-template: KI-BASE-HK-001\nki-scheduled-for: 2026-09-28\n---\n'
  for (const [folder, text] of [
    [join('Streams', 'Roadmap'), run],
    [join('docs', 'roadmap'), run],
    [join('docs', 'roadmap', 'items'), run.replace('ki-status: draft', 'status: draft')]
  ] as const) {
    mkdirSync(join(repository, folder), { recursive: true })
    writeFileSync(join(repository, folder, 'KI-BASE-001-review.md'), text)
  }
  expect(outcomes(repository)[0]?.message).toContain('active-run must resolve to exactly one linked roadmap record')
})

test('a Project template on old field forms warns once and is not read', () => {
  const repository = temporaryDirectory()
  const root = join(repository, 'docs', 'housekeeping')
  mkdirSync(root, { recursive: true })
  writeFileSync(
    join(root, 'KI-HARNESS-HK-001-monthly-maintenance.md'),
    template().replace('ki-cadence: P1M', 'cadence: weekly').replace('ki-grace: P7D', 'grace: P7D')
  )
  expect(outcomes(repository)).toEqual([
    {
      status: 'VIOLATION',
      level: 'WARN',
      message:
        'Template fields stand in an old form, not `ki-` kebab case, which the one-time migration renames: cadence, grace. The template is not read until then.',
      subject: 'docs/housekeeping/KI-HARNESS-HK-001-monthly-maintenance.md'
    }
  ])
})

test('housekeeping rejects escaped and symlinked collections and malformed configuration', () => {
  const repository = temporaryDirectory()
  const outside = temporaryDirectory()
  writeFileSync(join(outside, 'Weekly.md'), activity())
  symlinkSync(outside, join(repository, 'linked'))
  for (const location of ['../outside', outside, 'linked', 'linked/subdir']) {
    writeFileSync(
      join(repository, '.ki.toml'),
      `[skills.ki-repo]\nrepo_type = "kb"\n[skills.ki-repo-kb]\nactivities_dir = "${location}"\n`
    )
    expect(outcomes(repository)[0]?.status).toBe('VIOLATION')
  }
  writeFileSync(join(repository, '.ki.toml'), 'invalid [')
  expect(outcomes(repository)[0]?.message).toContain('malformed repository configuration')
})

test('rejects future successful-run dates through the hosted template contract without writes', () => {
  const repository = temporaryDirectory()
  const root = join(repository, 'docs', 'housekeeping')
  mkdirSync(root, { recursive: true })
  const path = join(root, 'KI-HARNESS-HK-001-monthly-maintenance.md')
  const content = template().replace('last-run: null', 'last-run: 9999-12-31')
  writeFileSync(path, content)
  expect(outcomes(repository)[0]).toMatchObject({
    status: 'VIOLATION',
    message: expect.stringContaining('after the evaluation date')
  })
  expect(readFileSync(path, 'utf8')).toBe(content)
})

test('rejects malformed template identity and missing required body sections', () => {
  const repository = temporaryDirectory()
  const root = join(repository, 'docs', 'housekeeping')
  mkdirSync(root, { recursive: true })
  writeFileSync(
    join(root, 'wrong-name.md'),
    template().replace('## Obsolescence\n\nRemove this template when it is replaced.\n', '')
  )

  expect(outcomes(repository)[0]).toMatchObject({
    status: 'VIOLATION',
    message: expect.stringContaining('filename must repeat the template id')
  })
  expect(outcomes(repository)[0]?.message).toContain("requires a non-empty 'Obsolescence' body section")
})

test('rejects unsafe entries and duplicate or stale active-run linkage', () => {
  const repository = temporaryDirectory()
  const housekeeping = join(repository, 'docs', 'housekeeping')
  const roadmap = join(repository, 'docs', 'roadmap', 'items')
  mkdirSync(housekeeping, { recursive: true })
  mkdirSync(roadmap, { recursive: true })
  const active = template().replace('active-run: null', 'active-run: KI-HARNESS-123')
  writeFileSync(join(housekeeping, 'KI-HARNESS-HK-001-monthly-maintenance.md'), active)
  writeFileSync(
    join(housekeeping, 'KI-HARNESS-HK-002-monthly-maintenance.md'),
    active.replace('KI-HARNESS-HK-001', 'KI-HARNESS-HK-002')
  )
  mkdirSync(join(housekeeping, 'unsafe.md'))
  writeFileSync(
    join(roadmap, 'KI-HARNESS-123-stale-run.md'),
    [
      '---',
      'ki-id: KI-HARNESS-123',
      'ki-status: done',
      'ki-housekeeping-template: KI-HARNESS-HK-001',
      'ki-scheduled-for: 2026-08-12',
      '---'
    ].join('\n')
  )

  const results = outcomes(repository)
  expect(results).toContainEqual({
    status: 'VIOLATION',
    message: 'Housekeeping template root contains an unsafe or unexpected entry.',
    subject: 'docs/housekeeping/unsafe.md'
  })
  expect(results.find((outcome) => outcome.subject?.endsWith('HK-001-monthly-maintenance.md'))?.message).toContain(
    'active-run must reference an unfinished lifecycle record'
  )
  expect(results.find((outcome) => outcome.subject?.endsWith('HK-002-monthly-maintenance.md'))?.message).toContain(
    'active-run cannot be linked by more than one housekeeping template'
  )
})

test('a retired spawn horizon or legacy initiative is a migration notice, while invalid classification fails', () => {
  const repository = temporaryDirectory()
  const root = join(repository, 'docs', 'housekeeping')
  mkdirSync(root, { recursive: true })
  const path = join(root, 'KI-HARNESS-HK-001-monthly-maintenance.md')
  writeFileSync(
    path,
    template()
      .replace('spawn-horizon: next', 'spawn-horizon: parked')
      .replace('theme: platform-foundations', 'initiative: platform-foundations')
  )
  const legacy = outcomes(repository)
  expect(legacy.filter((outcome) => outcome.status === 'VIOLATION')).toEqual([])
  expect(legacy.map((outcome) => outcome.message)).toEqual(
    expect.arrayContaining([
      "Migration: spawn-horizon 'parked' is retired; spawn at now, next, soon or future.",
      'Migration: initiative is the thread-model name for the optional theme; rename it theme.'
    ])
  )
  writeFileSync(
    path,
    template().replace(
      'theme: platform-foundations',
      'theme: Platform\nki-component: skills\nki-purpose: fun\nki-kind: build'
    )
  )
  expect(outcomes(repository)).toContainEqual(
    expect.objectContaining({
      status: 'VIOLATION',
      message:
        'Housekeeping template is invalid: theme must be a lowercase kebab-case slug; purpose must be one canonical value; kind must be one canonical value.'
    })
  )
})
