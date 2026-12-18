import { afterEach, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import {
  isEnforcingTerritoryRepository,
  loadProjectRegistry,
  loadTerritoryRegistry,
  parseRegistryReference
} from './project-registry.ts'
import { oldFormMessage } from './record-fields.ts'
import { createRoadmapDraft } from './roadmap-drafts.ts'
import {
  IDEAS_LIST,
  ISSUE_LEDGER,
  inspectRoadmap,
  issueLedger,
  ledgerAllocation,
  rootRoadmap
} from './roadmap-evidence.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporary = (prefix: string): string => {
  const directory = tempDir(prefix)
  temporaryDirectories.push(directory)
  return directory
}

const EXECUTION = `## Pull

### Approach

Deliver the slice behind the current interface.

### Acceptance

\`bun test\` passes.

### Dependencies

None.

### Open questions

None.

### Repositories

This repository.

### Package

\`work/ki/ki.pilot\`.

`

const BASE = 'a'.repeat(40)

const createRepository = (frontmatter: string, body: string, config = 'components = ["checker"]\n'): string => {
  const repository = temporary('ki-work-roadmap-model-')
  mkdirSync(join(repository, 'docs', 'roadmap', 'items'), { recursive: true })
  writeFileSync(join(repository, 'docs', 'roadmap', 'items', '_index.md'), '# Roadmap records\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    `[skills.ki-repo]\nrepo_code = "TEST"\n\n[skills.ki-work-roadmap]\n${config}`
  )
  writeFileSync(
    join(repository, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md'),
    `---\nki-id: TEST-001\ntitle: Deliver the slice\n${/^ki-size:/m.test(frontmatter) ? '' : 'ki-size: m\n'}${/^ki-assignee:/m.test(frontmatter) ? '' : 'ki-assignee: owner\n'}${frontmatter}\nki-blocks: []\nki-blocked-by: []\nki-created-at: 2026-10-07T12:00:00Z\nki-updated-at: 2026-10-07T12:00:00Z\n---\n\n## Goal\n\nDeliver the slice.\n\n## Context\n\nThe slice is needed.\n\n## Boundary\n\nOnly the slice.\n\n${body}## Discussion\n\nNone.\n`
  )
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(1))
  writeFileSync(join(repository, 'ROADMAP.md'), rootRoadmap())
  return repository
}

const failures = (repository: string) => inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')
// The Project rollout warning has its own test; the others read the remaining warnings.
const warnings = (repository: string) =>
  inspectRoadmap(repository)
    .filter((finding) => finding.level === 'WARN' && !finding.msg.startsWith('project rollout:'))
    .map((finding) => finding.msg)

test('a triage record carries no horizon, baseline or delivery sections', () => {
  expect(failures(createRepository('ki-status: triage\nki-baseline-ref: null', ''))).toEqual([])
  expect(failures(createRepository('ki-status: triage\nki-horizon: next\nki-baseline-ref: null', ''))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'a triage record carries no horizon' })
  )
})

test('a triage record may hold only as a dated roadmap checkpoint, waiting-for with a review date', () => {
  const held = (hold: string) =>
    failures(createRepository(`ki-status: triage\nki-horizon: hold\nki-hold:\n${hold}\nki-baseline-ref: null`, ''))
  expect(held('  reason: waiting-for\n  condition: the trial ends on 18 December\n  review: 2026-12-18')).toEqual([])
  const message =
    'a held triage record is a dated roadmap checkpoint: hold it waiting-for with a review date, or drop its horizon'
  expect(held('  reason: waiting-for\n  condition: the trial ends')).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: message })
  )
  expect(held('  reason: pre-empted\n  condition: other work first\n  review: 2026-12-18')).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: message })
  )
})

test('a draft holds as a dated roadmap checkpoint', () => {
  expect(
    failures(
      createRepository(
        'ki-kind: deliver\nki-status: draft\nki-horizon: hold\nki-hold:\n  reason: waiting-for\n  condition: the trial ends on 18 December\n  review: 2026-12-18\nki-baseline-ref: null',
        ''
      )
    )
  ).toEqual([])
})

test('the horizon table admits each status only at its horizons', () => {
  const ready = (horizon: string) =>
    createRepository(`ki-kind: deliver\nki-horizon: ${horizon}\nki-status: ready\nki-baseline-ref: null`, EXECUTION)
  expect(failures(ready('next'))).toEqual([])
  expect(failures(ready('soon'))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'ready record must sit at now, next, hold' })
  )
  expect(failures(createRepository('ki-kind: deliver\nki-status: draft\nki-baseline-ref: null', ''))).toContainEqual(
    expect.objectContaining({ msg: 'draft record must declare a horizon' })
  )
})

test('an adopted open record without kind warns during the migration window', () => {
  const repository = createRepository(
    'ki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null',
    ''
  )
  expect(failures(repository)).toEqual([])
  expect(warnings(repository)).toEqual(['migration window: an adopted record should declare ki-kind'])
})

test('priority and size take their vocabularies; a missing size warns and a missing priority passes', () => {
  const sized = (fields: string) =>
    createRepository(
      `ki-kind: deliver\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null\n${fields}`,
      ''
    )
  const clean = sized('ki-priority: high\nki-size: l')
  expect(failures(clean)).toEqual([])
  expect(warnings(clean)).toEqual([])
  expect(warnings(sized('ki-size: s'))).toEqual([])
  expect(failures(sized('ki-priority: urgent\nki-size: huge'))).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ msg: 'ki-priority must be high, medium or low' }),
      expect.objectContaining({ msg: 'ki-size must be s, m, l or xl' })
    ])
  )
  const sizeless = sized('ki-priority: low')
  const item = join(sizeless, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-size: m\n', ''))
  expect(failures(sizeless)).toEqual([])
  expect(warnings(sizeless)).toEqual(['migration window: a record should declare ki-size: s, m, l or xl'])
})

test('an assignee takes a holder value; an open record without one warns and a closed one needs none', () => {
  const assigned = (fields: string) =>
    createRepository(
      `ki-kind: deliver\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null\n${fields}`,
      ''
    )
  for (const holder of [
    'owner',
    'work/personal.reg.household',
    'work/ki.tools+stoa',
    'run/roadmap-assignee',
    'person/krisb',
    'repo/tools-ki'
  ])
    expect(failures(assigned(`ki-assignee: ${holder}`))).toEqual([])
  for (const holder of ['Alder', 'run/a+b', 'work/+stoa'])
    expect(failures(assigned(`ki-assignee: ${holder}`))).toContainEqual(
      expect.objectContaining({
        area: 'ITEM-2',
        msg: 'ki-assignee must be owner, work/<id>, run/<name>, person/<handle> or repo/<name>'
      })
    )
  const unassigned = (frontmatter: string) => {
    const repository = createRepository(frontmatter, '')
    const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md')
    writeFileSync(item, readFileSync(item, 'utf8').replace('ki-assignee: owner\n', ''))
    return repository
  }
  const open = unassigned(
    'ki-kind: deliver\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null'
  )
  expect(failures(open)).toEqual([])
  expect(warnings(open)).toEqual([
    'assignee window: an open record should declare a ki-assignee: owner, work/<id>, run/<name>, person/<handle> or repo/<name>'
  ])
  expect(warnings(unassigned('ki-status: triage\nki-baseline-ref: null'))).toHaveLength(1)
  expect(
    warnings(unassigned('ki-kind: deliver\nki-status: cancelled\nki-resolution: obsolete\nki-baseline-ref: null'))
  ).toEqual([])
})

