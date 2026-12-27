import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { oldFormMessage } from '../contexts/record-fields.ts'
import type { RoadmapRubricContext } from '../contexts/roadmap.ts'
import { HORIZONS, ISSUE_LEDGER, inspectRoadmap, issueLedger, rootRoadmap } from '../contexts/roadmap-evidence.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
const families = catalogue.families.filter((family) => family.code !== 'RUBRIC') as unknown as readonly RubricFamily<
  RoadmapRubricContext,
  unknown
>[]
const items = families.flatMap((family) => family.items) as readonly RubricItem<unknown>[]

const hostedOutcomes = (repository: string, code: string) => {
  const session = catalogue.createSession({ mode: 'audit', repository, userHome: '/tmp', configuration: {} })
  const context = session.subjects[1]?.context() as RoadmapRubricContext
  const family = catalogue.families.find((candidate) => candidate.items.some((item) => item.code === code))
  const item = family?.items.find((candidate) => candidate.code === code) as RubricItem<unknown> | undefined
  return item?.mechanical?.audit.run(family?.selectContext(context) as never) ?? []
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const createFixture = (): string => {
  const repository = tempDir('ki-work-roadmap-flat-')
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, 'docs', 'roadmap', 'items'), { recursive: true })
  writeFileSync(join(repository, 'docs', 'roadmap', 'items', '_index.md'), '# Roadmap records\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\n\n[skills.ki-work-roadmap]\ncomponents = ["checker"]\n'
  )
  writeFileSync(
    join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md'),
    `---
ki-id: TEST-001
title: Build the foundation
ki-size: m
ki-assignee: owner
ki-kind: deliver
ki-horizon: next
ki-status: draft
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-09-13T12:00:00Z
ki-updated-at: 2026-09-13T12:00:00Z
---

## Goal

Give users a working foundation.

## Context

The foundation needs implementation.

## Boundary

Do not broaden the work beyond the first slice.

## Pull

### Approach

Build the first slice behind the existing interface.

### Acceptance

\`bun test\` passes with the first slice in place.

### Dependencies

None.

### Open questions

None.

### Repositories

The test repository.

### Package

\`work/ki/ki.pilot\`, kept by the territory's keeper.

## Discussion

### Open questions

No open questions are recorded.
`
  )
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(1))
  writeFileSync(join(repository, 'ROADMAP.md'), rootRoadmap())
  return repository
}

const writeTerminalTriage = (repository: string, dispositionFields: string, dispositionBody = 'Not adopted.') => {
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const fields = dispositionFields ? `\n${dispositionFields}` : ''
  writeFileSync(
    item,
    readFileSync(item, 'utf8')
      .replace('ki-horizon: next\nki-status: draft', `ki-horizon: triage\nki-status: done${fields}`)
      .replace(
        /\n## Pull[\s\S]*?\n## Discussion\n/,
        `\n## Intake disposition\n\n${dispositionBody}\n\n## Done\n\nDisposition approved and captured.\n\n## Discussion\n`
      )
  )
  return item
}

const unretiredFailures = (repository: string) =>
  inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL' && !finding.msg.startsWith('retired: '))

const addRetainedTarget = (repository: string): void => {
  const source = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const target = join(repository, 'docs', 'roadmap', 'items', 'TEST-002-build-the-foundation.md')
  writeFileSync(target, readFileSync(source, 'utf8').replace('ki-id: TEST-001', 'ki-id: TEST-002'))
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(2))
}

test('the structured catalogue represents the flat work-item standard', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-work-roadmap')
  expect(catalogue.createSession).toBeFunction()
  expect(catalogue.families.map((family) => family.code)).toEqual([
    'RUBRIC',
    'SCOPE',
    'ROAD',
    'ITEM',
    'INDEX',
    'EXEC',
    'SAFE'
  ])
  expect(items.map((item) => item.code)).toEqual([
    'SCOPE-1',
    'ROAD-1',
    'ROAD-2',
    'ROAD-3',
    'ROAD-4',
    'ROAD-5',
    'ROAD-6',
    'ROAD-7',
    'ROAD-8',
    'ROAD-9',
    'ROAD-10',
    'ITEM-1',
    'ITEM-2',
    'ITEM-3',
    'ITEM-4',
    'ITEM-5',
    'ITEM-6',
    'ITEM-7',
    'ITEM-8',
    'ROOT-1',
    'EXEC-1',
    'EXEC-2',
    'EXEC-3',
    'EXEC-5',
    'EXEC-6',
    'EXEC-7',
    'SAFE-1'
  ])
})

test('the canonical horizons preserve the delivery queue and append Triage as separate intake', () => {
  expect(HORIZONS).toEqual(['now', 'next', 'soon', 'future', 'hold'])
})

