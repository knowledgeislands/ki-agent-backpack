import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { readRegistry } from '../evals/skill-reach-check.ts'

/**
 * Skills hold only the general method (SETUP-STAYS a, REGISTRY-PATHS a). A host, a person, a machine, a path or a model
 * that names one owner's setup stays in the Cairn store (`BOTS.md`, a roster soul) and never in `skills/**`. This scan
 * fails on:
 *
 * - a home or repository path (`/Users/<name>`, `~/kis`): a location resolves through the local KI registry, and a skill
 *   names a repository by its registered name;
 * - a machine name (`sol`, `terra`);
 * - an actor name from the Cairn store's roster.
 *
 * The roster is read from the store when the local KI registry knows it, and joined with a small fixed list so the scan
 * means the same where the store is absent (CI). A genuine product fact is allowed by naming its file and the exact text.
 */
const root = resolve(import.meta.dir, '..')

/** The roster's folder names, fixed so the scan holds without the store; the store's live names are added to it. */
const FIXED_ACTORS = [
  'bastion',
  'ceiba',
  'eugene',
  'evenward',
  'ferris',
  'gilder',
  'hob-sol',
  'hob-terra',
  'kinward',
  'kitteth',
  'limner',
  'loreward',
  'lumen',
  'lupin',
  'moss',
  'parley',
  'poise',
  'quire',
  'rumi',
  'sage',
  'scree',
  'vellum',
  'wayland',
  'wicket'
]
const MACHINES = ['sol', 'terra']
const OWNER = ['kris']
const STORE_ID = 'ki-cairn-store'

/** A hit the scan allows: the file and the exact text that is a genuine product fact, with the reason. */
type Allowed = { file: string; text: string; why: string }
const ALLOWED: Allowed[] = []

function rosterNames(): string[] {
  const store = readRegistry().get(STORE_ID)
  const actors = store ? join(store, 'roster', 'actors') : ''
  if (!actors || !existsSync(actors)) return []
  return readdirSync(actors).filter((n) => !n.startsWith('.') && statSync(join(actors, n)).isDirectory())
}

function words(names: string[], flags = 'i'): RegExp {
  const alt = [...new Set(names)].map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[- ]')).join('|')
  return new RegExp(`(?<![\\w-])(${alt})(?![\\w-])`, flags)
}

/** A home path or `~/kis`; `/Users/example`, `/Users/me` and `/Users/someone` are neutral fixture homes. */
const PATHS = /\/Users\/(?!(?:example|me|someone)\b)[A-Za-z]|~\/kis\b/
/** A model id such as `gpt-6.1-sol`: OpenAI's Sol and Terra model families are product facts, not machines. */
const MODEL_ID = /gpt-[\w.]+-(?:sol|terra)\b/g

function files(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...files(path))
    else if (entry.isFile()) out.push(path)
  }
  return out
}

/** Every `file:line: text` in `skills/**` that names a path, a machine or an actor and is not allowed. */
export function privateNameHits(actors: string[] = [...FIXED_ACTORS, ...rosterNames()]): string[] {
  const named = words([...actors, ...OWNER])
  const machine = words(MACHINES, '')
  const hits: string[] = []
  for (const path of files(join(root, 'skills'))) {
    const text = readFileSync(path, 'utf8')
    if (text.includes('\0')) continue
    const rel = relative(root, path)
    text.split('\n').forEach((line, i) => {
      const plain = line.replace(MODEL_ID, '')
      if (!PATHS.test(plain) && !named.test(plain) && !machine.test(plain)) return
      if (ALLOWED.some((a) => a.file === rel && line.includes(a.text))) return
      hits.push(`${rel}:${i + 1}: ${line.trim().slice(0, 140)}`)
    })
  }
  return hits
}

test('skills name no home path, machine or roster actor', () => {
  expect(privateNameHits()).toEqual([])
})

test('the scan catches each kind of private name', () => {
  const named = words(FIXED_ACTORS)
  const machine = words(MACHINES, '')
  expect(PATHS.test('open /Users/alex/project')).toBe(true)
  expect(PATHS.test('cd ~/kis/example')).toBe(true)
  expect(PATHS.test('under ~/.claude and ~/.orca/bots')).toBe(false)
  expect(machine.test('run on sol')).toBe(true)
  expect(machine.test('GPT-6.2 Sol and Terra families; solid, terraform')).toBe(false)
  expect(named.test('Hob Terra keeps it')).toBe(true)
  expect(named.test('the housekeeper keeps it')).toBe(false)
})