test('an open record naming neither project nor theme warns, and fails once project_required is on', () => {
  const rollout = (repository: string) =>
    inspectRoadmap(repository).filter((finding) => finding.msg.includes('name its project'))
  const open = 'ki-kind: deliver\nki-horizon: future\nki-status: draft\nki-baseline-ref: null'
  expect(rollout(createRepository(open, ''))).toEqual([
    expect.objectContaining({
      level: 'WARN',
      area: 'ITEM-2',
      msg: 'project rollout: an open record should name its project, or its theme where it serves no project'
    })
  ])
  // A theme alone serves upkeep and other work with no Project.
  expect(rollout(createRepository(`${open}\nki-theme: platform`, ''))).toEqual([])
  // A legacy ki-initiative reads as the theme, under its own migration warning.
  expect(rollout(createRepository(`${open}\nki-initiative: platform`, ''))).toEqual([])
  expect(
    rollout(
      createRepository('ki-kind: deliver\nki-status: cancelled\nki-resolution: obsolete\nki-baseline-ref: null', '')
    )
  ).toEqual([])
  const required = 'components = ["checker"]\nproject_required = true\n'
  expect(rollout(createRepository(open, '', required))).toEqual([
    expect.objectContaining({
      level: 'FAIL',
      area: 'ITEM-2',
      msg: 'an open record must name its project, or its theme where it serves no project: project_required is on for this repository'
    })
  ])
  expect(rollout(createRepository('ki-status: triage\nki-baseline-ref: null', '', required))).toEqual([
    expect.objectContaining({ level: 'FAIL' })
  ])
  expect(
    rollout(
      createRepository('ki-purpose: upkeep\nki-theme: platform\nki-status: triage\nki-baseline-ref: null', '', required)
    )
  ).toEqual([])
  expect(failures(createRepository(open, '', 'project_required = "yes"\n'))).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'ki-work-roadmap project_required must be true or false' })
  )
})

test('an unassigned upcoming draft is left out of the warnings and still fails a breach; an assigned one is warned', () => {
  const upcoming = (fields: string) => {
    const repository = createRepository(`ki-size: xl\n${fields}\nki-status: draft\nki-baseline-ref: null`, '')
    const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md')
    writeFileSync(item, readFileSync(item, 'utf8').replace('ki-assignee: owner\n', ''))
    return repository
  }
  const future = upcoming('ki-horizon: future')
  expect(failures(future)).toEqual([])
  expect(warnings(future)).toEqual([])
  expect(failures(upcoming('ki-horizon: future\nki-priority: urgent'))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'ki-priority must be high, medium or low' })
  )
  const assigned = upcoming('ki-horizon: future\nki-assignee: person/ada')
  expect(failures(assigned)).toEqual([])
  expect(warnings(assigned)).toEqual([
    'an adopted record must not be size xl; split it before adoption',
    'migration window: an adopted record should declare ki-kind'
  ])
  const held = upcoming('ki-kind: deliver\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.')
  expect(warnings(held)).toEqual([
    'an adopted record must not be size xl; split it before adoption',
    'assignee window: an open record should declare a ki-assignee: owner, work/<id>, run/<name>, person/<handle> or repo/<name>'
  ])
})

test("an in-progress record's assignee is fixed from the commit that started it", () => {
  const git = (repository: string, ...args: string[]) =>
    expect(
      spawnSync('git', ['-C', repository, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args]).status
    ).toBe(0)
  const started = (assignee: string) =>
    `ki-kind: deliver\nki-horizon: now\nki-status: in-progress\nki-baseline-ref: ${BASE}\nki-assignee: ${assignee}`
  const repository = createRepository(started('run/first'), EXECUTION)
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md')
  const lockFailure = expect.objectContaining({
    area: 'ITEM-2',
    msg: "an in-progress record's assignee is fixed: it started with 'run/first', not 'run/second', and no rename recorded in assignee_renames carries it there"
  })
  git(repository, 'init', '-q')
  git(repository, 'add', '.')
  git(repository, 'commit', '-q', '-m', 'start')
  expect(failures(repository)).toEqual([])

  const reassign = (to: string) =>
    writeFileSync(item, readFileSync(item, 'utf8').replace(/^ki-assignee: .*$/m, `ki-assignee: ${to}`))
  reassign('run/second')
  expect(failures(repository)).toContainEqual(lockFailure)
  git(repository, 'commit', '-q', '-am', 'hand over')
  expect(failures(repository)).toContainEqual(lockFailure)
  reassign('run/first')
  expect(failures(repository)).toEqual([])

  const ready = createRepository(
    'ki-kind: deliver\nki-horizon: now\nki-status: ready\nki-baseline-ref: null\nki-assignee: owner',
    EXECUTION
  )
  git(ready, 'init', '-q')
  git(ready, 'add', '.')
  git(ready, 'commit', '-q', '-m', 'ready')
  const readyItem = join(ready, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md')
  writeFileSync(
    readyItem,
    readFileSync(readyItem, 'utf8')
      .replace('ki-status: ready', 'ki-status: in-progress')
      .replace('ki-baseline-ref: null', `ki-baseline-ref: ${BASE}`)
      .replace('ki-assignee: owner', 'ki-assignee: run/first')
  )
  expect(failures(ready)).toEqual([])
})

test("a recorded holder rename carries an in-progress record's assignee across, and nothing else does", () => {
  const git = (repository: string, ...args: string[]) =>
    expect(
      spawnSync('git', ['-C', repository, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args]).status
    ).toBe(0)
  const started = (repository: string, assignee: string) => {
    const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md')
    writeFileSync(item, readFileSync(item, 'utf8').replace(/^ki-assignee: .*$/m, `ki-assignee: ${assignee}`))
    git(repository, 'init', '-q')
    git(repository, 'add', '.')
    git(repository, 'commit', '-q', '-m', 'start')
    return (to: string) =>
      writeFileSync(item, readFileSync(item, 'utf8').replace(/^ki-assignee: .*$/m, `ki-assignee: ${to}`))
  }
  const inProgress = `ki-kind: deliver\nki-horizon: now\nki-status: in-progress\nki-baseline-ref: ${BASE}`
  const renames = 'assignee_renames = { "work/ki.summit" = "work/ki.apex", "work/ki.apex" = "work/ki.zenith" }\n'
  const lockFailure = (from: string, to: string) =>
    expect.objectContaining({
      area: 'ITEM-2',
      msg: `an in-progress record's assignee is fixed: it started with '${from}', not '${to}', and no rename recorded in assignee_renames carries it there`
    })

  // A recorded rename carries the holder across, in turn through successive renames and to a sub-package.
  const renamed = createRepository(inProgress, EXECUTION, renames)
  const reassign = started(renamed, 'work/ki.summit')
  for (const holder of ['work/ki.apex', 'work/ki.zenith']) {
    reassign(holder)
    expect(failures(renamed)).toEqual([])
  }
  // An unexplained change still fails, and a rename never runs backwards.
  reassign('work/ki.other')
  expect(failures(renamed)).toContainEqual(lockFailure('work/ki.summit', 'work/ki.other'))
  const backwards = createRepository(inProgress, EXECUTION, renames)
  started(backwards, 'work/ki.apex')('work/ki.summit')
  expect(failures(backwards)).toContainEqual(lockFailure('work/ki.apex', 'work/ki.summit'))

  // A package's rename carries its sub-packages.
  const sub = createRepository(inProgress, EXECUTION, renames)
  const move = started(sub, 'work/ki.summit+slice')
  move('work/ki.apex+slice')
  expect(failures(sub)).toEqual([])
  move('work/ki.apex+other')
  expect(failures(sub)).toContainEqual(lockFailure('work/ki.summit+slice', 'work/ki.apex+other'))

  // Without a recorded rename the lock is as before.
  const unrecorded = createRepository(inProgress, EXECUTION)
  started(unrecorded, 'work/ki.summit')('work/ki.apex')
  expect(failures(unrecorded)).toContainEqual(lockFailure('work/ki.summit', 'work/ki.apex'))
})

test('assignee_renames must map a holder value to a different one', () => {
  const malformed = expect.objectContaining({
    area: 'ROAD-6',
    msg: 'ki-work-roadmap assignee_renames must be a table from an old holder value to a different new one, each owner, work/<id>, run/<name>, person/<handle> or repo/<name>'
  })
  for (const declaration of [
    'assignee_renames = ["work/ki.summit"]\n',
    'assignee_renames = { "work/ki.summit" = "work/ki.summit" }\n',
    'assignee_renames = { "ki.summit" = "work/ki.apex" }\n',
    'assignee_renames = { "work/ki.summit" = 1 }\n'
  ])
    expect(failures(createRepository('ki-status: triage\nki-baseline-ref: null', '', declaration))).toContainEqual(
      malformed
    )
  expect(
    failures(
      createRepository(
        'ki-status: triage\nki-baseline-ref: null',
        '',
        'assignee_renames = { "work/ki.summit" = "work/ki.apex" }\n'
      )
    )
  ).toEqual([])
})

test('a closed record needs no size and a ready record must not be xl', () => {
  const unsized = (frontmatter: string) => {
    const repository = createRepository(frontmatter, '')
    const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md')
    writeFileSync(item, readFileSync(item, 'utf8').replace('ki-size: m\n', ''))
    return repository
  }
  const cancelled = unsized('ki-kind: deliver\nki-status: cancelled\nki-resolution: obsolete\nki-baseline-ref: null')
  expect(warnings(cancelled)).not.toContain('migration window: a record should declare ki-size: s, m, l or xl')
  expect(
    failures(
      createRepository(
        'ki-kind: deliver\nki-size: xl\nki-horizon: next\nki-status: ready\nki-baseline-ref: null',
        EXECUTION
      )
    )
  ).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'a ready record must not be size xl; split it before Ready' })
  )
})

