import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createChangeManagementSession } from './change-management.ts'
import {
  activated,
  closeOutEvidence,
  ideaStageEvidence,
  isIdeaStage,
  noteFieldEvidence,
  plannedEvidence,
  registryFolderEvidence,
  upwardEvidence
} from './closeout.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const directory = (): string => {
  const root = mkdtempSync(join(tmpdir(), 'ki-work-closeout-'))
  roots.push(root)
  return root
}

const CAPITAL = 'https://github.com/example/capital'
const ITEMS = join('docs', 'roadmap', 'items')
const REGISTRY = join('docs', 'roadmap')

const checkout = (root: string, repository: string, capital = CAPITAL, prefix?: string): void => {
  writeFileSync(
    join(root, '.ki.toml'),
    `[skills.ki-repo]\nrepository = "${repository}"\ncapital = "${capital}"\n${prefix ? `territory_prefix = "${prefix}"\n` : ''}`
  )
}

// The folder makes a note a Project, so the fixture carries no note type.
const project = (capital: string, slug: string, lifecycle: string, notes = ''): void => {
  writeFileSync(
    join(capital, 'docs', 'roadmap', 'projects', `${slug}.md`),
    `---\nki-slug: ${slug}\nki-lifecycle: ${lifecycle}\n---\n\n# ${slug}\n\n## Outcome\n\nDone.\n\n## Notes\n\n${notes}`
  )
}

const record = (root: string, area: string, name: string, project: string, status: string): void => {
  mkdirSync(join(root, area), { recursive: true })
  writeFileSync(
    join(root, area, name),
    `---\nki-id: ${name.slice(0, 11)}\nki-project: ${project}\nki-status: ${status}\n---\n`
  )
}

const territory = () => {
  const capital = directory()
  const member = directory()
  const outsider = directory()
  const state = directory()
  mkdirSync(join(capital, 'docs', 'roadmap', 'projects'), { recursive: true })
  checkout(capital, CAPITAL, CAPITAL, 'ex')
  checkout(member, 'https://github.com/example/member')
  checkout(outsider, 'https://github.com/other/outsider', 'https://github.com/other/capital')
  writeFileSync(
    join(state, 'registry.toml'),
    `[repositories.capital]\npath = "${capital}"\n[repositories.member]\npath = "${member}"\n[repositories.outsider]\npath = "${outsider}"\n`
  )
  return { capital, member, outsider, environment: { KI_STATE_HOME: state } }
}

const levels = (evidence: ReturnType<typeof closeOutEvidence>) =>
  Object.fromEntries(evidence.filter((item) => item.subject).map((item) => [item.subject, item.level]))

test('an active or paused Project with no open record anywhere is asked to step back or close', () => {
  const { capital, member, outsider, environment } = territory()
  project(capital, 'served-by-member', 'active')
  project(capital, 'served-from-outside', 'active')
  project(capital, 'served-by-registry-key', 'active')
  project(capital, 'finished', 'active')
  project(capital, 'assessed', 'active', '### Close-out assessment\n\nDelivered.\n')
  project(capital, 'paused-empty', 'paused', 'Waits on the remedy; review 2027-01-31.\n')
  project(capital, 'paused-assessed', 'paused', '### Close-out assessment\n\nClosing.\n')
  project(capital, 'not-started', 'planned')
  project(capital, 'closed-unassessed', 'completed')
  project(capital, 'closed-assessed', 'cancelled', '### Close-out assessment\n\nNothing left.\n')
  record(member, ITEMS, 'EX-MEM-001-a.md', 'served-by-member', 'draft')
  record(outsider, ITEMS, 'EX-OUT-001-a.md', 'ex/served-from-outside', 'triage')
  record(outsider, ITEMS, 'EX-OUT-002-a.md', 'finished', 'draft')
  record(outsider, ITEMS, 'EX-OUT-003-a.md', 'capital/served-by-registry-key', 'ready')
  record(capital, ITEMS, 'EX-CAP-001-a.md', 'finished', 'done')
  const evidence = closeOutEvidence(capital, join(capital, REGISTRY), environment)
  expect(levels(evidence)).toEqual({
    [join(REGISTRY, 'projects', 'finished.md')]: 'WARN',
    [join(REGISTRY, 'projects', 'assessed.md')]: 'INFO',
    [join(REGISTRY, 'projects', 'paused-empty.md')]: 'WARN',
    [join(REGISTRY, 'projects', 'paused-assessed.md')]: 'INFO',
    [join(REGISTRY, 'projects', 'closed-unassessed.md')]: 'WARN'
  })
  const finished = evidence.find((item) => item.subject === join(REGISTRY, 'projects', 'finished.md'))
  expect(finished?.message).toContain('step it back to planned')
  expect(finished?.message).toContain('if it is closing, write its close-out assessment')
  const message = (slug: string) =>
    evidence.find((item) => item.subject === join(REGISTRY, 'projects', `${slug}.md`))?.message
  expect(message('paused-empty')).toContain('is paused with no open records: step it back to planned')
  expect(message('assessed')).toContain('close decision')
  expect(message('paused-assessed')).toContain('close decision')
})

