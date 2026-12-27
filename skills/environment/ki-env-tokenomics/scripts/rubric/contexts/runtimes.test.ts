import { describe, expect, test } from 'bun:test'
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { readRuntimeDeclaration } from './runtimes.ts'

describe('runtime declaration', () => {
  test('reads a well-formed supported_runtimes', () => {
    const root = tempDir('tokenomics-runtimes-')
    try {
      writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code", "chatgpt-codex"]\n')
      expect(readRuntimeDeclaration(root)).toEqual(['claude-code', 'chatgpt-codex'])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('returns null where .ki.toml is missing or malformed, so runtime checks fail closed', () => {
    const root = tempDir('tokenomics-runtimes-')
    try {
      expect(readRuntimeDeclaration(root)).toBeNull()
      for (const source of [
        '[skills.ki-repo\nsupported_runtimes = ["claude-code"]\n',
        'skills = "flat"\n',
        '[skills]\nki-repo = "flat"\n',
        '[skills.ki-repo]\n',
        '[skills.ki-repo]\nsupported_runtimes = "claude-code"\n',
        '[skills.ki-repo]\nsupported_runtimes = ["claude-code", 1]\n'
      ]) {
        writeFileSync(join(root, '.ki.toml'), source)
        expect(readRuntimeDeclaration(root)).toBeNull()
      }
      rmSync(join(root, '.ki.toml'))
      mkdirSync(join(root, '.ki.toml'))
      expect(readRuntimeDeclaration(root)).toBeNull()
      rmSync(join(root, '.ki.toml'), { recursive: true })
      writeFileSync(join(root, 'elsewhere.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code"]\n')
      symlinkSync(join(root, 'elsewhere.toml'), join(root, '.ki.toml'))
      expect(readRuntimeDeclaration(root)).toBeNull()
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