test('an adopted draft record must not be xl and warns until it is split', () => {
  const draft = createRepository(
    'ki-kind: deliver\nki-size: xl\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null',
    ''
  )
  expect(warnings(draft)).toContain('an adopted record must not be size xl; split it before adoption')
  expect(failures(draft)).toEqual([])
  const triage = createRepository('ki-size: xl\nki-status: triage\nki-baseline-ref: null', '')
  expect(warnings(triage)).not.toContain('an adopted record must not be size xl; split it before adoption')
})

test('a theme named beside a project warns during the migration window, registry or not', () => {
  const repository = createRepository(
    'ki-kind: deliver\nki-project: baseline-rollout\nki-theme: platform-foundations\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null',
    ''
  )
  expect(warnings(repository)).toContain(
    'migration window: the theme comes from the project; do not name it beside the project'
  )
})

test('ki-purpose adoption is retired and warns during the migration window', () => {
  const repository = createRepository(
    'ki-kind: deliver\nki-purpose: adoption\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null',
    ''
  )
  expect(failures(repository)).toEqual([])
  expect(warnings(repository)).toEqual(['migration window: ki-purpose adoption is retired; use capability or upkeep'])
})

test('hold requires a valid mapping and is forbidden elsewhere', () => {
  const held = (hold: string, status = 'in-progress', baseline = BASE) =>
    createRepository(
      `ki-kind: deliver\nki-horizon: hold\n${hold}\nki-status: ${status}\nki-baseline-ref: ${baseline}`,
      EXECUTION
    )
  expect(
    failures(held('ki-hold:\n  reason: waiting-for\n  condition: The upstream release ships.\n  review: 2026-11-01'))
  ).toEqual([])
  expect(failures(held(''))).toContainEqual(
    expect.objectContaining({ msg: 'horizon hold requires a ki-hold mapping with reason and condition' })
  )
  expect(failures(held('ki-hold:\n  reason: someday\n  condition: ""\n  trades: [TRD-1234abcd]'))).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ msg: 'ki-hold reason must be waiting-for or pre-empted' }),
      expect.objectContaining({ msg: 'ki-hold condition must name the release condition' }),
      expect.objectContaining({ msg: 'ki-hold has unexpected field(s): trades' })
    ])
  )
  expect(
    failures(
      createRepository(
        'ki-kind: deliver\nki-horizon: now\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null',
        EXECUTION
      )
    )
  ).toContainEqual(expect.objectContaining({ msg: 'ki-hold is valid only at horizon hold' }))
})

test('a pre-empted hold is valid, and a parked hold reason or horizon fails until it is unparked', () => {
  const record = (fields: string) =>
    createRepository(`ki-kind: deliver\n${fields}\nki-baseline-ref: ${BASE}`, EXECUTION)
  expect(
    failures(
      record('ki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: The release ships.\nki-status: ready')
    )
  ).toEqual([])
  expect(
    failures(record('ki-horizon: hold\nki-hold:\n  reason: parked\n  condition: The release ships.\nki-status: ready'))
  ).toEqual([
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'ki-hold reason parked is retired; unpark the record: hold it as waiting-for or pre-empted, or move it to now or next'
    })
  ])
  expect(failures(record('ki-horizon: parked\nki-status: draft'))).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'retired: horizon parked; unpark the record: hold it as waiting-for or pre-empted, or move it to now or next'
    })
  )
})

test('a stale in-progress hold warns', () => {
  const repository = createRepository(
    `ki-kind: deliver\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: The owner resumes it.\nki-status: in-progress\nki-baseline-ref: ${BASE}`,
    EXECUTION
  )
  expect(warnings(repository).some((message) => message.startsWith('in-progress hold has not been updated'))).toBe(
    Date.now() - Date.parse('2026-10-07T12:00:00Z') > 31 * 86_400_000
  )
})

