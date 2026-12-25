import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { DecisionRecordsRubricContext } from '../contexts/decision-records.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
const families = catalogue.families.filter((family) => family.code !== 'RUBRIC') as unknown as readonly RubricFamily<
  DecisionRecordsRubricContext,
  unknown
>[]
const items = families.flatMap((family) => family.items) as readonly RubricItem<unknown>[]
const familyModules = readdirSync(import.meta.dir)
  .filter((file) => file.endsWith('.ts') && file !== 'index.ts' && !file.endsWith('.test.ts'))
  .sort()

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

test('the structured catalogue preserves every decision-record criterion', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-decision-records')
  expect(catalogue.createSession).toBeFunction()
  expect(catalogue.families.map((family) => family.code)).toEqual([
    'RUBRIC',
    'FILENAME',
    'ROOT',
    'FM',
    'TYPE-FIT',
    'BODY',
    'INDEX',
    'DEPENDS'
  ])
  expect(items.map((item) => item.code)).toEqual([
    'FILENAME-0',
    'FILENAME-1',
    'FILENAME-2',
    'FILENAME-4',
    'FILENAME-5',
    'ROOT-1',
    'ROOT-2',
    'ROOT-3',
    'FM-0',
    'FM-3',
    'FM-4',
    'FM-5',
    'FM-6',
    'TYPE-FIT-1',
    'BODY-1',
    'BODY-3',
    'BODY-4',
    'BODY-5',
    'BODY-6',
    'BODY-7',
    'BODY-8',
    'BODY-9',
    'BODY-10',
    'BODY-11',
    'BODY-12',
    'INDEX-1',
    'INDEX-2',
    'INDEX-3',
    'INDEX-4',
    'INDEX-6',
    'INDEX-7',
    'INDEX-8',
    'DEPENDS-1',
    'DEPENDS-2',
    'DEPENDS-3',
    'DEPENDS-4'
  ])
  expect(items.filter((item) => item.judgment)).toHaveLength(9)
  expect(items.filter((item) => item.mechanical).every((item) => Boolean(item.mechanical?.remediation))).toBe(true)
  expect(
    items.filter((item) => item.mechanical?.conform).every((item) => item.mechanical?.remediation.class === 'automatic')
  ).toBe(true)
  expect(
    items
      .filter((item) => item.judgment)
      .every(
        (item) =>
          Boolean(item.judgment?.scope.trim()) &&
          Boolean(item.judgment?.prompt.trim()) &&
          item.judgment?.outcomes.length &&
          Boolean(item.judgment?.guidance.trim())
      )
  ).toBe(true)
})

test('each family module exports one complete family', async () => {
  for (const file of familyModules) {
    const module = (await import(`./${file}`)) as Record<string, unknown>
    expect(Object.keys(module)).toHaveLength(1)
    const family = Object.values(module)[0] as { code?: unknown; items?: unknown }
    expect(typeof family.code).toBe('string')
    expect(Array.isArray(family.items)).toBe(true)
  }
})

test('the session keeps one index draft and proposes all missing entries once', () => {
  const repository = tempDir('ki-decision-records-session-')
  temporaryDirectories.push(repository)
  const directory = join(repository, 'docs', 'decisions')
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-decision-records]\n')
  writeFileSync(join(directory, '_index.md'), '# Decisions\n')

  for (const [serial, title] of [
    ['001', 'First decision'],
    ['002', 'Second decision']
  ]) {
    const id = `ADR-EXAMPLE-${serial}`
    const slug = title.toLowerCase().replaceAll(' ', '-')
    writeFileSync(
      join(directory, `${id}-${slug}.md`),
      `---
ki-id: ${id}
title: '${title}'
date: 2026-07-27
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ${id}: ${title}

## Context

The collection needs a record.

## Decision

The repository records the decision.

## Consequences

The decision is available.
`
    )
  }

  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const subject = session.subjects[1]
  const rootContext = subject?.context()
  const family = families.find((candidate) => candidate.code === 'INDEX')
  const indexContext = family?.selectContext(rootContext as NonNullable<typeof rootContext>)
  const indexItem = family?.items.find((candidate) => candidate.code === 'INDEX-2')

  expect(subject?.context()).toBe(rootContext)
  expect(indexItem?.mechanical?.audit.run(indexContext as NonNullable<typeof indexContext>)[0]?.status).toBe(
    'VIOLATION'
  )

  indexItem?.mechanical?.conform?.run(indexContext as NonNullable<typeof indexContext>)

  expect(session.proposal().writes).toEqual([
    {
      path: 'docs/decisions/_index.md',
      content: expect.stringContaining(
        '1. [ADR-EXAMPLE-001](ADR-EXAMPLE-001-first-decision.md) — First decision\n' +
          '2. [ADR-EXAMPLE-002](ADR-EXAMPLE-002-second-decision.md) — Second decision'
      )
    }
  ])
})

