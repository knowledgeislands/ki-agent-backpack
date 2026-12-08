import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseHousekeepingJobsFromText } from './audit.ts'
import {
  housekeepingRowOutcomes,
  housekeepingRunsOutcomes,
  parseHousekeepingJobs,
  readJobsRegister
} from './housekeeping.ts'

const register = new Map([
  ['store-layout', { owner: 'Kitteth', enabled: true }],
  ['sync-drift', { owner: 'not named', enabled: true }],
  ['index-rebuild', { owner: 'Hob Sol', enabled: false }]
])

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
    const dir = mkdtempSync(join(tmpdir(), 'house-'))
    try {
      const missing = readJobsRegister({ KI_JOBS_REGISTER: join(dir, 'none.json') }, dir)
      expect(missing.register).toBeUndefined()
      writeFileSync(join(dir, 'bad.json'), '{')
      expect(readJobsRegister({ KI_JOBS_REGISTER: join(dir, 'bad.json') }, dir).register).toBeUndefined()
      writeFileSync(join(dir, 'ok.json'), JSON.stringify({ jobs: { a: { owner: 'Kitteth', enabled: true } } }))
      expect(readJobsRegister({ KI_JOBS_REGISTER: join(dir, 'ok.json') }, dir).register?.get('a')?.owner).toBe(
        'Kitteth'
      )
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('HOUSE-1 and HOUSE-2 outcomes', () => {
  const source = { path: '/r.json', register }
  test('nothing declared is not applicable', () => {
    expect(housekeepingRowOutcomes([], source)[0]?.status).toBe('NOT_APPLICABLE')
    expect(housekeepingRunsOutcomes([], source)[0]?.status).toBe('NOT_APPLICABLE')
  })
  test('no register is information, never a violation', () => {
    expect(housekeepingRowOutcomes(['x'], { path: '/r.json' })[0]?.status).toBe('INFO')
    expect(housekeepingRunsOutcomes(['x'], { path: '/r.json' })[0]?.status).toBe('INFO')
  })
  test('a declared job without a row is a violation', () => {
    const out = housekeepingRowOutcomes(['store-layout', 'ghost'], source)
    expect(out.map((o) => [o.status, o.subject])).toEqual([['VIOLATION', 'ghost']])
    expect(housekeepingRowOutcomes(['store-layout'], source)[0]?.status).toBe('PASS')
  })
  test('a disabled or unowned row does not run properly', () => {
    const out = housekeepingRunsOutcomes(['store-layout', 'sync-drift', 'index-rebuild', 'ghost'], source)
    expect(out.map((o) => o.subject)).toEqual(['sync-drift', 'index-rebuild'])
    expect(housekeepingRunsOutcomes(['store-layout'], source)[0]?.status).toBe('PASS')
  })
})
