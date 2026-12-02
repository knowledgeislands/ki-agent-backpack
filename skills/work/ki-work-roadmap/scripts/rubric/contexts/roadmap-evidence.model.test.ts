import { afterEach, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  isEnforcingTerritoryRepository,
  loadProjectRegistry,
  loadTerritoryRegistry,
  parseRegistryReference
} from './project-registry.ts'
import { createRoadmapDraft } from './roadmap-drafts.ts'
import {
  IDEAS_LIST,
  ISSUE_LEDGER,
  inspectRoadmap,
  issueLedger,
  ledgerAllocation,
  rootRoadmap
} from './roadmap-evidence.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporary = (prefix: string): string => {
  const directory = mkdtempSync(join(tmpdir(), prefix))
  temporaryDirectories.push(directory)
  return directory
}

const EXECUTION = `## Pull

### Approach

Deliver the slice behind the current interface.

### Acceptance

\`bun test\` passes.

### Dependencies

None.

### Open questions

None.

### Repositories

This repository.

### Package

\`work/ki/ki.pilot\`.

`

const BASE = 'a'.repeat(40)

const createRepository = (frontmatter: string, body: string, config = 'components = ["checker"]\n'): string => {
  const repository = temporary('ki-work-roadmap-model-')
  mkdirSync(join(repository, 'docs', 'roadmap'), { recursive: true })
  writeFileSync(
    join(repository, '.ki.toml'),
    `[skills.ki-repo]\nrepo_code = "TEST"\n\n[skills.ki-work-roadmap]\n${config}`
  )
  writeFileSync(
    join(repository, 'docs', 'roadmap', 'TEST-001-deliver-the-slice.md'),
    `---\nid: TEST-001\ntitle: Deliver the slice\n${/^size:/m.test(frontmatter) ? '' : 'size: m\n'}${/^assignee:/m.test(frontmatter) ? '' : 'assignee: owner\n'}${frontmatter}\nblocks: []\nblocked_by: []\ncreated_at: 2026-10-07T12:00:00Z\nupdated_at: 2026-10-07T12:00:00Z\n---\n\n## Goal\n\nDeliver the slice.\n\n## Context\n\nThe slice is needed.\n\n## Boundary\n\nOnly the slice.\n\n${body}## Discussion\n\nNone.\n`
  )
  writeFileSync(join(repository, 'docs', 'roadmap', ISSUE_LEDGER), issueLedger(1))
  writeFileSync(join(repository, 'ROADMAP.md'), rootRoadmap())
  return repository
}

const failures = (repository: string) => inspectRoadmap(repository).filter((finding) => finding.level === 'FAIL')
// The Project rollout warning has its own test; the others read the remaining warnings.
const warnings = (repository: string) =>
  inspectRoadmap(repository)
    .filter((finding) => finding.level === 'WARN' && !finding.msg.startsWith('project rollout:'))
    .map((finding) => finding.msg)

test('a triage record carries no horizon, baseline or delivery sections', () => {
  expect(failures(createRepository('status: triage\nbaseline_ref: null', ''))).toEqual([])
  expect(failures(createRepository('status: triage\nhorizon: next\nbaseline_ref: null', ''))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'a triage record carries no horizon' })
  )
})

test('the horizon table admits each status only at its horizons', () => {
  const ready = (horizon: string) =>
    createRepository(`kind: deliver\nhorizon: ${horizon}\nstatus: ready\nbaseline_ref: null`, EXECUTION)
  expect(failures(ready('next'))).toEqual([])
  expect(failures(ready('soon'))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'ready record must sit at now, next, hold' })
  )
  expect(failures(createRepository('kind: deliver\nstatus: draft\nbaseline_ref: null', ''))).toContainEqual(
    expect.objectContaining({ msg: 'draft record must declare a horizon' })
  )
})

test('an adopted open record without kind warns during the migration window', () => {
  const repository = createRepository(
    'horizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null',
    ''
  )
  expect(failures(repository)).toEqual([])
  expect(warnings(repository)).toEqual(['migration window: an adopted record should declare kind'])
})

test('priority and size take their vocabularies; a missing size warns and a missing priority passes', () => {
  const sized = (fields: string) =>
    createRepository(
      `kind: deliver\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null\n${fields}`,
      ''
    )
  const clean = sized('priority: high\nsize: l')
  expect(failures(clean)).toEqual([])
  expect(warnings(clean)).toEqual([])
  expect(warnings(sized('size: s'))).toEqual([])
  expect(failures(sized('priority: urgent\nsize: huge'))).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ msg: 'priority must be high, medium or low' }),
      expect.objectContaining({ msg: 'size must be s, m, l or xl' })
    ])
  )
  const sizeless = sized('priority: low')
  const item = join(sizeless, 'docs', 'roadmap', 'TEST-001-deliver-the-slice.md')
  writeFileSync(item, readFileSync(item, 'utf8').replace('size: m\n', ''))
  expect(failures(sizeless)).toEqual([])
  expect(warnings(sizeless)).toEqual(['migration window: a record should declare size: s, m, l or xl'])
})

test('an assignee takes a holder value; an open record without one warns and a closed one needs none', () => {
  const assigned = (fields: string) =>
    createRepository(
      `kind: deliver\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null\n${fields}`,
      ''
    )
  for (const holder of [
    'owner',
    'work/personal.reg.household-terra',
    'run/roadmap-assignee',
    'person/krisb',
    'repo/tools-ki'
  ])
    expect(failures(assigned(`assignee: ${holder}`))).toEqual([])
  expect(failures(assigned('assignee: Kris'))).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'assignee must be owner, work/<id>, run/<name>, person/<handle> or repo/<name>'
    })
  )
  const unassigned = (frontmatter: string) => {
    const repository = createRepository(frontmatter, '')
    const item = join(repository, 'docs', 'roadmap', 'TEST-001-deliver-the-slice.md')
    writeFileSync(item, readFileSync(item, 'utf8').replace('assignee: owner\n', ''))
    return repository
  }
  const open = unassigned(
    'kind: deliver\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null'
  )
  expect(failures(open)).toEqual([])
  expect(warnings(open)).toEqual([
    'assignee window: an open record should declare an assignee: owner, work/<id>, run/<name>, person/<handle> or repo/<name>'
  ])
  expect(warnings(unassigned('status: triage\nbaseline_ref: null'))).toHaveLength(1)
  expect(warnings(unassigned('kind: deliver\nstatus: cancelled\nresolution: obsolete\nbaseline_ref: null'))).toEqual([])
})