test('repository-root Markdown is not treated as decision records', () => {
  const repository = tempDir('ki-decision-records-no-directory-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-decision-records]\n')
  writeFileSync(join(repository, 'README.md'), '# Repository\n')
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n')

  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const rootContext = session.subjects[1]?.context()
  const family = families.find((candidate) => candidate.code === 'FILENAME')
  const filenameContext = family?.selectContext(rootContext as NonNullable<typeof rootContext>)
  const filenameItem = family?.items.find((candidate) => candidate.code === 'FILENAME-0')

  expect(filenameItem?.mechanical?.audit.run(filenameContext as NonNullable<typeof filenameContext>)).toEqual([
    expect.objectContaining({ status: 'PASS' })
  ])
})

test('a scope may begin with a digit when the segment carries a letter', () => {
  const repository = tempDir('ki-decision-records-digit-scope-')
  temporaryDirectories.push(repository)
  const directory = join(repository, 'docs', 'decisions')
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-decision-records]\n')
  writeFileSync(
    join(directory, '_index.md'),
    '# Decisions\n\n1. [GDR-5GE-P2-001](GDR-5GE-P2-001-adopting-decision-records.md) — Adopting Decision Records\n'
  )
  writeFileSync(
    join(directory, 'GDR-5GE-P2-001-adopting-decision-records.md'),
    `---
ki-id: GDR-5GE-P2-001
title: 'Adopting Decision Records'
date: 2026-09-25
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
ki-decision-type: governance
---

# GDR-5GE-P2-001: Adopting Decision Records

## Context

The repository code leads with a digit.

## Decision

The collection uses that code unchanged as its scope.

## Consequences

One identifier serves the roadmap and the records.
`
  )

  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const rootContext = session.subjects[1]?.context() as NonNullable<DecisionRecordsRubricContext>
  const filename = families.find((candidate) => candidate.code === 'FILENAME')
  const root = families.find((candidate) => candidate.code === 'ROOT')

  expect(
    filename?.items
      .find((item) => item.code === 'FILENAME-0')
      ?.mechanical?.audit.run(filename.selectContext(rootContext))
  ).toEqual([expect.objectContaining({ status: 'PASS' })])
  expect(
    root?.items
      .find((item) => item.code === 'ROOT-2')
      ?.mechanical?.audit.run(root.selectContext(rootContext))
      .some((outcome) => outcome.status === 'VIOLATION')
  ).toBe(false)
})

test('a declared Decision Record scope is a finding, because the scope is always repo_code', () => {
  const repository = tempDir('ki-decision-records-scope-')
  temporaryDirectories.push(repository)
  const family = families.find((candidate) => candidate.code === 'ROOT')
  const item = family?.items.find((candidate) => candidate.code === 'ROOT-1')
  const audit = (configuration: Record<string, unknown>) => {
    const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration })
    const context = family?.selectContext(
      session.subjects[1]?.context() as NonNullable<ReturnType<(typeof session.subjects)[1]['context']>>
    )
    return item?.mechanical?.audit.run(context as NonNullable<typeof context>)
  }

  expect(audit({})).toEqual([{ status: 'PASS', message: 'No retired Decision Record scope is declared.' }])
  expect(audit({ scope: 'KI-PRINCIPAL' })).toEqual([
    {
      status: 'VIOLATION',
      message: '[skills.ki-decision-records].scope = "KI-PRINCIPAL" is retired; the scope is always repo_code.',
      subject: '.ki.toml'
    }
  ])
})

