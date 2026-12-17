import { afterAll, afterEach, beforeAll, describe, expect, test } from 'bun:test'
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome, RubricItem } from '../../shared/rubric.ts'
import { BOUNDARY } from '../items/boundary.ts'
import { CONFIG } from '../items/configuration.ts'
import { FOLDER } from '../items/folder.ts'
import { LIFECYCLE } from '../items/lifecycle.ts'
import { RECORD } from '../items/records.ts'
import { STRUCTURE } from '../items/structure.ts'
import { createWorkPackageSession, roleCatalogue, type WorkPackageRubricContext } from './work-package.ts'

const roots: string[] = []

/** The audit reads pulled records through the local ki registry, so every test starts from an empty one. */
const registryHome = process.env.KI_STATE_HOME
const emptyRegistry = tempDir('ki-registry-')
beforeAll(() => {
  process.env.KI_STATE_HOME = emptyRegistry
})
afterAll(() => {
  if (registryHome === undefined) delete process.env.KI_STATE_HOME
  else process.env.KI_STATE_HOME = registryHome
  rmSync(emptyRegistry, { recursive: true, force: true })
})

afterEach(() => {
  process.env.KI_STATE_HOME = emptyRegistry
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const fixture = (): string => {
  const root = tempDir('ki-work-package-')
  roots.push(root)
  return root
}

const write = (root: string, path: string, text: string): void => {
  const file = join(root, path)
  mkdirSync(join(file, '..'), { recursive: true })
  writeFileSync(file, text)
}

type Entry = {
  readonly id: string
  readonly fields?: readonly string[]
  readonly drop?: readonly string[]
  readonly body?: string
  readonly changes?: readonly string[]
  /** Write the fields without the `ki-` prefix, as packages written before the prefix do. */
  readonly bare?: boolean
}

const BASE_FIELDS = (id: string): Record<string, string> => ({
  id: `id: ${id}`,
  parent: 'parent: ki.summit',
  level: 'level: regular',
  description: 'description: Pilots the package shape. Takes pilot units. Not for other work.',
  worker: 'worker: agent',
  supervisor: 'supervisor: owner',
  role: 'role: warden',
  'created-at': 'created-at: 2026-11-01T10:00:00Z',
  repositories: 'repositories:\n  - ki-agent-backpack',
  'primary-repository': 'primary-repository: ki-agent-backpack',
  state: 'state: with-worker',
  since: 'since: 2026-11-09T10:00:00Z'
})

/** A field line with its top-level key given the `ki-` prefix, as every entry file field takes. */
const prefixed = (line: string): string => line.replace(/^(?!ki-)([a-z-]+):/, 'ki-$1:')

/**
 * An entry file: the base fields less `drop`, plus `fields`, each top-level key given the `ki-` prefix unless `bare`,
 * then the standard body.
 */
const entry = ({ id, fields = [], drop = [], body, changes = ['10-pilot.change.md'], bare = false }: Entry): string => {
  const base = Object.entries(BASE_FIELDS(id))
    .filter(([key]) => !drop.includes(key))
    .map(([, line]) => (bare ? line : prefixed(line)))
  const links = changes.length > 0 ? changes.map((target) => `- [${target}](${target}) - in hand.`).join('\n') : 'None'
  return [
    '---',
    ...base,
    ...fields.map((line) => (bare ? line : prefixed(line))),
    '---',
    '',
    body ??
      [
        `# ${id}`,
        '',
        '## Goals',
        '',
        'Pilot the shape.',
        '',
        '## Scope',
        '',
        'In: the pilot. Out: everything else. Works mainly in ki-agent-backpack and may change others.',
        '',
        "Signposts: the standard's defaults.",
        '',
        '## Now',
        '',
        '- The pilot runs.',
        '',
        '## Held',
        '',
        'None',
        '',
        '## Changes',
        '',
        links,
        ''
      ].join('\n')
  ].join('\n')
}

const MAIN = entry({
  id: 'ki.summit',
  drop: ['parent'],
  fields: ['territory-mode: delivery'],
  changes: []
}).replace('level: regular', 'level: territory')

/** A store with the territory's summit and one regular package, `ki.pilot`, each passing. */
const store = (pilot: Partial<Entry> = {}): string => {
  const root = fixture()
  write(root, 'work/ki/ki.summit/_index.md', MAIN)
  write(root, 'work/ki/ki.pilot/_index.md', entry({ id: 'ki.pilot', ...pilot }))
  write(root, 'work/ki/ki.pilot/10-pilot.change.md', '# Pilot\n')
  return root
}

const context = (
  root: string,
  configuration: Readonly<Record<string, unknown>> | null = {}
): WorkPackageRubricContext => {
  const session = createWorkPackageSession({
    mode: 'audit',
    repository: root,
    userHome: tmpdir(),
    configuration: configuration as Readonly<Record<string, unknown>>
  })
  const found = session.subjects[0]?.context()
  if (!found) throw new Error('ki-work-package session did not expose its subject')
  return found as WorkPackageRubricContext
}

const run = <Context>(
  family: { items: readonly RubricItem<Context>[]; selectContext: (root: WorkPackageRubricContext) => Context },
  code: string,
  root: WorkPackageRubricContext
): readonly AuditOutcome[] => {
  const item = family.items.find((candidate) => candidate.code === code)
  if (!item?.mechanical) throw new Error(`${code} mechanical item is missing`)
  return item.mechanical.audit.run(family.selectContext(root))
}

const statuses = (outcomes: readonly AuditOutcome[]): string[] =>
  outcomes.map((outcome) => (outcome.status === 'VIOLATION' ? (outcome.level ?? 'VIOLATION') : outcome.status))

const messages = (outcomes: readonly AuditOutcome[]): string => outcomes.map((outcome) => outcome.message).join('\n')

describe('a store in the standard shape', () => {
  test('passes every mechanical item', () => {
    const found = context(store())
    for (const [family, codes] of [
      [CONFIG, ['CONFIG-1']],
      [STRUCTURE, ['STRUCTURE-1', 'STRUCTURE-2']],
      [RECORD, ['RECORD-1', 'RECORD-2', 'RECORD-4']],
      [LIFECYCLE, ['LIFECYCLE-1', 'LIFECYCLE-3']],
      [FOLDER, ['FOLDER-1', 'FOLDER-4', 'FOLDER-8']],
      [BOUNDARY, ['BOUNDARY-1']]
    ] as const)
      for (const code of codes)
        expect({ code, outcomes: statuses(run(family as never, code, found)) }).toEqual({ code, outcomes: ['PASS'] })
  })

  test('a done/ folder of landed evidence is no sub-package, stray folder or record, and passes every mechanical item', () => {
    const root = store()
    write(root, 'work/ki/ki.pilot/done/10-pilot.md', '# Pilot\n\nLanded.\n')
    const found = context(root)
    for (const [family, codes] of [
      [STRUCTURE, ['STRUCTURE-1', 'STRUCTURE-2']],
      [RECORD, ['RECORD-1', 'RECORD-2', 'RECORD-4']],
      [LIFECYCLE, ['LIFECYCLE-1', 'LIFECYCLE-3']],
      [FOLDER, ['FOLDER-1', 'FOLDER-4', 'FOLDER-8', 'FOLDER-9', 'FOLDER-15']],
      [BOUNDARY, ['BOUNDARY-1']]
    ] as const)
      for (const code of codes)
        expect({ code, outcomes: statuses(run(family as never, code, found)) }).toEqual({ code, outcomes: ['PASS'] })
  })

  test('a done/ file with no change document fails FOLDER-1, naming it', () => {
    const root = store()
    write(root, 'work/ki/ki.pilot/done/20-gone.md', '# Gone\n')
    const outcomes = run(FOLDER, 'FOLDER-1', context(root))
    expect(statuses(outcomes)).toEqual(['VIOLATION'])
    expect(messages(outcomes)).toContain('done/20-gone.md')
  })

  test('an optional one-line Values after Scope is admitted', () => {
    const root = store()
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({ id: 'ki.pilot' }).replace('## Now', '## Values\n\nThe shared values.\n\n## Now')
    )
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
  })

  test('a Scope with no Signposts line is warned on, never failed', () => {
    const root = store()
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({ id: 'ki.pilot' }).replace("Signposts: the standard's defaults.\n\n", '')
    )
    const outcomes = run(RECORD, 'RECORD-2', context(root))
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain('names no Signposts')
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({ id: 'ki.pilot' }).replace("Signposts: the standard's defaults.", '**Signposts:** the defaults, and one.')
    )
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
  })

  test('fields written without the ki- prefix are read as their ki- names and warned on, never failed', () => {
    const root = store()
    write(root, 'work/ki/ki.pilot/_index.md', entry({ id: 'ki.pilot', bare: true }))
    const outcomes = run(RECORD, 'RECORD-2', context(root))
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain('writes id, parent, level')
    expect(messages(outcomes)).toContain('read as ki-id, ki-parent, ki-level')
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({ id: 'ki.pilot', bare: true, drop: ['since'], fields: ['ki-since: 2026-11-09T10:00:00Z'] })
    )
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).not.toContain('since')
  })

  test('fields written in snake case after the ki- prefix are read as their kebab names and warned on, never failed', () => {
    const root = store({
      drop: ['created-at'],
      fields: ['ki-created_at: 2026-11-01T10:00:00Z', 'ki-listening_enabled: true', 'ki-listening_status: on']
    })
    const outcomes = run(RECORD, 'RECORD-2', context(root))
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain('writes ki-created_at, ki-listening_enabled, ki-listening_status')
    expect(messages(outcomes)).toContain('read as ki-created-at, ki-listening-enabled, ki-listening-status')
  })

  test('the kebab entry fields pass with no tolerance warning, nested keys keeping their names', () => {
    const root = store({
      fields: ['ki-method-read: abc1234', 'ki-listening-enabled: true', 'ki-listening-status: on']
    })
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
  })

  test('the retired on-hold state and its hold field warn, never fail, so existing packages can move', () => {
    const root = store({
      fields: ['ki-state: on-hold', 'ki-hold:\n  reason: more-expected\n  release: later\n  set_by: worker'],
      drop: ['state']
    })
    const outcomes = run(RECORD, 'RECORD-2', context(root))
    expect(new Set(statuses(outcomes))).toEqual(new Set(['WARN']))
    expect(messages(outcomes)).toContain('state on-hold is retired')
    expect(messages(outcomes)).toContain('hold is retired')
  })

  test('a repository without `work/` is not applicable, and an undeclared one is never read', () => {
    const empty = fixture()
    expect(statuses(run(STRUCTURE, 'STRUCTURE-1', context(empty)))).toEqual(['NOT_APPLICABLE'])
    expect(statuses(run(FOLDER, 'FOLDER-1', context(empty)))).toEqual(['NOT_APPLICABLE'])
    const undeclared = context(store(), null)
    expect(statuses(run(RECORD, 'RECORD-2', undeclared))).toEqual(['NOT_APPLICABLE'])
    expect(statuses(run(STRUCTURE, 'STRUCTURE-2', undeclared))).toEqual(['NOT_APPLICABLE'])
  })

  test('configuration options warn', () => {
    expect(statuses(run(CONFIG, 'CONFIG-1', context(store(), { retention: 3 })))).toEqual(['WARN'])
  })

  test('the session proposes no writes', () => {
    const session = createWorkPackageSession({
      mode: 'conform',
      repository: store(),
      userHome: tmpdir(),
      configuration: {}
    })
    expect(session.proposal()).toEqual({ writes: [] })
  })
})

