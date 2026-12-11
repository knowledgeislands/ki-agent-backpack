import { afterAll, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { comparePairs, report } from './compare-pairs.ts'

const root = mkdtempSync(join(tmpdir(), 'compare-pairs-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))
const hasMagick = spawnSync('magick', ['-version']).status === 0
const make = (dir: string, name: string, size: string, color: string, patch = false): void => {
  mkdirSync(dir, { recursive: true })
  const args = ['-size', size, `xc:${color}`]
  if (patch) args.push('-fill', 'red', '-draw', 'rectangle 0,0 3,3')
  spawnSync('magick', [...args, join(dir, name)])
}

test.skipIf(!hasMagick)(
  'identical pairs are same, a changed one counts its differing pixels, and unmatched or resized files are named',
  () => {
    const before = join(root, 'before')
    const after = join(root, 'after')
    make(before, 'a-1280.png', '40x30', 'white')
    make(after, 'a-1280.png', '40x30', 'white')
    make(before, 'b-1280.png', '40x30', 'white')
    make(after, 'b-1280.png', '40x30', 'white', true)
    make(before, 'c-1600.png', '40x30', 'white')
    make(after, 'c-1600.png', '50x30', 'white')
    make(before, 'd-1600.png', '40x30', 'white')
    make(after, 'e-1600.png', '40x30', 'white')
    const byName = Object.fromEntries(comparePairs(before, after).map((r) => [r.name, r]))
    expect(byName['a-1280.png']).toMatchObject({ status: 'same', differing: 0 })
    expect(byName['b-1280.png']).toMatchObject({ status: 'differs', differing: 16 })
    expect(byName['c-1600.png']?.status).toBe('size')
    expect(byName['d-1600.png']?.status).toBe('missing-after')
    expect(byName['e-1600.png']?.status).toBe('missing-before')
    expect(report(Object.values(byName), 0)).toContain('1 of 5 pairs identical.')
  }
)

test.skipIf(!hasMagick)('the command exits 0 only when every pair is identical, and writes the report', () => {
  const before = join(root, 'b2')
  const after = join(root, 'a2')
  make(before, 'p-1280.png', '20x20', 'white')
  make(after, 'p-1280.png', '20x20', 'white')
  const out = join(root, 'report.md')
  const script = join(import.meta.dir, 'compare-pairs.ts')
  const same = spawnSync('bun', [script, before, after, '--out', out], { encoding: 'utf8' })
  expect(same.status).toBe(0)
  expect(readFileSync(out, 'utf8')).toContain('1 of 1 pairs identical.')
  make(after, 'p-1280.png', '20x20', 'white', true)
  expect(spawnSync('bun', [script, before, after], { encoding: 'utf8' }).status).toBe(1)
  expect(spawnSync('bun', [script, before], { encoding: 'utf8' }).status).toBe(2)
  expect(spawnSync('bun', [script, before, join(root, 'nowhere')], { encoding: 'utf8' }).status).toBe(2)
})