test('an open record without a project warns, and fails once project_required is on', () => {
  const rollout = (repository: string) =>
    inspectRoadmap(repository).filter((finding) => finding.msg.includes('name its project'))
  const open = 'kind: deliver\nhorizon: future\nstatus: draft\nbaseline_ref: null'
  expect(rollout(createRepository(open, ''))).toEqual([
    expect.objectContaining({
      level: 'WARN',
      area: 'ITEM-2',
      msg: "project rollout: an open record should name its project; a theme alone is tolerated until the territory's Project rollout is done"
    })
  ])
  expect(rollout(createRepository(`${open}\ntheme: platform`, ''))).toEqual([
    expect.objectContaining({ level: 'WARN' })
  ])
  expect(
    rollout(createRepository('kind: deliver\nstatus: cancelled\nresolution: obsolete\nbaseline_ref: null', ''))
  ).toEqual([])
  const required = 'components = ["checker"]\nproject_required = true\n'
  expect(rollout(createRepository(open, '', required))).toEqual([
    expect.objectContaining({
      level: 'FAIL',
      area: 'ITEM-2',
      msg: 'an open record must name its project: project_required is on for this repository'
    })
  ])
  expect(rollout(createRepository('status: triage\nbaseline_ref: null', '', required))).toEqual([
    expect.objectContaining({ level: 'FAIL' })
  ])
  expect(failures(createRepository(open, '', 'project_required = "yes"\n'))).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'ki-work-roadmap project_required must be true or false' })
  )
})

test('an unassigned upcoming draft is left out of the warnings and still fails a breach; an assigned one is warned', () => {
  const upcoming = (fields: string) => {
    const repository = createRepository(`size: xl\n${fields}\nstatus: draft\nbaseline_ref: null`, '')
    const item = join(repository, 'docs', 'roadmap', 'TEST-001-deliver-the-slice.md')
    writeFileSync(item, readFileSync(item, 'utf8').replace('assignee: owner\n', ''))
    return repository
  }
  const future = upcoming('horizon: future')
  expect(failures(future)).toEqual([])
  expect(warnings(future)).toEqual([])
  expect(failures(upcoming('horizon: future\npriority: urgent'))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'priority must be high, medium or low' })
  )
  const assigned = upcoming('horizon: future\nassignee: person/kris')
  expect(failures(assigned)).toEqual([])
  expect(warnings(assigned)).toEqual([
    'an adopted record must not be size xl; split it before adoption',
    'migration window: an adopted record should declare kind'
  ])
  const held = upcoming('kind: deliver\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.')
  expect(warnings(held)).toEqual([
    'an adopted record must not be size xl; split it before adoption',
    'assignee window: an open record should declare an assignee: owner, work/<id>, run/<name>, person/<handle> or repo/<name>'
  ])
})

test("an in-progress record's assignee is fixed from the commit that started it", () => {
  const git = (repository: string, ...args: string[]) =>
    expect(
      spawnSync('git', ['-C', repository, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args]).status
    ).toBe(0)
  const started = (assignee: string) =>
    `kind: deliver\nhorizon: now\nstatus: in-progress\nbaseline_ref: ${BASE}\nassignee: ${assignee}`
  const repository = createRepository(started('run/first'), EXECUTION)
  const item = join(repository, 'docs', 'roadmap', 'TEST-001-deliver-the-slice.md')
  const lockFailure = expect.objectContaining({
    area: 'ITEM-2',
    msg: "an in-progress record's assignee is fixed: it started with 'run/first', not 'run/second'"
  })
  git(repository, 'init', '-q')
  git(repository, 'add', '.')
  git(repository, 'commit', '-q', '-m', 'start')
  expect(failures(repository)).toEqual([])

  const reassign = (to: string) =>
    writeFileSync(item, readFileSync(item, 'utf8').replace(/^assignee: .*$/m, `assignee: ${to}`))
  reassign('run/second')
  expect(failures(repository)).toContainEqual(lockFailure)
  git(repository, 'commit', '-q', '-am', 'hand over')
  expect(failures(repository)).toContainEqual(lockFailure)
  reassign('run/first')
  expect(failures(repository)).toEqual([])

  const ready = createRepository(
    'kind: deliver\nhorizon: now\nstatus: ready\nbaseline_ref: null\nassignee: owner',
    EXECUTION
  )
  git(ready, 'init', '-q')
  git(ready, 'add', '.')
  git(ready, 'commit', '-q', '-m', 'ready')
  const readyItem = join(ready, 'docs', 'roadmap', 'TEST-001-deliver-the-slice.md')
  writeFileSync(
    readyItem,
    readFileSync(readyItem, 'utf8')
      .replace('status: ready', 'status: in-progress')
      .replace('baseline_ref: null', `baseline_ref: ${BASE}`)
      .replace('assignee: owner', 'assignee: run/first')
  )
  expect(failures(ready)).toEqual([])
})

test('a closed record needs no size and a ready record must not be xl', () => {
  const unsized = (frontmatter: string) => {
    const repository = createRepository(frontmatter, '')
    const item = join(repository, 'docs', 'roadmap', 'TEST-001-deliver-the-slice.md')
    writeFileSync(item, readFileSync(item, 'utf8').replace('size: m\n', ''))
    return repository
  }
  const cancelled = unsized('kind: deliver\nstatus: cancelled\nresolution: obsolete\nbaseline_ref: null')
  expect(warnings(cancelled)).not.toContain('migration window: a record should declare size: s, m, l or xl')
  expect(
    failures(createRepository('kind: deliver\nsize: xl\nhorizon: next\nstatus: ready\nbaseline_ref: null', EXECUTION))
  ).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: 'a ready record must not be size xl; split it before Ready' })
  )
})