describe('STRUCTURE', () => {
  test('`work/` holds only territory folders of packages with their entry file', () => {
    const root = store()
    write(root, 'work/notes.md', '# Notes\n')
    mkdirSync(join(root, 'work', 'empty'))
    mkdirSync(join(root, 'work', 'ki', 'no-entry'))
    write(root, 'work/ki/loose.md', '# Loose\n')
    const outcomes = run(STRUCTURE, 'STRUCTURE-1', context(root))
    expect(outcomes.map((outcome) => outcome.subject)).toEqual([
      'work/empty',
      'work/ki/loose.md',
      'work/ki/no-entry',
      'work/notes.md'
    ])
  })

  test('a symlinked package folder fails', () => {
    const root = store()
    symlinkSync(join(root, 'work', 'ki', 'ki.pilot'), join(root, 'work', 'ki', 'ki.alias'))
    expect(run(STRUCTURE, 'STRUCTURE-1', context(root)).map((outcome) => outcome.subject)).toEqual(['work/ki/ki.alias'])
  })

  test('each earlier copy in a retired working area is listed and warned', () => {
    const root = store()
    for (const area of ['_WORK', '_THREADS']) write(root, `+/${area}/ki.pilot/_index.md`, '# old\n')
    const outcomes = run(STRUCTURE, 'STRUCTURE-2', context(root))
    expect(outcomes.map((outcome) => outcome.subject)).toEqual(['+/_WORK', '+/_THREADS'])
    expect(STRUCTURE.items.find((item) => item.code === 'STRUCTURE-2')?.mechanical?.level).toBe('WARN')
  })

  test('earlier copies are listed in a declaring repository without `work/`', () => {
    const root = fixture()
    write(root, '+/_CHECKPOINTS/README.md', '# Checkpoints\n')
    expect(run(STRUCTURE, 'STRUCTURE-2', context(root)).map((outcome) => outcome.subject)).toEqual(['+/_CHECKPOINTS'])
  })
})