test('without the local registry a finished-looking Project is only noted', () => {
  const { capital } = territory()
  project(capital, 'finished', 'active')
  const evidence = closeOutEvidence(capital, join(capital, REGISTRY), { KI_STATE_HOME: directory() })
  expect(evidence.map((item) => item.level)).toEqual(['INFO', 'INFO'])
})

test('a base that is not a Capital is not assessed', () => {
  const { member } = territory()
  mkdirSync(join(member, REGISTRY, 'projects'), { recursive: true })
  expect(closeOutEvidence(member, join(member, REGISTRY), {})[0]?.level).toBe('NOT_APPLICABLE')
})

const idea = (
  capital: string,
  slug: string,
  initiative: string,
  outcome = 'Kris decides whether to adopt it.'
): void => {
  writeFileSync(
    join(capital, 'docs', 'roadmap', 'projects', `${slug}.md`),
    `---\nki-note-type: streams/project\nki-slug: ${slug}\nki-outcome: ${outcome}\nki-initiative: ${initiative}\nki-lifecycle: planned\nki-lead: Kris Brown\n---\n\n# ${slug}\n\n## Outcome\n\nA decision.\n\n## Notes\n`
  )
}

test('an idea-stage Project is planned with a decision its lead takes as its outcome', () => {
  const planned = { lifecycle: 'planned', lead: 'Kris Brown' }
  expect(isIdeaStage({ ...planned, outcome: 'Kris decides how hosts are named.' })).toBe(true)
  expect(isIdeaStage({ ...planned, outcome: 'Kris Brown decides how hosts are named.' })).toBe(true)
  expect(isIdeaStage({ ...planned, outcome: 'The territory records work under the model.' })).toBe(false)
  expect(isIdeaStage({ ...planned, outcome: 'Kristen decides it.' })).toBe(false)
  expect(isIdeaStage({ ...planned, lifecycle: 'paused', outcome: 'Kris decides it.' })).toBe(false)
})

test('an idea-stage Project named by an open record, or past a cap, is warned', () => {
  const { capital, member, environment } = territory()
  const projects = join(REGISTRY, 'projects')
  idea(capital, 'host-network', 'rig')
  idea(capital, 'second-rig', 'rig')
  idea(capital, 'observability', 'platform')
  idea(capital, 'delta', 'techne')
  project(capital, 'not-started', 'planned')
  record(member, ITEMS, 'EX-MEM-001-a.md', 'delta', 'draft')
  const evidence = ideaStageEvidence(capital, join(capital, REGISTRY), environment)
  expect(evidence.map((item) => [item.level, item.subject])).toEqual([
    ['WARN', join(projects, 'delta.md')],
    ['WARN', projects],
    ['WARN', projects]
  ])
  expect(evidence[1]?.message).toContain("Theme 'rig' has 2 idea-stage Projects (host-network, second-rig)")
  expect(evidence[2]?.message).toBe('The territory has 4 idea-stage Projects; the cap is 3.')
})