test('an adopted draft record must not be xl and warns until it is split', () => {
  const draft = createRepository(
    'kind: deliver\nsize: xl\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null',
    ''
  )
  expect(warnings(draft)).toContain('an adopted record must not be size xl; split it before adoption')
  expect(failures(draft)).toEqual([])
  const triage = createRepository('size: xl\nstatus: triage\nbaseline_ref: null', '')
  expect(warnings(triage)).not.toContain('an adopted record must not be size xl; split it before adoption')
})

test('a theme named beside a project warns during the migration window, registry or not', () => {
  const repository = createRepository(
    'kind: deliver\nproject: baseline-rollout\ntheme: platform-foundations\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null',
    ''
  )
  expect(warnings(repository)).toContain(
    'migration window: the theme comes from the project; do not name it beside the project'
  )
})

test('purpose adoption is retired and warns during the migration window', () => {
  const repository = createRepository(
    'kind: deliver\npurpose: adoption\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null',
    ''
  )
  expect(failures(repository)).toEqual([])
  expect(warnings(repository)).toEqual(['migration window: purpose adoption is retired; use capability or upkeep'])
})

test('hold requires a valid mapping and is forbidden elsewhere', () => {
  const held = (hold: string, status = 'in-progress', baseline = BASE) =>
    createRepository(`kind: deliver\nhorizon: hold\n${hold}\nstatus: ${status}\nbaseline_ref: ${baseline}`, EXECUTION)
  expect(
    failures(held('hold:\n  reason: waiting-for\n  condition: The upstream release ships.\n  review: 2026-11-01'))
  ).toEqual([])
  expect(failures(held(''))).toContainEqual(
    expect.objectContaining({ msg: 'horizon hold requires a hold mapping with reason and condition' })
  )
  expect(failures(held('hold:\n  reason: someday\n  condition: ""\n  trades: [TRD-1234abcd]'))).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ msg: 'hold.reason must be waiting-for or pre-empted' }),
      expect.objectContaining({ msg: 'hold.condition must name the release condition' }),
      expect.objectContaining({ msg: 'hold has unexpected field(s): trades' })
    ])
  )
  expect(
    failures(
      createRepository(
        'kind: deliver\nhorizon: now\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null',
        EXECUTION
      )
    )
  ).toContainEqual(expect.objectContaining({ msg: 'hold is valid only at horizon hold' }))
})

test('a pre-empted hold is valid, and a parked hold reason or horizon fails until it is unparked', () => {
  const record = (fields: string) => createRepository(`kind: deliver\n${fields}\nbaseline_ref: ${BASE}`, EXECUTION)
  expect(
    failures(record('horizon: hold\nhold:\n  reason: pre-empted\n  condition: The release ships.\nstatus: ready'))
  ).toEqual([])
  expect(
    failures(record('horizon: hold\nhold:\n  reason: parked\n  condition: The release ships.\nstatus: ready'))
  ).toEqual([
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'hold.reason parked is retired; unpark the record: hold it as waiting-for or pre-empted, or move it to now or next'
    })
  ])
  expect(failures(record('horizon: parked\nstatus: draft'))).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: 'retired: horizon parked; unpark the record: hold it as waiting-for or pre-empted, or move it to now or next'
    })
  )
})

test('a stale in-progress hold warns', () => {
  const repository = createRepository(
    `kind: deliver\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Kris resumes it.\nstatus: in-progress\nbaseline_ref: ${BASE}`,
    EXECUTION
  )
  expect(warnings(repository).some((message) => message.startsWith('in-progress hold has not been updated'))).toBe(
    Date.now() - Date.parse('2026-10-07T12:00:00Z') > 31 * 86_400_000
  )
})

test('a cancelled record needs a resolution, a local target and a terminal Cancelled section', () => {
  const cancelled = (fields: string, body = '## Cancelled\n\nApproved by Kris Brown on 2026-10-07.\n\n') =>
    createRepository(`status: cancelled\n${fields}\nbaseline_ref: null`, body)
  expect(failures(cancelled('resolution: obsolete'))).toEqual([])
  // Returned work went back to ideas; ## Cancelled names where it waits, and it takes no target.
  expect(failures(cancelled('resolution: returned'))).toEqual([])
  expect(failures(cancelled('resolution: returned\nresolution_target: TEST-002'))).toContainEqual(
    expect.objectContaining({
      msg: 'resolution_target is valid only for a duplicate, merged or superseded resolution'
    })
  )
  expect(warnings(cancelled('resolution: merged\nresolution_target: TEST-009'))).toContain(
    "resolution_target 'TEST-009' does not resolve to a retained work item; cite its revision in ## Cancelled"
  )
  expect(failures(cancelled('resolution: duplicate\nresolution_target: KI-OTHER-012'))).toContainEqual(
    expect.objectContaining({
      msg: "resolution_target 'KI-OTHER-012' must name a record in this repository; name another repository's work in plain words in ## Cancelled"
    })
  )
  expect(failures(cancelled('resolution: duplicate\nresolution_target: TESTX-012'))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-2', msg: expect.stringContaining('must name a record in this repository') })
  )
  // A replacement in another repository is described in ## Cancelled, so the target is absent.
  expect(failures(cancelled('resolution: superseded'))).toEqual([])
  expect(failures(cancelled("resolution: merged\nresolution_target: ''"))).toContainEqual(
    expect.objectContaining({ msg: 'merged resolution_target must not be empty' })
  )
  expect(failures(cancelled(''))).toContainEqual(
    expect.objectContaining({ msg: 'cancelled record requires a resolution' })
  )
  expect(failures(cancelled('resolution: rejected\nresolution_target: TEST-002'))).toContainEqual(
    expect.objectContaining({
      msg: 'resolution_target is valid only for a duplicate, merged or superseded resolution'
    })
  )
  expect(failures(cancelled('resolution: duplicate\nresolution_target: TEST-001'))).toContainEqual(
    expect.objectContaining({ msg: 'resolution_target must differ from the cancelled record' })
  )
  expect(failures(cancelled('resolution: obsolete', ''))).toContainEqual(
    expect.objectContaining({ msg: 'body must contain Goal → Context → Boundary → Cancelled → Discussion in order' })
  )
  expect(
    failures(
      cancelled(
        'resolution: obsolete',
        `${EXECUTION}## Review\n\nNothing delivered.\n\n## Cancelled\n\nApproved by Kris Brown.\n\n`
      )
    )
  ).toContainEqual(
    expect.objectContaining({
      msg: 'a record cancelled before it started must not contain delivery sections: Review'
    })
  )
  expect(
    failures(
      createRepository('status: draft\nkind: deliver\nhorizon: future\nresolution: obsolete\nbaseline_ref: null', '')
    )
  ).toContainEqual(expect.objectContaining({ msg: 'resolution is valid only on a cancelled record' }))
})

