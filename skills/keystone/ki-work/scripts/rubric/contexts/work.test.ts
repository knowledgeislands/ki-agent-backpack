import { afterEach, expect, test } from 'bun:test'
import { rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { createWorkSession } from './work.ts'

const directories: string[] = []

afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

test('one session carries adapter selection, the Linear adapter, the Project registry and recurring-work templates', () => {
  const repository = tempDir('ki-work-session-')
  directories.push(repository)
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_type = "project"\n[skills.ki-work]\nadapter = "roadmap"\n'
  )
  const session = createWorkSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  expect(session.subjects.map((subject) => subject.families)).toEqual([['SELECT', 'LINEAR', 'PROJ'], ['HOUSE']])
  for (const subject of session.subjects) {
    const context = subject.context()
    expect(context.selection.outcomes.length).toBeGreaterThan(0)
    expect(context.templates.outcomes.map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
  }
})