describe('RECORD-1 identity', () => {
  test('the id, folder and H1 agree, and the territory folder is the first segment', () => {
    const root = store({ fields: [] })
    write(root, 'work/ki/ki.pilot/_index.md', entry({ id: 'ki.pilot' }).replace('id: ki.pilot', 'id: ki.other'))
    write(root, 'work/hnr/ki.stray/_index.md', entry({ id: 'ki.stray' }))
    write(root, 'work/hnr/ki.stray/10-pilot.change.md', '# Pilot\n')
    const text = messages(run(RECORD, 'RECORD-1', context(root)))
    expect(text).toContain('id must exactly match the package folder name')
    expect(text).toContain('territory folder of its id')
  })

  test('an opaque session name fails', () => {
    const root = store()
    const id = 'session-abcdef123456789'
    write(root, `work/ki/${id}/_index.md`, entry({ id }))
    write(root, `work/ki/${id}/10-pilot.change.md`, '# Pilot\n')
    expect(messages(run(RECORD, 'RECORD-1', context(root)))).toContain('dotted id')
  })

  test('a sub-package is `<parent id>+<slug>`', () => {
    const root = store({ changes: ['10-pilot.change.md', 'viewer/'] })
    write(
      root,
      'work/ki/ki.pilot/viewer/_index.md',
      entry({ id: 'ki.pilot+viewer', drop: ['parent'], fields: ['parent: ki.pilot'] })
    )
    write(root, 'work/ki/ki.pilot/viewer/10-pilot.change.md', '# Viewer\n')
    expect(statuses(run(RECORD, 'RECORD-1', context(root)))).toEqual(['PASS'])
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
    write(
      root,
      'work/ki/ki.pilot/viewer/_index.md',
      entry({ id: 'ki.viewer', drop: ['parent'], fields: ['parent: ki.pilot'] })
    )
    expect(messages(run(RECORD, 'RECORD-1', context(root)))).toContain('id must be ki.pilot+viewer')
  })

  test('the earlier `<parent id>.<slug>` sub-package id warns under the role migration file', () => {
    const root = store({ changes: ['10-pilot.change.md', 'viewer/'] })
    write(
      root,
      'work/ki/ki.pilot/viewer/_index.md',
      entry({ id: 'ki.pilot.viewer', drop: ['parent'], fields: ['parent: ki.pilot'] })
    )
    write(root, 'work/ki/ki.pilot/viewer/10-pilot.change.md', '# Viewer\n')
    const outcomes = run(RECORD, 'RECORD-1', context(root))
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain('migration-roles.md')
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
  })

  test('an id still naming its kind, sop, prj or reg, warns under the role migration file', () => {
    for (const id of ['ki.sop.tools', 'ki.prj.observatory', 'ki.reg.guilds']) {
      const root = fixture()
      write(root, 'work/ki/ki.summit/_index.md', MAIN)
      write(root, `work/ki/${id}/_index.md`, entry({ id }))
      write(root, `work/ki/${id}/10-pilot.change.md`, '# Pilot\n')
      const outcomes = run(RECORD, 'RECORD-1', context(root))
      expect(statuses(outcomes)).toEqual(['WARN'])
      expect(messages(outcomes)).toContain('<territory>.<slug>')
    }
  })
})

