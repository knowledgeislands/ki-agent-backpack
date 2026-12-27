import { expect, test } from 'bun:test'
import { documentType, frontmatterValue, namesOldFormFormat, typedDocument } from './typed-document.ts'

test('a document type is read as YAML reads the scalar: quotes and a trailing comment set aside', () => {
  for (const value of [
    'design@0.x.x',
    '"design@0.x.x"',
    "'design@0.x.x'",
    'design@0.x.x # note',
    '"design@0.x.x" # note'
  ])
    expect(typedDocument(`ki-document-type: ${value}\nki-status: current`)).toEqual({ word: 'design', ref: '0.x.x' })
  expect(documentType("ki-document-type: 'it''s'")).toBe("it's")
  expect(frontmatterValue('title: a#b # c', 'title')).toBe('a#b')
  expect(frontmatterValue('ki-document-type: # none', 'ki-document-type')).toBe('')
})

test('a bare kind, a nested key or an absent field names no format', () => {
  expect(typedDocument('ki-document-type: actor')).toBeUndefined()
  expect(typedDocument('ki-document-type: "actor" # a kind')).toBeUndefined()
  expect(typedDocument('ki-meta:\n  ki-document-type: design@0.x.x')).toBeUndefined()
  expect(documentType('ki-status: current')).toBeUndefined()
})

test('the old-form type names a format only where no ki-document-type stands', () => {
  expect(namesOldFormFormat('type: design@0.x.x')).toBe(true)
  expect(namesOldFormFormat('type: "design@0.x.x" # old')).toBe(true)
  expect(namesOldFormFormat('type: pillars/note')).toBe(false)
  expect(namesOldFormFormat('ki-document-type: actor\ntype: design@0.x.x')).toBe(false)
})
