import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Declaration } from './declaration.ts'
import { dateText, readSources } from './handoff.ts'

const temporaryDirectories: string[] = []
afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const declaration: Declaration = {
  timeZone: 'Europe/London',
  sets: [
    {
      id: 'home',
      title: 'Home',
      description: 'Home dates',
      code: 'HOM',
      colour: 1,
      availability: 'busy',
      audience: 'public',
      source: 'notes'
    }
  ],
  sources: [
    {
      id: 'notes',
      shape: 'frontmatter',
      path: 'Items',
      idField: 'item_id',
      titleField: 'title',
      fields: [{ field: 'date', key: 'due', kind: 'deadline', status: 'confirmed' }]
    }
  ],
  targets: []
} as unknown as Declaration

const read = (dateLine: string) => {
  const repository = mkdtempSync(join(tmpdir(), 'ki-calendars-handoff-'))
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, 'Items'))
  writeFileSync(join(repository, 'Items', 'Lease.md'), `---\nitem_id: lease\ntitle: Lease\n${dateLine}\n---\n\nBody.\n`)
  return readSources(repository, declaration)[0]
}

const entryOf = (dateLine: string): Record<string, unknown> | undefined => {
  const result = read(dateLine)
  return result?.ok ? result.entries.get('home')?.[0] : undefined
}

test('a quoted date is read as written', () => {
  expect(entryOf("date: '2026-10-19'")).toMatchObject({ id: 'lease-due', start: '2026-10-19' })
})

test('a bare YAML date gives the same entry as a quoted one', () => {
  expect(entryOf('date: 2026-10-19')).toEqual(entryOf("date: '2026-10-19'"))
})

test('a bare timestamp without a zone splits into start and time', () => {
  expect(entryOf('date: 2026-10-19T09:30')).toMatchObject({ start: '2026-10-19', time: '09:30' })
})

test('an invalid value fails the read closed', () => {
  for (const line of ['date: 42', 'date: true', 'date: [2026-10-19]']) {
    const result = read(line)
    expect(result?.ok).toBe(false)
  }
})

test('a Date object is read by its UTC parts, never the local time zone', () => {
  expect(dateText(new Date('2026-10-19T00:00:00Z'))).toBe('2026-10-19')
  expect(dateText(new Date('2026-10-19T09:30:00Z'))).toBe('2026-10-19T09:30')
})

test('a Date with seconds, or an invalid Date, is refused', () => {
  expect(dateText(new Date('2026-10-19T09:30:15Z'))).toBeUndefined()
  expect(dateText(new Date('not a date'))).toBeUndefined()
  expect(dateText(20261019)).toBeUndefined()
})