describe('RECORD-2 schema', () => {
  const failing: readonly [string, Partial<Entry>, string][] = [
    ['a missing repositories', { drop: ['repositories', 'primary-repository'] }, 'missing: ki-repositories'],
    ['a missing primary repository', { drop: ['primary-repository'] }, 'missing: ki-primary-repository'],
    [
      'a primary repository outside the list',
      { drop: ['primary-repository'], fields: ['primary-repository: ki-elsewhere'] },
      'primary-repository must be one entry of repositories'
    ],
    [
      'repositories that is not a list',
      { drop: ['repositories'], fields: ['repositories: harness'] },
      'repositories must be a list'
    ],
    [
      'records that is not a list',
      { fields: ['records: KI-HARNESS-GOV-152'] },
      'records must be a list of full record ids'
    ],
    [
      'a record named by its repository and id',
      { fields: ['records:\n  - KI-HARNESS-GOV-152\n  - ki/tools-ki#KI-TOOL-KI-CLI-127'] },
      'records must be a list of full record ids'
    ],
    ['a retired state.md field kept elsewhere', { fields: ['focus: pilot'] }, 'outside it: ki-focus'],
    ['an unknown state', { drop: ['state'], fields: ['state: done'] }, 'state must be one of'],
    ['a target outside handoff', { fields: ['target: owner'] }, 'target names a holder'],
    ['a status on without its capability', { fields: ['listening-status: on'] }, 'listening-status is on only while'],

    ['a status outside on and off', { fields: ['listening-status: armed'] }, 'listening-status is on or off'],

    [
      'an enabled capability with no status',
      { fields: ['listening-enabled: true'] },
      'required while listening-enabled'
    ],
    [
      'syncing without listening',
      {
        fields: ['syncing-enabled: true', 'syncing-status: on']
      },
      'a syncing thread is always a listening thread'
    ],
    ['a bad method-read', { fields: ['method-read: latest'] }, 'method-read must be'],
    [
      'a raised entry with more than a tag and since',
      {
        drop: ['role'],
        fields: ['role: guardian', 'raised:\n  - tag: QUIET-INTERRUPT\n    since: 2026-11-21T17:00:00Z\n    note: x']
      },
      'raised is a list of entries'
    ],
    [
      'a raised entry with a bad since',
      { drop: ['role'], fields: ['role: guardian', 'raised:\n  - tag: QUIET-INTERRUPT\n    since: later'] },
      'raised is a list of entries'
    ],
    [
      'an empty raised list',
      { drop: ['role'], fields: ['role: guardian', 'raised: []'] },
      'absent when nothing is raised'
    ],
    [
      'raised on a package that is not a guardian',
      { fields: ['raised:\n  - tag: QUIET-INTERRUPT\n    since: 2026-11-21T17:00:00Z'] },
      "raised is carried only by a guardian's package"
    ],
    ['a project field below project level', { fields: ['project: pilot'] }, 'project names the Project slug'],
    ['a non-catalogue role', { drop: ['role'], fields: ['role: wizard'] }, 'role must be one catalogue role'],
    [
      'a worker tier not its role',
      {
        fields: ['workers:\n  - role: housekeeper\n    tier: leaders']
      },
      'tier must be managers'
    ],
    [
      'a worker key outside the closed set',
      {
        fields: ['workers:\n  - role: warden\n    tier: managers\n    host: orca']
      },
      'outside id, role, tier, since, status and carried_by'
    ],
    [
      'a parent outside the territory',
      { drop: ['parent'], fields: ['parent: hnr.summit'] },
      'parent must name a different node of the same territory'
    ]
  ]
  for (const [name, change, expected] of failing)
    test(`${name} fails`, () => {
      const outcomes = run(RECORD, 'RECORD-2', context(store(change)))
      expect(statuses(outcomes)).toContain('VIOLATION')
      expect(messages(outcomes)).toContain(expected)
    })

  test('a list of full record ids passes', () => {
    const outcomes = run(RECORD, 'RECORD-2', context(store({ fields: ['records:\n  - KI-HARNESS-GOV-152'] })))
    expect(statuses(outcomes)).toEqual(['PASS'])
  })

  test("a guardian's raised list of tags and times passes", () => {
    const fields = [
      'role: guardian',
      'raised:\n  - tag: QUIET-INTERRUPT\n    since: 2026-11-21T17:00:00Z\n  - tag: RAISED-FORM\n    since: 2026-11-21T17:05:00Z'
    ]
    const outcomes = run(RECORD, 'RECORD-2', context(store({ drop: ['role'], fields })))
    expect(statuses(outcomes)).toEqual(['PASS'])
  })

  test('the four capability fields, off and not enabled, pass as ki-coordination records them', () => {
    const fields = [
      'listening-enabled: false',
      'listening-status: off',
      'syncing-enabled: false',
      'syncing-status: off'
    ]
    const outcomes = run(RECORD, 'RECORD-2', context(store({ fields })))
    expect(statuses(outcomes)).toEqual(['PASS'])
  })

  test('the old body sections fail', () => {
    const root = store()
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({
        id: 'ki.pilot',
        body: '# ki.pilot\n\n## Goals\n\nPilot.\n\n## Scope\n\nIn: all.\n\n## Focus\n\n- `pilot`\n'
      })
    )
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain(
      'then Goals, Scope, an optional Values, Now, Held and Changes'
    )
  })

  test('Focus is allowed on a territory apex, after Scope and Values', () => {
    const root = store()
    const body = (id: string, values: string): string =>
      `# ${id}\n\n## Goals\n\nPilot.\n\n## Scope\n\nIn: all. Signposts: defaults.\n\n${values}## Focus\n\n- Alder: pass-down mode.\n\n## Now\n\n- Running.\n\n## Held\n\nNone\n\n## Changes\n\nNone\n`
    write(
      root,
      'work/ki/ki.apex/_index.md',
      entry({ id: 'ki.apex', drop: ['parent'], changes: [], body: body('ki.apex', '') }).replace(
        'level: regular',
        'level: territory'
      )
    )
    const messagesOut = messages(run(RECORD, 'RECORD-2', context(root)))
    expect(messagesOut).not.toContain('headings must be')
    expect(messagesOut).not.toContain('Focus')
  })

  test('Focus is allowed on the root apex, cairn.apex', () => {
    const root = store()
    write(
      root,
      'work/cairn/cairn.apex/_index.md',
      entry({
        id: 'cairn.apex',
        drop: ['parent'],
        changes: [],
        body: '# cairn.apex\n\n## Goals\n\nPilot.\n\n## Scope\n\nIn: all. Signposts: defaults.\n\n## Focus\n\n- Alder: pass-down mode.\n\n## Now\n\n- Running.\n\n## Held\n\nNone\n\n## Changes\n\nNone\n'
      })
        .replace('level: regular', 'level: root')
        .replace('role: warden', 'role: guardian')
    )
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).not.toContain('headings must be')
  })

  test('Focus is still rejected on a package that is not an apex', () => {
    const root = store()
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({
        id: 'ki.pilot',
        body: '# ki.pilot\n\n## Goals\n\nPilot.\n\n## Scope\n\nIn: all.\n\n## Focus\n\n- `pilot`\n\n## Now\n\nx\n\n## Held\n\nNone\n\n## Changes\n\nNone\n'
      })
    )
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain(
      'then Goals, Scope, an optional Values, Now, Held and Changes'
    )
  })

  test('an empty section fails', () => {
    const root = store()
    write(root, 'work/ki/ki.pilot/_index.md', entry({ id: 'ki.pilot' }).replace('None\n', '\n'))
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain('Held must say something')
  })

  test('cairn.summit is the root, standing apart, each summit carries no parent, and any node may split', () => {
    const root = store()
    write(
      root,
      'work/cairn/cairn.summit/_index.md',
      entry({ id: 'cairn.summit', drop: ['parent'], changes: [] })
        .replace('level: regular', 'level: root')
        .replace('role: warden', 'role: guardian')
    )
    write(
      root,
      'work/ki/ki.pilot-part/_index.md',
      entry({ id: 'ki.pilot-part', drop: ['parent'], fields: ['parent: ki.pilot'] })
    )
    write(root, 'work/ki/ki.pilot-part/10-pilot.change.md', '# Part\n')
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
  })

  const misplaced: readonly [string, string, string, string][] = [
    [
      'the old main State of play',
      'ki.sop.main',
      MAIN.replace('id: ki.summit', 'id: ki.sop.main').replace('# ki.summit', '# ki.sop.main'),
      'territory work id must be its apex'
    ],
    [
      'a summit naming the root as parent',
      'ki.summit',
      MAIN.replace('level: territory', 'level: territory\nki-parent: cairn.summit'),
      "a territory's apex carries no parent, standing apart from the root, cairn.apex"
    ],
    [
      'a summit naming another parent',
      'ki.summit',
      MAIN.replace('level: territory', 'level: territory\nki-parent: hnr.summit'),
      "a territory's apex carries no parent, standing apart from the root, cairn.apex"
    ],
    [
      'level root away from the root',
      'ki.summit',
      MAIN.replace('level: territory', 'level: root'),
      'level root belongs to the root, cairn.apex or cairn.summit, and only to it'
    ]
  ]
  for (const [name, id, text, expected] of misplaced)
    test(`${name} fails`, () => {
      const root = store()
      rmSync(join(root, 'work/ki/ki.summit'), { recursive: true })
      write(root, `work/ki/${id}/_index.md`, text)
      expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain(expected)
    })

  const ROOT = entry({ id: 'cairn.summit', drop: ['parent'], changes: [] })
    .replace('level: regular', 'level: root')
    .replace('role: warden', 'role: guardian')
  const misrooted: readonly [string, string, string][] = [
    ['a root with a parent', ROOT.replace('level: root', 'level: root\nparent: ki.summit'), 'carries no parent'],
    ['the root at another level', ROOT.replace('level: root', 'level: territory'), 'level root belongs to the root']
  ]
  for (const [name, text, expected] of misrooted)
    test(`${name} fails`, () => {
      const root = store()
      write(root, 'work/cairn/cairn.summit/_index.md', text)
      expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain(expected)
    })

  test('a parent chain that loops fails', () => {
    const root = store({ drop: ['parent'], fields: ['parent: ki.pilot-part'] })
    write(
      root,
      'work/ki/ki.pilot-part/_index.md',
      entry({ id: 'ki.pilot-part', drop: ['parent'], fields: ['parent: ki.pilot'] })
    )
    write(root, 'work/ki/ki.pilot-part/10-pilot.change.md', '# Part\n')
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain('the parent chain loops back to this package')
  })

  test('a sub-package names its parent package and keeps its level', () => {
    const root = store({ changes: ['10-pilot.change.md', 'viewer/'] })
    write(
      root,
      'work/ki/ki.pilot/viewer/_index.md',
      entry({ id: 'ki.pilot+viewer' }).replace('level: regular', 'level: project')
    )
    write(root, 'work/ki/ki.pilot/viewer/10-pilot.change.md', '# Viewer\n')
    const text = messages(run(RECORD, 'RECORD-2', context(root)))
    expect(text).toContain("parent must name the sub-package's parent package, ki.pilot")
    expect(text).toContain("a sub-package's level is its parent's, regular")
  })

  test("a summit's sub-package takes level regular", () => {
    const root = store()
    write(
      root,
      'work/ki/ki.summit/_index.md',
      MAIN.replace('## Changes\n\nNone', '## Changes\n\n- [website/](website/) - in hand.')
    )
    const sub = (level: string): string =>
      entry({ id: 'ki.summit+website', drop: ['parent'], fields: ['parent: ki.summit'] }).replace(
        'level: regular',
        `level: ${level}`
      )
    write(root, 'work/ki/ki.summit/website/_index.md', sub('regular'))
    write(root, 'work/ki/ki.summit/website/10-pilot.change.md', '# Website\n')
    expect(statuses(run(RECORD, 'RECORD-1', context(root)))).toEqual(['PASS'])
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
    write(root, 'work/ki/ki.summit/website/_index.md', sub('territory'))
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain(
      'a sub-package of the root or an apex takes level regular'
    )
  })

  const tolerated: readonly [string, Partial<Entry>][] = [
    ['an absent role', { drop: ['role'] }],
    ['the old role word keeper', { drop: ['role'], fields: ['role: keeper'] }],
    ['the folded role steward', { drop: ['role'], fields: ['role: steward'] }],
    ['a steward seat', { fields: ['workers:\n  - role: steward\n    tier: managers'] }],
    ['a worker focus', { fields: ['workers:\n  - role: warden\n    tier: managers\n    focus:\n      - pilot'] }],
    ['the old tier enablers', { fields: ['workers:\n  - role: warden\n    tier: enablers'] }],
    ['a worker listening', { fields: ['workers:\n  - role: warden\n    tier: managers\n    listening: off'] }],
    ['a leftover covers', { fields: ['covers: []'] }],
    ['a leftover theme', { fields: ['theme: model'] }],
    ['a worker name', { fields: ['workers:\n  - name: Alder\n    role: warden\n    tier: managers'] }],
    ['a worker actor', { fields: ['workers:\n  - actor: alder\n    role: warden\n    tier: managers'] }],
    [
      'a seat id in the earlier + form',
      {
        fields: [
          'workers:\n  - id: actor:ki.cairn+information-architect\n    role: information-architect\n    tier: makers'
        ]
      }
    ],
    ['the split role architect', { drop: ['role'], fields: ['role: architect'] }],
    [
      'an architect seat',
      { fields: ['workers:\n  - id: actor:ki.cairn@architect\n    role: architect\n    tier: makers'] }
    ],
    [
      'an illustrator seat',
      { fields: ['workers:\n  - id: actor:ki.cairn@illustrator\n    role: illustrator\n    tier: makers'] }
    ],
    ['the renamed role gatekeeper', { drop: ['role'], fields: ['role: gatekeeper'] }],
    [
      'a gatekeeper seat',
      { fields: ['workers:\n  - id: actor:ki.cairn@gatekeeper\n    role: gatekeeper\n    tier: managers'] }
    ]
  ]
  for (const [name, change] of tolerated)
    test(`${name} warns under the role migration file`, () => {
      const outcomes = run(RECORD, 'RECORD-2', context(store(change)))
      expect(statuses(outcomes)).toEqual(['WARN'])
      expect(messages(outcomes)).toContain('migration-roles.md')
    })

  test("a worker binding with its actor's typed id passes", () => {
    const binding = 'workers:\n  - id: actor:alder\n    role: warden\n    tier: managers\n    status: active'
    expect(statuses(run(RECORD, 'RECORD-2', context(store({ fields: [binding] }))))).toEqual(['PASS'])
  })

  test("a worker binding with a seat's id passes", () => {
    for (const [id, role] of [
      ['actor:ki.cairn@information-architect', 'information-architect'],
      ['actor:hnr.summit+website@technical-architect', 'technical-architect']
    ]) {
      const binding = `workers:\n  - id: ${id}\n    role: ${role}\n    tier: makers`
      expect(statuses(run(RECORD, 'RECORD-2', context(store({ fields: [binding] }))))).toEqual(['PASS'])
    }
  })

  test('a vacant seat with its role and tier passes', () => {
    const binding = 'workers:\n  - role: guildmaster\n    tier: managers\n    status: vacant'
    expect(statuses(run(RECORD, 'RECORD-2', context(store({ fields: [binding] }))))).toEqual(['PASS'])
  })

  test('a vacant seat with an id or since fails', () => {
    for (const extra of ['id: actor:alder', 'since: 2026-11-20T13:11:00Z']) {
      const binding = `workers:\n  - role: guildmaster\n    tier: managers\n    status: vacant\n    ${extra}`
      expect(messages(run(RECORD, 'RECORD-2', context(store({ fields: [binding] }))))).toContain(
        'is a vacant seat and carries no id or since'
      )
    }
  })

  test('an actor named in more than one seat across the store warns', () => {
    const binding = 'workers:\n  - id: actor:birch\n    role: warden\n    tier: managers'
    const root = store({ fields: [binding] })
    write(
      root,
      'work/ki/ki.summit/_index.md',
      MAIN.replace('ki-state:', 'ki-workers:\n  - id: actor:birch\n    role: governor\n    tier: leaders\nki-state:')
    )
    const outcomes = run(RECORD, 'RECORD-2', context(root))
    expect(statuses(outcomes)).toEqual(['WARN', 'WARN'])
    expect(messages(outcomes)).toContain('actor:birch holds 2 seats, at ki.pilot, ki.summit')
  })

  test('an acting place, a vacant seat under the carrying node, passes', () => {
    const vacant = 'workers:\n  - role: warden\n    tier: managers\n    status: vacant'
    const root = store({ fields: [vacant] })
    write(
      root,
      'work/ki/ki.summit/_index.md',
      MAIN.replace('ki-state:', 'ki-workers:\n  - id: actor:birch\n    role: governor\n    tier: leaders\nki-state:')
    )
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
  })

  test("a vacant seat naming its carrier passes, and the carrier's own seat elsewhere is not a second", () => {
    const vacant = 'workers:\n  - role: warden\n    tier: managers\n    status: vacant\n    carried_by: actor:birch'
    const root = store({ fields: [vacant] })
    write(
      root,
      'work/ki/ki.summit/_index.md',
      MAIN.replace('ki-state:', 'ki-workers:\n  - id: actor:birch\n    role: governor\n    tier: leaders\nki-state:')
    )
    expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
  })

  test('carried_by on a seat that is not vacant warns', () => {
    for (const status of ['status: active', 'status: idle']) {
      const binding = `workers:\n  - id: actor:alder\n    role: warden\n    tier: managers\n    ${status}\n    carried_by: actor:birch`
      const outcomes = run(RECORD, 'RECORD-2', context(store({ fields: [binding] })))
      expect(statuses(outcomes)).toEqual(['WARN'])
      expect(messages(outcomes)).toContain('only a vacant seat may carry')
    }
    const unstated = 'workers:\n  - role: warden\n    tier: managers\n    carried_by: actor:birch'
    expect(statuses(run(RECORD, 'RECORD-2', context(store({ fields: [unstated] }))))).toEqual(['WARN'])
  })

  test('in the store, carried_by naming an actor the roster does not know warns', () => {
    const vacant = (carrier: string) =>
      `workers:\n  - role: warden\n    tier: managers\n    status: vacant\n    carried_by: ${carrier}`
    const known = store({ fields: [vacant('actor:birch')] })
    mkdirSync(join(known, 'roster', 'actors', 'birch'), { recursive: true })
    expect(statuses(run(RECORD, 'RECORD-2', context(known)))).toEqual(['PASS'])
    const unknown = store({ fields: [vacant('actor:nobody')] })
    mkdirSync(join(unknown, 'roster', 'actors', 'birch'), { recursive: true })
    const outcomes = run(RECORD, 'RECORD-2', context(unknown))
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain('actor:nobody, an actor the roster does not know')
    // Without a roster, as outside the store, the carrier is not checked against one.
    expect(statuses(run(RECORD, 'RECORD-2', context(store({ fields: [vacant('actor:nobody')] }))))).toEqual(['PASS'])
  })

  test('carried_by that is not a typed actor id warns', () => {
    for (const value of ['birch', 'Alder', '42']) {
      const binding = `workers:\n  - role: warden\n    tier: managers\n    status: vacant\n    carried_by: ${value}`
      const outcomes = run(RECORD, 'RECORD-2', context(store({ fields: [binding] })))
      expect(statuses(outcomes)).toEqual(['WARN'])
      expect(messages(outcomes)).toContain("carried_by must be the carrying actor's typed id")
    }
  })

  test('a worker id that is not a typed actor id fails', () => {
    const binding = 'workers:\n  - id: alder\n    role: warden\n    tier: managers'
    expect(messages(run(RECORD, 'RECORD-2', context(store({ fields: [binding] }))))).toContain(
      "id must be the actor's typed id"
    )
  })

  test('every outcome level is one RECORD-2 declares', () => {
    const declared = RECORD.items.find((item) => item.code === 'RECORD-2')?.mechanical
    const levels = [declared?.level, ...(declared?.overrideLevels ?? [])]
    const outcomes = run(RECORD, 'RECORD-2', context(store({ drop: ['role'] })))
    for (const outcome of outcomes)
      if (outcome.status === 'VIOLATION' && outcome.level) expect(levels).toContain(outcome.level)
  })
})

