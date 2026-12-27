import { afterEach, expect, test } from 'bun:test'
import { rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { createChangeManagementSession } from './change-management.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const sessionFor = (content: string) => {
  const repository = tempDir('ki-linear-adapter-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, '.ki.toml'), content)
  return createChangeManagementSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
}

test('Linear adapter requires inspectable workflow metadata without remote execution', () => {
  const session = sessionFor(`
[skills.ki-repo]
repo_type = "project"

[skills.ki-work]
adapter = "linear"
linear_team = "ENG"
linear_metadata_owner = "team-workflow-owner"
linear_dependencies = "documented relation mapping"
linear_hierarchy = "documented parent/sub-issue mapping"

[skills.ki-work.linear_lifecycle]
queue = "Backlog"
ready = "Todo"
review = "In Review"
done = "Done"
`)
  const context = session.subjects[0]?.context()
  expect(context?.linear.selection.every((outcome) => outcome.status === 'PASS')).toBeTrue()
  expect(context?.linear.mapping.every((outcome) => outcome.status === 'PASS')).toBeTrue()
  expect(context?.selection.outcomes).toEqual([expect.objectContaining({ status: 'PASS' })])
  expect(session.proposal()).toEqual({ writes: [] })
})

test('Linear adapter fails closed on an incomplete mapping', () => {
  const session = sessionFor(`
[skills.ki-work]
adapter = "linear"
linear_team = "ENG"
linear_metadata_owner = "team-workflow-owner"
linear_dependencies = "relations"
linear_hierarchy = "relations"

[skills.ki-work.linear_lifecycle]
queue = "Backlog"
done = "Done"
`)
  const outcomes = session.subjects[0]?.context().linear.mapping ?? []
  expect(outcomes).toEqual(expect.arrayContaining([expect.objectContaining({ status: 'VIOLATION' })]))
  expect(session.proposal()).toEqual({ writes: [] })
})

test('Linear keys need the linear selection, a valid team and no unknown key', () => {
  const selection =
    sessionFor(`
[skills.ki-work]
adapter = "roadmap"
linear_team = "eng"
linear_colour = "blue"
`).subjects[0]?.context().linear.selection ?? []
  expect(selection.map(({ message }) => message)).toEqual([
    'The shared selector must choose adapter = "linear".',
    '[skills.ki-work].linear_team must be an uppercase team key.',
    'Unrecognised Linear configuration key: linear_colour.'
  ])
})

test('Linear checks are not applicable where linear is not selected', () => {
  const context = sessionFor(
    '[skills.ki-work]\nadapter = "roadmap"\n\n[skills.ki-work-roadmap]\n'
  ).subjects[0]?.context()
  expect(context?.linear.selection).toEqual([expect.objectContaining({ status: 'NOT_APPLICABLE' })])
  expect(context?.linear.mapping).toEqual([expect.objectContaining({ status: 'NOT_APPLICABLE' })])
})
