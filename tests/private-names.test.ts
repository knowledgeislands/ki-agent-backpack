import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import {
  filesUnder,
  type PrivateNames,
  privateNameHits,
  privateNameMatcher,
  readPrivateNames,
  rosterActors
} from '../skills/keystone/ki-skills/scripts/rubric/contexts/private-names.ts'

/**
 * Skills hold only the general method (SETUP-STAYS a, REGISTRY-PATHS a). A host, a person, a machine, a path or a model
 * that names one owner's setup stays in the Cairn store (`BOTS.md`, a roster soul) and never in `skills/**`. This scan
 * covers the whole `skills/` tree, shelf pages included, with the engine `ki-skills` GEN-1 audits each skill with, and
 * fails on a home path or repositories root, a machine name, the owner's name or a roster actor.
 *
 * The names are the `[skills.ki-skills] private_names` table in `.ki.toml`, so the scan means the same where the store
 * is absent (CI), joined with the store roster's live actors where the local KI registry holds the store. A genuine
 * product fact is allowed in that table's `allowed` list by its file and exact text.
 */
const root = resolve(import.meta.dir, '..')

const configuration = (Bun.TOML.parse(readFileSync(join(root, '.ki.toml'), 'utf8')) as {
  skills?: Record<string, Record<string, unknown>>
}).skills?.['ki-skills'] ?? {}
const declared = readPrivateNames(configuration)

test('the repository declares the private names the scan holds without the store', () => {
  for (const list of ['actors', 'owners', 'machines', 'roots'] as const)
    expect(declared.names[list].length).toBeGreaterThan(0)
})

test('skills name no home path, machine or roster actor', () => {
  const names: PrivateNames = {
    ...declared.names,
    actors: [...declared.names.actors, ...rosterActors().actors]
  }
  const files = filesUnder(join(root, 'skills')).map((path) => ({
    file: relative(root, path),
    text: readFileSync(path, 'utf8')
  }))
  const hits = privateNameHits(files, names, declared.allowed).map((hit) => `${hit.file}:${hit.line}: ${hit.text}`)
  expect(hits).toEqual([])
})

test('the scan catches each kind of private name', () => {
  const matches = privateNameMatcher(declared.names)
  const [machine] = declared.names.machines as [string]
  const actor = declared.names.actors.find((name) => name.includes('-')) ?? (declared.names.actors[0] as string)
  const [rootPath] = declared.names.roots as [string]
  expect(matches('open /Users/alex/project')).toBe(true)
  expect(matches(`cd ${rootPath}/example`)).toBe(true)
  expect(matches('under ~/.claude and ~/.orca/bots')).toBe(false)
  expect(matches(`run on ${machine}`)).toBe(true)
  expect(matches(`GPT-6.2 ${machine[0]?.toUpperCase()}${machine.slice(1)} family; gpt-6.1-${machine}`)).toBe(false)
  expect(matches(`${actor.replace(/-/g, ' ')} keeps it`)).toBe(true)
  expect(matches('the housekeeper keeps it')).toBe(false)
  expect(matches(`${machine}id and ${machine}form`)).toBe(false)
})
