import { describe, expect, test } from 'bun:test'
import { decisionCodeHits, decisionCodeLine, decisionCodeScope } from './decision-codes.ts'
import { sourceLanguages, sourceTexts } from './source-comments.ts'

const lines = (path: string, content: string, chronology: readonly string[] = []) =>
  decisionCodeHits(path, content, { chronology }).map((hit) => hit.line)

describe('decision codes in source comments, test names and changelogs', () => {
  test('finds a tag with its option letter, and a hyphenated tag with a date or a decider', () => {
    expect(decisionCodeLine('keep two seats (SEATS-FIX a)')).toBe(true)
    expect(decisionCodeLine('go faster: FASTER b')).toBe(true)
    expect(decisionCodeLine('the pool (SEATS-FIX 2026-12-03)')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX: 3 December 2026')).toBe(true)
    expect(decisionCodeLine('kept (SEATS-FIX, Robin, 3 Dec 2026)')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX (Robin, 3 Dec 2026)')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX was decided by Robin')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX: Robin agreed')).toBe(true)
  })

  test('spares test identifiers, ordinary words and a bare tag', () => {
    expect(decisionCodeLine('SANCT-EDIT-019 a user edits the record')).toBe(false)
    expect(decisionCodeLine('SANCT-EDIT-019 (2026-12-03)')).toBe(false)
    expect(decisionCodeLine('Use HTML or a fallback; returns JSON in a list')).toBe(false)
    expect(decisionCodeLine('TODO: a better parser')).toBe(false)
    expect(decisionCodeLine('Encode as UTF-8 a byte at a time')).toBe(false)
    expect(decisionCodeLine('ISO-8601 dates such as 2026-12-03')).toBe(false)
    expect(decisionCodeLine('SEATS-FIX: How many seats?')).toBe(false)
    expect(decisionCodeLine('Sends the X-Request-Id header')).toBe(false)
  })

  test('reads TypeScript comments and test titles, not code or fixture strings', () => {
    const source = [
      '// keep two seats (SEATS-FIX a)',
      "const fixture = 'SEATS-FIX a' // plain",
      'const quote = /["\']/g // QUOTE-MARK b',
      "const url = 'https://example.test/path' // plain",
      '/**',
      ' * Chosen as FASTER a.',
      ' */',
      "test('SANCT-EDIT-019 a user edits', () => {})",
      'it.skip(`NAME-STAYS b`, () => {})',
      "describe('the pool (SEATS-FIX 2026-12-03)', () => {})",
      '// SEATS-FIX decided by Robin',
      // biome-ignore lint/suspicious/noTemplateCurlyInString: the fixture is a template literal in the source under test.
      "const nested = `${flag ? `x` : 'y'}` // LATE-TAG: Robin agreed",
      "test.each([1])('rows ROW-PICK c', () => {})"
    ].join('\n')
    expect(lines('src/a.ts', source)).toEqual([1, 3, 6, 9, 10, 11, 12, 13])
  })

  test('reads Python comments, docstrings and test function names', () => {
    const source = '"""Module CHOSE-IT a."""\n# TAG-ONE b\nvalue = "TAG-TWO a"\ndef test_PICK_b():\n    pass\n'
    expect(lines('tool.py', source)).toEqual([1, 2, 4])
  })

  test('reads shell comments and bats titles, not quoted text, $# or here-document bodies', () => {
    const source = [
      '#!/bin/sh',
      'echo "# not a comment SEATS-FIX a" # SEATS-FIX c',
      'count=$#',
      'cat <<EOF',
      '# HERE-DOC a',
      'EOF',
      '@test "PICK-ONE b" {'
    ].join('\n')
    expect(lines('test/run.bats', source)).toEqual([2, 7])
    expect(lines('bin/run', source)).toEqual([2, 7])
    expect(lines('bin/data', 'plain text SEATS-FIX a\n')).toEqual([])
  })

  test('reads Swift comments and @Test titles, not multi-line strings', () => {
    const source = '// SWIFT-PICK a\n@Test("SWIFT-TITLE b") func pick() {}\nlet text = """\n// NOT-READ a\n"""\n'
    expect(lines('Sources/App/Pick.swift', source)).toEqual([1, 2])
  })

  test('reads CSS, SCSS, HTML and template comments', () => {
    expect(lines('site.css', '/* COLOUR-SET b */\na {}\n')).toEqual([1])
    expect(lines('site.scss', 'a { background: url(http://x.test/a) } // COLOUR-SET b\n')).toEqual([1])
    expect(lines('site.scss', 'a { background: url(http://x.test/SEATS-FIX a) }\n')).toEqual([])
    expect(lines('page.html', '<p>LAYOUT-PICK a</p>\n<!-- LAYOUT-PICK a -->\n')).toEqual([2])
    expect(lines('page.njk', '{# LAYOUT-PICK a #}\n{{!-- CARD-SIZE b --}}\n')).toEqual([1, 2])
    expect(lines('dot_run.sh.tmpl', '{{/* SHELL-PICK c */}}\n# SHELL-PICK b\n')).toEqual([1, 2])
  })

  test('reads every line of a changelog, and only a changelog among other text', () => {
    expect(lines('CHANGELOG.md', '## 1.0.0 (2026-12-03)\n\n- Two seats (SEATS-FIX a)\n- Renamed the pool\n')).toEqual([
      3
    ])
    expect(lines('changelog/1.0.md', '- SEATS-FIX: Robin agreed\n')).toEqual([1])
    expect(decisionCodeScope('src/history.ts', '')).toBe('source')
    expect(decisionCodeScope('notes.txt', '')).toBeUndefined()
  })

  test('does not read exempt paths, declared chronology, minified files or the check itself', () => {
    const comment = '// SEATS-FIX a\n'
    expect(lines('fixtures/a.ts', comment)).toEqual([])
    expect(lines('vendor/lib.js', comment)).toEqual([])
    expect(lines('apps/site/node_modules/x/index.js', comment)).toEqual([])
    expect(lines('logs/run.ts', comment, ['logs'])).toEqual([])
    expect(lines('dist/app.min.js', comment)).toEqual([])
    expect(lines('skills/keystone/ki-authoring/scripts/rubric/contexts/decision-codes.test.ts', comment)).toEqual([])
    expect(lines('skills/keystone/ki-other/scripts/decision-codes.test.ts', comment)).toEqual([1])
  })

  test('names each language by extension or interpreter line', () => {
    expect(sourceLanguages('a.mts')).toEqual(['script'])
    expect(sourceLanguages('bin/tool', '#!/usr/bin/env bun\n')).toEqual(['script'])
    expect(sourceLanguages('bin/tool', '#!/usr/bin/env -S python3 -u\n')).toEqual(['python'])
    expect(sourceLanguages('.husky/pre-commit', '#!/usr/bin/env sh\n')).toEqual(['shell'])
    expect(sourceLanguages('README.md')).toEqual([])
    expect(sourceLanguages('a.py.tmpl')).toEqual(['template', 'python'])
    expect(sourceTexts('a.ts', '/*\n first\n\n second */\n').map(({ line }) => line)).toEqual([2, 4])
  })
})
