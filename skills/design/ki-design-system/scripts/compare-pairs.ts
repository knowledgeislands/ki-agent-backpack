#!/usr/bin/env bun
/**
 * Purpose: Compare two folders of same-named PNG screenshots, such as before and after, or mock-up and build, each page
 * at both widths, and record the differing-pixel count of every pair, the pair evidence a "no visible change" claim
 * needs (DELIVER-CLAIM a).
 * Run: bun scripts/compare-pairs.ts --help
 * Boundary: reads the two folders and runs ImageMagick; it takes no screenshot, drives no browser and writes
 * nothing unless `--out` names a Markdown report file. The repository's own browser automation takes the shots, one file
 * per page and width, such as `focus-1280.png` and `focus-1600.png`, in the same fixture, theme and state on both sides.
 *
 * Usage:
 *   bun scripts/compare-pairs.ts <before-dir> <after-dir> [--fuzz <percent>] [--out <report.md>]
 *
 * Exit status: 0 when every pair is the same size and has no differing pixel (within `--fuzz`, default 0), 1 when any
 * pair differs, has a different size or lacks a partner, 2 on a usage error or a missing `magick` (ImageMagick 7).
 */

import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export interface PairResult {
  readonly name: string
  readonly status: 'same' | 'differs' | 'size' | 'missing-before' | 'missing-after' | 'error'
  readonly differing: number | null
  readonly note: string
}

const USAGE = 'usage: bun scripts/compare-pairs.ts <before-dir> <after-dir> [--fuzz <percent>] [--out <report.md>]'

const pngs = (dir: string): string[] =>
  readdirSync(dir)
    .filter((name) => name.toLowerCase().endsWith('.png') && statSync(join(dir, name)).isFile())
    .sort()

const dimensions = (file: string): string | null => {
  const run = spawnSync('magick', ['identify', '-format', '%wx%h', `${file}[0]`], { encoding: 'utf8' })
  return run.status === 0 ? run.stdout.trim() : null
}

/** The differing-pixel count of one pair, or why it could not be taken. */
export const comparePair = (before: string, after: string, fuzz: number): Omit<PairResult, 'name'> => {
  const a = dimensions(before)
  const b = dimensions(after)
  if (a === null || b === null) return { status: 'error', differing: null, note: 'an image could not be read' }
  if (a !== b) return { status: 'size', differing: null, note: `${a} before, ${b} after` }
  // Both images are put in one colour form first: ImageMagick's `compare` reads a greyscale file against a colour one
  // as equal. The difference's strongest channel is thresholded, so one counted pixel is one pixel that differs.
  const colour = ['-colorspace', 'sRGB', '-type', 'TrueColor']
  const run = spawnSync(
    'magick',
    [
      '(',
      before,
      ...colour,
      ')',
      '(',
      after,
      ...colour,
      ')',
      '-compose',
      'Difference',
      '-composite',
      '-separate',
      '-evaluate-sequence',
      'Max',
      '-threshold',
      `${fuzz}%`,
      '-format',
      '%[fx:round(mean*w*h)]',
      'info:'
    ],
    { encoding: 'utf8' }
  )
  const count = Number.parseInt((run.stdout ?? '').trim(), 10)
  if (run.status !== 0 || Number.isNaN(count))
    return { status: 'error', differing: null, note: (run.stderr ?? '').trim() || 'compare failed' }
  return { status: count === 0 ? 'same' : 'differs', differing: count, note: a }
}

export const comparePairs = (beforeDir: string, afterDir: string, fuzz = 0): PairResult[] => {
  const before = new Set(pngs(beforeDir))
  const after = new Set(pngs(afterDir))
  const names = [...new Set([...before, ...after])].sort()
  return names.map((name): PairResult => {
    if (!before.has(name))
      return { name, status: 'missing-before', differing: null, note: 'no file in the before folder' }
    if (!after.has(name)) return { name, status: 'missing-after', differing: null, note: 'no file in the after folder' }
    return { name, ...comparePair(join(beforeDir, name), join(afterDir, name), fuzz) }
  })
}

export const report = (results: readonly PairResult[], fuzz: number): string => {
  const lines = ['| Pair | Result | Differing pixels | Note |', '| --- | --- | --- | --- |']
  for (const r of results) lines.push(`| ${r.name} | ${r.status} | ${r.differing ?? '-'} | ${r.note} |`)
  const same = results.filter((r) => r.status === 'same').length
  lines.push('', `${same} of ${results.length} pairs identical${fuzz > 0 ? ` within a ${fuzz}% fuzz` : ''}.`)
  return `${lines.join('\n')}\n`
}

const main = (argv: readonly string[]): number => {
  const args = [...argv]
  const take = (flag: string): string | undefined => {
    const at = args.indexOf(flag)
    if (at === -1) return undefined
    const value = args[at + 1]
    args.splice(at, value === undefined ? 1 : 2)
    return value
  }
  if (args.includes('--help') || args.includes('-h')) {
    console.log(USAGE)
    return 0
  }
  const fuzzText = take('--fuzz')
  const out = take('--out')
  const fuzz = fuzzText === undefined ? 0 : Number(fuzzText)
  const [beforeDir, afterDir] = args
  if (!beforeDir || !afterDir || args.length !== 2 || !Number.isFinite(fuzz) || fuzz < 0) {
    console.error(USAGE)
    return 2
  }
  for (const dir of [beforeDir, afterDir])
    if (!existsSync(dir) || !statSync(dir).isDirectory()) {
      console.error(`not a folder: ${dir}`)
      return 2
    }
  if (spawnSync('magick', ['-version'], { encoding: 'utf8' }).status !== 0) {
    console.error('ImageMagick (`magick`) is needed and was not found')
    return 2
  }
  const results = comparePairs(resolve(beforeDir), resolve(afterDir), fuzz)
  const text = report(results, fuzz)
  process.stdout.write(text)
  if (out) writeFileSync(out, text)
  return results.length > 0 && results.every((r) => r.status === 'same') ? 0 : 1
}

if (import.meta.main) process.exit(main(process.argv.slice(2)))
