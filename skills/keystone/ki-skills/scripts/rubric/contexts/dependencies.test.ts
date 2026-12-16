import { describe, expect, test } from 'bun:test'
import { findDependencyCycle, skillMentions } from './dependencies.ts'

describe('skillMentions', () => {
  test('classifies reliance cues and leaves routing mentions unflagged', () => {
    const body = [
      'This adapter composes `ki-env-binding` and adds its delta.',
      'The lifecycle is owned by `ki-work-roadmap`; route adoption through `ki-work-recurring`.',
      'Follow `ki-authoring` for Markdown; apply the `ki-git` policy as defined in `ki-engineering`.',
      '```',
      'fenced `ki-ignored` mention',
      '```'
    ].join('\n')
    expect(skillMentions(body)).toEqual([
      { name: 'ki-env-binding', line: 1, reliance: true },
      { name: 'ki-work-roadmap', line: 2, reliance: false },
      { name: 'ki-work-recurring', line: 2, reliance: false },
      { name: 'ki-authoring', line: 3, reliance: true },
      { name: 'ki-git', line: 3, reliance: true },
      { name: 'ki-engineering', line: 3, reliance: true }
    ])
  })

  test('ignores non-skill ki tokens', () => {
    expect(skillMentions('run `ki repo audit` and read `ki-skills:rubric`')).toEqual([])
  })

  test('ignores KI front-matter field names but keeps skill names beside them', () => {
    const body = [
      'Its `_index.md` carries `ki-role`, `ki-workers`, `ki-parent` and `ki-description`.',
      'A record keeps `ki-id` and `ki-since`; follow `ki-work-package` for the rest.'
    ].join('\n')
    expect(skillMentions(body)).toEqual([{ name: 'ki-work-package', line: 2, reliance: true }])
  })

  test('ignores the Repository shapes (11) note, ledger and registry fields', () => {
    const body =
      'A note carries `ki-note-type` and `ki-updated`; the ledger `ki-last-id` and `ki-areas`; a Project `ki-slug`.'
    expect(skillMentions(body)).toEqual([])
  })

  test('ignores the work package primary-repository field', () => {
    expect(skillMentions('`ki-repositories` with its `ki-primary-repository`')).toEqual([])
  })
})

describe('findDependencyCycle', () => {
  const graph = [
    { name: 'a', dependsOn: ['b'], optionalDependsOn: [] },
    { name: 'b', dependsOn: [], optionalDependsOn: ['c'] },
    { name: 'c', dependsOn: ['a'], optionalDependsOn: [] },
    { name: 'd', dependsOn: ['b'], optionalDependsOn: [] }
  ]

  test('returns the path of a cycle through the start skill', () => {
    expect(findDependencyCycle(graph, 'a')).toEqual(['a', 'b', 'c', 'a'])
  })

  test('returns null when the start skill is not on a cycle', () => {
    expect(findDependencyCycle(graph, 'd')).toBeNull()
  })
})
