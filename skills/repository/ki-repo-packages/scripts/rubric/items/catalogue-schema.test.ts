import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Ajv2020 } from 'ajv/dist/2020.js'

const REFERENCES = join(import.meta.dir, '..', '..', '..', 'references')
const schema = JSON.parse(readFileSync(join(REFERENCES, 'catalogue.schema.json'), 'utf8')) as object
const validate = new Ajv2020({ strict: false, allErrors: true }).compile(schema)

const unit = (extra: Record<string, unknown> = {}) => ({
  id: 'badge',
  name: 'Badge',
  kind: 'component',
  summary: 'A small status label.',
  status: 'stable',
  ...extra
})

const catalogue = (components: unknown[], extra: Record<string, unknown> = {}) => ({
  'ki-document-type': 'toolkit-catalogue',
  catalogue: 1,
  package: { name: 'demo', version: '1.2.0', repository: 'knowledgeislands/demo', charter: 'A demo package.' },
  components,
  ...extra
})

const accepts = (name: string, extra: Record<string, unknown>) =>
  test(`accepts ${name}`, () => {
    expect(validate(catalogue([unit(extra)])), JSON.stringify(validate.errors)).toBe(true)
  })

const rejects = (name: string, extra: Record<string, unknown>) =>
  test(`rejects ${name}`, () => {
    expect(validate(catalogue([unit(extra)]))).toBe(false)
  })

const entry = { specifier: 'src/badge.js', export: 'renderBadge' }

accepts('a unit with none of the new fields', {})

test('accepts a minimal catalogue with no components', () => {
  expect(validate(catalogue([])), JSON.stringify(validate.errors)).toBe(true)
})
accepts('a kebab-case concept', { concept: 'status-badge' })
rejects('a concept that is not kebab-case', { concept: 'StatusBadge' })
rejects('a concept with a trailing hyphen', { concept: 'badge-' })
rejects('a concept that is not a string', { concept: 3 })

accepts('preview visual', { preview: 'visual' })
accepts('preview visual with a previewEntry', { preview: 'visual', previewEntry: entry })
accepts('preview composition with a previewDemo', { preview: 'composition', previewDemo: 'page-demo' })
accepts('preview none with a previewReason', { preview: 'none', previewReason: 'A token sheet has nothing to render.' })
rejects('an unknown preview value', { preview: 'live' })

rejects('preview none without a previewReason', { preview: 'none' })
rejects('a whitespace-only previewReason', { preview: 'none', previewReason: '   ' })
rejects('a previewReason of only spaces and a tab', { preview: 'none', previewReason: ' \t ' })
accepts('a previewReason with a leading space and content', { preview: 'none', previewReason: ' has content' })
rejects('a multi-line previewReason', { preview: 'none', previewReason: 'one\ntwo' })
rejects('an empty previewReason', { preview: 'none', previewReason: '' })
rejects('previewReason with preview visual', { preview: 'visual', previewReason: 'why' })
rejects('previewReason with preview composition', {
  preview: 'composition',
  previewDemo: 'page-demo',
  previewReason: 'why'
})
rejects('previewReason without preview', { previewReason: 'why' })

rejects('preview composition without a previewDemo', { preview: 'composition' })
rejects('previewDemo with preview none', { preview: 'none', previewReason: 'why', previewDemo: 'page-demo' })
accepts('previewDemo with preview visual', { preview: 'visual', previewDemo: 'page-demo' })
accepts('previewDemo and previewEntry with preview visual', {
  preview: 'visual',
  previewDemo: 'page-demo',
  previewEntry: entry
})
rejects('an empty previewDemo', { preview: 'composition', previewDemo: '' })
rejects('previewDemo without preview', { previewDemo: 'page-demo' })