test('classification values are validated and components come from configuration', () => {
  const classified = (fields: string, config?: string) =>
    createRepository(`horizon: future\nstatus: draft\nbaseline_ref: null\n${fields}`, '', config)
  expect(failures(classified('kind: decide\npurpose: governance\ncomponent: checker'))).toEqual([])
  expect(failures(classified('kind: build\npurpose: fun\ncomponent: Checker\nproject: Not_A_Slug'))).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ msg: 'kind must be one canonical value' }),
      expect.objectContaining({ msg: 'purpose must be one canonical value' }),
      expect.objectContaining({ msg: 'component must be a lowercase kebab-case slug' }),
      expect.objectContaining({
        msg: 'project must be a lowercase kebab-case slug, optionally qualified as <territory>/<slug>'
      })
    ])
  )
  expect(failures(classified('kind: deliver\ncomponent: website'))).toContainEqual(
    expect.objectContaining({ msg: "component 'website' must be declared in ki-work-roadmap components" })
  )
  expect(failures(classified('kind: deliver', 'components = ["Bad"]\n'))).toContainEqual(
    expect.objectContaining({
      area: 'ROAD-6',
      msg: 'ki-work-roadmap components must be a list of lowercase kebab-case names'
    })
  )
})

test('fixed areas map codes to titles; a bare list fails in the Knowledge Islands territory and warns outside it', () => {
  const repository = createRepository('kind: deliver\nhorizon: future\nstatus: draft\nbaseline_ref: null', '')
  const configure = (repo: string, roadmap: string) =>
    writeFileSync(
      join(repository, '.ki.toml'),
      `[skills.ki-repo]\nrepo_code = "TEST"\n${repo}\n[skills.ki-work-roadmap]\n${roadmap}`
    )
  const legacyList = 'a bare areas list is the legacy form; map each code to its title, e.g. GOV = "Governance"'
  configure('', 'themes = ["tooling"]\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'retired: ki-work-roadmap themes; remove the themes list' })
  )
  configure('', 'areas = ["core"]\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'ki-work-roadmap areas must map uppercase area codes to titles' })
  )
  configure('', 'areas = "CORE"\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'ki-work-roadmap areas must map uppercase area codes to titles' })
  )
  configure('', 'areas = ["CORE"]\n')
  expect(warnings(repository)).toContain(`outside the Knowledge Islands territory, ${legacyList}`)
  configure(
    'repository = "https://github.com/knowledgeislands/ki-principal"\ncapital = "https://github.com/knowledgeislands/ki-principal"\nterritory_members = ["https://github.com/knowledgeislands/ki-principal"]\n',
    'areas = ["CORE"]\n'
  )
  expect(failures(repository)).toContainEqual(expect.objectContaining({ area: 'ROAD-6', msg: legacyList }))
  configure('', 'areas.CORE = "Core delivery"\n')
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'ROAD-6')).toEqual([])
  configure('', 'areas.CORE = "foundation-tooling"\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({
      msg: "area CORE maps to theme 'foundation-tooling'; the area-to-theme map is retired, so map the code to its title"
    })
  )
  configure('', 'areas.CORE = "  "\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ msg: 'area CORE must map to a title that starts with a capital letter' })
  )
  configure('', 'areas.CORE = 1\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ msg: 'area CORE must map to a title that starts with a capital letter' })
  )
  const areaGrammar = 'roadmap area codes must be uppercase alphanumeric with at least one letter'
  configure('', 'areas.core = "Core"\n')
  expect(failures(repository)).toContainEqual(expect.objectContaining({ msg: areaGrammar }))
  configure('', 'areas.555 = "Numbered delivery"\n')
  expect(failures(repository)).toContainEqual(expect.objectContaining({ msg: areaGrammar }))
  configure('', 'areas.5GE = "5G Emerge delivery"\n')
  expect(inspectRoadmap(repository).filter((finding) => finding.area === 'ROAD-6')).toEqual([])
  configure('', 'areas = ["555"]\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ area: 'ROAD-6', msg: 'ki-work-roadmap areas must map uppercase area codes to titles' })
  )
  configure('', 'areas = {}\n')
  expect(failures(repository)).toContainEqual(
    expect.objectContaining({ msg: 'ki-work-roadmap areas must not be empty when declared' })
  )
})