test('idea-stage Projects within the caps and without records pass', () => {
  const { capital, environment } = territory()
  idea(capital, 'host-network', 'rig')
  project(capital, 'not-started', 'planned')
  expect(ideaStageEvidence(capital, join(capital, REGISTRY), environment).map((item) => item.level)).toEqual(['PASS'])
  rmSync(join(capital, REGISTRY, 'projects', 'host-network.md'))
  expect(ideaStageEvidence(capital, join(capital, REGISTRY), environment)[0]?.level).toBe('NOT_APPLICABLE')
})

test('a planned Project named by an open adopted record is warned to move to active', () => {
  const { capital, member, outsider, environment } = territory()
  project(capital, 'taken-on', 'planned')
  project(capital, 'finished-work', 'planned')
  project(capital, 'still-planned', 'planned')
  project(capital, 'cancelled-only', 'planned')
  project(capital, 'already-active', 'active')
  idea(capital, 'delta', 'techne')
  record(member, ITEMS, 'EX-MEM-001-a.md', 'taken-on', 'ready')
  record(outsider, ITEMS, 'EX-OUT-001-a.md', 'ex/finished-work', 'done')
  record(member, ITEMS, 'EX-MEM-002-a.md', 'still-planned', 'triage')
  record(member, ITEMS, 'EX-MEM-003-a.md', 'cancelled-only', 'cancelled')
  record(member, ITEMS, 'EX-MEM-004-a.md', 'already-active', 'in-progress')
  record(member, ITEMS, 'EX-MEM-005-a.md', 'delta', 'draft')
  const evidence = plannedEvidence(capital, join(capital, REGISTRY), environment)
  // A done record is not adopted work in hand: a Project stepped back with only done records stays planned.
  expect(levels(evidence)).toEqual({
    [join(REGISTRY, 'projects', 'taken-on.md')]: 'WARN'
  })
  expect(evidence[0]?.message).toContain('move its lifecycle to active')
})

test('planned Projects holding only triage or done records pass, and without the registry other repositories are silent', () => {
  const { capital, member, environment } = territory()
  project(capital, 'still-planned', 'planned')
  project(capital, 'stepped-back', 'planned', 'Delivered the audits and the theme registry.\n')
  record(member, ITEMS, 'EX-MEM-001-a.md', 'still-planned', 'triage')
  record(member, ITEMS, 'EX-MEM-003-a.md', 'stepped-back', 'done')
  expect(plannedEvidence(capital, join(capital, REGISTRY), environment).map((item) => item.level)).toEqual(['PASS'])
  record(member, ITEMS, 'EX-MEM-002-a.md', 'still-planned', 'ready')
  expect(
    plannedEvidence(capital, join(capital, REGISTRY), { KI_STATE_HOME: directory() }).map((item) => item.level)
  ).toEqual(['PASS'])
})

test('only the lifecycle line of a planned Project is rewritten', () => {
  const note =
    '---\nki-note-type: streams/project\nki-lifecycle: planned\n---\n\nki-lifecycle: planned stays in the body.\n'
  expect(activated(note)).toBe(
    '---\nki-note-type: streams/project\nki-lifecycle: active\n---\n\nki-lifecycle: planned stays in the body.\n'
  )
  expect(activated(note.replace('ki-lifecycle: planned\n---', 'ki-lifecycle: active\n---'))).toBeUndefined()
  expect(activated('---\nnote_type: streams/project\nlifecycle: planned\n---\n')).toBeUndefined()
})

