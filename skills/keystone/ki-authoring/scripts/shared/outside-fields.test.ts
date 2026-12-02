import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fieldShape, isOutsideField, KI_FIELD, OUTSIDE_FIELDS } from './outside-fields.ts'

test('the outside list names each tool once and no field twice', () => {
  const fields = Object.values(OUTSIDE_FIELDS).flat()
  expect(new Set(fields).size).toBe(fields.length)
  expect(fields.some((field) => field.startsWith('ki-'))).toBe(false)
  for (const field of ['tags', 'aliases', 'cssclasses', 'name', 'description', 'argument-hint', 'title', 'date'])
    expect(isOutsideField(field)).toBe(true)
})

test('a KI field is the ki- prefix then kebab case', () => {
  for (const field of ['ki-status', 'ki-document-type', 'ki-reading-until', 'ki-method-read', 'ki-mirror-sha256'])
    expect(KI_FIELD.test(field)).toBe(true)
  for (const field of ['status', 'ki-created_at', 'ki-Status', 'ki-', 'ki--status', 'ki-status-', 'kistatus'])
    expect(KI_FIELD.test(field)).toBe(false)
})

test('fieldShape sorts a top-level field into outside, ki and old', () => {
  expect(fieldShape('tags')).toBe('outside')
  expect(fieldShape('title')).toBe('outside')
  expect(fieldShape('ki-note-type')).toBe('ki')
  expect(fieldShape('note_type')).toBe('old')
  expect(fieldShape('updated')).toBe('old')
  expect(fieldShape('type')).toBe('old')
  expect(fieldShape('ki-created_at')).toBe('old')
  expect(fieldShape('ki-tags')).toBe('ki')
})

const SKILL = join(import.meta.dir, '..', '..')
const SKILLS = join(SKILL, '..', '..')

test('the list is the data file assets/outside-fields.json, in every copy of the module', async () => {
  const data = JSON.parse(readFileSync(join(SKILL, 'assets', 'outside-fields.json'), 'utf8'))
  expect(OUTSIDE_FIELDS).toEqual(data)
  const copies = readdirSync(SKILLS, { withFileTypes: true })
    .filter((guild) => guild.isDirectory())
    .flatMap((guild) =>
      readdirSync(join(SKILLS, guild.name), { withFileTypes: true })
        .filter((skill) => skill.isDirectory())
        .map((skill) => join(SKILLS, guild.name, skill.name, 'scripts', 'shared', 'outside-fields.ts'))
    )
    .filter((path) => {
      try {
        return readFileSync(path, 'utf8').length > 0
      } catch {
        return false
      }
    })
  expect(copies.length).toBeGreaterThan(1)
  for (const copy of copies) expect((await import(copy)).OUTSIDE_FIELDS).toEqual(data)
})