test('territorial enforcement uses the canonical Capital roster and warns for unresolved policy', () => {
  const capital = createCapital()
  const island = temporary('ki-island-')
  const principal = 'https://github.com/knowledgeislands/ki-principal'
  writeFileSync(
    join(island, '.ki.toml'),
    `[skills.ki-repo]\nrepository = "https://example.test/island"\ncapital = "${principal}"\n`
  )
  const state = temporary('ki-state-')
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories."capital"]\nrepository = "${principal}"\npath = "${capital}"\n`
  )
  const environment = { KI_STATE_HOME: state }
  const config = join(capital, '.ki.toml')
  const policy = `[skills.ki-repo]\nrepository = "${principal}"\ncapital = "${principal}"\nterritory_name = "Knowledge Islands"\n`
  expect(isEnforcingTerritoryRepository(island, environment)).toBe(false)
  writeFileSync(config, `${policy}territory_members = ["${principal}", "https://example.test/island"]\n`)
  expect(isEnforcingTerritoryRepository(island, environment)).toBe(true)
  expect(isEnforcingTerritoryRepository(capital, environment)).toBe(true)
  writeFileSync(
    config,
    `${policy}territory_members = ["${principal}"]\n\n[skills.ki-agora.kis]\nmembers = ["https://example.test/island"]\n`
  )
  expect(isEnforcingTerritoryRepository(island, environment)).toBe(false)
  expect(isEnforcingTerritoryRepository(island, {})).toBe(false)
  expect(isEnforcingTerritoryRepository(temporary('ki-bare-'), environment)).toBe(false)
  writeFileSync(config, `${policy}territory_members = [\n`)
  expect(isEnforcingTerritoryRepository(capital, environment)).toBe(false)
})

test('a residual ideas list beside the ledger is not a record, and warns as retired', () => {
  const repository = createRepository('kind: deliver\nhorizon: future\nstatus: draft\nbaseline_ref: null', '')
  writeFileSync(join(repository, 'docs', 'roadmap', IDEAS_LIST), '# Ideas\n\n- Try a faster parser.\n')
  expect(failures(repository)).toEqual([])
  expect(
    inspectRoadmap(repository).filter(
      (finding) => finding.level === 'WARN' && !finding.msg.startsWith('project rollout:')
    )
  ).toEqual([
    expect.objectContaining({
      area: 'ROAD-1',
      file: `docs/roadmap/${IDEAS_LIST}`,
      msg: expect.stringContaining(`${IDEAS_LIST} is retired`)
    })
  ])
})

const createCapital = (): string => {
  const capital = temporary('ki-capital-')
  writeFileSync(
    join(capital, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/capital"\ncapital = "https://example.test/capital"\nrepo_code = "CAP"\n'
  )
  mkdirSync(join(capital, 'Streams', 'Projects'), { recursive: true })
  mkdirSync(join(capital, 'Streams', 'Initiatives'), { recursive: true })
  writeFileSync(
    join(capital, 'Streams', 'Initiatives', 'Initiatives.md'),
    '---\nnote_type: streams/initiatives\n---\n\n# Initiatives\n\n- [[platform-foundations]]\n- [[techne]]\n'
  )
  for (const [slug, title] of [
    ['platform-foundations', 'Platform foundations'],
    ['techne', 'Techne']
  ])
    writeFileSync(
      join(capital, 'Streams', 'Initiatives', `${slug}.md`),
      `---\nnote_type: streams/initiative\nslug: ${slug}\ntitle: ${title}\ndirection: A long-lived direction.\nlifecycle: active\nlead: Kris Brown\n---\n\n# ${title}\n`
    )
  writeFileSync(
    join(capital, 'Streams', 'Projects', 'baseline-rollout.md'),
    '---\nnote_type: streams/project\nslug: baseline-rollout\ntitle: Baseline rollout\ninitiative: platform-foundations\nlifecycle: active\n---\n\n# Baseline rollout\n'
  )
  return capital
}