test('roadmap commit guidance separates pruning rather than every lifecycle transition', () => {
  const item = items.find((candidate) => candidate.code === 'ROAD-8')
  const metadata = `${item?.description}\n${item?.judgment?.prompt}\n${item?.judgment?.guidance}`

  expect(metadata).toContain('without requiring intermediate-state commits')
  expect(metadata).toContain('prior committed done state')
  expect(metadata).toContain('one or more eligible records')
  expect(metadata).toContain('dedicated prune-only commit')
  expect(metadata).toContain('`chore(roadmap): prune <N> done work record(s)`')
  expect(metadata).toContain('`- <ID>` body line per record')
  expect(metadata).toContain('`ki repo roadmap prune` makes that commit by default unless run with `--no-commit`')
  expect(item?.judgment?.outcomes).toContain('prune commit message nonstandard')
})

test('the ledger criterion states reservation ordering without claiming to detect it', () => {
  const item = items.find((candidate) => candidate.code === 'ROAD-7')

  expect(item?.description).toContain(
    'committing the applicable ledger advance on its own before the record is written'
  )
  expect(item?.description).toContain('one designated writing checkout')
  expect(item?.description).toContain('cannot observe the commit ordering')
  expect(item?.description).not.toContain('atomic ledger advance')
})

test('every criterion declares its v1 remediation or review evidence', () => {
  for (const family of catalogue.families) {
    for (const item of family.items) {
      if (item.mechanical) {
        expect(item.mechanical.remediation).toBeDefined()
        if (item.mechanical.conform) expect(item.mechanical.remediation.class).toBe('automatic')
        if (item.mechanical.remediation.class === 'guarded') expect(item.judgment).toBeDefined()
      }
      if (item.judgment) {
        expect(item.judgment.scope).not.toBe('')
        expect(item.judgment.prompt).not.toBe('')
        expect(item.judgment.outcomes.length).toBeGreaterThan(0)
        expect(item.judgment.guidance).not.toBe('')
      }
    }
  }
})

test('a flat work item and concise root orientation conform', () => {
  const repository = createFixture()
  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
  expect(readFileSync(join(repository, 'ROADMAP.md'), 'utf8')).toContain('canonical structured Markdown work items')
  expect(readFileSync(join(repository, 'ROADMAP.md'), 'utf8')).not.toContain('TEST-001')
})

test('a record without leading frontmatter fails ITEM-1 under the structural-validity invariant', () => {
  const repository = createFixture()
  writeFileSync(
    join(repository, 'docs', 'roadmap', 'items', 'TEST-002-unformatted-record.md'),
    '# Unformatted record\n'
  )
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(2))

  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({
      level: 'FAIL',
      area: 'ITEM-1',
      msg: 'work item must begin with YAML frontmatter',
      file: join('docs', 'roadmap', 'items', 'TEST-002-unformatted-record.md')
    })
  )
})

test('two records sharing an id fail ITEM-1 under the structural-validity invariant', () => {
  const repository = createFixture()
  const source = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(
    join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-it-again.md'),
    readFileSync(source, 'utf8')
  )

  expect(
    inspectRoadmap(repository).filter((finding) => finding.area === 'ITEM-1' && finding.msg.startsWith('duplicate'))
  ).toEqual([
    expect.objectContaining({
      level: 'FAIL',
      msg: "duplicate work-item id 'TEST-001'",
      file: join('docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
    })
  ])
})

test('frontmatter keys are `ki-` and kebab case', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-blocked-by: []', 'Ki-Blocked-By: []'))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-1', msg: 'frontmatter line is invalid: Ki-Blocked-By: []' })
  )
})

test('a record on old forms warns once, naming its old fields, and is not otherwise read', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const forward = readFileSync(item, 'utf8')
  // The old fields' values are never read, so neither the bad status nor the missing ki- fields fail.
  writeFileSync(
    item,
    forward
      .replace('ki-id: TEST-001', 'id: TEST-001')
      .replace('ki-status: draft', 'status: nonsense')
      .replace('ki-blocked-by: []', 'ki-blocked_by: []')
  )
  const findings = inspectRoadmap(repository).filter(
    (finding) => finding.file === 'docs/roadmap/items/TEST-001-build-the-foundation.md'
  )
  expect(findings).toEqual([
    {
      level: 'WARN',
      area: 'ITEM-2',
      msg: oldFormMessage(['id', 'status', 'ki-blocked_by']),
      ref: 'references/standard-work-item-format.md',
      file: 'docs/roadmap/items/TEST-001-build-the-foundation.md'
    }
  ])
  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
})