test('a dated-wait checkpoint closes without a pull, and an ordinary closed record still needs one', () => {
  const target = '\nki-target:\n  date: 2026-12-17\n  kind: milestone\n  what: The trial ends'
  const fired = `ki-status: done\nki-kind: checkpoint\nki-resolution: fired\nki-baseline-ref: null${target}`
  const done = '## Done\n\nFired on 2026-12-17: the trial ended and the work moved to TEST-002.\n\n'
  // A fired checkpoint: resolution, a milestone ki-target, a Done section naming its date, a null baseline and no Review.
  expect(failures(createRepository(fired, done))).toEqual([])
  expect(failures(createRepository(fired, '## Done\n\nFired: the trial ended.\n\n'))).toContainEqual(
    expect.objectContaining({ msg: 'a fired checkpoint ## Done must name the date of its ki-target' })
  )
  // A Done naming another date than the target's does not match.
  expect(failures(createRepository(fired, '## Done\n\nFired on 2026-11-02: the trial ended.\n\n'))).toContainEqual(
    expect.objectContaining({ msg: 'a fired checkpoint ## Done must name the date of its ki-target' })
  )
  expect(failures(createRepository(`${fired.replace('null', BASE)}`, done))).toContainEqual(
    expect.objectContaining({ msg: 'a fired checkpoint closes with no pull: its ki-baseline-ref must be null' })
  )
  // A cancelled checkpoint keeps its resolution and Cancelled section, which already close without a pull.
  expect(
    failures(
      createRepository(
        'ki-status: cancelled\nki-resolution: obsolete\nki-baseline-ref: null',
        '## Cancelled\n\nThe date passed on 2026-12-17 and the work is no longer wanted.\n\n'
      )
    )
  ).toEqual([])
  // An ordinary done record without a pull or Review still fails, with or without a resolution.
  const ordinary = failures(createRepository('ki-status: done\nki-baseline-ref: null', done)).map((f) => f.msg)
  expect(ordinary).toContain('executing or completed item needs an immutable ki-baseline-ref')
  expect(ordinary.some((msg) => msg.startsWith('body must contain'))).toBe(true)
  expect(
    failures(createRepository('ki-status: done\nki-resolution: obsolete\nki-baseline-ref: null', done)).map(
      (f) => f.msg
    )
  ).toContain('ki-resolution is valid only on a cancelled record')
  // fired is no cancellation resolution.
  expect(
    failures(
      createRepository(
        'ki-status: cancelled\nki-resolution: fired\nki-baseline-ref: null',
        '## Cancelled\n\nOn 2026-12-17.\n\n'
      )
    )
  ).toContainEqual(expect.objectContaining({ msg: 'ki-resolution must be one canonical value' }))
})

test('a done record marked fired without a dated checkpoint target still gets the ordinary delivery checks', () => {
  const done = '## Done\n\nFired on 2026-12-17: the trial ended.\n\n'
  const bare = 'ki-status: done\nki-kind: checkpoint\nki-resolution: fired\nki-baseline-ref: null'
  const target = (date: string, kind: string) =>
    `\nki-target:\n  date: ${date}\n  kind: ${kind}\n  what: The trial ends`
  const rejected = (frontmatter: string): readonly string[] =>
    failures(createRepository(frontmatter, done)).map((f) => f.msg)
  const baseline = 'executing or completed item needs an immutable ki-baseline-ref'
  // NEGATIVE: an ordinary deliver record with fired and a milestone target takes no no-review privilege.
  const deliver = rejected(
    `ki-status: done\nki-kind: deliver\nki-resolution: fired\nki-baseline-ref: null${target('2026-12-17', 'milestone')}`
  )
  expect(deliver).toContain(baseline)
  expect(deliver.some((msg) => msg.startsWith('body must contain'))).toBe(true)
  expect(deliver).toContain('ki-resolution is valid only on a cancelled record')
  // NEGATIVE: with no kind at all the same record is still ordinary.
  expect(
    rejected(`ki-status: done\nki-resolution: fired\nki-baseline-ref: null${target('2026-12-17', 'milestone')}`)
  ).toContain(baseline)
  // NEGATIVE: a checkpoint kind is never pulled or delivered, and never closes done without firing.
  expect(rejected(`ki-status: in-progress\nki-kind: checkpoint\nki-baseline-ref: ${BASE}\nki-horizon: now`)).toContain(
    'a checkpoint is a wait for a date and is never pulled or delivered'
  )
  expect(rejected(`ki-status: done\nki-kind: checkpoint\nki-baseline-ref: ${BASE}`)).toContain(
    'a done checkpoint closes fired, with a milestone ki-target and a null ki-baseline-ref'
  )
  // No target at all: the baseline, the Review and the resolution are all enforced again.
  const none = rejected(bare)
  expect(none).toContain(baseline)
  expect(none.some((msg) => msg.startsWith('body must contain'))).toBe(true)
  expect(none).toContain('ki-resolution is valid only on a cancelled record')
  // A target of the wrong kind is no checkpoint.
  expect(rejected(bare + target('2026-12-17', 'due'))).toContain(baseline)
  // A target date that is not a real calendar date is no checkpoint.
  expect(rejected(bare + target('2026-02-30', 'milestone'))).toContain(baseline)
  // A date substring in Done and a baseline do not make a checkpoint either.
  expect(rejected(`ki-status: done\nki-resolution: fired\nki-baseline-ref: ${BASE}`)).toContain(
    'ki-resolution is valid only on a cancelled record'
  )
})

test('a cancelled record needs a resolution, a local target and a terminal Cancelled section', () => {
  const cancelled = (fields: string, body = '## Cancelled\n\nApproved by the owner on 2026-10-07.\n\n') =>
    createRepository(`ki-status: cancelled\n${fields}\nki-baseline-ref: null`, body)
  expect(failures(cancelled('ki-resolution: obsolete'))).toEqual([])
  // Returned work went back to ideas; ## Cancelled names where it waits, and it takes no target.
  expect(failures(cancelled('ki-resolution: returned'))).toEqual([])
  expect(failures(cancelled('ki-resolution: returned\nki-resolution-target: TEST-002'))).toContainEqual(
    expect.objectContaining({
      msg: 'ki-resolution-target is valid only for a duplicate, merged or superseded resolution'
    })
  )
  expect(warnings(cancelled('ki-resolution: merged\nki-resolution-target: TEST-009'))).toContain(
    "ki-resolution-target 'TEST-009' does not resolve to a retained work item; cite its revision in ## Cancelled"
  )
  expect(failures(cancelled('ki-resolution: duplicate\nki-resolution-target: KI-OTHER-012'))).toContainEqual(
    expect.objectContaining({
      msg: "ki-resolution-target 'KI-OTHER-012' must name a record in this repository; name another repository's work in plain words in ## Cancelled"
    })
  )
  expect(failures(cancelled('ki-resolution: duplicate\nki-resolution-target: TESTX-012'))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: expect.stringContaining('must name a record in this repository') })
  )
  // A replacement in another repository is described in ## Cancelled, so the target is absent.
  expect(failures(cancelled('ki-resolution: superseded'))).toEqual([])
  expect(failures(cancelled("ki-resolution: merged\nki-resolution-target: ''"))).toContainEqual(
    expect.objectContaining({ msg: 'merged ki-resolution-target must not be empty' })
  )
  expect(failures(cancelled(''))).toContainEqual(
    expect.objectContaining({ msg: 'cancelled record requires a ki-resolution' })
  )
  expect(failures(cancelled('ki-resolution: rejected\nki-resolution-target: TEST-002'))).toContainEqual(
    expect.objectContaining({
      msg: 'ki-resolution-target is valid only for a duplicate, merged or superseded resolution'
    })
  )
  expect(failures(cancelled('ki-resolution: duplicate\nki-resolution-target: TEST-001'))).toContainEqual(
    expect.objectContaining({ msg: 'ki-resolution-target must differ from the cancelled record' })
  )
  expect(failures(cancelled('ki-resolution: obsolete', ''))).toContainEqual(
    expect.objectContaining({ msg: 'body must contain Goal → Context → Boundary → Cancelled → Discussion in order' })
  )
  expect(
    failures(
      cancelled(
        'ki-resolution: obsolete',
        `${EXECUTION}## Review\n\nNothing delivered.\n\n## Cancelled\n\nApproved by the owner.\n\n`
      )
    )
  ).toContainEqual(
    expect.objectContaining({
      msg: 'a record cancelled before it started must not contain delivery sections: Review'
    })
  )
  const review = (delivered: string): string =>
    `## Review\n\n### Delivered\n\n${delivered}\n\n### Change Summary\n\nx\n\n### Verification\n\nx\n\n### Outstanding concerns\n\nx\n\n### Post-change review\n\nx\n\n### Mini recap\n\nx\n\n`
  expect(
    failures(
      cancelled('ki-resolution: returned', `${EXECUTION}${review('One phase shipped.')}## Cancelled\n\nApproved.\n\n`)
    )
  ).toEqual([])
  expect(
    failures(cancelled('ki-resolution: returned', `${EXECUTION}${review('')}## Cancelled\n\nApproved.\n\n`))
  ).toContainEqual(
    expect.objectContaining({
      msg: 'a record cancelled before it started must not contain delivery sections: Review'
    })
  )
  expect(
    failures(
      createRepository(
        'ki-status: draft\nki-kind: deliver\nki-horizon: future\nki-resolution: obsolete\nki-baseline-ref: null',
        ''
      )
    )
  ).toContainEqual(expect.objectContaining({ msg: 'ki-resolution is valid only on a cancelled record' }))
})

