import { afterEach, expect, setSystemTime, test } from 'bun:test'
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricContextOptions } from '../../shared/rubric.ts'
import { ACT } from '../items/activities.ts'
import { createActivitiesSession } from './activities.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporaryDirectory = (prefix: string): string => {
  const directory = tempDir(prefix)
  temporaryDirectories.push(directory)
  return directory
}

const options = (
  repository: string,
  mode: 'audit' | 'conform',
  configuration: Readonly<Record<string, unknown>> = {}
): RubricContextOptions => ({
  mode,
  repository,
  userHome: tmpdir(),
  configuration
})

const activityBase = (): string => {
  const repository = temporaryDirectory('ki-repo-kb-activities-')
  const activities = join(repository, 'admin', 'operations', 'activities')
  mkdirSync(activities, { recursive: true })
  writeFileSync(
    join(activities, 'Morning Briefing.md'),
    [
      '---',
      'ki-status: active',
      'ki-realization: scheduled-task',
      'ki-schedule-name: Morning Briefing',
      'ki-author: Test',
      '---',
      '# Morning Briefing',
      ''
    ].join('\n')
  )
  return repository
}

const activityContext = (session: ReturnType<typeof createActivitiesSession>) => {
  const subject = session.subjects[0]
  if (!subject) throw new Error('ki-repo-kb-activities session did not expose its repository subject')
  return subject.context().activities
}

const indexItem = () => {
  const item = ACT.items.find((candidate) => candidate.code === 'ACT-S-1')
  if (!item?.mechanical) throw new Error('ACT-S-1 mechanical item is missing')
  return item.mechanical
}

test('recurring-work lifecycle is required only for opted-in Activities', () => {
  const repository = activityBase()
  const path = join(repository, 'admin', 'operations', 'activities', 'Morning Briefing.md')
  const criterion = ACT.items.find((item) => item.code === 'ACT-R-5')?.mechanical
  if (!criterion) throw new Error('Missing recurring-work criterion')
  const audit = () => criterion.audit.run(activityContext(createActivitiesSession(options(repository, 'audit'))))
  expect(audit()[0]?.status).toBe('NOT_APPLICABLE')
  const original = readFileSync(path, 'utf8')
  writeFileSync(path, original.replace('ki-status: active', 'ki-status: active\nki-housekeeping:\n  cadence: P1W'))
  expect(audit()[0]?.status).toBe('VIOLATION')
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-work-recurring]\n')
  expect(audit()[0]?.status).toBe('PASS')
  writeFileSync(path, original.replace('ki-status: active', 'ki-status: active\nhousekeeping:\n  cadence: P1W'))
  expect(audit()).toEqual([
    {
      status: 'VIOLATION',
      level: 'WARN',
      message: '`housekeeping` is the old form of `ki-housekeeping`; the one-time migration renames it',
      subject: 'admin/operations/activities/Morning Briefing.md'
    }
  ])
})

test('an Activity field in its old form warns once and is never read', () => {
  const repository = activityBase()
  const path = join(repository, 'admin', 'operations', 'activities', 'Morning Briefing.md')
  writeFileSync(path, readFileSync(path, 'utf8').replace('ki-status: active', 'status: active'))
  const context = activityContext(createActivitiesSession(options(repository, 'audit')))
  const run = (code: string) => ACT.items.find((item) => item.code === code)?.mechanical?.audit.run(context)
  expect(run('ACT-F-1')).toEqual([
    {
      status: 'VIOLATION',
      message: '`status` is the old form of `ki-status`; the one-time migration renames it',
      subject: 'admin/operations/activities/Morning Briefing.md'
    }
  ])
  expect(run('ACT-F-5')?.[0]?.status).toBe('NOT_APPLICABLE')
})