test('every record scope equals repo_code or begins with repo_code-, with no exception', () => {
  const recordFor = (id: string, title: string) => `---
ki-id: ${id}
title: '${title}'
date: 2026-10-08
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
---

# ${id}: ${title}

## Context

The repository records a decision.

## Decision

The repository adopts it.

## Consequences

The decision remains readable.
`
  const audit = (toml: string, ids: readonly string[], code = 'ROOT-2') => {
    const repository = tempDir('ki-decision-records-record-scope-')
    temporaryDirectories.push(repository)
    const directory = join(repository, 'docs', 'decisions')
    mkdirSync(directory, { recursive: true })
    writeFileSync(join(repository, '.ki.toml'), toml)
    for (const [index, id] of ids.entries())
      writeFileSync(join(directory, `${id}-decision-${index + 1}.md`), recordFor(id, `Decision ${index + 1}`))
    const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
    const family = families.find((candidate) => candidate.code === 'ROOT')
    const context = family?.selectContext(
      session.subjects[1]?.context() as NonNullable<ReturnType<(typeof session.subjects)[1]['context']>>
    )
    return family?.items
      .find((candidate) => candidate.code === code)
      ?.mechanical?.audit.run(context as NonNullable<typeof context>)
  }
  const declared = '[skills.ki-repo]\nrepo_code = "KI-TOOL-KI"\n'

  expect(audit(declared, ['GDR-KI-TOOL-KI-001', 'ADR-KI-TOOL-KI-CLI-001'])).toEqual([
    { status: 'PASS', message: 'Every record scope is KI-TOOL-KI or begins with KI-TOOL-KI-.' }
  ])
  expect(audit(declared, ['GDR-KI-TOOL-KI-001', 'GDR-KI-TOOLS-001', 'GDR-KI-FUNDAMENTALS-001'])).toEqual([
    {
      status: 'VIOLATION',
      message:
        'GDR-KI-FUNDAMENTALS-001 has scope KI-FUNDAMENTALS; the scope must be KI-TOOL-KI or begin with KI-TOOL-KI-, for example GDR-KI-TOOL-KI-NNN.',
      subject: 'GDR-KI-FUNDAMENTALS-001-decision-3.md'
    },
    {
      status: 'VIOLATION',
      message:
        'GDR-KI-TOOLS-001 has scope KI-TOOLS; the scope must be KI-TOOL-KI or begin with KI-TOOL-KI-, for example GDR-KI-TOOL-KI-NNN.',
      subject: 'GDR-KI-TOOLS-001-decision-2.md'
    }
  ])
  expect(audit('[skills.ki-repo]\nrepo_code = "5GE-DEMO"\n', ['GDR-5GE-DEMO-001', 'ADR-IBC2026-001'])).toEqual([
    expect.objectContaining({ status: 'VIOLATION', subject: 'ADR-IBC2026-001-decision-2.md' })
  ])
  const many = Array.from({ length: 20 }, (_, index) => `GDR-KI-TOOL-KI-${String(index + 1).padStart(3, '0')}`)
  expect(audit(declared, many.slice(1), 'ROOT-3')).toEqual([
    { status: 'PASS', message: 'The collection is within its ceiling.' }
  ])
  expect(audit(declared, many, 'ROOT-3')).toEqual([
    expect.objectContaining({ status: 'VIOLATION', message: 'The collection holds 20 records, at or past 20.' })
  ])
  expect(audit('[skills.ki-decision-records]\n', ['GDR-ANY-001'])).toEqual([
    { status: 'PASS', message: 'No repo_code is declared, so record scopes are not compared.' }
  ])
  expect(audit('not = [valid toml', ['GDR-ANY-001'])).toEqual([
    { status: 'PASS', message: 'No repo_code is declared, so record scopes are not compared.' }
  ])
  expect(audit('[skills.ki-repo]\nrepo_code = ""\n', ['GDR-ANY-001'])).toEqual([
    { status: 'PASS', message: 'No repo_code is declared, so record scopes are not compared.' }
  ])
})