test('classification values are validated and components come from configuration', () => {
  const classified = (fields: string, config?: string) =>
    createRepository(`ki-horizon: future\nki-status: draft\nki-baseline-ref: null\n${fields}`, '', config)
  expect(failures(classified('ki-kind: decide\nki-purpose: governance\nki-component: checker'))).toEqual([])
  expect(
    failures(classified('ki-kind: build\nki-purpose: fun\nki-component: Checker\nki-project: Not_A_Slug'))
  ).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ msg: 'ki-kind must be one canonical value' }),
      expect.objectContaining({ msg: 'ki-purpose must be one canonical value' }),
      expect.objectContaining({ msg: 'ki-component must be a lowercase kebab-case slug' }),
      expect.objectContaining({
        msg: 'ki-project must be a lowercase kebab-case slug, optionally qualified as <territory>/<slug>'
      })
    ])
  )
  expect(failures(classified('ki-kind: deliver\nki-component: website'))).toContainEqual(
    expect.objectContaining({ msg: "component 'website' must be declared in ki-work-roadmap components" })
  )
  expect(failures(classified('ki-kind: deliver', 'components = ["Bad"]\n'))).toContainEqual(
    expect.objectContaining({
      area: 'ROAD-6',
      msg: 'ki-work-roadmap components must be a list of lowercase kebab-case names'
    })
  )
})

test('fixed areas map codes to titles; a bare list fails in the Knowledge Islands territory and warns outside it', () => {
  const repository = createRepository(
    'ki-kind: deliver\nki-horizon: future\nki-status: draft\nki-baseline-ref: null',
    ''
  )
  const configure = (repo: string, roadmap: string) =>
    writeFileSync(
      join(repository, '.ki.toml'),
      `[skills.ki-repo]\nrepo_code = "TEST"\n${repo}\n[skills.ki-work-roadmap]\n${roadmap}`
    )
  const legacyList = 'a bare areas list is the legacy form; map each code to its title, e.g. GOV = "Governance"'
  configure('', 'themes = ["tooling"]\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'retired: ki-work-roadmap themes; remove the themes list' })
  )
  configure('', 'areas = ["core"]\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'ki-work-roadmap areas must map uppercase area codes to titles' })
  )
  configure('', 'areas = "CORE"\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'ki-work-roadmap areas must map uppercase area codes to titles' })
  )
  configure('', 'areas = ["CORE"]\n')
  expect(warnings(repository)).toContain(`outside the Knowledge Islands territory, ${legacyList}`)
  configure(
    'repository = "https://github.com/knowledgeislands/ki-principal"\ncapital = "https://github.com/knowledgeislands/ki-principal"\nterritory_members = ["https://github.com/knowledgeislands/ki-principal"]\n',
    'areas = ["CORE"]\n'
  )
  expect(failures(repository)).toContainEqual(expect.objectContaining({ area: 'ROAD-6', msg: legacyList }))
  configure('', 'areas.CORE = "Core delivery"\n')
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'ROAD-6')).toEqual([])
  configure('', 'areas.CORE = "foundation-tooling"\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({
      msg: "area CORE maps to theme 'foundation-tooling'; the area-to-theme map is retired, so map the code to its title"
    })
  )
  configure('', 'areas.CORE = "  "\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ msg: 'area CORE must map to a title that starts with a capital letter' })
  )
  configure('', 'areas.CORE = 1\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ msg: 'area CORE must map to a title that starts with a capital letter' })
  )
  const areaGrammar = 'roadmap area codes must be uppercase alphanumeric with at least one letter'
  configure('', 'areas.core = "Core"\n')
  expect(failures(repository)).toContainEqual(expect.objectContaining({ msg: areaGrammar }))
  configure('', 'areas.555 = "Numbered delivery"\n')
  expect(failures(repository)).toContainEqual(expect.objectContaining({ msg: areaGrammar }))
  configure('', 'areas.5GE = "5G Emerge delivery"\n')
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'ROAD-6')).toEqual([])
  configure('', 'areas = ["555"]\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'ki-work-roadmap areas must map uppercase area codes to titles' })
  )
  configure('', 'areas = {}\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ msg: 'ki-work-roadmap areas must not be empty when declared' })
  )
})

test('territorial enforcement uses the canonical Capital roster and warns for unresolved policy', () => {
  const capital = createCapital()
  const island = temporary('ki-island-')
  const principal = 'https://github.com/knowledgeislands/ki-principal'
  writeFileSync(
    join(island, '.ki.toml'),
    `[skills.ki-repo]\nrepository = "https://example.test/island"\ncapital = "${principal}"\n`
  )
  const state = temporary('ki-state-')
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories."capital"]\nrepository = "${principal}"\npath = "${capital}"\n`
  )
  const environment = { KI_STATE_HOME: state }
  const config = join(capital, '.ki.toml')
  const policy = `[skills.ki-repo]\nrepository = "${principal}"\ncapital = "${principal}"\nterritory_name = "Knowledge Islands"\n`
  expect(isEnforcingTerritoryRepository(island, environment)).toBe(false)
  writeFileSync(config, `${policy}territory_members = ["${principal}", "https://example.test/island"]\n`)
  expect(isEnforcingTerritoryRepository(island, environment)).toBe(true)
  expect(isEnforcingTerritoryRepository(capital, environment)).toBe(true)
  writeFileSync(
    config,
    `${policy}territory_members = ["${principal}"]\n\n[skills.ki-agora.kis]\nmembers = ["https://example.test/island"]\n`
  )
  expect(isEnforcingTerritoryRepository(island, environment)).toBe(false)
  expect(isEnforcingTerritoryRepository(island, {})).toBe(false)
  expect(isEnforcingTerritoryRepository(temporary('ki-bare-'), environment)).toBe(false)
  writeFileSync(config, `${policy}territory_members = [\n`)
  expect(isEnforcingTerritoryRepository(capital, environment)).toBe(false)
})

test('a residual ideas list beside the ledger is not a record, and warns as retired', () => {
  const repository = createRepository(
    'ki-kind: deliver\nki-horizon: future\nki-status: draft\nki-baseline-ref: null',
    ''
  )
  writeFileSync(join(repository, 'docs', 'roadmap', IDEAS_LIST), '# Ideas\n\n- Try a faster parser.\n')
  expect(failures(repository)).toEqual([])
  expect(
    inspectRoadmap(repository).filter(
      (finding) => finding.level === 'WARN' && !finding.msg.startsWith('project rollout:')
    )
  ).toEqual([
    expect.objectContaining({
      area: 'ROAD-1',
      file: `docs/roadmap/${IDEAS_LIST}`,
      msg: expect.stringContaining(`${IDEAS_LIST} is retired`)
    })
  ])
})

const PROJECTS = join('docs', 'roadmap', 'projects')
const THEMES = join('docs', 'roadmap', 'themes')

/** Copies a Capital's registry folders into another checkout, beside its own roadmap. */
const copyRegistry = (from: string, to: string): void => {
  for (const folder of [PROJECTS, THEMES])
    if (existsSync(join(from, folder))) cpSync(join(from, folder), join(to, folder), { recursive: true })
}

const createCapital = (): string => {
  const capital = temporary('ki-capital-')
  writeFileSync(
    join(capital, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/capital"\ncapital = "https://example.test/capital"\nrepo_code = "CAP"\n'
  )
  mkdirSync(join(capital, PROJECTS), { recursive: true })
  mkdirSync(join(capital, THEMES), { recursive: true })
  writeFileSync(join(capital, THEMES, '_index.md'), '# Themes\n')
  for (const [slug, title] of [
    ['platform-foundations', 'Platform foundations'],
    ['techne', 'Techne']
  ])
    writeFileSync(
      join(capital, THEMES, `${slug}.md`),
      `---\nki-note-type: streams/theme\nki-slug: ${slug}\ntitle: ${title}\nki-direction: A long-lived direction.\n---\n\n# ${title}\n`
    )
  writeFileSync(join(capital, PROJECTS, '_index.md'), '# Projects\n')
  writeFileSync(
    join(capital, PROJECTS, 'baseline-rollout.md'),
    '---\nki-note-type: streams/project\nki-slug: baseline-rollout\ntitle: Baseline rollout\nki-initiative: platform-foundations\nki-lifecycle: active\n---\n\n# Baseline rollout\n'
  )
  return capital
}