test('work-item timestamps are mandatory, paired, canonical, ordered, and clock-independent', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const source = readFileSync(item, 'utf8').replace(
    '\nki-created-at: 2026-09-13T12:00:00Z\nki-updated-at: 2026-09-13T12:00:00Z',
    ''
  )
  writeFileSync(item, source)
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({
      level: 'FAIL',
      area: 'ITEM-1',
      msg: "frontmatter is missing 'ki-created-at'"
    })
  )
  const timestamped = source.replace(
    'ki-baseline-ref: null',
    'ki-baseline-ref: null\nki-created-at: 2099-01-01T00:00:00Z\nki-updated-at: 2099-01-01T00:00:01Z'
  )

  writeFileSync(item, timestamped)
  expect(
    inspectRoadmap(repository).filter(
      (finding) => finding.area === 'ITEM-2' && !finding.msg.startsWith('project rollout:')
    )
  ).toEqual([])

  writeFileSync(
    item,
    source.replace('ki-baseline-ref: null', 'ki-baseline-ref: null\nki-created-at: 2026-09-13T12:00:00Z')
  )
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'ki-created-at and ki-updated-at must be present together' })
  )

  writeFileSync(
    item,
    source.replace(
      'ki-baseline-ref: null',
      'ki-baseline-ref: null\nki-created-at: 2026-09-13T12:00:00Z\nki-updated-at: 2026-09-13T12:00:00+00:00'
    )
  )
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'timestamps must use canonical RFC 3339 UTC second precision' })
  )

  writeFileSync(
    item,
    source.replace(
      'ki-baseline-ref: null',
      'ki-baseline-ref: null\nki-created-at: 2026-09-13T12:00:01Z\nki-updated-at: 2026-09-13T12:00:00Z'
    )
  )
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'ki-created-at must not be later than ki-updated-at' })
  )
})

test('an area-qualified work item uses its configured namespace and area ledger', () => {
  const repository = createFixture()
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\n\n[skills.ki-work-roadmap.areas]\nCORE = "Foundation tooling"\n'
  )
  const source = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const target = join(repository, 'docs', 'roadmap', 'items', 'TEST-CORE-001-build-the-foundation.md')
  renameSync(source, target)
  writeFileSync(target, readFileSync(target, 'utf8').replace('ki-id: TEST-001', 'ki-id: TEST-CORE-001\nki-area: CORE'))
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(new Map([['CORE', 1]])))
  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
})

test('a repository code and work-item identifier may begin with a digit', () => {
  const repository = createFixture()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\nrepo_code = "5GE"\n\n[skills.ki-work-roadmap]\n')
  const source = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const target = join(repository, 'docs', 'roadmap', 'items', '5GE-001-build-the-foundation.md')
  renameSync(source, target)
  writeFileSync(target, readFileSync(target, 'utf8').replace('ki-id: TEST-001', 'ki-id: 5GE-001'))
  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
})

test('fixed areas reject an unknown namespace and a ledger below its retained serial', () => {
  const repository = createFixture()
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\n\n[skills.ki-work-roadmap.areas]\nCORE = "Foundation tooling"\n'
  )
  const source = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const target = join(repository, 'docs', 'roadmap', 'items', 'TEST-CORE-001-build-the-foundation.md')
  renameSync(source, target)
  writeFileSync(target, readFileSync(target, 'utf8').replace('ki-id: TEST-001', 'ki-id: TEST-CORE-001\nki-area: OTHER'))
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(new Map([['CORE', 0]])))
  expect(inspectRoadmap(repository)).toEqual(expect.arrayContaining([expect.objectContaining({ area: 'ITEM-1' })]))
  writeFileSync(target, readFileSync(target, 'utf8').replace('ki-area: OTHER', 'ki-area: CORE'))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-7', msg: 'issue ledger area CORE high-water 0 is below retained issue 1' })
  )
})

test('a configuration ROAD-6 fails is reported once, not again on each record and the ledger', () => {
  const repository = createFixture()
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\n\n[skills.ki-work-roadmap]\ncomponents = ["checker"]\nareas.CORE = "foundation-tooling"\n'
  )
  const source = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const target = join(repository, 'docs', 'roadmap', 'items', 'TEST-CORE-001-build-the-foundation.md')
  renameSync(source, target)
  writeFileSync(
    target,
    readFileSync(target, 'utf8').replace(
      'ki-id: TEST-001',
      'ki-id: TEST-CORE-001\nki-area: CORE\nki-component: checker'
    )
  )
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(new Map([['CORE', 1]])))
  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([
    expect.objectContaining({
      area: 'ROAD-6',
      msg: "area CORE maps to theme 'foundation-tooling'; the area-to-theme map is retired, so map the code to its title"
    })
  ])
})

test('the retired triage horizon fails, and an adopted lifecycle state there still fails', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-horizon: next', 'ki-horizon: triage'))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ level: 'FAIL', msg: "retired: horizon 'triage'; use status triage without a horizon" })
  )

  expect(unretiredFailures(repository)).toEqual([])

  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-status: draft', 'ki-status: ready'))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'open Triage item must remain draft until adopted' })
  )
})

test('terminal Triage rejected disposition is done without delivery evidence or a baseline', () => {
  const repository = createFixture()
  const item = writeTerminalTriage(repository, 'ki-intake-disposition: rejected')

  expect(unretiredFailures(repository)).toEqual([])

  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-baseline-ref: null', `ki-baseline-ref: ${'a'.repeat(40)}`))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'legacy: terminal Triage item ki-baseline-ref must remain null' })
  )
})

test('terminal Triage rejects delivery sections', () => {
  for (const heading of ['Review']) {
    const repository = createFixture()
    const item = writeTerminalTriage(repository, 'ki-intake-disposition: rejected')
    writeFileSync(
      item,
      readFileSync(item, 'utf8').replace(
        '## Intake disposition',
        `## ${heading}\n\nUnwarranted delivery detail.\n\n## Intake disposition`
      )
    )
    expect(inspectRoadmap(repository)).toContainEqual(
      expect.objectContaining({
        area: 'ITEM-3',
        msg: `legacy: terminal Triage must not contain delivery sections: ${heading}`
      })
    )
  }
})