rejects('previewEntry with preview composition', {
  preview: 'composition',
  previewDemo: 'page-demo',
  previewEntry: entry
})
rejects('previewEntry with preview none', { preview: 'none', previewReason: 'why', previewEntry: entry })
rejects('previewEntry without preview', { previewEntry: entry })
rejects('a previewEntry without an export', { preview: 'visual', previewEntry: { specifier: 'src/badge.js' } })
rejects('a previewEntry without a specifier', { preview: 'visual', previewEntry: { export: 'renderBadge' } })
rejects('a previewEntry with an extra property', { preview: 'visual', previewEntry: { ...entry, tag: 'x-badge' } })
rejects('an empty previewEntry specifier', { preview: 'visual', previewEntry: { ...entry, specifier: '' } })
rejects('a previewEntry specifier with a leading slash', {
  preview: 'visual',
  previewEntry: { ...entry, specifier: '/src/badge.js' }
})
rejects('a previewEntry specifier that climbs with ..', {
  preview: 'visual',
  previewEntry: { ...entry, specifier: 'src/../../badge.js' }
})
rejects('a previewEntry export that is not an identifier', {
  preview: 'visual',
  previewEntry: { ...entry, export: 'render-badge' }
})
accepts('a previewEntry specifier with dots in a file name', {
  preview: 'visual',
  previewEntry: { ...entry, specifier: 'src/badge..min.js' }
})

const sheets = ['src/badge.css']
accepts('previewSheets with preview visual', { preview: 'visual', previewSheets: sheets })
accepts('previewSheets with preview composition', {
  preview: 'composition',
  previewDemo: 'page-demo',
  previewSheets: ['src/tokens.css', 'src/badge.css']
})
rejects('an empty previewSheets array', { preview: 'visual', previewSheets: [] })
rejects('duplicate previewSheets', { preview: 'visual', previewSheets: ['src/badge.css', 'src/badge.css'] })
rejects('an absolute previewSheets path', { preview: 'visual', previewSheets: ['/src/badge.css'] })
rejects('a previewSheets path that climbs with ..', { preview: 'visual', previewSheets: ['src/../../badge.css'] })
rejects('a non-css previewSheets entry', { preview: 'visual', previewSheets: ['src/badge.js'] })
rejects('an empty previewSheets entry', { preview: 'visual', previewSheets: [''] })
rejects('previewSheets with preview none', { preview: 'none', previewReason: 'why', previewSheets: sheets })
rejects('previewSheets without preview', { previewSheets: sheets })
accepts('previewSize with preview visual', { preview: 'visual', previewSize: { width: 320, height: 200 } })
accepts('previewSize with preview composition', {
  preview: 'composition',
  previewDemo: 'page-demo',
  previewSize: { width: 1, height: 1 }
})
rejects('a previewSize width of 0', { preview: 'visual', previewSize: { width: 0, height: 200 } })
rejects('a previewSize height of 0', { preview: 'visual', previewSize: { width: 320, height: 0 } })
rejects('a non-integer previewSize', { preview: 'visual', previewSize: { width: 320.5, height: 200 } })
rejects('a previewSize without a height', { preview: 'visual', previewSize: { width: 320 } })
rejects('a previewSize with an extra property', {
  preview: 'visual',
  previewSize: { width: 320, height: 200, depth: 1 }
})
rejects('previewSize with preview none', {
  preview: 'none',
  previewReason: 'why',
  previewSize: { width: 1, height: 1 }
})
rejects('previewSize without preview', { previewSize: { width: 320, height: 200 } })

test('accepts noPart and uncatalogued as Stoa writes them', () => {
  const document = catalogue([unit()], {
    noPart: [{ concept: 'button', reason: 'Buttons are plain elements.' }],
    uncatalogued: [{ concept: 'chip', name: 'Chip', atomicLevel: 'atom', where: '.stoa-chip' }]
  })
  expect(validate(document), JSON.stringify(validate.errors)).toBe(true)
})

test('rejects a noPart entry without a reason and an uncatalogued entry with a bad level', () => {
  expect(validate(catalogue([unit()], { noPart: [{ concept: 'button' }] }))).toBe(false)
  const bad = { concept: 'chip', name: 'Chip', atomicLevel: 'cell', where: '.stoa-chip' }
  expect(validate(catalogue([unit()], { uncatalogued: [bad] }))).toBe(false)
  const loose = { concept: 'Chip', name: 'Chip', atomicLevel: 'atom', where: '.stoa-chip' }
  expect(validate(catalogue([unit()], { uncatalogued: [loose] }))).toBe(false)
})

test('the committed example catalogues still validate', () => {
  for (const name of ['atrium', 'stoa', 'tessera-tiles']) {
    const example = JSON.parse(readFileSync(join(REFERENCES, 'catalogue-examples', `${name}.catalogue.json`), 'utf8'))
    expect(validate(example), `${name}: ${JSON.stringify(validate.errors)}`).toBe(true)
  }
})
