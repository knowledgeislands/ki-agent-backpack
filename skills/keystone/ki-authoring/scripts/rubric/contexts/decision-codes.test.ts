import { describe, expect, test } from 'bun:test'
import { decisionCodeHits, decisionCodeLine, decisionCodeScope } from './decision-codes.ts'
import { sourceLanguages, sourceTexts } from './source-comments.ts'

const lines = (path: string, content: string, chronology: readonly string[] = []) =>
  decisionCodeHits(path, content, { chronology }).map((hit) => hit.line)

describe('decision codes in source comments, test names and changelogs', () => {
  test('finds a hyphenated tag with its option letter, its decider, or a date beside a decision', () => {
    expect(decisionCodeLine('keep two seats (SEATS-FIX a)')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX: b')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX -> c, as agreed')).toBe(true)
    expect(decisionCodeLine('kept as SEATS-FIX (a)')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX decided 2026-12-03')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX: 3 December 2026, agreed')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX (Robin, 3 Dec 2026)')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX was decided by Robin')).toBe(true)
    expect(decisionCodeLine('SEATS-FIX: Robin agreed')).toBe(true)
  })

  test('spares test identifiers, ordinary words, a bare tag and a date with no decision', () => {
    expect(decisionCodeLine('SANCT-EDIT-019 a user edits the record')).toBe(false)
    expect(decisionCodeLine('SANCT-EDIT-019 (2026-12-03)')).toBe(false)
    expect(decisionCodeLine('Use HTML or a fallback; returns JSON in a list')).toBe(false)
    expect(decisionCodeLine('TODO: a better parser')).toBe(false)
    expect(decisionCodeLine('Encode as UTF-8 a byte at a time')).toBe(false)
    expect(decisionCodeLine('SEATS-FIX: How many seats?')).toBe(false)
    expect(decisionCodeLine('Sends the X-Request-Id header')).toBe(false)
    expect(decisionCodeLine('pinned TS-ESLINT 2026-12-03')).toBe(false)
  })

  test('spares abbreviations, fixture letter lists, inline code and header-like forms', () => {
    expect(decisionCodeLine('TODO: e.g. cache the result')).toBe(false)
    expect(decisionCodeLine('returns JSON e.g. a list')).toBe(false)
    expect(decisionCodeLine('merges JSON a and b')).toBe(false)
    expect(decisionCodeLine('merges FILE-SET a and b into one')).toBe(false)
    expect(decisionCodeLine('compares SHA a with SHA b')).toBe(false)
    expect(decisionCodeLine('the tag format is `SEATS-FIX a`, a tag and its letter')).toBe(false)
    expect(decisionCodeLine('served from CDN A / B / C')).toBe(false)
    expect(decisionCodeLine('ROUTES=a,b')).toBe(false)
    expect(decisionCodeLine('COPYRIGHT (c) 2024')).toBe(false)
    expect(decisionCodeLine('MIT-LICENSE (c) 2024')).toBe(false)
    expect(decisionCodeLine('X-API-KEY: a')).toBe(false)
    expect(decisionCodeLine('see docs/SEATS-FIX a')).toBe(false)
  })

  test('reads TypeScript comments and test titles, not code or fixture strings', () => {
    const source = [
      '// keep two seats (SEATS-FIX a)',
      "const fixture = 'SEATS-FIX a' // plain",
      'const quote = /["\']/g // QUOTE-MARK b',
      "const url = 'https://example.test/path' // plain",
      '/**',
      ' * Chosen as FAST-PATH a.',
      ' */',
      "test('SANCT-EDIT-019 a user edits', () => {})",
      'it.skip(`NAME-STAYS b`, () => {})',
      "describe('the pool (SEATS-FIX, decided 2026-12-03)', () => {})",
      '// SEATS-FIX decided by Robin',
      // biome-ignore lint/suspicious/noTemplateCurlyInString: the fixture is a template literal in the source under test.
      "const nested = `${flag ? `x` : 'y'}` // LATE-TAG: Robin agreed",
      "test.each([1])('rows ROW-PICK c', () => {})"
    ].join('\n')
    expect(lines('src/a.ts', source)).toEqual([1, 3, 6, 9, 10, 11, 12, 13])
  })

  test('reads JSX closing tags as tags, not regular expressions', () => {
    const source = 'const a = <p>x</p> // SEATS-FIX a\nconst b = <Foo bar={1} /> // SEATS-FIX b\n'
    expect(lines('src/a.tsx', source)).toEqual([1, 2])
    expect(lines('src/a.jsx', source)).toEqual([1, 2])
  })

  test('reads Python comments and docstrings, test functions by their docstrings', () => {
    const source = [
      '"""Module CHOSE-IT a."""',
      '# TAG-ONE b',
      'value = "TAG-TWO a"',
      'def test_pick_b():',
      '    """Keeps SEATS-FIX c."""'
    ].join('\n')
    expect(lines('tool.py', source)).toEqual([1, 2, 5])
  })

  test('reads shell comments and bats titles, not quoted text, $#, arithmetic or here-document bodies', () => {
    const source = [
      '#!/bin/sh',
      'echo "# not a comment SEATS-FIX a" # SEATS-FIX c',
      'count=$#',
      'cat <<EOF',
      '# HERE-DOC a',
      'EOF',
      '@test "PICK-ONE b" {',
      'mask=$(( 1 << n )) # SHIFT-MODE d',
      'base=$((16#ff))',
      '# AFTER-SHIFT e'
    ].join('\n')
    expect(lines('test/run.bats', source)).toEqual([2, 7, 8, 10])
    expect(lines('bin/run', source)).toEqual([2, 7, 8, 10])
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

  test('reads only the Jinja form of {# as a comment, and only in Jinja and Nunjucks', () => {
    expect(lines('List.svelte', '{#if open}\n  <p>SEATS-FIX a</p>\n{/if}\n')).toEqual([])
    expect(lines('list.hbs', '{{#each rows}}\n  SEATS-FIX a\n{{/each}}\n')).toEqual([])
    expect(lines('page.njk', '{#if x #} SEATS-FIX a\n')).toEqual([])
  })

  test('reads // and /* */ inside <script> and <style> blocks, and Astro front matter', () => {
    const page = [
      '<template><p>LAYOUT-PICK a</p></template>',
      '<script setup lang="ts">',
      '// SCRIPT-PICK b',
      "const a = 'SCRIPT-PICK c'",
      '</script>',
      '<style lang="scss">',
      '/* STYLE-PICK d */',
      'a { color: red } // STYLE-PICK e',
      '</style>'
    ].join('\n')
    expect(lines('App.vue', page)).toEqual([3, 7, 8])
    expect(lines('App.svelte', page)).toEqual([3, 7, 8])
    expect(lines('index.html', '<script>\n// SCRIPT-PICK b\n</script>\n<p>// SEATS-FIX a</p>\n')).toEqual([2])
    expect(lines('page.astro', '---\n// FRONT-PICK a\nconst x = 1\n---\n<p>FRONT-PICK b</p>\n')).toEqual([2])
  })

  test('reads every line of a changelog, with a date needing a decision word', () => {
    expect(lines('CHANGELOG.md', '## 1.0.0 (2026-12-03)\n\n- Two seats (SEATS-FIX a)\n- Renamed the pool\n')).toEqual([
      3
    ])
    expect(lines('changelog/1.0.md', '- SEATS-FIX: Robin agreed\n')).toEqual([1])
    expect(lines('CHANGELOG.md', '- Upgrade TS-ESLINT 2026-12-03\n- Bump REACT-DOM, Dependabot, 2026-12-03\n')).toEqual(
      []
    )
    expect(lines('CHANGELOG.md', '- Bump REACT-DOM (Dependabot, 2026-12-03)\n')).toEqual([])
    expect(lines('CHANGELOG.md', '- SEATS-FIX agreed 2026-12-03\n')).toEqual([1])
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
    expect(sourceLanguages('a.tsx')).toEqual(['jsx'])
    expect(sourceLanguages('bin/tool', '#!/usr/bin/env bun\n')).toEqual(['script'])
    expect(sourceLanguages('bin/tool', '#!/usr/bin/env -S python3 -u\n')).toEqual(['python'])
    expect(sourceLanguages('.husky/pre-commit', '#!/usr/bin/env sh\n')).toEqual(['shell'])
    expect(sourceLanguages('README.md')).toEqual([])
    expect(sourceLanguages('a.py.tmpl')).toEqual(['template', 'python'])
    expect(sourceLanguages('page.html.j2')).toEqual(['jinja', 'html'])
    expect(sourceTexts('a.ts', '/*\n first\n\n second */\n').map(({ line }) => line)).toEqual([2, 4])
  })
})
