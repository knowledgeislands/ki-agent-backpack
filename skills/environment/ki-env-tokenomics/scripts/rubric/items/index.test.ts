import { describe, expect, test } from 'bun:test'
import definition from './index.ts'

describe('ki-env-tokenomics rubric catalogue', () => {
  test('owns portable policy, the snapshot method and each runtime reference', () => {
    expect(definition.families.map((family) => family.code)).toEqual([
      'CFG',
      'POL',
      'SNAP',
      'CLAUDESURF',
      'CLAUDERUN',
      'CODEXSURF',
      'CODEXNA',
      'RUBRIC'
    ])
    expect(Object.keys(definition)).not.toContain('scope')
  })

  test('keeps policy findings diagnostic and publication automatic', () => {
    const items = definition.families.flatMap((family) => family.items as readonly unknown[]) as readonly {
      code: string
      mechanical?: { remediation: { class: string } }
    }[]
    expect(
      items.filter((item) => item.mechanical?.remediation.class === 'diagnostic').map((item) => item.code)
    ).toEqual([
      'CFG-1',
      'POL-1',
      'POL-2',
      'POL-3',
      'CLAUDESURF-1',
      'CLAUDESURF-2',
      'CLAUDERUN-1',
      'CODEXSURF-1',
      'CODEXSURF-2',
      'CODEXNA-1'
    ])
    expect(items.filter((item) => item.mechanical?.remediation.class === 'automatic').map((item) => item.code)).toEqual(
      ['RUBRIC-1']
    )
  })

  test('reviews a snapshot by judgment only', () => {
    const snapshot = definition.families.find((family) => family.code === 'SNAP')
    const items = (snapshot?.items ?? []) as readonly { code: string; mechanical?: unknown; judgment?: unknown }[]
    expect(items.map((item) => item.code)).toEqual(['SNAP-1', 'SNAP-2', 'SNAP-3', 'SNAP-4'])
    expect(items.every((item) => item.judgment && !item.mechanical)).toBe(true)
  })
})