test('the project registry resolves through the capital and the local ki registry', () => {
  const capital = createCapital()
  const own = loadProjectRegistry(capital, {})
  expect('registry' in own && [...own.registry.projects]).toEqual([['baseline-rollout', 'platform-foundations']])
  expect('registry' in own && [...own.registry.initiatives].sort()).toEqual(['platform-foundations', 'techne'])
  expect('registry' in own && own.registry.legacyInitiativesIndex).toBe(false)

  const island = temporary('ki-island-')
  writeFileSync(
    join(island, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/island"\ncapital = "https://example.test/capital"\n'
  )
  const state = temporary('ki-state-')
  expect(loadProjectRegistry(island, { KI_STATE_HOME: state })).toEqual({
    unavailable: `the local ki registry ${join(state, 'registry.toml')} is missing`
  })
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories."capital"]\nrepository = "https://example.test/capital"\npath = "${capital}"\n`
  )
  expect('registry' in loadProjectRegistry(island, { KI_STATE_HOME: state })).toBe(true)
  expect(loadProjectRegistry(temporary('ki-bare-'), {})).toEqual({
    unavailable: 'the repository declares no ki-repo capital'
  })
})

test('a registry note holding a design folder is read as its folder note', () => {
  const capital = createCapital()
  const folder = join(capital, 'Streams', 'Projects', 'agent-host')
  mkdirSync(join(folder, 'design'), { recursive: true })
  writeFileSync(
    join(folder, 'agent-host.md'),
    '---\nnote_type: streams/project\nslug: agent-host\ntitle: Agent host\ninitiative: techne\nlifecycle: active\n---\n\n# Agent host\n'
  )
  writeFileSync(join(folder, 'design', 'design.md'), '# Design\n')
  writeFileSync(join(folder, 'design', 'agent-host-brief.md'), '---\nnote_type: streams/project\nslug: stray\n---\n')
  const lookup = loadProjectRegistry(capital, {})
  expect('registry' in lookup && [...lookup.registry.projects].sort()).toEqual([
    ['agent-host', 'techne'],
    ['baseline-rollout', 'platform-foundations']
  ])
})

test('Project references must resolve while an unavailable registry remains unknown', () => {
  const capital = createCapital()
  const member = (fields: string, registry = true): string => {
    const repository = createRepository(
      `kind: deliver\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null\n${fields}`,
      ''
    )
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo]\nrepo_code = "TEST"\nrepository = "https://example.test/own"\ncapital = "https://example.test/own"\n'
    )
    if (registry) cpSync(join(capital, 'Streams'), join(repository, 'Streams'), { recursive: true })
    return repository
  }
  const unavailable = member('project: baseline-rollout', false)
  expect(failures(unavailable)).toEqual([])
  expect(warnings(unavailable)).toContain(
    'project registry is unavailable: the capital has no Streams/Themes/, Streams/Projects/ or Streams/Initiatives/ registry'
  )

  expect(failures(member('project: baseline-rollout'))).toEqual([])
  expect(warnings(member('project: baseline-rollout'))).not.toContain(
    "project 'baseline-rollout' is not in the project registry"
  )
  expect(failures(member('project: unknown-project'))).toContainEqual(
    expect.objectContaining({ msg: "project 'unknown-project' is not in the project registry" })
  )
  expect(warnings(member('initiative: unknown-initiative'))).toContain(
    "initiative 'unknown-initiative' is not in the project registry"
  )
  expect(warnings(member('project: baseline-rollout\ninitiative: platform-foundations'))).toContain(
    'migration window: the theme comes from the project; do not name it beside the project'
  )
  expect(failures(member('project: baseline-rollout\ninitiative: techne'))).toContainEqual(
    expect.objectContaining({
      area: 'ITEM-2',
      msg: "initiative 'techne' contradicts project 'baseline-rollout', which serves 'platform-foundations'"
    })
  )
  expect(failures(member('initiative: techne'))).toEqual([])
})

test('a qualified reference parses a territory handle or prefix-less Capital registry key', () => {
  expect(parseRegistryReference('agent-host')).toEqual({ slug: 'agent-host' })
  expect(parseRegistryReference('ki-principal/agent-host')).toEqual({
    territory: 'ki-principal',
    slug: 'agent-host'
  })
  expect(parseRegistryReference('kit-kris.me.uk/site')).toEqual({ territory: 'kit-kris.me.uk', slug: 'site' })
  for (const value of ['Agent_Host', 'a/b/c', 'Capital/agent-host', '/agent-host', 'capital/', 'capital/Agent'])
    expect(parseRegistryReference(value)).toBeUndefined()
})

test('a territory registry resolves only a registered Capital checkout', () => {
  const capital = createCapital()
  const island = temporary('ki-island-')
  writeFileSync(
    join(island, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/island"\ncapital = "https://example.test/capital"\n'
  )
  const state = temporary('ki-state-')
  const environment = { KI_STATE_HOME: state }
  expect(loadTerritoryRegistry('capital', environment)).toEqual({
    unavailable: `the local ki registry ${join(state, 'registry.toml')} is missing`
  })
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories."capital"]\nrepository = "https://example.test/capital"\npath = "${capital}"\n\n[repositories."island"]\nrepository = "https://example.test/island"\npath = "${island}"\n`
  )
  const resolved = loadTerritoryRegistry('capital', environment)
  expect('registry' in resolved && [...resolved.registry.projects.keys()]).toEqual(['baseline-rollout'])
  expect(loadTerritoryRegistry('island', environment)).toEqual({
    unavailable: "territory 'island' is not a registered Capital handle"
  })
  expect(loadTerritoryRegistry('nowhere', environment)).toEqual({
    unavailable: "territory 'nowhere' is not in the local ki registry"
  })
})