test('conform moves a planned Project named by an open adopted record to active, and leaves a stepped-back one planned', () => {
  const { capital, member, environment } = territory()
  writeFileSync(
    join(capital, '.ki.toml'),
    `[skills.ki-repo]\nrepo_type = "kb"\nrepository = "${CAPITAL}"\ncapital = "${CAPITAL}"\nterritory_prefix = "ex"\n`
  )
  project(capital, 'taken-on', 'planned')
  project(capital, 'still-planned', 'planned')
  project(capital, 'stepped-back', 'planned', 'Delivered the audits.\n')
  record(member, ITEMS, 'EX-MEM-001-a.md', 'taken-on', 'in-progress')
  record(member, ITEMS, 'EX-MEM-002-a.md', 'stepped-back', 'done')
  record(capital, ITEMS, 'EX-CAP-001-a.md', 'stepped-back', 'done')
  const session = createChangeManagementSession(
    { mode: 'conform', repository: capital, userHome: '/tmp', configuration: {} },
    environment
  )
  session.subjects[0]?.context().projects.activate?.()
  const writes = session.proposal().writes
  expect(writes.map((write) => write.path)).toEqual([join(REGISTRY, 'projects', 'taken-on.md')])
  expect(writes[0]?.content).toContain('ki-lifecycle: active')
})

test('a record on old forms is not counted towards its Project', () => {
  const { capital, member, environment } = territory()
  project(capital, 'finished', 'active')
  mkdirSync(join(member, ITEMS), { recursive: true })
  writeFileSync(join(member, ITEMS, 'EX-MEM-001-a.md'), '---\nid: EX-MEM-001\nproject: finished\nstatus: draft\n---\n')
  expect(levels(closeOutEvidence(capital, join(capital, REGISTRY), environment))).toEqual({
    [join(REGISTRY, 'projects', 'finished.md')]: 'WARN'
  })
})

test('a registry note on old forms warns naming its old fields and is not read', () => {
  const { capital, environment } = territory()
  mkdirSync(join(capital, REGISTRY, 'themes'), { recursive: true })
  project(capital, 'forward', 'active')
  writeFileSync(
    join(capital, REGISTRY, 'projects', 'old.md'),
    '---\nnote_type: streams/project\nslug: old\ntitle: Old\nlifecycle: completed\n---\n\n# Old\n'
  )
  writeFileSync(
    join(capital, REGISTRY, 'themes', 'rig.md'),
    '---\nki-note-type: streams/theme\nki-slug: rig\ntitle: Rig\nki-created_at: 2026-12-01\n---\n'
  )
  writeFileSync(join(capital, REGISTRY, 'projects', '_index.md'), '---\nnote_type: streams/index\n---\n')
  const evidence = noteFieldEvidence(capital, join(capital, REGISTRY))
  expect(evidence.map((item) => [item.level, item.subject])).toEqual([
    ['WARN', join(REGISTRY, 'projects', 'old.md')],
    ['WARN', join(REGISTRY, 'themes', 'rig.md')]
  ])
  expect(evidence[0]?.message).toContain('note_type, slug, lifecycle are not `ki-` kebab case')
  expect(evidence[1]?.message).toContain('ki-created_at is not `ki-` kebab case')
  // The old-form note is not read: its completed lifecycle raises no close-out finding.
  expect(levels(closeOutEvidence(capital, join(capital, REGISTRY), environment))).toEqual({
    [join(REGISTRY, 'projects', 'forward.md')]: 'WARN'
  })
})

test('forward registry notes pass, and a base that is not a Capital is not assessed', () => {
  const { capital, member } = territory()
  project(capital, 'forward', 'active')
  expect(noteFieldEvidence(capital, join(capital, REGISTRY)).map((item) => item.level)).toEqual(['PASS'])
  mkdirSync(join(member, REGISTRY, 'themes'), { recursive: true })
  expect(noteFieldEvidence(member, join(member, REGISTRY))[0]?.level).toBe('NOT_APPLICABLE')
  expect(noteFieldEvidence(member, join(member, 'Nowhere'))[0]?.level).toBe('NOT_APPLICABLE')
})

