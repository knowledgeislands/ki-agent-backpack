import { expect, test } from 'bun:test'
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