test('terminal Triage duplicate and merged dispositions require a retained target', () => {
  for (const disposition of ['duplicate', 'merged']) {
    const missingTargetRepository = createFixture()
    writeTerminalTriage(missingTargetRepository, `ki-intake-disposition: ${disposition}`)
    expect(inspectRoadmap(missingTargetRepository)).toContainEqual(
      expect.objectContaining({
        area: 'ITEM-2',
        msg: `legacy: ${disposition} Triage disposition requires ki-intake-disposition-target`
      })
    )

    const validRepository = createFixture()
    addRetainedTarget(validRepository)
    writeTerminalTriage(
      validRepository,
      `ki-intake-disposition: ${disposition}\nki-intake-disposition-target: TEST-002`
    )
    expect(unretiredFailures(validRepository)).toEqual([])
  }
})

test('terminal Triage requires an allowed disposition, valid target shape, and disposition rationale', () => {
  const missingDispositionRepository = createFixture()
  writeTerminalTriage(missingDispositionRepository, '')
  expect(inspectRoadmap(missingDispositionRepository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'legacy: terminal Triage ki-intake-disposition must be rejected, duplicate, or merged'
    })
  )

  const rejectedTargetRepository = createFixture()
  writeTerminalTriage(
    rejectedTargetRepository,
    'ki-intake-disposition: rejected\nki-intake-disposition-target: TEST-002'
  )
  expect(inspectRoadmap(rejectedTargetRepository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'legacy: rejected Triage disposition must not name ki-intake-disposition-target'
    })
  )

  const malformedTargetRepository = createFixture()
  writeTerminalTriage(
    malformedTargetRepository,
    'ki-intake-disposition: duplicate\nki-intake-disposition-target: test-002'
  )
  expect(inspectRoadmap(malformedTargetRepository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'legacy: ki-intake-disposition-target must be a canonical work-item ID'
    })
  )

  const selfTargetRepository = createFixture()
  writeTerminalTriage(selfTargetRepository, 'ki-intake-disposition: merged\nki-intake-disposition-target: TEST-001')
  expect(inspectRoadmap(selfTargetRepository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'legacy: ki-intake-disposition-target must differ from the disposed item'
    })
  )

  const unresolvedTargetRepository = createFixture()
  writeTerminalTriage(
    unresolvedTargetRepository,
    'ki-intake-disposition: duplicate\nki-intake-disposition-target: TEST-002'
  )
  expect(inspectRoadmap(unresolvedTargetRepository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: "legacy: ki-intake-disposition-target 'TEST-002' does not resolve to a retained work item"
    })
  )

  const emptyRationaleRepository = createFixture()
  writeTerminalTriage(emptyRationaleRepository, 'ki-intake-disposition: rejected', '')
  expect(inspectRoadmap(emptyRationaleRepository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-3',
      msg: 'legacy: terminal Triage item requires a non-empty ## Intake disposition'
    })
  )
})

test('intake disposition fields are forbidden outside terminal Triage', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(
    item,
    readFileSync(item, 'utf8').replace('ki-status: draft', 'ki-status: draft\nki-intake-disposition: rejected')
  )

  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'retired: ki-intake-disposition fields; cancel the record with a ki-resolution'
    })
  )

  const openTriageRepository = createFixture()
  const openTriageItem = join(openTriageRepository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(
    openTriageItem,
    readFileSync(openTriageItem, 'utf8')
      .replace('ki-horizon: next', 'ki-horizon: triage')
      .replace('ki-status: draft', 'ki-status: draft\nki-intake-disposition: rejected')
  )
  expect(inspectRoadmap(openTriageRepository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'retired: ki-intake-disposition fields; cancel the record with a ki-resolution'
    })
  )
})

test('Future accepts adopted long-term draft work without a candidate marker', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-horizon: next', 'ki-horizon: future'))

  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
})

test('the retired candidate frontmatter field is unsupported', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-status: draft', 'ki-status: draft\nki-candidate: true'))

  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-1', msg: 'frontmatter has unexpected field(s): ki-candidate' })
  )
})

test('invalid lifecycle placement and a missing section fail', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(
    item,
    readFileSync(item, 'utf8')
      .replace('ki-horizon: next\nki-status: draft', 'ki-horizon: future\nki-status: in-progress')
      .replace('## Boundary', '## Baseline')
  )
  const failures = inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')
  expect(failures).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'in-progress record must sit at now, hold' })
  )
  expect(failures).toContainEqual(expect.objectContaining({ area: 'ITEM-3' }))
})

test('every item ends with Discussion', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('\n## Discussion\n', '\n## Discussion moved\n'))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-3', msg: '## Discussion must be the final top-level section' })
  )
})

