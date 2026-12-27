import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { createChangeManagementSession } from './change-management.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const audit = (config: string) => {
  const repository = tempDir('ki-work-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, '.ki.toml'), config)
  return createChangeManagementSession({
    mode: 'audit',
    repository,
    userHome: '/tmp',
    configuration: {}
  }).subjects[0]?.context().selection.outcomes
}

test('requires the selected adapter to be declared and applicable', () => {
  expect(audit('[skills.ki-work]\nadapter = "roadmap"\n')).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ status: 'VIOLATION', message: expect.stringContaining('ki-work-roadmap') })
    ])
  )
  expect(audit('[skills.ki-work]\nadapter = "roadmap"\n')).not.toEqual(
    expect.arrayContaining([expect.objectContaining({ status: 'PASS' })])
  )
})

test('the one roadmap adapter serves a Knowledge Base, and kb-streams warns as the old form', () => {
  expect(
    audit('[skills.ki-repo]\nrepo_type = "kb"\n\n[skills.ki-work]\nadapter = "roadmap"\n\n[skills.ki-work-roadmap]\n')
  ).toEqual([expect.objectContaining({ status: 'PASS', message: expect.stringContaining('ki-work-roadmap') })])
  expect(
    audit(
      '[skills.ki-repo]\nrepo_type = "kb"\n\n[skills.ki-work]\nadapter = "kb-streams"\n\n[skills.ki-work-roadmap]\n'
    )
  ).toEqual([
    expect.objectContaining({
      status: 'VIOLATION',
      level: 'WARN',
      message: expect.stringContaining('selects the one roadmap adapter')
    })
  ])
})

test('resolves valid local and remote adapters from declared tables', () => {
  expect(
    audit(
      '[skills.ki-repo]\nrepo_type = "project"\nprimary_shape = "ki-repo-project"\n[skills.ki-work]\nadapter = "roadmap"\n\n[skills.ki-work-roadmap]\n'
    )
  ).toEqual([expect.objectContaining({ status: 'PASS', message: expect.stringContaining('ki-work-roadmap') })])
  expect(
    audit(
      '[skills.ki-repo]\nrepo_type = "project"\nprimary_shape = "ki-repo-project"\n[skills.ki-work]\nadapter = "linear"\nlinear_team = "ENG"\n'
    )
  ).toEqual([expect.objectContaining({ status: 'PASS', message: expect.stringContaining('Linear adapter') })])
  expect(audit('[skills.ki-repo]\nrepo_type = "project"\n[skills.ki-work]\nadapter = "linear"\n')).toEqual([
    expect.objectContaining({ status: 'VIOLATION', message: expect.stringContaining('linear_ keys') })
  ])
})

test('does not resolve adapters against an unsupported explicit repository kind', () => {
  for (const kind of ['repository', '', 'mcp'])
    for (const [adapter, declaration] of [
      ['roadmap', '[skills.ki-work-roadmap]'],
      ['linear', 'linear_team = "ENG"']
    ])
      expect(
        audit(`[skills.ki-repo]\nrepo_type = "${kind}"\n[skills.ki-work]\nadapter = "${adapter}"\n${declaration}`)
      ).toContainEqual(
        expect.objectContaining({ status: 'VIOLATION', message: expect.stringContaining('Invalid repository kind') })
      )
})

test("reports a Capital's Project registry close-out under PROJ", () => {
  const repository = tempDir('ki-work-')
  temporaryDirectories.push(repository)
  const capital = 'https://github.com/example/capital'
  writeFileSync(
    join(repository, '.ki.toml'),
    `[skills.ki-repo]\nrepo_type = "kb"\nrepository = "${capital}"\ncapital = "${capital}"\n`
  )
  mkdirSync(join(repository, 'docs', 'roadmap', 'projects'), { recursive: true })
  writeFileSync(join(repository, 'docs', 'roadmap', 'projects', '_index.md'), '# Projects\n')
  writeFileSync(
    join(repository, 'docs', 'roadmap', 'projects', 'finished.md'),
    '---\nki-note-type: streams/project\nki-slug: finished\nki-lifecycle: completed\n---\n\n# Finished\n\n## Notes\n'
  )
  const session = createChangeManagementSession({ mode: 'audit', repository, userHome: '/tmp', configuration: {} })
  expect(session.subjects[0]?.families).toEqual(['SELECT', 'LINEAR', 'PROJ'])
  expect(session.subjects[0]?.context().projects.closeOut).toContainEqual(
    expect.objectContaining({ status: 'VIOLATION', subject: join('docs', 'roadmap', 'projects', 'finished.md') })
  )
  expect(session.subjects[0]?.context().projects.ideaStage).toEqual([
    expect.objectContaining({ status: 'NOT_APPLICABLE' })
  ])
  expect(session.subjects[0]?.context().projects.noteFields).toEqual([expect.objectContaining({ status: 'PASS' })])
  expect(session.subjects[0]?.context().projects.upward).toEqual([expect.objectContaining({ status: 'PASS' })])
  expect(session.subjects[0]?.context().projects.folders).toEqual([expect.objectContaining({ status: 'PASS' })])
})