test('territory handles use explicit prefixes, reject aliases and detect prefix/fallback collisions', () => {
  const capital = createCapital()
  writeFileSync(
    join(capital, '.ki.toml'),
    `${readFileSync(join(capital, '.ki.toml'), 'utf8')}territory_prefix = "ki"\n`
  )
  const state = temporary('ki-state-')
  const environment = { KI_STATE_HOME: state }
  const registered = `[repositories."capital-local"]\npath = "${capital}"\n`
  writeFileSync(join(state, 'registry.toml'), registered)
  expect('registry' in loadTerritoryRegistry('ki', environment)).toBe(true)
  expect(loadTerritoryRegistry('capital-local', environment)).toEqual({
    unavailable: "territory 'capital-local' is not a registered Capital handle"
  })
  expect(loadTerritoryRegistry('ki-extra', environment)).toEqual({
    unavailable: "territory 'ki-extra' is not in the local ki registry"
  })

  const other = createCapital()
  writeFileSync(
    join(other, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/other"\ncapital = "https://example.test/other"\n'
  )
  writeFileSync(join(state, 'registry.toml'), `${registered}\n[repositories."ki"]\npath = "${other}"\n`)
  expect(loadTerritoryRegistry('ki', environment)).toEqual({
    unavailable: "territory handle 'ki' is ambiguous in the local ki registry"
  })
  writeFileSync(
    join(other, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "https://example.test/other"\ncapital = "https://example.test/other"\nterritory_prefix = "ki"\n'
  )
  writeFileSync(join(state, 'registry.toml'), `${registered}\n[repositories."other"]\npath = "${other}"\n`)
  expect(loadTerritoryRegistry('ki', environment)).toEqual({
    unavailable: "territory handle 'ki' is ambiguous in the local ki registry"
  })
})

test('qualified membership resolves in the named territory and warns when it cannot', () => {
  const capital = createCapital()
  const state = temporary('ki-state-')
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories."capital"]\nrepository = "https://example.test/capital"\npath = "${capital}"\n`
  )
  const member = (fields: string): string => {
    const repository = createRepository(
      `kind: deliver\nhorizon: hold\nhold:\n  reason: pre-empted\n  condition: Later.\nstatus: draft\nbaseline_ref: null\n${fields}`,
      ''
    )
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo]\nrepo_code = "TEST"\nrepository = "https://example.test/own"\ncapital = "https://example.test/own"\n'
    )
    return repository
  }
  const previous = process.env.KI_STATE_HOME
  process.env.KI_STATE_HOME = state
  try {
    const resolved = member('project: capital/baseline-rollout')
    expect(failures(resolved)).toEqual([])
    expect(warnings(resolved)).toEqual([])
    expect(failures(member('project: capital/unknown-project'))).toContainEqual(
      expect.objectContaining({ msg: "project 'capital/unknown-project' is not in the project registry" })
    )
    expect(warnings(member('initiative: capital/unknown-initiative'))).toContain(
      "initiative 'capital/unknown-initiative' is not in the project registry"
    )
    const absent = member('project: nowhere/agent-host')
    expect(failures(absent)).toEqual([])
    expect(warnings(absent)).toContain(
      "territory 'nowhere' registry is unavailable: territory 'nowhere' is not in the local ki registry"
    )
    expect(warnings(member('initiative: capital/techne'))).toEqual([
      'migration window: initiative is retired; name the theme in theme'
    ])
    expect(warnings(member('project: capital/baseline-rollout\ninitiative: capital/platform-foundations'))).toContain(
      'migration window: the theme comes from the project; do not name it beside the project'
    )
    expect(failures(member('project: capital/baseline-rollout\ninitiative: capital/techne'))).toContainEqual(
      expect.objectContaining({
        msg: "initiative 'capital/techne' contradicts project 'capital/baseline-rollout', which serves 'capital/platform-foundations'"
      })
    )
    const local = member('project: capital/baseline-rollout\ninitiative: platform-foundations')
    cpSync(join(capital, 'Streams'), join(local, 'Streams'), { recursive: true })
    expect(failures(local)).toContainEqual(
      expect.objectContaining({
        msg: "initiative 'platform-foundations' contradicts project 'capital/baseline-rollout', which serves 'capital/platform-foundations'"
      })
    )
  } finally {
    if (previous === undefined) delete process.env.KI_STATE_HOME
    else process.env.KI_STATE_HOME = previous
  }
})

test('the retired Initiatives index inside Projects still resolves slugs with a migration warning', () => {
  const capital = createCapital()
  rmSync(join(capital, 'Streams', 'Initiatives'), { recursive: true })
  writeFileSync(
    join(capital, 'Streams', 'Projects', 'Initiatives.md'),
    '---\nnote_type: streams/initiatives\n---\n\n# Initiatives\n\n## Platform foundations\n\nSlug `platform-foundations`. The shared base.\n\n## Techne\n\nSlug `techne`. Agent work.\n'
  )
  const legacy = loadProjectRegistry(capital, {})
  expect('registry' in legacy && [...legacy.registry.initiatives].sort()).toEqual(['platform-foundations', 'techne'])
  expect('registry' in legacy && legacy.registry.legacyInitiativesIndex).toBe(true)

  const repository = createRepository(
    'kind: deliver\nhorizon: future\nstatus: draft\nbaseline_ref: null\ninitiative: techne',
    ''
  )
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\nrepository = "https://example.test/own"\ncapital = "https://example.test/own"\n'
  )
  cpSync(join(capital, 'Streams'), join(repository, 'Streams'), { recursive: true })
  expect(failures(repository)).toEqual([])
  expect(warnings(repository)).toContain(
    'legacy: Streams/Projects/Initiatives.md is retired; keep one theme page per theme in Streams/Themes/'
  )
  expect(warnings(repository)).not.toContain("initiative 'techne' is not in the project registry")
})

test('theme pages and flat Project notes naming a theme resolve, and the thread-model shapes warn', () => {
  const capital = temporary('ki-capital-')
  writeFileSync(
    join(capital, '.ki.toml'),
    '[skills.ki-repo]\nrepo_code = "TEST"\nrepository = "https://example.test/own"\ncapital = "https://example.test/own"\n'
  )
  mkdirSync(join(capital, 'Streams', 'Themes'), { recursive: true })
  mkdirSync(join(capital, 'Streams', 'Projects'), { recursive: true })
  writeFileSync(join(capital, 'Streams', 'Themes', 'model.md'), '---\ntitle: Model\n---\n\n# Model\n')
  writeFileSync(join(capital, 'Streams', 'Themes', 'foundations.md'), '# Foundations\n')
  writeFileSync(
    join(capital, 'Streams', 'Projects', 'ways-of-working.md'),
    '---\nnote_type: streams/project\nslug: ways-of-working\ntitle: Ways of working\ntheme: model\nlifecycle: active\n---\n\n# Ways of working\n'
  )
  const lookup = loadProjectRegistry(capital, {})
  expect('registry' in lookup && [...lookup.registry.projects]).toEqual([['ways-of-working', 'model']])
  expect('registry' in lookup && [...lookup.registry.themes].sort()).toEqual(['foundations', 'model'])
  expect('registry' in lookup && lookup.registry.legacy).toEqual([])

  const member = (fields: string): string => {
    const repository = createRepository(
      `kind: deliver\nhorizon: future\nstatus: draft\nbaseline_ref: null\n${fields}`,
      ''
    )
    writeFileSync(join(repository, '.ki.toml'), readFileSync(join(capital, '.ki.toml'), 'utf8'))
    cpSync(join(capital, 'Streams'), join(repository, 'Streams'), { recursive: true })
    return repository
  }
  expect(failures(member('purpose: upkeep\ntheme: foundations'))).toEqual([])
  expect(warnings(member('purpose: upkeep\ntheme: foundations'))).toEqual([])
  expect(warnings(member('theme: nowhere'))).toContain("theme 'nowhere' is not in the project registry")
  expect(failures(member('project: ways-of-working\ntheme: foundations'))).toContainEqual(
    expect.objectContaining({
      msg: "theme 'foundations' contradicts project 'ways-of-working', which serves 'model'"
    })
  )
  expect(failures(member('theme: model\ninitiative: model'))).toContainEqual(
    expect.objectContaining({ msg: 'name a theme or a legacy initiative, not both' })
  )
  expect(failures(member('theme: Model'))).toContainEqual(
    expect.objectContaining({
      msg: 'theme must be a lowercase kebab-case slug, optionally qualified as <territory>/<slug>'
    })
  )

  const old = createCapital()
  const legacy = loadProjectRegistry(old, {})
  expect('registry' in legacy && legacy.registry.legacy).toEqual([
    "a Project note's `initiative:`; it names an optional `theme:`",
    '`Streams/Initiatives/`; each Initiative becomes a theme page, `Streams/Themes/<theme>.md`'
  ])
})

test('the issue ledger accepts a digit-leading area code but not an all-digit one', () => {
  const ledger = issueLedger(
    new Map([
      ['5GE', 12],
      ['ENG', 3]
    ])
  )
  expect(ledgerAllocation(ledger)?.allocation).toEqual(
    new Map([
      ['5GE', 12],
      ['ENG', 3]
    ])
  )
  expect(ledgerAllocation(ledger.replace('5GE: 12', '555: 12'))).toBeUndefined()
})

test('target dates accept due and milestone outcomes without adopting unattended metadata', () => {
  for (const kind of ['due', 'milestone'])
    expect(
      failures(
        createRepository(
          `status: triage\nbaseline_ref: null\ntarget:\n  date: 2026-10-31\n  kind: ${kind}\n  what: Halloween activity planned`,
          ''
        )
      )
    ).toEqual([])
  expect(failures(createRepository('status: triage\nbaseline_ref: null\nunattended: eligible', ''))).toContainEqual(
    expect.objectContaining({ area: 'ITEM-1', msg: expect.stringContaining('unattended') })
  )
})

for (const target of [
  'target: 2026-10-31',
  'target: []',
  'target: null',
  'target:\n  date: 2026-02-30\n  kind: due\n  what: Impossible date',
  'target:\n  date: 2026-10-31\n  kind: later\n  what: Unknown kind',
  'target:\n  date: 2026-10-31\n  kind: milestone',
  'target:\n  date: 2026-10-31\n  kind: due\n  what: ""',
  'target:\n  date: 2026-10-31\n  kind: due\n  what: Outcome\n  authority: execute',
  'target:\n  date: 2026-10-31\n  date: 2026-11-01\n  kind: due\n  what: Duplicate date'
])
  test(`target rejects malformed metadata: ${target.replaceAll('\n', ' ')}`, () => {
    expect(failures(createRepository(`status: triage\nbaseline_ref: null\n${target}`, ''))).toContainEqual(
      expect.objectContaining({ area: 'ITEM-2', msg: expect.stringContaining('target') })
    )
  })

/** A Cairn store with one package naming its records, found through a temporary ki registry. */
const storeWith = (records: readonly string[], packages = ['ki.pilot']): NodeJS.ProcessEnv => {
  const store = temporary('ki-store-')
  writeFileSync(join(store, '.ki.toml'), '[skills.ki-work-package]\n')
  for (const id of packages) {
    mkdirSync(join(store, 'work', 'ki', id), { recursive: true })
    writeFileSync(
      join(store, 'work', 'ki', id, '_index.md'),
      `---\nki-id: ${id}\nki-records:\n${records.map((record) => `  - ${record}`).join('\n')}\n---\n\n# ${id}\n`
    )
  }
  const state = temporary('ki-state-')
  writeFileSync(join(state, 'registry.toml'), `[repositories."ki-cairn-store"]\npath = "${store}"\n`)
  return { KI_STATE_HOME: state }
}