test('the project registry resolves through the capital and the local ki registry', () => {
  const capital = createCapital()
  const own = loadProjectRegistry(capital, {})
  expect('registry' in own && [...own.registry.projects]).toEqual([['baseline-rollout', 'platform-foundations']])
  expect('registry' in own && [...own.registry.initiatives].sort()).toEqual(['platform-foundations'])
  expect('registry' in own && [...own.registry.themes].sort()).toEqual(['platform-foundations', 'techne'])

  const island = temporary('ki-island-')
  writeFileSync(
    join(island, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/island"\ncapital = "https://example.test/capital"\n'
  )
  const state = temporary('ki-state-')
  expect(loadProjectRegistry(island, { KI_STATE_HOME: state })).toEqual({
    unavailable: `the local ki registry ${join(state, 'registry.toml')} is missing`
  })
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories."capital"]\nrepository = "https://example.test/capital"\npath = "${capital}"\n`
  )
  expect('registry' in loadProjectRegistry(island, { KI_STATE_HOME: state })).toBe(true)
  expect(loadProjectRegistry(temporary('ki-bare-'), {})).toEqual({
    unavailable: 'the repository declares no ki-repo capital'
  })
})

test('only flat notes in the registry folders are read, never a folder page, a subfolder or the old Streams/', () => {
  const capital = createCapital()
  const folder = join(capital, PROJECTS, 'agent-host')
  mkdirSync(folder, { recursive: true })
  writeFileSync(
    join(folder, 'agent-host.md'),
    '---\nki-slug: agent-host\ntitle: Agent host\nki-theme: techne\nki-lifecycle: active\n---\n\n# Agent host\n'
  )
  mkdirSync(join(capital, 'Streams', 'Projects'), { recursive: true })
  writeFileSync(
    join(capital, 'Streams', 'Projects', 'stray.md'),
    '---\nki-note-type: streams/project\nki-slug: stray\ntitle: Stray\nki-lifecycle: active\n---\n'
  )
  const lookup = loadProjectRegistry(capital, {})
  expect('registry' in lookup && [...lookup.registry.projects]).toEqual([['baseline-rollout', 'platform-foundations']])
})

test('a registry note on old forms is not read, and a record naming it is neither resolved nor failed', () => {
  const capital = createCapital()
  writeFileSync(
    join(capital, PROJECTS, 'old-rollout.md'),
    '---\nnote_type: streams/project\nslug: old-rollout\ntitle: Old rollout\nlifecycle: active\n---\n\n# Old rollout\n'
  )
  const lookup = loadProjectRegistry(capital, {})
  expect('registry' in lookup && lookup.registry.projects.has('old-rollout')).toBe(false)
  expect('registry' in lookup && [...lookup.registry.unread]).toEqual(['old-rollout'])

  const repository = createRepository(
    'ki-kind: deliver\nki-horizon: next\nki-status: draft\nki-baseline-ref: null\nki-project: old-rollout',
    EXECUTION
  )
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\nrepository = "https://example.test/own"\ncapital = "https://example.test/own"\n'
  )
  copyRegistry(capital, repository)
  expect(failures(repository)).toEqual([])
})

test('a dependency on a record on old forms neither fails as missing nor as unreciprocated', () => {
  const repository = createRepository(
    'ki-kind: deliver\nki-horizon: next\nki-status: draft\nki-baseline-ref: null\nki-project: example',
    EXECUTION
  )
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-deliver-the-slice.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-blocked-by: []', 'ki-blocked-by: [TEST-002]'))
  writeFileSync(
    join(repository, 'docs', 'roadmap', 'items', 'TEST-002-old-record.md'),
    '---\nid: TEST-002\ntitle: Old record\nstatus: draft\nblocks: []\n---\n\n## Goal\n\nOld.\n'
  )
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(2))
  expect(failures(repository)).toEqual([])
  expect(warnings(repository)).toContain(oldFormMessage(['id', 'status', 'blocks']))
})

test('Project references must resolve while an unavailable registry remains unknown', () => {
  const capital = createCapital()
  const member = (fields: string, registry = true): string => {
    const repository = createRepository(
      `ki-kind: deliver\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null\n${fields}`,
      ''
    )
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo]\nrepo_code = "TEST"\nrepository = "https://example.test/own"\ncapital = "https://example.test/own"\n'
    )
    if (registry) copyRegistry(capital, repository)
    return repository
  }
  const unavailable = member('ki-project: baseline-rollout', false)
  expect(failures(unavailable)).toEqual([])
  expect(warnings(unavailable)).toContain(
    'project registry is unavailable: the capital has no docs/roadmap/themes/ or docs/roadmap/projects/ registry'
  )

  expect(failures(member('ki-project: baseline-rollout'))).toEqual([])
  expect(warnings(member('ki-project: baseline-rollout'))).not.toContain(
    "ki-project 'baseline-rollout' is not in the project registry"
  )
  expect(failures(member('ki-project: unknown-project'))).toContainEqual(
    expect.objectContaining({ msg: "ki-project 'unknown-project' is not in the project registry" })
  )
  expect(warnings(member('ki-initiative: unknown-initiative'))).toContain(
    "ki-initiative 'unknown-initiative' is not in the project registry"
  )
  expect(warnings(member('ki-project: baseline-rollout\nki-initiative: platform-foundations'))).toContain(
    'migration window: the theme comes from the project; do not name it beside the project'
  )
  expect(failures(member('ki-project: baseline-rollout\nki-initiative: techne'))).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: "ki-initiative 'techne' contradicts ki-project 'baseline-rollout', which serves 'platform-foundations'"
    })
  )
  expect(failures(member('ki-initiative: techne'))).toEqual([])
})

test('a qualified reference parses a territory handle or prefix-less Capital registry key', () => {
  expect(parseRegistryReference('agent-host')).toEqual({ slug: 'agent-host' })
  expect(parseRegistryReference('ki-principal/agent-host')).toEqual({
    territory: 'ki-principal',
    slug: 'agent-host'
  })
  expect(parseRegistryReference('kit-kris.me.uk/site')).toEqual({ territory: 'kit-kris.me.uk', slug: 'site' })
  for (const value of ['Agent_Host', 'a/b/c', 'Capital/agent-host', '/agent-host', 'capital/', 'capital/Agent'])
    expect(parseRegistryReference(value)).toBeUndefined()
})

test('a territory registry resolves only a registered Capital checkout', () => {
  const capital = createCapital()
  const island = temporary('ki-island-')
  writeFileSync(
    join(island, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/island"\ncapital = "https://example.test/capital"\n'
  )
  const state = temporary('ki-state-')
  const environment = { KI_STATE_HOME: state }
  expect(loadTerritoryRegistry('capital', environment)).toEqual({
    unavailable: `the local ki registry ${join(state, 'registry.toml')} is missing`
  })
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories."capital"]\nrepository = "https://example.test/capital"\npath = "${capital}"\n\n[repositories."island"]\nrepository = "https://example.test/island"\npath = "${island}"\n`
  )
  const resolved = loadTerritoryRegistry('capital', environment)
  expect('registry' in resolved && [...resolved.registry.projects.keys()]).toEqual(['baseline-rollout'])
  expect(loadTerritoryRegistry('island', environment)).toEqual({
    unavailable: "territory 'island' is not a registered Capital handle"
  })
  expect(loadTerritoryRegistry('nowhere', environment)).toEqual({
    unavailable: "territory 'nowhere' is not in the local ki registry"
  })
})