test("an Activity's home is regular work or its Project, and a legacy initiative warns", () => {
  const repository = activityBase()
  const path = join(repository, 'admin', 'operations', 'activities', 'Morning Briefing.md')
  const original = readFileSync(path, 'utf8')
  const criterion = ACT.items.find((item) => item.code === 'ACT-F-5')?.mechanical
  if (!criterion) throw new Error('Missing activity home criterion')
  const audit = (fields: string) => {
    writeFileSync(path, original.replace('ki-status: active', `ki-status: active\n${fields}`))
    const [outcome] = criterion.audit.run(activityContext(createActivitiesSession(options(repository, 'audit'))))
    return { status: outcome?.status, message: outcome?.message }
  }
  expect(audit('ki-author-note: none')).toEqual({ status: 'PASS', message: "home is the territory's regular work" })
  expect(audit('ki-theme: model\nki-project: ways-of-working')).toEqual({
    status: 'PASS',
    message: "home is Project 'ways-of-working', theme 'model'"
  })
  expect(audit('ki-initiative: platform-foundations').message).toStartWith('legacy: ')
  expect(audit('ki-housekeeping:\n  initiative: platform-foundations').status).toBe('VIOLATION')
  expect(audit('ki-theme: model\nki-housekeeping:\n  theme: foundations').message).toBe(
    "theme 'model' disagrees with the housekeeping profile's 'foundations'"
  )
  expect(audit('ki-project: Ways of working').status).toBe('VIOLATION')
  expect(audit('theme: model')).toEqual({
    status: 'VIOLATION',
    message: '`theme` is the old form of `ki-theme`; the one-time migration renames it'
  })
})