test('a record ready to pull carries its Pull section, each field saying something', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const pullFindings = () => inspectRoadmap(repository).filter((finding) => finding.area === 'EXEC-5')
  expect(pullFindings()).toEqual([])
  const original = readFileSync(item, 'utf8')
  writeFileSync(item, original.replace(/\n## Pull[\s\S]*?\n## Discussion\n/, '\n## Discussion\n'))
  expect(pullFindings()).toEqual([
    expect.objectContaining({
      level: 'WARN',
      msg: 'a draft record at next has no ## Pull section: write ### Approach, ### Acceptance, ### Dependencies, ### Open questions, ### Repositories, ### Package under the ready-to-pull test'
    })
  ])
  writeFileSync(item, original.replace('### Repositories\n\nThe test repository.\n\n', ''))
  expect(pullFindings()).toEqual([
    expect.objectContaining({
      level: 'WARN',
      msg: '## Pull holds ### Approach, ### Acceptance, ### Dependencies, ### Open questions, ### Repositories, ### Package, in that order'
    })
  ])
  writeFileSync(item, original.replace('Build the first slice behind the existing interface.', ''))
  expect(pullFindings()).toEqual([expect.objectContaining({ level: 'WARN', msg: '## Pull leaves ### Approach empty' })])
  writeFileSync(
    item,
    original
      .replace('ki-horizon: next', 'ki-horizon: soon')
      .replace(/\n## Pull[\s\S]*?\n## Discussion\n/, '\n## Discussion\n')
  )
  expect(pullFindings()).toEqual([])
  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
})

test('a Pull section stands after Boundary', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const text = readFileSync(item, 'utf8')
  const pull = text.slice(text.indexOf('## Pull'), text.indexOf('## Discussion'))
  writeFileSync(item, text.replace(pull, '').replace('## Context', `${pull}## Context`))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-3',
      msg: 'body must contain Goal → Context → Boundary → Pull → Discussion in order'
    })
  )
})

test('a record carries no plan sections and tracks no progress in its body', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const planFindings = () => inspectRoadmap(repository).filter((finding) => finding.area === 'EXEC-6')
  expect(planFindings()).toEqual([])
  writeFileSync(
    item,
    readFileSync(item, 'utf8').replace(
      '## Discussion',
      '## Steps\n\n- [ ] Implement the first slice.\n\n## Verify\n\n`bun test`\n\n## Discussion'
    )
  )
  expect(planFindings()).toEqual([
    expect.objectContaining({
      level: 'WARN',
      msg: "a record carries no plan or progress: remove ## Steps, ## Verify, which its package's change documents hold"
    }),
    expect.objectContaining({
      level: 'WARN',
      msg: "a record tracks no progress in its body: remove its task-list items, which its package's change documents hold"
    })
  ])
  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
})

test('a task list inside fenced code is not progress', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(
    item,
    readFileSync(item, 'utf8').replace(
      'No open questions are recorded.',
      'An example:\n\n```markdown\n- [ ] A step in a change document.\n```'
    )
  )
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'EXEC-6')).toEqual([])
})

test('a Goal is mandatory and non-empty', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('Give users a working foundation.', ''))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-3', msg: '## Goal must be non-empty' })
  )
})

test('a title has at most four words', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(
    item,
    readFileSync(item, 'utf8').replace('title: Build the foundation', 'title: Build a foundation for every user')
  )
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-1', msg: 'title must contain at most 4 words' })
  )
})

test('awaiting-review carries the ordered review packet', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(
    item,
    readFileSync(item, 'utf8')
      .replace('ki-status: draft', 'ki-status: awaiting-review')
      .replace('ki-baseline-ref: null', 'ki-baseline-ref: 0123456789abcdef0123456789abcdef01234567')
      .replace(
        '## Discussion',
        '## Review\n\n### Delivered\n\nThe slice.\n\n### Verification\n\n`bun test` passes.\n\n### Outstanding concerns\n\nNone.\n\n### Post-change review\n\nReady.\n\n## Discussion'
      )
  )
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'ITEM-3')).toEqual([])
  writeFileSync(item, readFileSync(item, 'utf8').replace('### Verification', '### Verification gates'))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-3',
      msg: '## Review must contain Delivered → Verification → Outstanding concerns → Post-change review in order'
    })
  )
})

test('a legacy six-part review packet warns once and does not fail', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(
    item,
    readFileSync(item, 'utf8')
      .replace('ki-status: draft', 'ki-status: awaiting-review')
      .replace('ki-baseline-ref: null', 'ki-baseline-ref: 0123456789abcdef0123456789abcdef01234567')
      .replace(
        '## Discussion',
        '## Review\n\n### Delivered\n\nx\n\n### Change Summary\n\nx\n\n### Verification\n\nx\n\n### Outstanding concerns\n\nNone.\n\n### Post-change review\n\nx\n\n### Mini recap\n\nx\n\n## Discussion'
      )
  )
  const found = inspectRoadmap(repository).filter((finding) => finding.area === 'ITEM-3')
  expect(found.map((finding) => finding.level)).toEqual(['WARN'])
})