test('territory handles use explicit prefixes, reject aliases and detect prefix/fallback collisions', () => {
  const capital = createCapital()
  writeFileSync(
    join(capital, '.ki.toml'),
    `${readFileSync(join(capital, '.ki.toml'), 'utf8')}territory_prefix = "ki"\n`
  )
  const state = temporary('ki-state-')
  const environment = { KI_STATE_HOME: state }
  const registered = `[repositories."capital-local"]\npath = "${capital}"\n`
  writeFileSync(join(state, 'registry.toml'), registered)
  expect('registry' in loadTerritoryRegistry('ki', environment)).toBe(true)
  expect(loadTerritoryRegistry('capital-local', environment)).toEqual({
    unavailable: "territory 'capital-local' is not a registered Capital handle"
  })
  expect(loadTerritoryRegistry('ki-extra', environment)).toEqual({
    unavailable: "territory 'ki-extra' is not in the local ki registry"
  })

  const other = createCapital()
  writeFileSync(
    join(other, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/other"\ncapital = "https://example.test/other"\n'
  )
  writeFileSync(join(state, 'registry.toml'), `${registered}\n[repositories."ki"]\npath = "${other}"\n`)
  expect(loadTerritoryRegistry('ki', environment)).toEqual({
    unavailable: "territory handle 'ki' is ambiguous in the local ki registry"
  })
  writeFileSync(
    join(other, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/other"\ncapital = "https://example.test/other"\nterritory_prefix = "ki"\n'
  )
  writeFileSync(join(state, 'registry.toml'), `${registered}\n[repositories."other"]\npath = "${other}"\n`)
  expect(loadTerritoryRegistry('ki', environment)).toEqual({
    unavailable: "territory handle 'ki' is ambiguous in the local ki registry"
  })
})

test('qualified membership resolves in the named territory and warns when it cannot', () => {
  const capital = createCapital()
  const state = temporary('ki-state-')
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories."capital"]\nrepository = "https://example.test/capital"\npath = "${capital}"\n`
  )
  const member = (fields: string): string => {
    const repository = createRepository(
      `ki-kind: deliver\nki-horizon: hold\nki-hold:\n  reason: pre-empted\n  condition: Later.\nki-status: draft\nki-baseline-ref: null\n${fields}`,
      ''
    )
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo]\nrepo_code = "TEST"\nrepository = "https://example.test/own"\ncapital = "https://example.test/own"\n'
    )
    return repository
  }
  const previous = process.env.KI_STATE_HOME
  process.env.KI_STATE_HOME = state
  try {
    const resolved = member('ki-project: capital/baseline-rollout')
    expect(failures(resolved)).toEqual([])
    expect(warnings(resolved)).toEqual([])
    expect(failures(member('ki-project: capital/unknown-project'))).toContainEqual(
      expect.objectContaining({ msg: "ki-project 'capital/unknown-project' is not in the project registry" })
    )
    expect(warnings(member('ki-initiative: capital/unknown-initiative'))).toContain(
      "ki-initiative 'capital/unknown-initiative' is not in the project registry"
    )
    const absent = member('ki-project: nowhere/agent-host')
    expect(failures(absent)).toEqual([])
    expect(warnings(absent)).toContain(
      "territory 'nowhere' registry is unavailable: territory 'nowhere' is not in the local ki registry"
    )
    expect(warnings(member('ki-initiative: capital/techne'))).toEqual([
      'migration window: ki-initiative is retired; name the theme in ki-theme'
    ])
    expect(
      warnings(member('ki-project: capital/baseline-rollout\nki-initiative: capital/platform-foundations'))
    ).toContain('migration window: the theme comes from the project; do not name it beside the project')
    expect(failures(member('ki-project: capital/baseline-rollout\nki-initiative: capital/techne'))).toContainEqual(
      expect.objectContaining({
        msg: "ki-initiative 'capital/techne' contradicts ki-project 'capital/baseline-rollout', which serves 'capital/platform-foundations'"
      })
    )
    const local = member('ki-project: capital/baseline-rollout\nki-initiative: platform-foundations')
    copyRegistry(capital, local)
    expect(failures(local)).toContainEqual(
      expect.objectContaining({
        msg: "ki-initiative 'platform-foundations' contradicts ki-project 'capital/baseline-rollout', which serves 'capital/platform-foundations'"
      })
    )
  } finally {
    if (previous === undefined) delete process.env.KI_STATE_HOME
    else process.env.KI_STATE_HOME = previous
  }
})

test('theme pages and flat Project notes naming a theme resolve, and the thread-model shapes warn', () => {
  const capital = temporary('ki-capital-')
  writeFileSync(
    join(capital, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\nrepository = "https://example.test/own"\ncapital = "https://example.test/own"\n'
  )
  mkdirSync(join(capital, THEMES), { recursive: true })
  mkdirSync(join(capital, PROJECTS), { recursive: true })
  writeFileSync(join(capital, THEMES, 'model.md'), '---\ntitle: Model\n---\n\n# Model\n')
  writeFileSync(join(capital, THEMES, 'foundations.md'), '# Foundations\n')
  writeFileSync(
    join(capital, PROJECTS, 'ways-of-working.md'),
    '---\nki-note-type: streams/project\nki-slug: ways-of-working\ntitle: Ways of working\nki-theme: model\nki-lifecycle: active\n---\n\n# Ways of working\n'
  )
  const lookup = loadProjectRegistry(capital, {})
  expect('registry' in lookup && [...lookup.registry.projects]).toEqual([['ways-of-working', 'model']])
  expect('registry' in lookup && [...lookup.registry.themes].sort()).toEqual(['foundations', 'model'])
  expect('registry' in lookup && lookup.registry.legacy).toEqual([])

  const member = (fields: string): string => {
    const repository = createRepository(
      `ki-kind: deliver\nki-horizon: future\nki-status: draft\nki-baseline-ref: null\n${fields}`,
      ''
    )
    writeFileSync(join(repository, '.ki.toml'), readFileSync(join(capital, '.ki.toml'), 'utf8'))
    copyRegistry(capital, repository)
    return repository
  }
  expect(failures(member('ki-purpose: upkeep\nki-theme: foundations'))).toEqual([])
  expect(warnings(member('ki-purpose: upkeep\nki-theme: foundations'))).toEqual([])
  expect(warnings(member('ki-theme: nowhere'))).toContain("ki-theme 'nowhere' is not in the project registry")
  expect(failures(member('ki-project: ways-of-working\nki-theme: foundations'))).toContainEqual(
    expect.objectContaining({
      msg: "ki-theme 'foundations' contradicts ki-project 'ways-of-working', which serves 'model'"
    })
  )
  expect(failures(member('ki-theme: model\nki-initiative: model'))).toContainEqual(
    expect.objectContaining({ msg: 'name a ki-theme or a ki-initiative, not both' })
  )
  expect(failures(member('ki-theme: Model'))).toContainEqual(
    expect.objectContaining({
      msg: 'ki-theme must be a lowercase kebab-case slug, optionally qualified as <territory>/<slug>'
    })
  )

  const old = createCapital()
  const legacy = loadProjectRegistry(old, {})
  expect('registry' in legacy && legacy.registry.legacy).toEqual([
    "a Project note's `ki-initiative:`; it names an optional `ki-theme:`"
  ])
})

test('the issue ledger accepts a digit-leading area code but not an all-digit one', () => {
  const ledger = issueLedger(
    new Map([
      ['5GE', 12],
      ['ENG', 3]
    ])
  )
  expect(ledgerAllocation(ledger)?.allocation).toEqual(
    new Map([
      ['5GE', 12],
      ['ENG', 3]
    ])
  )
  expect(ledgerAllocation(ledger.replace('5GE: 12', '555: 12'))).toBeUndefined()
})

test('target dates accept due and milestone outcomes without adopting unattended metadata', () => {
  for (const kind of ['due', 'milestone'])
    expect(
      failures(
        createRepository(
          `ki-status: triage\nki-baseline-ref: null\nki-target:\n  date: 2026-10-31\n  kind: ${kind}\n  what: Halloween activity planned`,
          ''
        )
      )
    ).toEqual([])
  expect(
    failures(createRepository('ki-status: triage\nki-baseline-ref: null\nki-unattended: eligible', ''))
  ).toContainEqual(expect.objectContaining({ area: 'ITEM-1', msg: expect.stringContaining('unattended') }))
})

for (const target of [
  'ki-target: 2026-10-31',
  'ki-target: []',
  'ki-target: null',
  'ki-target:\n  date: 2026-02-30\n  kind: due\n  what: Impossible date',
  'ki-target:\n  date: 2026-10-31\n  kind: later\n  what: Unknown kind',
  'ki-target:\n  date: 2026-10-31\n  kind: milestone',
  'ki-target:\n  date: 2026-10-31\n  kind: due\n  what: ""',
  'ki-target:\n  date: 2026-10-31\n  kind: due\n  what: Outcome\n  authority: execute',
  'ki-target:\n  date: 2026-10-31\n  date: 2026-11-01\n  kind: due\n  what: Duplicate date'
])
  test(`target rejects malformed metadata: ${target.replaceAll('\n', ' ')}`, () => {
    expect(failures(createRepository(`ki-status: triage\nki-baseline-ref: null\n${target}`, ''))).toContainEqual(
      expect.objectContaining({ area: 'ITEM-2', msg: expect.stringContaining('target') })
    )
  })

/** A Cairn store with one package naming its records, found through a temporary ki registry. */
const storeWith = (records: readonly string[], packages = ['ki.pilot']): NodeJS.ProcessEnv => {
  const store = temporary('ki-store-')
  writeFileSync(join(store, '.ki.toml'), '[skills.ki-work-package]\n')
  for (const id of packages) {
    mkdirSync(join(store, 'work', 'ki', id), { recursive: true })
    writeFileSync(
      join(store, 'work', 'ki', id, '_index.md'),
      `---\nki-id: ${id}\nki-records:\n${records.map((record) => `  - ${record}`).join('\n')}\n---\n\n# ${id}\n`
    )
  }
  const state = temporary('ki-state-')
  writeFileSync(join(state, 'registry.toml'), `[repositories."ki-cairn-store"]\npath = "${store}"\n`)
  return { KI_STATE_HOME: state }
}