const inProgress = (assignee: string) =>
  `kind: deliver\nhorizon: now\nstatus: in-progress\nbaseline_ref: ${BASE}\nassignee: ${assignee}`

test('work in hand has a package: an in-progress record is held by a package that stands', () => {
  const environment = storeWith(['TEST-001'])
  const found = (repository: string, area: string) =>
    inspectRoadmap(repository, environment)
      .filter((finding) => finding.area === area && finding.level === 'WARN')
      .map((finding) => finding.msg)
  expect(found(createRepository(inProgress('work/ki.pilot'), EXECUTION), 'ITEM-8')).toEqual([])
  expect(found(createRepository(inProgress('work/ki.pilot'), EXECUTION), 'ITEM-2')).not.toContainEqual(
    expect.stringContaining('names no package')
  )
  expect(found(createRepository(inProgress('owner'), EXECUTION), 'ITEM-8')).toEqual([
    'in-progress record is held by owner, not a work package: everything in hand has a package, so pull it into one and name it as assignee work/<id>'
  ])
  expect(found(createRepository(inProgress('work/ki.gone'), EXECUTION), 'ITEM-2')).toContainEqual(
    expect.stringContaining('assignee work/ki.gone names no package in the Cairn store')
  )
  // Without a readable registry the package cannot be checked, so nothing is said of it.
  const unread = inspectRoadmap(createRepository(inProgress('work/ki.gone'), EXECUTION), {
    KI_STATE_HOME: temporary('ki-empty-')
  })
  expect(unread.filter((finding) => finding.msg.includes('names no package'))).toEqual([])
  expect(
    found(createRepository('kind: deliver\nhorizon: next\nstatus: draft\nbaseline_ref: null', ''), 'ITEM-8')
  ).toEqual([])
})

test('conform holds an unassigned in-progress record in the one package that names it', () => {
  const holds = (environment: NodeJS.ProcessEnv) => {
    const repository = createRepository(inProgress('null'), EXECUTION)
    const draft = createRoadmapDraft(repository, inspectRoadmap(repository, environment), environment)
    draft?.holdInPackage()
    return draft?.proposal().writes ?? []
  }
  const writes = holds(storeWith(['TEST-001']))
  expect(writes.map((write) => write.path)).toEqual(['docs/roadmap/TEST-001-deliver-the-slice.md'])
  expect(writes[0]?.content).toMatch(/^assignee: work\/ki\.pilot$/m)
  expect(writes[0]?.content).not.toMatch(/^assignee: null$/m)
  expect(holds(storeWith(['TEST-001'], ['ki.pilot', 'ki.other']))).toEqual([])
  expect(holds(storeWith(['TEST-002']))).toEqual([])
  expect(holds({ KI_STATE_HOME: temporary('ki-empty-') })).toEqual([])
})