describe('RECORD-4 territory mode', () => {
  for (const form of ['apex', 'summit']) {
    for (const mode of ['delivery', 'maintenance', 'unattended'])
      test(`an explicit ${mode} ${form} passes`, () => {
        const root = store()
        if (form === 'summit') {
          write(root, 'work/ki/ki.summit/_index.md', MAIN.replace('mode: delivery', `mode: ${mode}`))
        } else {
          rmSync(join(root, 'work/ki/ki.summit'), { recursive: true })
          write(
            root,
            'work/ki/ki.apex/_index.md',
            MAIN.replaceAll('ki.summit', 'ki.apex').replace('mode: delivery', `mode: ${mode}`)
          )
        }
        expect(statuses(run(RECORD, 'RECORD-4', context(root)))).toEqual(['PASS'])
      })
  }
  for (const value of [null, 'quiet', 'rollout-only', 'null', 'true', '7', '[]'])
    test(`missing or invalid kind ${String(value)} fails rather than defaulting`, () => {
      const root = store()
      write(
        root,
        'work/ki/ki.summit/_index.md',
        value === null
          ? MAIN.replace('ki-territory-mode: delivery\n', '')
          : MAIN.replace('mode: delivery', `mode: ${value}`)
      )
      expect(statuses(run(RECORD, 'RECORD-4', context(root)))).toEqual(['FAIL'])
    })

  test('regular packages need no kind, and a misplaced field fails', () => {
    const root = store()
    expect(statuses(run(RECORD, 'RECORD-4', context(root)))).toEqual(['PASS'])
    write(root, 'work/ki/ki.pilot/_index.md', entry({ id: 'ki.pilot', fields: ['territory-mode: delivery'] }))
    expect(statuses(run(RECORD, 'RECORD-4', context(root)))).toEqual(['FAIL'])
  })

  test('RECORD-4 is a failure item naming both owning anchors', () => {
    const item = RECORD.items.find(({ code }) => code === 'RECORD-4')
    expect(item?.mechanical?.level).toBe('FAIL')
    expect(item?.sources).toContain('standard-work-package.md#44-the-entry-file')
    expect(item?.sources).toContain('../../ki-coordination/references/standard-territory.md#maintenance')
  })
})

