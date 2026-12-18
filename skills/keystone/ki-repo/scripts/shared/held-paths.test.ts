import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { heldPathProblem, isHeld, parseHeldPaths, readHeldPaths } from './held-paths.ts'

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})
const repoWith = (toml?: string): string => {
  const root = mkdtempSync(join(tmpdir(), 'held-paths-'))
  roots.push(root)
  mkdirSync(root, { recursive: true })
  if (toml !== undefined) writeFileSync(join(root, '.ki.toml'), toml)
  return root
}

describe('isHeld', () => {
  test('holds an exact path', () => {
    expect(isHeld(['notes/private.md'], 'notes/private.md')).toBe(true)
    expect(isHeld(['notes/private.md'], 'notes/private.md.bak')).toBe(false)
    expect(isHeld(['notes/private.md'], 'notes')).toBe(false)
  })
  test('holds a folder prefix and everything below it', () => {
    expect(isHeld(['vault'], 'vault')).toBe(true)
    expect(isHeld(['vault'], 'vault/a/b.md')).toBe(true)
    expect(isHeld(['vault/'], 'vault/a')).toBe(true)
    expect(isHeld(['vault'], 'vault-two/a')).toBe(false)
    expect(isHeld(['vault'], 'other/vault/a')).toBe(false)
  })
  test('holds a nested entry only below it', () => {
    expect(isHeld(['a/b'], 'a/b/c')).toBe(true)
    expect(isHeld(['a/b'], 'a/c')).toBe(false)
    expect(isHeld(['a/b'], 'a')).toBe(false)
  })
  test('matches case-insensitively', () => {
    expect(isHeld(['Vault/Inner'], 'vault/inner/x.md')).toBe(true)
    expect(isHeld(['vault'], 'VAULT/X.md')).toBe(true)
  })
  test('"." holds the whole repository', () => {
    expect(isHeld(['.'], 'anything/at/all.md')).toBe(true)
    expect(isHeld(['.'], '.ki.toml')).toBe(true)
  })
  test('holds nothing without a declaration', () => {
    expect(isHeld([], 'a/b')).toBe(false)
    expect(isHeld([], '.')).toBe(false)
  })
})

describe('readHeldPaths', () => {
  test('reads the declaration from the tracked .ki.toml', () => {
    const root = repoWith('[skills.ki-repo]\nheld_paths = ["Vault", "./notes/x.md/", "."]\n')
    expect(readHeldPaths(root)).toEqual(['vault', 'notes/x.md', '.'])
  })
  test('declares nothing when the key, the table, the file or the TOML is missing or invalid', () => {
    expect(readHeldPaths(repoWith('[skills.ki-repo]\ntitle = "x"\n'))).toEqual([])
    expect(readHeldPaths(repoWith('[skills.other]\nheld_paths = ["a"]\n'))).toEqual([])
    expect(readHeldPaths(repoWith())).toEqual([])
    expect(readHeldPaths(repoWith('= not toml ['))).toEqual([])
  })
  test('ignores invalid entries', () => {
    expect(parseHeldPaths(['a/*', '/abs', '../x', 'ok', 3, ''])).toEqual(['ok'])
    expect(parseHeldPaths('vault')).toEqual([])
  })
})

describe('heldPathProblem', () => {
  test('rejects globs, absolute paths and parent segments', () => {
    for (const entry of ['a/*', 'a/**/b', '/abs', '~/x', 'C:/x', 'a/../b', '..', 'a\\b', '', 4])
      expect(heldPathProblem(entry)).toBeDefined()
    for (const entry of ['.', 'a', 'a/b.md', './a/'] as const) expect(heldPathProblem(entry)).toBeUndefined()
  })
})