const inProgress = (assignee: string) =>
  `ki-kind: deliver\nki-horizon: now\nki-status: in-progress\nki-baseline-ref: ${BASE}\nki-assignee: ${assignee}`

test('work in hand has a package: an in-progress record is held by a package that stands', () => {
  const environment = storeWith(['TEST-001'])
  const found = (repository: string, area: string) =>
    inspectRoadmap(repository, environment)
      .filter((finding) => finding.area === area && finding.level === 'WARN')
      .map((finding) => finding.msg)
  expect(found(createRepository(inProgress('work/ki.pilot'), EXECUTION), 'ITEM-8')).toEqual([])
  expect(found(createRepository(inProgress('work/ki.pilot'), EXECUTION), 'ITEM-2')).not.toContainEqual(
    expect.stringContaining('names no package')
  )
  expect(found(createRepository(inProgress('owner'), EXECUTION), 'ITEM-8')).toEqual([
    'in-progress record is held by owner, not a work package: everything in hand has a package, so pull it into one and name it as assignee work/<id>'
  ])
  expect(found(createRepository(inProgress('work/ki.gone'), EXECUTION), 'ITEM-2')).toContainEqual(
    expect.stringContaining('assignee work/ki.gone names no package in the Cairn store')
  )
  // Without a readable registry the package cannot be checked, so nothing is said of it.
  const unread = inspectRoadmap(createRepository(inProgress('work/ki.gone'), EXECUTION), {
    KI_STATE_HOME: temporary('ki-empty-')
  })
  expect(unread.filter((finding) => finding.msg.includes('names no package'))).toEqual([])
  expect(
    found(createRepository('ki-kind: deliver\nki-horizon: next\nki-status: draft\nki-baseline-ref: null', ''), 'ITEM-8')
  ).toEqual([])
})

test('conform holds an unassigned in-progress record in the one package that names it', () => {
  const holds = (environment: NodeJS.ProcessEnv) => {
    const repository = createRepository(inProgress('null'), EXECUTION)
    const draft = createRoadmapDraft(repository, inspectRoadmap(repository, environment), environment)
    draft?.holdInPackage()
    return draft?.proposal().writes ?? []
  }
  const writes = holds(storeWith(['TEST-001']))
  expect(writes.map((write) => write.path)).toEqual(['docs/roadmap/items/TEST-001-deliver-the-slice.md'])
  expect(writes[0]?.content).toMatch(/^ki-assignee: work\/ki\.pilot$/m)
  expect(writes[0]?.content).not.toMatch(/^ki-assignee: null$/m)
  expect(holds(storeWith(['TEST-001'], ['ki.pilot', 'ki.other']))).toEqual([])
  expect(holds(storeWith(['TEST-002']))).toEqual([])
  expect(holds({ KI_STATE_HOME: temporary('ki-empty-') })).toEqual([])
})