test('audit is read-only and returns one stable prepared context', () => {
  const repository = activityBase()
  const session = createActivitiesSession(options(repository, 'audit'))
  const subject = session.subjects[0]
  const context = activityContext(session)

  expect(subject?.context()).toBe(subject?.context())
  expect(context.ensureIndex).toBeUndefined()
  expect(indexItem().audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(session.proposal()).toEqual({ writes: [] })
  expect(existsSync(join(repository, 'admin', 'operations', 'activities', '_index.md'))).toBe(false)
})

test('the index item stages one idempotent create behind the session proposal', () => {
  const repository = activityBase()
  const session = createActivitiesSession(options(repository, 'conform'))
  const context = activityContext(session)

  indexItem().conform?.run(context)
  indexItem().conform?.run(context)

  expect(session.proposal()).toEqual({
    writes: [
      {
        path: 'admin/operations/activities/_index.md',
        content: '# Activities\n\n- [Morning Briefing](<Morning Briefing.md>)\n',
        create: true
      }
    ]
  })
  expect(existsSync(join(repository, 'admin', 'operations', 'activities', '_index.md'))).toBe(false)
})

test('an old same-name Activities.md warns, is not read as a note, and gains no folder page beside it', () => {
  const repository = activityBase()
  writeFileSync(
    join(repository, 'admin', 'operations', 'activities', 'Activities.md'),
    '# Activities\n\n- [[Morning Briefing]]\n'
  )
  const session = createActivitiesSession(options(repository, 'conform'))
  const context = activityContext(session)

  expect(context.notes.map((note) => note.indexLink)).toEqual(['Morning Briefing.md'])
  expect(indexItem().audit.run(context)).toEqual([
    {
      status: 'VIOLATION',
      message:
        'admin/operations/activities/Activities.md is the old form of the folder page admin/operations/activities/_index.md; the one-time migration renames it',
      subject: 'admin/operations/activities/Activities.md'
    }
  ])
  indexItem().conform?.run(context)
  expect(session.proposal()).toEqual({ writes: [] })
})

test('a configured collection path produces one bounded index proposal', () => {
  const repository = temporaryDirectory('ki-repo-kb-activities-alias-')
  const activities = join(repository, 'Operations', 'Activity Register')
  mkdirSync(activities, { recursive: true })
  writeFileSync(join(activities, 'Manual Review.md'), '# Manual Review\n')
  const session = createActivitiesSession(
    options(repository, 'conform', { activities_dir: 'Operations/Activity Register' })
  )

  indexItem().conform?.run(activityContext(session))

  expect(session.proposal().writes.map((write) => write.path)).toEqual(['Operations/Activity Register/_index.md'])
})

test('an index symlink is neither followed nor proposed for replacement', () => {
  const repository = activityBase()
  const outside = join(temporaryDirectory('ki-repo-kb-activities-outside-'), 'outside.md')
  writeFileSync(outside, 'outside\n')
  symlinkSync(outside, join(repository, 'admin', 'operations', 'activities', '_index.md'))
  const session = createActivitiesSession(options(repository, 'conform'))

  indexItem().conform?.run(activityContext(session))

  expect(session.proposal()).toEqual({ writes: [] })
  expect(readFileSync(outside, 'utf8')).toBe('outside\n')
})

test('prose and code lookalikes do not satisfy index-link coverage', () => {
  const repository = activityBase()
  const activities = join(repository, 'admin', 'operations', 'activities')
  writeFileSync(
    join(activities, '_index.md'),
    '# Activities\n\nMorning Briefing.md is adopted.\n\n```md\n- [Morning Briefing](<Morning Briefing.md>)\n```\n'
  )
  const session = createActivitiesSession(options(repository, 'audit'))

  expect(indexItem().audit.run(activityContext(session))[0]).toMatchObject({ status: 'VIOLATION' })
})

test('Obsidian wikilinks satisfy index coverage without a conform write', () => {
  const repository = activityBase()
  const activities = join(repository, 'admin', 'operations', 'activities')
  writeFileSync(join(activities, '_index.md'), '# Activities\n\n- [[Morning Briefing]]\n')
  const session = createActivitiesSession(options(repository, 'conform'))
  const context = activityContext(session)

  expect(indexItem().audit.run(context)[0]).toMatchObject({ status: 'PASS' })
  indexItem().conform?.run(context)
  expect(session.proposal()).toEqual({ writes: [] })
})

test('aliased Obsidian wikilinks satisfy index coverage', () => {
  const repository = activityBase()
  const activities = join(repository, 'admin', 'operations', 'activities')
  writeFileSync(join(activities, '_index.md'), '# Activities\n\n- [[Morning Briefing|Daily briefing]]\n')
  const session = createActivitiesSession(options(repository, 'audit'))

  expect(indexItem().audit.run(activityContext(session))[0]).toMatchObject({ status: 'PASS' })
})

test('Obsidian wikilinks inside fenced code do not satisfy index coverage', () => {
  const repository = activityBase()
  const activities = join(repository, 'admin', 'operations', 'activities')
  writeFileSync(join(activities, '_index.md'), '# Activities\n\n```md\n- [[Morning Briefing]]\n```\n')
  const session = createActivitiesSession(options(repository, 'audit'))

  expect(indexItem().audit.run(activityContext(session))[0]).toMatchObject({ status: 'VIOLATION' })
})

test('malformed YAML frontmatter fails rather than appearing as an unstructured note', () => {
  const repository = activityBase()
  const activities = join(repository, 'admin', 'operations', 'activities')
  writeFileSync(join(activities, 'Morning Briefing.md'), '---\nki-status: [active\n---\n# Morning Briefing\n')
  const context = activityContext(createActivitiesSession(options(repository, 'audit')))
  const status = ACT.items.find((item) => item.code === 'ACT-F-1')?.mechanical?.audit.run(context)

  expect(status?.[0]).toMatchObject({ status: 'VIOLATION', message: expect.stringContaining('malformed') })
})

test('a configured collection cannot traverse an intermediate symlink', () => {
  const repository = temporaryDirectory('ki-repo-kb-activities-root-')
  const outside = temporaryDirectory('ki-repo-kb-activities-linked-')
  mkdirSync(join(outside, 'Activities'), { recursive: true })
  writeFileSync(join(outside, 'Activities', 'Escaped.md'), '# Escaped\n')
  symlinkSync(outside, join(repository, 'linked'))
  const session = createActivitiesSession(options(repository, 'conform', { activities_dir: 'linked/Activities' }))

  indexItem().conform?.run(activityContext(session))

  expect(session.proposal()).toEqual({ writes: [] })
  expect(existsSync(join(outside, 'Activities', '_index.md'))).toBe(false)
})

test('encoded spaces cover the Activity index without decoding reserved escapes or literal percent signs', () => {
  const repository = activityBase()
  const directory = join(repository, 'admin', 'operations', 'activities')
  writeFileSync(join(directory, 'Literal%23.md'), '# Literal escape\n')
  writeFileSync(join(directory, '100%.md'), '# Literal percent\n')
  writeFileSync(
    join(directory, '_index.md'),
    '# Activities\n\n- [Morning](Morning%20Briefing.md)\n- [Literal](Literal%23.md)\n- [Percent](100%.md)\n'
  )
  expect(indexItem().audit.run(activityContext(createActivitiesSession(options(repository, 'audit'))))[0]?.status).toBe(
    'PASS'
  )
})

test('legacy initiative fields warn before the cutover day and fail from it', () => {
  const repository = activityBase()
  const path = join(repository, 'admin', 'operations', 'activities', 'Morning Briefing.md')
  const original = readFileSync(path, 'utf8')
  writeFileSync(path, original.replace('ki-status: active', 'ki-status: active\nki-initiative: model'))
  const criterion = ACT.items.find((item) => item.code === 'ACT-F-5')?.mechanical
  if (!criterion) throw new Error('Missing activity home criterion')
  try {
    for (const [date, level] of [
      ['2026-11-06', 'WARN'],
      ['2026-11-07', 'FAIL'],
      ['2026-11-08', 'FAIL']
    ]) {
      setSystemTime(new Date(`${date}T00:00:00Z`))
      const outcomes = criterion.audit.run(activityContext(createActivitiesSession(options(repository, 'audit'))))
      expect(outcomes[0]).toMatchObject({ status: 'VIOLATION', level })
    }
  } finally {
    setSystemTime()
  }
})

test('the backpack key resolves skills, and harness is read as its old name with a warning', () => {
  const repository = activityBase()
  const backpack = temporaryDirectory('ki-repo-kb-activities-backpack-')
  mkdirSync(join(backpack, 'skills', 'ki-briefing'), { recursive: true })
  writeFileSync(join(backpack, 'skills', 'ki-briefing', 'SKILL.md'), '# ki-briefing\n')
  writeFileSync(
    join(repository, 'admin', 'operations', 'activities', 'Briefing Command.md'),
    [
      '---',
      'ki-status: active',
      'ki-realization: slash-command',
      'ki-skill: ki-briefing',
      '---',
      '# Briefing Command',
      ''
    ].join('\n')
  )
  const item = (code: string) => {
    const criterion = ACT.items.find((candidate) => candidate.code === code)?.mechanical
    if (!criterion) throw new Error(`Missing ${code}`)
    return criterion
  }
  const run = (code: string, configuration: Readonly<Record<string, unknown>>) =>
    item(code).audit.run(activityContext(createActivitiesSession(options(repository, 'audit', configuration))))

  expect(run('ACT-R-2', { backpack }).map((finding) => finding.status)).toEqual(['PASS'])
  expect(run('ACT-S-3', { backpack }).map((finding) => finding.status)).toEqual(['PASS'])

  expect(run('ACT-R-2', { harness: backpack }).map((finding) => finding.status)).toEqual(['PASS'])
  const legacy = run('ACT-S-3', { harness: backpack })
  expect(legacy.map((finding) => finding.status)).toEqual(['VIOLATION'])
  expect(legacy[0]?.message).toContain('rename it to backpack')

  expect(run('ACT-S-3', { backpack, harness: backpack })[0]?.message).toContain('remove harness')
  expect(run('ACT-S-3', { backpack, other: 'x' }).map((finding) => finding.status)).toEqual(['PASS'])
})

test('an Activity note inside a held tn folder is never read as an Activity', () => {
  const repository = activityBase()
  const held = join(repository, 'admin', 'operations', 'activities', 'tn')
  mkdirSync(held, { recursive: true })
  writeFileSync(join(held, 'Held.md'), '---\nki-status: active\n---\n# Held\n')
  const notes = activityContext(createActivitiesSession(options(repository, 'audit'))).notes
  expect(notes.map(({ indexLink }) => indexLink)).toEqual(['Morning Briefing.md'])
})