// The decision index is the folder's `_index.md` in both shapes; a README.md or a same-name Decisions.md warns, alone
// or beside it, and is never read.
test('the decision index is _index.md in both shapes, an old-position page warning and never read', () => {
  const index1 = (pages: readonly string[], kb = false, old = false) => {
    const repository = tempDir('ki-decision-records-landing-')
    temporaryDirectories.push(repository)
    const kbPath = old ? ['Admin', 'Governance', 'Decisions'] : ['admin', 'governance', 'decisions']
    const directory = join(repository, ...(kb ? kbPath : ['docs', 'decisions']))
    mkdirSync(directory, { recursive: true })
    writeFileSync(
      join(repository, '.ki.toml'),
      kb ? '[skills.ki-repo]\nrepo_type = "kb"\n' : '[skills.ki-decision-records]\n'
    )
    for (const page of pages)
      writeFileSync(join(directory, page), '# Decisions\n\n1. [GDR-EXAMPLE-001](GDR-EXAMPLE-001-x.md) — x.\n')
    const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
    const rootContext = session.subjects[1]?.context() as NonNullable<DecisionRecordsRubricContext>
    const run = (familyCode: string, code: string) => {
      const family = families.find((candidate) => candidate.code === familyCode)
      const item = family?.items.find((candidate) => candidate.code === code)
      return item?.mechanical?.audit.run(family?.selectContext(rootContext) as never)
    }
    return {
      context: rootContext,
      index: run('INDEX', 'INDEX-1'),
      stale: run('INDEX', 'INDEX-3'),
      records: run('FILENAME', 'FILENAME-0')
    }
  }
  // ki takes a WARN outcome only from an item that declares it (`overrideLevels`).
  expect(items.find((candidate) => candidate.code === 'INDEX-1')?.mechanical?.overrideLevels).toContain('WARN')
  expect(index1(['_index.md']).index).toEqual([expect.objectContaining({ status: 'PASS', subject: '_index.md' })])
  expect(index1(['_index.md'], true).index).toEqual([expect.objectContaining({ status: 'PASS', subject: '_index.md' })])
  // A base not yet migrated keeps the old `Admin/Governance/Decisions/` spelling, which is still read.
  const unmigrated = index1(['_index.md'], true, true)
  expect(unmigrated.index).toEqual([expect.objectContaining({ status: 'PASS', subject: '_index.md' })])
  for (const [pages, kb, page] of [
    [['README.md'], false, 'README.md'],
    [['decisions.md'], false, 'decisions.md'],
    [['Decisions.md'], true, 'Decisions.md']
  ] as const) {
    const old = index1(pages, kb)
    expect(old.index).toEqual([expect.objectContaining({ status: 'VIOLATION', level: 'WARN', subject: page })])
    // The old page is not read: its entries are not checked.
    expect(old.context.index.indexIds).toEqual([])
    expect(old.stale).toEqual([expect.objectContaining({ status: 'NOT_APPLICABLE' })])
  }
  const both = index1(['_index.md', 'README.md'])
  expect(both.index).toEqual([expect.objectContaining({ status: 'VIOLATION', level: 'WARN', subject: 'README.md' })])
  // Neither page is read as a decision record.
  expect(both.records).toEqual([expect.objectContaining({ status: 'PASS' })])
  expect(index1([]).index).toEqual([expect.objectContaining({ status: 'VIOLATION', subject: '_index.md' })])
})