test('conform repairs only a stale root orientation', () => {
  const repository = createFixture()
  writeFileSync(join(repository, 'ROADMAP.md'), '# stale\n')
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: '/tmp', configuration: {} })
  const context = session.subjects[1]?.context() as RoadmapRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'INDEX')
  const item = family?.items[0] as unknown as RubricItem<typeof context.index> | undefined
  item?.mechanical?.conform?.run(context.index)
  expect(session.proposal().writes).toEqual([{ path: 'ROADMAP.md', content: rootRoadmap() }])
})

test('conform scaffolds a missing issue ledger from the highest retained issue', () => {
  const repository = createFixture()
  unlinkSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER))
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: '/tmp', configuration: {} })
  const context = session.subjects[1]?.context() as RoadmapRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'ROAD')
  const item = family?.items.find((candidate) => candidate.code === 'ROAD-7') as
    | RubricItem<typeof context.roadmaps>
    | undefined
  item?.mechanical?.conform?.run(context.roadmaps)
  expect(session.proposal().writes).toEqual([
    { path: `docs/roadmap/${ISSUE_LEDGER}`, content: issueLedger(1), create: true }
  ])
})

test('a ledger in its old position, _ISSUES.md, warns and is not read, and conform scaffolds nothing beside it', () => {
  const repository = createFixture()
  const roadmap = join(repository, 'docs', 'roadmap')
  renameSync(join(roadmap, ISSUE_LEDGER), join(roadmap, '_ISSUES.md'))
  writeFileSync(join(roadmap, '_ISSUES.md'), issueLedger(0))
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'ROAD-7')).toEqual([
    expect.objectContaining({
      level: 'WARN',
      file: 'docs/roadmap/_ISSUES.md',
      msg: 'docs/roadmap/_ISSUES.md is the old position of the ledger, which is docs/roadmap/_index.md; the one-time migration moves it, and it is not read'
    })
  ])
  expect(conformIssueLedger(repository)).toEqual([])
  writeFileSync(join(roadmap, ISSUE_LEDGER), issueLedger(1))
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'ROAD-7')).toEqual([
    expect.objectContaining({ level: 'WARN', file: 'docs/roadmap/_ISSUES.md' })
  ])
})

test('a ledger on old field forms warns once and is not read', () => {
  const repository = createFixture()
  const ledger = join(repository, 'docs', 'roadmap', ISSUE_LEDGER)
  writeFileSync(
    ledger,
    issueLedger(0).replace('ki-last-id: 0', 'last_id: 0').replace('\n---\n', '\nwork: ki.sop.tools\n---\n')
  )
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'ROAD-7')).toEqual([
    expect.objectContaining({
      level: 'WARN',
      msg: 'old form: last_id, work are not `ki-` kebab case; the one-time migration renames them, and the ledger is not read until then'
    })
  ])
  expect(conformIssueLedger(repository)).toEqual([])
})

test('the issue ledger prevents a retained issue from exceeding the allocated range', () => {
  const repository = createFixture()
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(0))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-7', msg: 'issue ledger ki-last-id 0 is below retained issue 1' })
  )
})

test('conform never overwrites a malformed issue ledger', () => {
  const repository = createFixture()
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), '# stale ledger\n')
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: '/tmp', configuration: {} })
  expect(session.proposal().writes).toEqual([])
})

const conformIssueLedger = (repository: string) => {
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: '/tmp', configuration: {} })
  const context = session.subjects[1]?.context() as RoadmapRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'ROAD')
  const item = family?.items.find((candidate) => candidate.code === 'ROAD-7') as
    | RubricItem<typeof context.roadmaps>
    | undefined
  item?.mechanical?.conform?.run(context.roadmaps)
  return session.proposal().writes
}

const useAreaLedger = (repository: string): void => {
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\n\n[skills.ki-work-roadmap.areas]\nCORE = "Foundation tooling"\n'
  )
  const source = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const target = join(repository, 'docs', 'roadmap', 'items', 'TEST-CORE-001-build-the-foundation.md')
  renameSync(source, target)
  writeFileSync(target, readFileSync(target, 'utf8').replace('ki-id: TEST-001', 'ki-id: TEST-CORE-001\nki-area: CORE'))
}

for (const mode of ['repository', 'area'] as const) {
  test(`an edited ${mode} ledger body still fails ROAD-7 and conform leaves it untouched`, () => {
    const repository = createFixture()
    if (mode === 'area') useAreaLedger(repository)
    const allocation = mode === 'area' ? new Map([['CORE', 1]]) : 1
    const edited = issueLedger(allocation).replace('never lower', 'please do not lower')
    writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), edited)
    expect(hostedOutcomes(repository, 'ROAD-7')).toContainEqual(
      expect.objectContaining({
        status: 'VIOLATION',
        message: `docs/roadmap/${ISSUE_LEDGER} must use the canonical immutable ledger shape`
      })
    )
    expect(hostedOutcomes(repository, 'ROAD-7')).not.toContainEqual(expect.objectContaining({ level: 'WARN' }))
    expect(conformIssueLedger(repository)).toEqual([])
    expect(readFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), 'utf8')).toBe(edited)
  })
}

