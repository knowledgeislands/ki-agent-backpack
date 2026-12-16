import { describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { TriggerCaseEvidence } from '../contexts/contexts.ts'
import { parseTriggerCases, rank, triggerResults } from '../contexts/description-trigger.ts'
import { privateNameHits, privateNameMatcher, readPrivateNames, rosterActors } from '../contexts/private-names.ts'
import { createKiSkillsSession } from '../contexts/subjects.ts'
import { COLLISION } from './collision.ts'
import { GENERAL } from './general.ts'

// Neutral fixture names: none is a real actor, machine, owner or root.
const NAMES = { actors: ['quill-bot'], owners: ['robin'], machines: ['vega'], roots: ['~/work'] }
const home = ['', 'Users', 'alex', 'project'].join('/')

describe('GEN-1 private names', () => {
  test('the matcher catches each kind and spares model ids and longer words', () => {
    const matches = privateNameMatcher(NAMES)
    expect(matches(`open ${home}`)).toBe(true)
    expect(matches('cd ~/work/example')).toBe(true)
    expect(matches('run on vega')).toBe(true)
    expect(matches('Quill Bot keeps it')).toBe(true)
    expect(matches('ask Robin')).toBe(true)
    expect(matches('the Vega family; gpt-6.1-vega; vegan, ~/workspace')).toBe(false)
    expect(matches('the housekeeper keeps it')).toBe(false)
  })

  test('hits name file and line, skip binary files and honour an allowed product fact', () => {
    const files = [
      { file: 'skills/a/SKILL.md', text: 'fine\nrun on vega\n' },
      { file: 'skills/a/image.bin', text: 'vega\0' }
    ]
    expect(privateNameHits(files, NAMES)).toEqual([{ file: 'skills/a/SKILL.md', line: 2, text: 'run on vega' }])
    expect(privateNameHits(files, NAMES, [{ file: 'skills/a/SKILL.md', text: 'on vega', why: 'product' }])).toEqual([])
  })

  test('reads the declared table and no roster without a registry', () => {
    const declared = readPrivateNames({ private_names: { ...NAMES, allowed: [{ file: 'f', text: 't' }] } })
    expect(declared.names).toEqual(NAMES)
    expect(declared.allowed).toEqual([{ file: 'f', text: 't', why: '' }])
    expect(readPrivateNames({}).names.actors).toEqual([])
    expect(rosterActors({ KI_STATE_HOME: tmpdir() }, tmpdir()).read).toBe(false)
  })

  test('reads the store roster through the registry', () => {
    const root = tempDir('ki-skills-roster-')
    mkdirSync(join(root, 'store/roster/actors/quill-bot'), { recursive: true })
    writeFileSync(join(root, 'registry.toml'), `[repositories."store"]\npath = "${join(root, 'store')}"\n`)
    expect(rosterActors({ KI_STATE_HOME: root }, root)).toEqual({ read: true, actors: ['quill-bot'] })
  })

  test('the session audits each skill against the declared names', () => {
    const repository = tempDir('ki-skills-general-')
    mkdirSync(join(repository, 'skills/group/ki-example/references'), { recursive: true })
    writeFileSync(
      join(repository, 'skills/group/ki-example/SKILL.md'),
      '---\nname: ki-example\ndescription: Use for fixture work.\n---\n\n# Example\n'
    )
    writeFileSync(join(repository, 'skills/group/ki-example/references/notes.md'), 'Run it on vega.\n')
    const session = createKiSkillsSession({
      mode: 'audit',
      repository,
      userHome: tmpdir(),
      configuration: { private_names: NAMES },
      packageScriptClaims: []
    })
    const subject = session.subjects.find((candidate) => candidate.families.includes('GEN'))
    const [item] = GENERAL.items
    const outcomes = item?.mechanical?.audit.run(GENERAL.selectContext(subject?.context() ?? {}))
    expect(outcomes).toEqual([
      {
        status: 'VIOLATION',
        message: 'line 1: names a home path, machine, owner or roster actor — Run it on vega.',
        subject: 'skills/group/ki-example/references/notes.md'
      }
    ])
    expect(item?.mechanical?.level).toBe('FAIL')
  })
})

describe('COLL-3 description trigger cases', () => {
  const targets = [
    { name: 'ki-toml', description: 'Format TOML files to the house style.' },
    { name: 'ki-notes', description: 'Write markdown notes and guides.' },
    { name: 'ki-other', description: 'Plan roadmap work.' },
    { name: 'ki-extra', description: 'Audit repositories.' }
  ]
  const coll3 = COLLISION.items.find((item) => item.code === 'COLL-3')
  const run = (triggerCases: TriggerCaseEvidence) => coll3?.mechanical?.audit.run({ targets, triggerCases })

  test('ranks by rare shared terms', () => {
    const docs = new Map(targets.map((t) => [t.name, `${t.name} ${t.description}`]))
    expect(rank('format this toml file', docs)[0]).toBe('ki-toml')
    const cases = parseTriggerCases('[ki-toml]\nyes = ["format this toml file"]\nno = ["write markdown notes"]\n')
    expect(triggerResults(cases, docs).map((r) => r.ok)).toEqual([true, true])
  })

  test('passes, fails and reports known misses', () => {
    expect(run({ state: 'absent' })?.[0]?.status).toBe('NOT_APPLICABLE')
    expect(run({ state: 'unreadable', issue: 'bad' })?.[0]?.status).toBe('VIOLATION')
    const good = parseTriggerCases('[ki-toml]\nyes = ["format this toml file"]\nno = ["write markdown notes"]\n')
    expect(run({ state: 'read', cases: good })).toEqual([
      { status: 'PASS', message: '2 trigger cases across 1 skills rank as expected' }
    ])
    const bad = parseTriggerCases(
      '[ki-toml]\nyes = ["write markdown notes"]\nno = ["format toml", "toml style"]\nknown_lexical_misses = ["toml style"]\n[ki-gone]\nyes = ["x"]\n'
    )
    expect(run({ state: 'read', cases: bad })?.map((o) => o.status)).toEqual([
      'VIOLATION',
      'VIOLATION',
      'VIOLATION',
      'INFO'
    ])
    expect(coll3?.mechanical?.heuristic).toBe(true)
  })

  test('refuses a malformed cases file', () => {
    expect(() => parseTriggerCases('[ki-toml]\nmaybe = ["x"]\n')).toThrow('unknown keys')
    expect(() => parseTriggerCases('[ki-toml]\nno = []\nknown_lexical_misses = ["x"]\n')).toThrow('not in no')
  })
})