describe('the apex beside the summit, under Summit to Apex (20)', () => {
  /** The root's entry file in a given form, `cairn.summit` or `cairn.apex`. */
  const rootEntry = (id: string, fields: readonly string[] = []): string =>
    entry({ id, drop: ['parent'], changes: [], fields })
      .replace('level: regular', 'level: root')
      .replace('role: warden', 'role: guardian')
  /** A territory's top in a given form, `<territory>.summit` or `<territory>.apex`, carrying the `website` sub-package. */
  const topEntry = (id: string, fields: readonly string[] = []): string =>
    entry({
      id,
      drop: ['parent'],
      changes: ['website/'],
      fields: fields.length ? fields : ['territory-mode: delivery']
    }).replace('level: regular', 'level: territory')
  /**
   * A territory written in one form: its top, a regular package naming the top as its parent in `parentForm`, and a
   * sub-package of the top naming its parent in `parentForm` too.
   */
  const territory = (root: string, code: string, form: string, parentForm = form): void => {
    const top = `${code}.${form}`
    write(root, `work/${code}/${top}/_index.md`, topEntry(top))
    write(
      root,
      `work/${code}/${top}/website/_index.md`,
      entry({ id: `${top}+website`, drop: ['parent'], fields: [`parent: ${code}.${parentForm}`] })
    )
    write(root, `work/${code}/${top}/website/10-pilot.change.md`, '# Website\n')
    write(
      root,
      `work/${code}/${code}.pilot/_index.md`,
      entry({ id: `${code}.pilot`, drop: ['parent'], fields: [`parent: ${code}.${parentForm}`] })
    )
    write(root, `work/${code}/${code}.pilot/10-pilot.change.md`, '# Pilot\n')
  }
  const MECHANICAL = [
    [CONFIG, ['CONFIG-1']],
    [STRUCTURE, ['STRUCTURE-1', 'STRUCTURE-2']],
    [RECORD, ['RECORD-1', 'RECORD-2', 'RECORD-4']],
    [LIFECYCLE, ['LIFECYCLE-1', 'LIFECYCLE-3']],
    [FOLDER, ['FOLDER-1', 'FOLDER-4', 'FOLDER-8']],
    [BOUNDARY, ['BOUNDARY-1']]
  ] as const
  const passesEveryItem = (root: string): void => {
    const found = context(root)
    for (const [family, codes] of MECHANICAL)
      for (const code of codes)
        expect({ code, outcomes: statuses(run(family as never, code, found)) }).toEqual({ code, outcomes: ['PASS'] })
  }

  for (const form of ['summit', 'apex'])
    test(`a store wholly in the ${form} form passes every mechanical item`, () => {
      const root = fixture()
      write(root, `work/cairn/cairn.${form}/_index.md`, rootEntry(`cairn.${form}`))
      territory(root, 'ki', form)
      passesEveryItem(root)
    })

  test('a store with both forms side by side passes, a parent in either form resolving to its top', () => {
    const root = fixture()
    write(root, 'work/cairn/cairn.apex/_index.md', rootEntry('cairn.apex'))
    territory(root, 'ki', 'summit')
    territory(root, 'hnr', 'apex')
    territory(root, 'fam', 'summit', 'apex')
    territory(root, 'tn', 'apex', 'summit')
    passesEveryItem(root)
  })

  test('the summit root beside apex tops passes', () => {
    const root = fixture()
    write(root, 'work/cairn/cairn.summit/_index.md', rootEntry('cairn.summit'))
    territory(root, 'ki', 'apex')
    passesEveryItem(root)
  })

  test('every explicit apex kind passes RECORD-4, and the field on the root fails', () => {
    const root = fixture()
    write(root, 'work/cairn/cairn.apex/_index.md', rootEntry('cairn.apex'))
    territory(root, 'ki', 'apex')
    for (const mode of ['delivery', 'maintenance', 'unattended']) {
      write(root, 'work/ki/ki.apex/_index.md', topEntry('ki.apex', [`territory-mode: ${mode}`]))
      expect(statuses(run(RECORD, 'RECORD-2', context(root)))).toEqual(['PASS'])
      expect(statuses(run(RECORD, 'RECORD-4', context(root)))).toEqual(['PASS'])
    }
    write(root, 'work/cairn/cairn.apex/_index.md', rootEntry('cairn.apex', ['territory-mode: maintenance']))
    const outcomes = run(RECORD, 'RECORD-4', context(root))
    expect(statuses(outcomes)).toEqual(['FAIL'])
    expect(messages(outcomes)).toContain(
      "territory-mode stands only on a territory's apex, <territory>.apex or <territory>.summit"
    )
  })

  const misplaced: readonly [string, string, string, string][] = [
    [
      'an apex at level regular',
      'ki.apex',
      topEntry('ki.apex').replace('level: territory', 'level: regular'),
      "a <territory>.apex or <territory>.summit id is its territory's top, level territory"
    ],
    [
      'an apex naming the root as parent',
      'ki.apex',
      topEntry('ki.apex', ['parent: cairn.apex']),
      "a territory's apex carries no parent, standing apart from the root, cairn.apex or cairn.summit"
    ],
    [
      'level root on an apex',
      'ki.apex',
      topEntry('ki.apex').replace('level: territory', 'level: root'),
      'level root belongs to the root, cairn.apex or cairn.summit, and only to it'
    ],
    [
      'the apex root at another level',
      'cairn.apex',
      rootEntry('cairn.apex').replace('level: root', 'level: territory'),
      'level root belongs to the root, cairn.apex or cairn.summit, and only to it'
    ],
    [
      'the apex root with a parent',
      'cairn.apex',
      rootEntry('cairn.apex', ['parent: ki.apex']),
      'the root, cairn.apex or cairn.summit, carries no parent'
    ],
    [
      'a territory-level package that is not a top',
      'ki.apexes',
      topEntry('ki.apexes'),
      'territory work id must be its apex, <territory>.apex or <territory>.summit'
    ]
  ]
  for (const [name, id, text, expected] of misplaced)
    test(`${name} fails`, () => {
      const root = fixture()
      territory(root, 'ki', 'apex')
      write(root, `work/${id.split('.')[0]}/${id}/_index.md`, text)
      expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain(expected)
    })

  test('one top in both forms is an ambiguous work home, failed at its summit form', () => {
    const root = fixture()
    territory(root, 'ki', 'apex')
    write(root, 'work/ki/ki.summit/_index.md', topEntry('ki.summit').replace('website/', 'None'))
    const outcomes = run(RECORD, 'RECORD-2', context(root))
    expect(messages(outcomes)).toContain(
      'ambiguous work home ki.summit: ki.summit and ki.apex, one package in both forms'
    )
    expect(
      outcomes
        .filter((outcome) => outcome.message.startsWith('ambiguous'))
        .map((outcome) => [outcome.subject, statuses([outcome])[0]])
    ).toEqual([['work/ki/ki.summit/_index.md', 'VIOLATION']])
  })

  /** A node named for its own summit, `ki.rig.<form>`, and a child naming it as parent in `parentForm`. */
  const rig = (root: string, form: string, parentForm = form): void => {
    write(
      root,
      `work/ki/ki.rig.${form}/_index.md`,
      entry({ id: `ki.rig.${form}`, drop: ['parent'], fields: ['parent: ki.apex'] })
    )
    write(root, `work/ki/ki.rig.${form}/10-pilot.change.md`, '# Rig\n')
    write(
      root,
      'work/ki/ki.rig.alpha/_index.md',
      entry({ id: 'ki.rig.alpha', drop: ['parent'], fields: [`parent: ki.rig.${parentForm}`] })
    )
    write(root, 'work/ki/ki.rig.alpha/10-pilot.change.md', '# Alpha\n')
  }

  test('a node named for its own summit resolves as its parent in either form', () => {
    for (const [form, parentForm] of [
      ['apex', 'summit'],
      ['summit', 'apex']
    ] as const) {
      const root = fixture()
      write(root, 'work/cairn/cairn.apex/_index.md', rootEntry('cairn.apex'))
      territory(root, 'ki', 'apex')
      rig(root, form, parentForm)
      passesEveryItem(root)
    }
  })

  test('a node named for its own summit in both forms warns, never fails', () => {
    const root = fixture()
    territory(root, 'ki', 'apex')
    rig(root, 'apex')
    write(
      root,
      'work/ki/ki.rig.summit/_index.md',
      entry({ id: 'ki.rig.summit', drop: ['parent'], fields: ['parent: ki.apex'] })
    )
    write(root, 'work/ki/ki.rig.summit/10-pilot.change.md', '# Rig\n')
    const outcomes = run(RECORD, 'RECORD-2', context(root))
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toBe(
      'ambiguous work home ki.rig.summit: ki.rig.summit and ki.rig.apex, one package in both forms'
    )
  })

  test('a parent in the other form still fails outside its territory and when it names nothing', () => {
    const root = fixture()
    territory(root, 'ki', 'apex')
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({ id: 'ki.pilot', drop: ['parent'], fields: ['parent: hnr.summit'] })
    )
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain(
      'parent must name a different node of the same territory'
    )
    write(
      root,
      'work/ki/ki.apex/website/_index.md',
      entry({ id: 'ki.apex+website', drop: ['parent'], fields: ['parent: ki.pilot'] })
    )
    expect(messages(run(RECORD, 'RECORD-2', context(root)))).toContain(
      "parent must name the sub-package's parent package, ki.apex"
    )
  })
})