test('a registry note that names a work record or carries an Update section fails, links upwards passing', () => {
  const { capital } = territory()
  mkdirSync(join(capital, REGISTRY, 'themes'), { recursive: true })
  project(capital, 'upward', 'active', 'Decided in GDR-KI-PRINCIPAL-009.\n')
  project(capital, 'listing', 'active', 'Records: EX-MEM-001 and EX-OUT-002.\n')
  project(capital, 'updating', 'active', '## Update\n\nGoing well.\n')
  writeFileSync(join(capital, REGISTRY, 'themes', 'rig.md'), '---\nki-note-type: streams/theme\nki-slug: rig\n---\n')
  writeFileSync(join(capital, REGISTRY, 'themes', 'old.md'), '---\nslug: old\n---\n\nEX-MEM-001\n')
  const evidence = upwardEvidence(capital, join(capital, REGISTRY))
  expect(evidence.map((item) => [item.level, item.subject])).toEqual([
    ['FAIL', join(REGISTRY, 'projects', 'listing.md')],
    ['FAIL', join(REGISTRY, 'projects', 'updating.md')]
  ])
  expect(evidence[0]?.message).toContain('EX-MEM-001, EX-OUT-002')
  rmSync(join(capital, REGISTRY, 'projects', 'listing.md'))
  rmSync(join(capital, REGISTRY, 'projects', 'updating.md'))
  expect(upwardEvidence(capital, join(capital, REGISTRY)).map((item) => item.level)).toEqual(['PASS'])
  expect(upwardEvidence(capital, join(capital, 'nowhere'))[0]?.level).toBe('NOT_APPLICABLE')
})

test('the registry folders open on _index.md, and old positions warn without being read', () => {
  const { capital, environment } = territory()
  mkdirSync(join(capital, REGISTRY, 'themes'), { recursive: true })
  writeFileSync(join(capital, REGISTRY, 'projects', '_index.md'), '# Projects\n')
  writeFileSync(join(capital, REGISTRY, 'themes', '_index.md'), '# Themes\n')
  expect(registryFolderEvidence(capital, join(capital, REGISTRY)).map((item) => item.level)).toEqual(['PASS'])
  rmSync(join(capital, REGISTRY, 'themes', '_index.md'))
  writeFileSync(join(capital, REGISTRY, 'projects', 'Projects.md'), '# Projects\n')
  mkdirSync(join(capital, REGISTRY, 'projects', 'nested'))
  mkdirSync(join(capital, 'Streams', 'Projects'), { recursive: true })
  mkdirSync(join(capital, 'Streams', 'Themes'), { recursive: true })
  writeFileSync(
    join(capital, 'Streams', 'Projects', 'finished.md'),
    '---\nki-note-type: streams/project\nki-slug: finished\nki-lifecycle: completed\n---\n'
  )
  const evidence = registryFolderEvidence(capital, join(capital, REGISTRY))
  expect(evidence.map((item) => [item.level, item.subject])).toEqual([
    ['WARN', join(REGISTRY, 'projects', 'Projects.md')],
    ['WARN', join(REGISTRY, 'projects', 'nested')],
    ['WARN', join(REGISTRY, 'themes')],
    ['WARN', join('Streams', 'Projects')],
    ['WARN', join('Streams', 'Themes')]
  ])
  expect(evidence[3]?.message).toContain('docs/roadmap/projects/')
  // A Project note in the old position is not read: no close-out finding names it.
  expect(closeOutEvidence(capital, join(capital, REGISTRY), environment).map((item) => item.subject)).not.toContain(
    join('Streams', 'Projects', 'finished.md')
  )
  // A project repository with neither folder has no registry to check.
  const { member } = territory()
  expect(registryFolderEvidence(member, join(member, REGISTRY))[0]?.level).toBe('NOT_APPLICABLE')
})
