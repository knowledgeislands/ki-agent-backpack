import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome } from '../../shared/rubric.ts'
import { createPackagesSession, type PackagesContext } from '../contexts/packages.ts'
import { PKG } from './package.ts'

const REFERENCES = join(import.meta.dir, '..', '..', '..', 'references')
const CANONICAL = join(REFERENCES, 'catalogue.schema.json')
const EXAMPLES = join(REFERENCES, 'catalogue-examples')

const temporaryDirectories: string[] = []
afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const write = (path: string, content: string) => {
  mkdirSync(join(path, '..'), { recursive: true })
  writeFileSync(path, content)
}

/** A toolkit repository: the canonical schema copied, one package shipping a matching catalogue. */
const fixture = (): string => {
  const repository = tempDir('ki-repo-packages-catalogue-')
  temporaryDirectories.push(repository)
  write(join(repository, 'docs', 'design', 'catalogue.schema.json'), readFileSync(CANONICAL, 'utf8'))
  write(
    join(repository, 'packages', 'demo', 'package.json'),
    JSON.stringify({
      name: 'demo',
      version: '1.2.0',
      exports: { '.': './index.js', './catalogue.json': './catalogue.json' },
      files: ['index.js', 'catalogue.json']
    })
  )
  write(
    join(repository, 'packages', 'demo', 'catalogue.json'),
    JSON.stringify({
      'ki-document-type': 'toolkit-catalogue',
      catalogue: 1,
      package: { name: 'demo', version: '1.2.0' }
    })
  )
  return repository
}

const session = (repository: string) =>
  createPackagesSession({
    mode: 'audit',
    repository,
    userHome: tmpdir(),
    configuration: { packages: ['demo'] },
    packageScriptClaims: []
  })

const audit = (repository: string): readonly AuditOutcome[] => {
  const context = session(repository).subjects[0]?.context() as PackagesContext
  const item = PKG.items.find((entry) => entry.code === 'PKG-8')
  if (!item?.mechanical) throw new Error('PKG-8 is not mechanical')
  return item.mechanical.audit.run(context)
}

const statuses = (repository: string) => audit(repository).map((outcome) => outcome.status)

test('the canonical schema parses and carries its id', () => {
  const schema = JSON.parse(readFileSync(CANONICAL, 'utf8')) as Record<string, unknown>
  expect(schema.$id).toBe('urn:ki:schema:toolkit-catalogue:1')
  expect(schema.$schema).toContain('2020-12')
})

test('each example names the schema major and the document type', () => {
  const files = readdirSync(EXAMPLES).filter((name) => name.endsWith('.catalogue.json'))
  expect(files.length).toBeGreaterThan(0)
  for (const name of files) {
    const example = JSON.parse(readFileSync(join(EXAMPLES, name), 'utf8')) as Record<string, unknown>
    expect(example.catalogue).toBe(1)
    expect(example['ki-document-type']).toBe('toolkit-catalogue')
  }
})

test('PKG-8 passes where the copy matches and the catalogue is listed and in step with its package', () => {
  expect(statuses(fixture())).toEqual(['PASS', 'PASS'])
})

test('PKG-8 reports a drifted copy and conform copies the canonical schema over it', () => {
  const repository = fixture()
  write(join(repository, 'docs', 'design', 'catalogue.schema.json'), '{}\n')
  expect(statuses(repository)).toEqual(['VIOLATION', 'PASS'])
  const run = session(repository)
  const context = run.subjects[0]?.context() as PackagesContext
  context.conformCatalogueSchema()
  expect(run.proposal().writes).toEqual([
    { path: 'docs/design/catalogue.schema.json', content: readFileSync(CANONICAL, 'utf8') }
  ])
})

test('PKG-8 reports a package whose catalogue is missing', () => {
  const repository = fixture()
  rmSync(join(repository, 'packages', 'demo', 'catalogue.json'))
  const outcomes = audit(repository)
  expect(outcomes.map((outcome) => outcome.status)).toEqual(['PASS', 'VIOLATION'])
  expect(outcomes[1]?.message).toContain('is missing')
})

test('PKG-8 reports a catalogue absent from exports or files', () => {
  const repository = fixture()
  write(
    join(repository, 'packages', 'demo', 'package.json'),
    JSON.stringify({ name: 'demo', version: '1.2.0', exports: { '.': './index.js' }, files: ['index.js'] })
  )
  const outcomes = audit(repository)
  expect(outcomes[1]?.status).toBe('VIOLATION')
  expect(outcomes[1]?.message).toContain('exports')
  expect(outcomes[1]?.message).toContain('files')
})

test('PKG-8 reports a catalogue whose version, name or major differs from its package', () => {
  const repository = fixture()
  const path = join(repository, 'packages', 'demo', 'catalogue.json')
  write(path, JSON.stringify({ catalogue: 1, package: { name: 'demo', version: '1.1.0' } }))
  expect(audit(repository)[1]?.message).toContain('package.version 1.1.0, not 1.2.0')
  write(path, JSON.stringify({ catalogue: 2, package: { name: 'other', version: '1.2.0' } }))
  const message = audit(repository)[1]?.message
  expect(message).toContain('other than 1')
  expect(message).toContain('package.name other, not demo')
})

test('PKG-8 is not applicable in a repository without the schema copy', () => {
  const repository = fixture()
  rmSync(join(repository, 'docs'), { recursive: true })
  expect(statuses(repository)).toEqual(['NOT_APPLICABLE'])
})