describe('RECORD-2 pulled records', () => {
  /** A registry naming one checkout, code KI-HARNESS, whose roadmap holds each given record front matter. */
  const registered = (records: Readonly<Record<string, string>>): string => {
    const state = fixture()
    const checkout = fixture()
    write(checkout, '.ki.toml', '[skills.ki-repo]\nrepo_code = "KI-HARNESS"\n')
    for (const [id, front] of Object.entries(records))
      write(checkout, `docs/roadmap/items/${id}-pilot.md`, `---\nki-id: ${id}\n${front}\n---\n\n# ${id}\n`)
    write(state, 'registry.toml', `[repositories."ki-techne-harness"]\npath = "${checkout}"\n`)
    process.env.KI_STATE_HOME = state
    return checkout
  }
  const pulled = (records: readonly string[]): readonly AuditOutcome[] =>
    run(RECORD, 'RECORD-2', context(store({ fields: [`records:\n${records.map((id) => `  - ${id}`).join('\n')}`] })))

  test('a named record in progress and held by the package passes', () => {
    registered({ 'KI-HARNESS-GOV-152': 'ki-status: in-progress\nki-assignee: work/ki.pilot' })
    expect(statuses(pulled(['KI-HARNESS-GOV-152']))).toEqual(['PASS'])
  })

  test('a named record awaiting review and held by the package passes', () => {
    registered({ 'KI-HARNESS-GOV-152': 'ki-status: awaiting-review\nki-assignee: work/ki.pilot' })
    expect(statuses(pulled(['KI-HARNESS-GOV-152']))).toEqual(['PASS'])
  })

  test('a named record that is not on its roadmap warns, and one directly under docs/roadmap/ is not read', () => {
    const checkout = registered({})
    write(
      checkout,
      'docs/roadmap/KI-HARNESS-GOV-152-pilot.md',
      '---\nki-id: KI-HARNESS-GOV-152\nki-status: ready\n---\n'
    )
    const outcomes = pulled(['KI-HARNESS-GOV-152'])
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain('not on the roadmap of KI-HARNESS')
  })

  test('a named record not in progress warns', () => {
    registered({ 'KI-HARNESS-GOV-152': 'ki-status: ready' })
    const outcomes = pulled(['KI-HARNESS-GOV-152'])
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain('which is ready, not in progress')
  })

  test("a top's record held in its other form, summit or apex, passes, and another territory's top warns", () => {
    const withRecord = (id: string): string =>
      MAIN.replaceAll('ki.summit', id).replace('ki-state:', 'ki-records:\n  - KI-HARNESS-GOV-152\nki-state:')
    for (const [id, holder, expected] of [
      ['ki.summit', 'work/ki.apex', ['PASS']],
      ['ki.apex', 'work/ki.summit', ['PASS']],
      ['ki.apex', 'work/ki.apex', ['PASS']],
      ['ki.apex', 'work/hnr.summit', ['WARN']]
    ] as const) {
      registered({ 'KI-HARNESS-GOV-152': `ki-status: in-progress\nki-assignee: ${holder}` })
      const root = store()
      rmSync(join(root, 'work/ki/ki.summit'), { recursive: true })
      write(root, `work/ki/${id}/_index.md`, withRecord(id))
      expect({ id, holder, outcomes: statuses(run(RECORD, 'RECORD-2', context(root))) }).toEqual({
        id,
        holder,
        outcomes: [...expected]
      })
    }
  })

  test('a named record held by something other than the package warns', () => {
    registered({ 'KI-HARNESS-GOV-152': 'ki-status: in-progress\nki-assignee: owner' })
    const outcomes = pulled(['KI-HARNESS-GOV-152'])
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain('held by owner, not work/ki.pilot')
  })

  test('a named record on old forms warns once and is not read', () => {
    registered({ 'KI-HARNESS-GOV-152': 'status: ready\nassignee: owner' })
    const outcomes = pulled(['KI-HARNESS-GOV-152'])
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(messages(outcomes)).toContain(
      'ki-records names KI-HARNESS-GOV-152, whose front matter is on old forms (status, assignee): the one-time migration renames them'
    )
    expect(messages(outcomes)).not.toContain('not in progress')
  })

  test('a record whose repository the registry cannot reach says nothing', () => {
    registered({})
    expect(statuses(pulled(['KI-TOOLS-OPS-107']))).toEqual(['PASS'])
    process.env.KI_STATE_HOME = join(fixture(), 'missing')
    expect(statuses(pulled(['KI-HARNESS-GOV-152']))).toEqual(['PASS'])
  })
})