const preOrderingLedgers = {
  repository: `---\nki-last-id: 1\n---\n\n# Roadmap issue ledger\n\nThis ledger reserves every repository-scoped roadmap issue number through \`001\`. Allocate the next work item as one greater than \`ki-last-id\`; never lower this value or reuse an issued number after a record is pruned.\n`,
  area: `---\nki-areas: { CORE: 1 }\n---\n\n# Roadmap issue ledger\n\nThis ledger reserves fixed issuing-area namespaces. Allocate the next work item in its area as one greater than that area's high-water mark; never lower a value or reuse an issued number after a record is pruned. Areas are not mutable themes or groups.\n\n- \`CORE\` reserves through \`001\`.\n`
} as const

test('ROAD-7 declares the WARN override its superseded-ledger outcome uses', () => {
  const item = items.find((candidate) => candidate.code === 'ROAD-7')
  expect(item?.mechanical?.level).toBe('FAIL')
  expect(item?.mechanical?.overrideLevels).toEqual(['WARN'])
})

for (const mode of ['repository', 'area'] as const) {
  test(`the generated ${mode} ledger states commit-before-record ordering`, () => {
    const ledger = issueLedger(mode === 'area' ? new Map([['CORE', 1]]) : 1)
    expect(ledger).toContain(
      "Reserve a number by committing this ledger's advance on its own before writing the record."
    )
  })

  test(`a superseded ${mode} ledger body warns, conforms to the canonical body and then passes`, () => {
    const repository = createFixture()
    if (mode === 'area') useAreaLedger(repository)
    const ledgerPath = join(repository, 'docs', 'roadmap', ISSUE_LEDGER)
    const previous = preOrderingLedgers[mode]
    writeFileSync(ledgerPath, previous)
    expect(hostedOutcomes(repository, 'ROAD-7')).toEqual([
      {
        status: 'VIOLATION',
        level: 'WARN',
        message: 'ledger body uses a superseded canonical form; run conform',
        subject: `docs/roadmap/${ISSUE_LEDGER}`
      }
    ])
    expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
    const writes = conformIssueLedger(repository)
    const canonical = issueLedger(mode === 'area' ? new Map([['CORE', 1]]) : 1)
    expect(writes).toEqual([{ path: `docs/roadmap/${ISSUE_LEDGER}`, content: canonical }])
    const frontmatter = (text: string) => text.slice(0, text.indexOf('\n---\n', 4) + 5)
    expect(frontmatter(canonical)).toBe(frontmatter(previous))
    writeFileSync(ledgerPath, canonical)
    expect(hostedOutcomes(repository, 'ROAD-7')).toEqual([
      { status: 'PASS', message: 'The issue-allocation ledger reserves every issued repository or area number.' }
    ])
  })
}

for (const mode of ['repository', 'area'] as const) {
  const allocation = () => (mode === 'area' ? new Map([['CORE', 1]]) : 1)

  test(`a ${mode} ledger naming its work package passes ROAD-7`, () => {
    const repository = createFixture()
    if (mode === 'area') useAreaLedger(repository)
    const ledger = issueLedger(allocation(), 'ki.sop.tools')
    expect(
      ledger.startsWith(
        `---\n${mode === 'area' ? 'ki-areas: { CORE: 1 }' : 'ki-last-id: 1'}\nki-work: ki.sop.tools\n---\n`
      )
    ).toBe(true)
    writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), ledger)
    expect(hostedOutcomes(repository, 'ROAD-7')).toEqual([
      { status: 'PASS', message: 'The issue-allocation ledger reserves every issued repository or area number.' }
    ])
    expect(conformIssueLedger(repository)).toEqual([])
  })

  test(`a ${mode} ledger naming a sub-package passes ROAD-7`, () => {
    const repository = createFixture()
    if (mode === 'area') useAreaLedger(repository)
    writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(allocation(), 'ki.tools+stoa'))
    expect(hostedOutcomes(repository, 'ROAD-7')).toEqual([
      { status: 'PASS', message: 'The issue-allocation ledger reserves every issued repository or area number.' }
    ])
    expect(conformIssueLedger(repository)).toEqual([])
  })

  test(`a superseded ${mode} ledger keeps its work package when conformed`, () => {
    const repository = createFixture()
    if (mode === 'area') useAreaLedger(repository)
    const previous = preOrderingLedgers[mode].replace('\n---\n', '\nki-work: ki.sop.tools\n---\n')
    writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), previous)
    expect(hostedOutcomes(repository, 'ROAD-7')).toEqual([
      expect.objectContaining({ level: 'WARN', message: 'ledger body uses a superseded canonical form; run conform' })
    ])
    expect(conformIssueLedger(repository)).toEqual([
      { path: `docs/roadmap/${ISSUE_LEDGER}`, content: issueLedger(allocation(), 'ki.sop.tools') }
    ])
  })

  for (const work of ['', 'Not An Id', 'ki..tools', 'ki.tools+', '+stoa', 'ki.tools+stoa+web', 'ki.tools+stoa.web'])
    test(`a ${mode} ledger with a malformed work package ${JSON.stringify(work)} fails ROAD-7`, () => {
      const repository = createFixture()
      if (mode === 'area') useAreaLedger(repository)
      const ledger = issueLedger(allocation()).replace('\n---\n', `\nki-work: ${work}\n---\n`)
      writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), ledger)
      expect(hostedOutcomes(repository, 'ROAD-7')).toContainEqual(
        expect.objectContaining({
          status: 'VIOLATION',
          message: `docs/roadmap/${ISSUE_LEDGER} must use the canonical immutable ledger shape`
        })
      )
      expect(conformIssueLedger(repository)).toEqual([])
    })
}

