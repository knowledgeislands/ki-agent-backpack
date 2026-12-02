import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { inspectRoadmap } from '../contexts/roadmap-evidence.ts'
import catalogue from './index.ts'

const directories: string[] = []
afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const record = (id: string, slug: string, discussion: string): [string, string] => [
  `${id}-${slug}.md`,
  `---
ki-id: ${id}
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

## Discussion

${discussion}
`
]

const fixture = (...records: [string, string][]): string => {
  const repository = mkdtempSync(join(tmpdir(), 'ki-work-roadmap-links-'))
  directories.push(repository)
  mkdirSync(join(repository, 'docs', 'roadmap', 'items'), { recursive: true })
  writeFileSync(join(repository, 'docs', 'roadmap', 'items', '_index.md'), '# Roadmap records\n')
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\nrepo_code = "TEST"\n\n[skills.ki-work-roadmap]\n')
  for (const [name, text] of records) writeFileSync(join(repository, 'docs', 'roadmap', 'items', name), text)
  return repository
}

const item7 = (repository: string) => inspectRoadmap(repository).filter((finding) => finding.area === 'ITEM-7')

describe('ITEM-7 warns on links to pruned records', () => {
  test('is a WARN item in the catalogue', () => {
    const items: readonly { code: string; mechanical?: { level?: string } }[] = catalogue.families.flatMap(
      (family): readonly { code: string; mechanical?: { level?: string } }[] => family.items
    )
    expect(items.find((candidate) => candidate.code === 'ITEM-7')?.mechanical?.level).toBe('WARN')
  })

  test('flags a relative link to a record no longer on disc and suggests ki link', () => {
    const repository = fixture(
      record('TEST-002', 'second-slice', 'Follows [TEST-001](TEST-001-build-the-foundation.md#goal).')
    )
    const [finding, ...rest] = item7(repository)
    expect(rest).toEqual([])
    expect(finding?.level).toBe('WARN')
    expect(finding?.file).toBe('docs/roadmap/items/TEST-002-second-slice.md')
    expect(finding?.msg).toContain('links pruned record TEST-001')
    expect(finding?.msg).toContain('`ki link TEST-001`')
  })

  test('passes a live record, a commit-pinned URL and a link to another kind of file', () => {
    const repository = fixture(
      record('TEST-001', 'build-the-foundation', 'Nothing links out.'),
      record(
        'TEST-002',
        'second-slice',
        [
          'Follows [TEST-001](TEST-001-build-the-foundation.md).',
          'Was [TEST-000 (pruned)](https://github.com/o/r/blob/0123abc/docs/roadmap/TEST-000-old-slice.md).',
          'See [the guide](../guides/missing-guide.md).'
        ].join('\n')
      )
    )
    expect(item7(repository)).toEqual([])
  })
})
