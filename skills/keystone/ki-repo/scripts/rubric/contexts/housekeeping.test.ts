import { afterAll, describe, expect, test } from 'bun:test'
import { chmodSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { parseHousekeepingJobsFromText } from './audit.ts'
import {
  type HousekeepingInput,
  housekeepingRowOutcomes,
  housekeepingRunsOutcomes,
  type LastRun,
  type LastRunReader,
  longestGapSeconds,
  parseHousekeepingJobs,
  readJobsRegister,
  readLastRun,
  repositoryIdentity
} from './housekeeping.ts'

const REPO = 'cairn/ki-cairn-store'
const register = new Map([
  ['store-layout', { runner: 'orca-automation', owner: 'Alder', enabled: true, repository: REPO }],
  ['sync-drift', { runner: 'rig-job', owner: 'not named', enabled: true, repository: REPO }],
  ['index-rebuild', { runner: 'rig-job', owner: 'Birch', enabled: false, repository: REPO }],
  ['elsewhere', { runner: 'rig-job', owner: 'Birch', enabled: true, repository: 'ki/other' }],
  ['no-repo', { runner: 'rig-job', owner: 'Birch', enabled: true }],
  ['daily', { runner: 'rig-job', owner: 'Birch', enabled: true, repository: REPO, cadence: { interval: 86400 } }]
])
const NOW = new Date('2026-12-08T12:00:00Z')
const ran = (at: string | null, status: string | null, source = 'rig-state'): LastRun => ({
  kind: 'run',
  source,
  at,
  status
})
const input = (declared: string[], over: Partial<HousekeepingInput> = {}): HousekeepingInput => ({
  declared,
  repository: REPO,
  source: { path: '/r.json', register },
  lastRun: () => ran('2026-12-08T08:00:00Z', 'ok'),
  now: NOW,
  ...over
})

describe('housekeeping declaration', () => {
  test('reads the jobs list and ignores anything else', () => {
    expect(parseHousekeepingJobs({ jobs: ['a', ' b ', '', 3] })).toEqual(['a', 'b'])
    expect(parseHousekeepingJobs(undefined)).toEqual([])
    expect(
      parseHousekeepingJobsFromText('[skills.ki-repo]\n[skills.ki-repo.housekeeping]\njobs = ["store-layout"]\n')
    ).toEqual(['store-layout'])
    expect(parseHousekeepingJobsFromText('not toml [')).toEqual([])
  })
})

describe('jobs register', () => {
  test('a missing or malformed register is not a failure', () => {
    const dir = tempDir('house-')
    try {
      const missing = readJobsRegister({ KI_JOBS_REGISTER: join(dir, 'none.json') }, dir)
      expect(missing.register).toBeUndefined()
      writeFileSync(join(dir, 'bad.json'), '{')
      expect(readJobsRegister({ KI_JOBS_REGISTER: join(dir, 'bad.json') }, dir).register).toBeUndefined()
      writeFileSync(join(dir, 'ok.json'), JSON.stringify({ jobs: { a: { owner: 'Alder', enabled: true } } }))
      expect(readJobsRegister({ KI_JOBS_REGISTER: join(dir, 'ok.json') }, dir).register?.get('a')?.owner).toBe('Alder')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('repository identity', () => {
  test('is territory/name from the KI registry, and undefined for an unregistered checkout', () => {
    const root = tempDir('house-id-')
    try {
      const store = join(root, 'cairn', 'ki-cairn-store')
      mkdirSync(store, { recursive: true })
      mkdirSync(join(root, 'elsewhere', 'x'), { recursive: true })
      mkdirSync(join(root, 'state', 'ki'), { recursive: true })
      writeFileSync(
        join(root, 'state', 'ki', 'registry.toml'),
        `schema = 1\n\n[repositories."ki-cairn-store"]\npath = "${store}"\n\n[repositories."gone"]\npath = "${join(root, 'gone')}"\n`
      )
      const env = { KI_STATE_HOME: join(root, 'state', 'ki') }
      expect(repositoryIdentity(store, env, root)).toBe(REPO)
      expect(repositoryIdentity(join(root, 'elsewhere', 'x'), env, root)).toBeUndefined()
      expect(repositoryIdentity(store, { KI_STATE_HOME: join(root, 'none') }, root)).toBeUndefined()
      expect(repositoryIdentity(store, { XDG_STATE_HOME: join(root, 'state') }, root)).toBe(REPO)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})

describe('cadence gap', () => {
  test('reads an interval, a daily calendar and a weekday calendar', () => {
    expect(longestGapSeconds({ interval: 3600 })).toBe(3600)
    expect(longestGapSeconds({ calendar: [{ hour: 8, minute: 0 }] })).toBe(86400)
    expect(longestGapSeconds({ calendar: [{ weekday: [1, 3], hour: 8, minute: 0 }] })).toBe(5 * 86400)
    expect(longestGapSeconds({})).toBeUndefined()
    expect(longestGapSeconds(undefined)).toBeUndefined()
  })
})

describe('the status command', () => {
  const dir = tempDir('house-status-')
  const stub = (name: string, body: string) => {
    const path = join(dir, name)
    writeFileSync(path, `#!/bin/sh\n${body}\n`)
    chmodSync(path, 0o755)
    return path
  }
  const source = { path: '/r.json' }
  afterAll(() => rmSync(dir, { recursive: true, force: true }))
  test('reads one JSON line, maps exit 65 and treats anything else as unavailable', () => {
    const ok = stub(
      'ok',
      `printf '%s' '{"id":"a","runner":"rig-job","ref":"a","source":"rig-state","at":"2026-12-08T08:00:00Z","status":"ok"}'`
    )
    expect(readLastRun(source, { KI_JOBS_STATUS: ok }, dir)('a')).toEqual(ran('2026-12-08T08:00:00Z', 'ok'))
    expect(readLastRun(source, { KI_JOBS_STATUS: ok }, dir)('b')).toEqual({ kind: 'unavailable' })
    expect(readLastRun(source, { KI_JOBS_STATUS: stub('nf', 'exit 65') }, dir)('a')).toEqual({ kind: 'unknown-id' })
    expect(readLastRun(source, { KI_JOBS_STATUS: stub('no', 'exit 69') }, dir)('a')).toEqual({ kind: 'unavailable' })
    expect(readLastRun(source, { KI_JOBS_STATUS: stub('junk', 'echo usage') }, dir)('a')).toEqual({
      kind: 'unavailable'
    })
    expect(readLastRun(source, { KI_JOBS_STATUS: join(dir, 'absent') }, dir)('a')).toEqual({ kind: 'unavailable' })
  })
})

describe('HOUSE-1 outcomes', () => {
  test('nothing declared and no row naming the repository is not applicable', () => {
    expect(housekeepingRowOutcomes(input([], { repository: 'x/none' }))[0]?.status).toBe('NOT_APPLICABLE')
    expect(housekeepingRowOutcomes(input([], { source: { path: '/r.json' } }))[0]?.status).toBe('NOT_APPLICABLE')
  })
  test('no register is information, never a violation', () => {
    expect(housekeepingRowOutcomes(input(['x'], { source: { path: '/r.json' } }))[0]?.status).toBe('INFO')
  })
  test('a missing row, a row naming another or no repository, and an undeclared row are violations', () => {
    const out = housekeepingRowOutcomes(input(['store-layout', 'ghost', 'elsewhere', 'no-repo']))
    expect(out.map((o) => [o.status, o.subject])).toEqual([
      ['VIOLATION', 'ghost'],
      ['VIOLATION', 'elsewhere'],
      ['VIOLATION', 'no-repo'],
      ['VIOLATION', 'sync-drift'],
      ['VIOLATION', 'index-rebuild'],
      ['VIOLATION', 'daily']
    ])
    expect(out.every((o) => o.status === 'VIOLATION')).toBe(true)
  })
  test('declaration and rows agreeing passes; outside the KI registry only the rows are compared by id', () => {
    const all = ['store-layout', 'sync-drift', 'index-rebuild', 'daily']
    expect(housekeepingRowOutcomes(input(all))[0]?.status).toBe('PASS')
    expect(housekeepingRowOutcomes(input(['store-layout', 'elsewhere'], { repository: undefined }))[0]?.status).toBe(
      'PASS'
    )
  })
})

describe('HOUSE-2 outcomes', () => {
  test('nothing to check is not applicable; no register is information', () => {
    expect(housekeepingRunsOutcomes(input([], { repository: 'x/none' }))[0]?.status).toBe('NOT_APPLICABLE')
    expect(housekeepingRunsOutcomes(input(['x'], { source: { path: '/r.json' } }))[0]?.status).toBe('INFO')
  })
  test('a disabled or unowned row does not run properly', () => {
    const out = housekeepingRunsOutcomes(input(['store-layout', 'sync-drift', 'index-rebuild', 'ghost']))
    expect(out.map((o) => o.subject)).toEqual(['sync-drift', 'index-rebuild'])
  })
  test('a job that has never run, failed, or is stale warns', () => {
    const only = (declared: string, lastRun: LastRunReader) =>
      housekeepingRunsOutcomes(input([declared], { repository: undefined, lastRun }))
    expect(only('daily', () => ran(null, null))[0]?.message).toContain('never run')
    expect(only('daily', () => ran(null, null, 'none'))[0]?.message).toContain('never run')
    expect(only('daily', () => ran('2026-12-08T08:00:00Z', 'failed'))[0]?.message).toContain('failed')
    expect(only('daily', () => ran('2026-12-01T08:00:00Z', 'ok'))[0]?.message).toContain('stale')
    expect(only('daily', () => ran('2026-12-08T08:00:00Z', 'ok'))[0]?.status).toBe('PASS')
    expect(only('daily', () => ran('2026-12-08T08:00:00Z', 'findings'))[0]?.status).toBe('PASS')
  })
  test('without a cadence a run is never stale, and an Orca precheck skip counts as a run', () => {
    const out = housekeepingRunsOutcomes(
      input(['store-layout'], {
        repository: undefined,
        lastRun: () => ran('2026-01-01T00:00:00Z', 'skipped_precheck', 'orca')
      })
    )
    expect(out[0]?.status).toBe('PASS')
  })
  test('a runner with no readable record, or no status command, is information only', () => {
    expect(
      housekeepingRunsOutcomes(
        input(['store-layout'], { repository: undefined, lastRun: () => ran(null, null, 'none') })
      )[0]?.status
    ).toBe('INFO')
    expect(
      housekeepingRunsOutcomes(input(['daily'], { repository: undefined, lastRun: () => ({ kind: 'unavailable' }) }))[0]
        ?.status
    ).toBe('INFO')
  })
})