test('dependency links must be reciprocal', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('ki-blocks: []', 'ki-blocks: [TEST-002]'))
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ITEM-5', msg: "dependency 'TEST-002' does not exist" })
  )
  expect(hostedOutcomes(repository, 'ITEM-5')).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ status: 'VIOLATION', message: "dependency 'TEST-002' does not exist" })
    ])
  )
})

test('every emitted structural failure is visible through its catalogue criterion', () => {
  const repository = createFixture()
  rmSync(join(repository, 'docs', 'roadmap'), { recursive: true, force: true })
  expect(inspectRoadmap(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-1', msg: 'every repository keeps its roadmap in docs/roadmap/, a folder' })
  )
  expect(hostedOutcomes(repository, 'ROAD-1')).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: 'VIOLATION',
        message: 'every repository keeps its roadmap in docs/roadmap/, a folder'
      })
    ])
  )
})

test('a Knowledge Base keeps its roadmap in docs/roadmap/ under the one record model', () => {
  const repository = createFixture()
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\nrepo_type = "kb"\n\n[skills.ki-work-roadmap]\ncomponents = ["checker"]\n'
  )
  expect(unretiredFailures(repository)).toEqual([])
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'SCOPE-1')).toEqual([])
})

test('the old positions of the roadmap warn and are never read as records', () => {
  const repository = createFixture()
  const roadmap = join(repository, 'docs', 'roadmap')
  mkdirSync(join(repository, 'Streams', 'Roadmap'), { recursive: true })
  writeFileSync(join(repository, 'Streams', 'Roadmap', 'TEST-009-old-place.md'), '# Not read\n')
  writeFileSync(join(roadmap, 'TEST-008-old-place.md'), '# Not read\n')
  writeFileSync(join(roadmap, 'README.md'), '# Roadmap\n')
  const findings = inspectRoadmap(repository)
  expect(findings.filter((finding) => finding.level === 'FAIL')).toEqual([])
  expect(findings).toContainEqual(expect.objectContaining({ level: 'WARN', area: 'SCOPE-1', file: 'Streams/Roadmap' }))
  expect(findings).toContainEqual(
    expect.objectContaining({ level: 'WARN', area: 'ROAD-1', file: 'docs/roadmap/TEST-008-old-place.md' })
  )
  expect(findings).toContainEqual(
    expect.objectContaining({ level: 'WARN', area: 'ROAD-1', file: 'docs/roadmap/README.md' })
  )
  expect(findings.some((finding) => finding.file?.includes('TEST-009'))).toBe(false)
  expect(hostedOutcomes(repository, 'SCOPE-1')).toEqual([expect.objectContaining({ level: 'WARN' })])
})

test('a Knowledge Base still in Streams/Roadmap/ is warned on, not failed for its missing ledger or orientation', () => {
  const repository = createFixture()
  rmSync(join(repository, 'docs'), { recursive: true, force: true })
  rmSync(join(repository, 'ROADMAP.md'))
  mkdirSync(join(repository, 'Streams', 'Roadmap'), { recursive: true })
  const findings = inspectRoadmap(repository)
  expect(findings.filter((finding) => finding.level === 'FAIL')).toEqual([])
  expect(findings).toContainEqual(expect.objectContaining({ level: 'WARN', area: 'SCOPE-1' }))
  expect(conformIssueLedger(repository)).toEqual([])
})

test('items/ holds its records flat and opens on its folder page', () => {
  const repository = createFixture()
  const items = join(repository, 'docs', 'roadmap', 'items')
  mkdirSync(join(items, 'nested'))
  unlinkSync(join(items, '_index.md'))
  const findings = inspectRoadmap(repository)
  expect(findings).toContainEqual(
    expect.objectContaining({ level: 'FAIL', area: 'ROAD-1', file: 'docs/roadmap/items/nested' })
  )
  expect(findings).toContainEqual(
    expect.objectContaining({ level: 'WARN', area: 'ROAD-1', file: 'docs/roadmap/items/_index.md' })
  )
})

test('a theme slug is accepted and a legacy initiative warns', () => {
  const repository = createFixture()
  const item = join(repository, 'docs', 'roadmap', 'items', 'TEST-001-build-the-foundation.md')
  const text = readFileSync(item, 'utf8')
  writeFileSync(item, text.replace('ki-kind: deliver', 'ki-kind: deliver\nki-theme: other-theme'))
  expect(inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
  writeFileSync(item, text.replace('ki-kind: deliver', 'ki-kind: deliver\nki-initiative: other-theme'))
  expect(inspectRoadmap(repository).map((finding) => finding.msg)).toContain(
    'migration window: ki-initiative is retired; name the theme in ki-theme'
  )
})