describe('LIFECYCLE', () => {
  test('created-at later than since fails', () => {
    const outcomes = run(
      LIFECYCLE,
      'LIFECYCLE-1',
      context(store({ drop: ['created-at'], fields: ['created-at: 2026-11-10T10:00:00Z'] }))
    )
    expect(messages(outcomes)).toContain('created-at must not be later than since')
  })

  test('a long description, a long Now and history in the state warn', () => {
    const root = store({ drop: ['description'], fields: [`description: ${'x'.repeat(501)}`] })
    const now = Array.from({ length: 6 }, (_, index) => `- 2026-11-0${index + 1} line ${index}`).join('\n')
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({ id: 'ki.pilot', drop: ['description'], fields: [`description: ${'x'.repeat(501)}`] }).replace(
        '- The pilot runs.',
        now
      )
    )
    const text = messages(run(LIFECYCLE, 'LIFECYCLE-3', context(root)))
    expect(text).toContain('description runs past 500 characters')
    expect(text).toContain('Now runs past 5 lines')
    expect(text).toContain('appear to carry history')
  })
})

describe('LIFECYCLE-3 audit tallies', () => {
  test('a clean audit tally with zero counts is not history, while real test counts are', () => {
    const state = (text: string): string => {
      const root = store()
      write(root, 'work/ki/ki.pilot/_index.md', entry({ id: 'ki.pilot' }).replace('- The pilot runs.', text))
      return messages(run(LIFECYCLE, 'LIFECYCLE-3', context(root)))
    }
    expect(state('- The audit is clean: 0 FAIL, 0 failures, 0 tests failing, 3 WARN.')).not.toContain('carry history')
    expect(state('- Ran 118 tests, 117 passed and 1 failed.')).toContain('carry history')
  })
})

describe('BOUNDARY', () => {
  test('a session field and a session claim fail', () => {
    const root = store({ fields: ['session_id: abc'] })
    write(
      root,
      'work/ki/ki.pilot/_index.md',
      entry({ id: 'ki.pilot', fields: ['session_id: abc'] }).replace(
        '- The pilot runs.',
        '- Resume the conversation session to continue.'
      )
    )
    const text = messages(run(BOUNDARY, 'BOUNDARY-1', context(root)))
    expect(text).toContain('forbidden session or transcript field')
    expect(text).toContain('claim continuity')
    expect(run(BOUNDARY, 'BOUNDARY-1', context(root)).every((outcome) => outcome.level === undefined)).toBe(true)
  })

  test("a change document's session material warns, naming the change document", () => {
    const root = store()
    write(
      root,
      'work/ki/ki.pilot/10-pilot.change.md',
      '# Pilot\n\nuser: carry on from here\n\nReopen the conversation session to continue.\n\nSee https://claude.ai/chat/0b1c2d3e-aaaa.\n'
    )
    write(root, 'work/ki/ki.pilot/20-other.change.md', '---\nsession_id: abc\n---\n\n# Other\n')
    const outcomes = run(BOUNDARY, 'BOUNDARY-1', context(root))
    for (const outcome of outcomes) expect(outcome).toMatchObject({ status: 'VIOLATION', level: 'WARN' })
    expect(outcomes.map((outcome) => outcome.subject)).toEqual([
      'work/ki/ki.pilot/10-pilot.change.md',
      'work/ki/ki.pilot/10-pilot.change.md',
      'work/ki/ki.pilot/10-pilot.change.md',
      'work/ki/ki.pilot/20-other.change.md'
    ])
  })

  test('a repository path or note title naming a session is not a locator', () => {
    const root = store()
    write(
      root,
      'work/ki/ki.pilot/10-pilot.change.md',
      '# Pilot\n\nSee [the call notes](https://github.com/example/principal/blob/main/sessions/2026-11-25/actions.md) and [Planning Session](https://github.com/example/principal/blob/main/calendar/Planning%20Session.md).\n'
    )
    expect(run(BOUNDARY, 'BOUNDARY-1', context(root))).toEqual([
      {
        status: 'PASS',
        message: 'No mechanically recognisable transcript or session-continuity dependency is present.'
      }
    ])
  })

  test('a file that is not a change document is not scanned', () => {
    const root = store()
    write(root, 'work/ki/ki.pilot/notes.md', 'Resume the conversation session to continue.\n')
    expect(run(BOUNDARY, 'BOUNDARY-1', context(root))).toEqual([
      {
        status: 'PASS',
        message: 'No mechanically recognisable transcript or session-continuity dependency is present.'
      }
    ])
  })
})

test('the role catalogue is read from the role standard', () => {
  const catalogue = roleCatalogue()
  // Tiers in order, roles by rank within each, the default lowest.
  expect([...catalogue.keys()]).toEqual([
    'guardian',
    'governor',
    'councillor',
    'guildmaster',
    'quartermaster',
    'librarian',
    'harbourmaster',
    'housekeeper',
    'warden',
    'voice',
    'technical-architect',
    'information-architect',
    'graphic-designer',
    'journeyman'
  ])
  const glyphs = [...catalogue.values()].map((role) => role.glyph)
  expect(new Set(glyphs).size).toBe(glyphs.length)
  for (const tier of ['leaders', 'managers', 'makers']) {
    const ranks = [...catalogue.values()].filter((role) => role.tier === tier).map((role) => role.rank)
    expect(ranks).toEqual(ranks.map((_, index) => index + 1))
  }
  expect(catalogue.get('housekeeper')).toEqual({ tier: 'managers', rank: 5, glyph: '🏠' })
  expect(catalogue.get('quartermaster')).toEqual({ tier: 'managers', rank: 2, glyph: '🧰' })
  expect(catalogue.get('guardian')).toEqual({ tier: 'leaders', rank: 1, glyph: '🪨' })
  expect(catalogue.get('councillor')).toEqual({ tier: 'leaders', rank: 3, glyph: '🗳️' })
  expect(catalogue.get('warden')).toEqual({ tier: 'managers', rank: 6, glyph: '⚒️' })
  expect(catalogue.get('journeyman')).toEqual({ tier: 'makers', rank: 5, glyph: '🐝' })
  expect(catalogue.get('information-architect')).toEqual({ tier: 'makers', rank: 3, glyph: '📐' })
  expect(catalogue.get('technical-architect')).toEqual({ tier: 'makers', rank: 2, glyph: '🏗️' })
  expect(catalogue.get('voice')).toEqual({ tier: 'makers', rank: 1, glyph: '🦜' })
  expect(catalogue.get('graphic-designer')).toEqual({ tier: 'makers', rank: 4, glyph: '🎨' })
  expect(catalogue.get('harbourmaster')).toEqual({ tier: 'managers', rank: 4, glyph: '🦉' })
  expect(catalogue.has('architect')).toBe(false)
  expect(catalogue.has('illustrator')).toBe(false)
  expect(catalogue.has('gatekeeper')).toBe(false)
})
