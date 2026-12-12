import { expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  ARCHIFY_THEMES,
  acceptExport,
  acceptFlattened,
  dynamicStyle,
  externalReference,
  flatteningFor,
  isArchifyForm,
  locateArchifyExport,
  locateChrome,
  parseArguments,
  Refusal,
  SVG_FORMS,
  VERIFIED_ARCHIFY,
  wantsHelp
} from './export-svg.ts'
import { KI_GLYPHS } from './internal/ki-design-glyphs.ts'
import { TESSERA_TOKENS } from './internal/tessera-tokens.ts'

test('the arguments name one finalized HTML input, one SVG output and an optional form', () => {
  expect(parseArguments(['build/a.html', 'docs/diagrams/a.svg'])).toEqual({
    source: resolve('build/a.html'),
    target: resolve('docs/diagrams/a.svg'),
    form: 'dual'
  })
  for (const form of SVG_FORMS) {
    expect(parseArguments(['--form', form, 'a.html', 'a.svg']).form).toBe(form)
    expect(parseArguments(['a.html', 'a.svg', '--form', form]).form).toBe(form)
  }
  for (const argv of [[], ['a.html'], ['a.html', 'a.svg', 'extra'], ['a.json', 'a.svg'], ['a.html', 'a.png']])
    expect(() => parseArguments(argv)).toThrow(Refusal)
  for (const argv of [
    ['--form', 'auto', 'a.html', 'a.svg'],
    ['a.html', 'a.svg', '--form']
  ])
    expect(() => parseArguments(argv)).toThrow(/--form must be one of dual, light, dark, ki, ki-dark, ki-night/)
})

test("dual, light and dark are Archify's own export themes, and only ki, ki-dark and the ki-night alias are painted here", () => {
  expect(ARCHIFY_THEMES).toEqual({ dual: 'auto', light: 'light', dark: 'dark' })
  expect(SVG_FORMS.filter(isArchifyForm)).toEqual(['dual', 'light', 'dark'])
  expect(SVG_FORMS.filter((form) => !isArchifyForm(form))).toEqual(['ki', 'ki-dark', 'ki-night'])
})

test("Archify's own export command is found where Archify is, and refused where it is missing or too old", () => {
  const home = mkdtempSync(join(tmpdir(), 'ki-diagrams-export-home-'))
  try {
    expect(() => locateArchifyExport({}, home)).toThrow(/Archify is not installed/)
    const root = join(home, '.agents/skills/archify')
    mkdirSync(join(root, 'bin'), { recursive: true })
    writeFileSync(join(root, 'bin/archify.mjs'), '')
    expect(() => locateArchifyExport({}, home)).toThrow(/has no bin\/export-svg.mjs, which Archify 3.3 added/)
    writeFileSync(join(root, 'bin/export-svg.mjs'), '')
    expect(locateArchifyExport({}, home)).toBe(join(root, 'bin/export-svg.mjs'))
    const custom = join(home, 'custom')
    mkdirSync(join(custom, 'bin'), { recursive: true })
    writeFileSync(join(custom, 'bin/archify.mjs'), '')
    writeFileSync(join(custom, 'bin/export-svg.mjs'), '')
    expect(locateArchifyExport({ ARCHIFY_HOME: custom }, home)).toBe(join(custom, 'bin/export-svg.mjs'))
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('a flattened SVG is written only when no stylesheet, custom property, font face or external reference is left', () => {
  const svg = '<?xml version="1.0"?><svg viewBox="0 0 1 1"><rect fill="#f5efe0" fill-opacity="0.5"/></svg>'
  expect(dynamicStyle(svg)).toBeUndefined()
  expect(acceptFlattened(svg, 'ki')).toBe(svg)
  expect(() => acceptFlattened('<svg><style>rect{fill:red}</style></svg>', 'ki')).toThrow(/still carries <style/)
  expect(() => acceptFlattened('<svg><rect fill="var(--bg)"/></svg>', 'ki')).toThrow(/still carries var\(/)
  expect(() => acceptFlattened('<svg><g data-x="@font-face"/></svg>', 'ki')).toThrow(/still carries @font-face/)
  expect(() => acceptFlattened('<svg><a href="https://example.com"/></svg>', 'ki-night')).toThrow(/external/)
  expect(() => acceptFlattened('<html></html>', 'ki-night')).toThrow(/did not return an SVG/)
})

test('each KI form flattens under its theme, palette and font stack', () => {
  const day = flatteningFor('ki')
  const night = flatteningFor('ki-night')
  expect([day.theme, night.theme]).toEqual(['light', 'dark'])
  expect(day.variables['--bg']).toBe(TESSERA_TOKENS['color.role.light.paper'])
  expect(day.variables['--text']).toBe(TESSERA_TOKENS['color.role.light.ink'])
  expect(night.variables['--bg']).toBe(TESSERA_TOKENS['color.role.dark.paper'])
  expect(night.variables['--text']).toBe(TESSERA_TOKENS['color.role.dark.ink'])
  expect(Object.values(day.variables).every((value) => /^#[0-9a-f]{6}$/.test(value))).toBe(true)
  expect(day.font).toBe('ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace')
})

test('the KI forms draw the node icons a KI symbol carries with its glyph', () => {
  for (const form of ['ki', 'ki-dark', 'ki-night'] as const) {
    const { glyphs, glyphScale } = flatteningFor(form)
    expect(Object.keys(glyphs).sort()).toEqual(Object.keys(KI_GLYPHS).sort())
    expect(glyphs.database).toBe(KI_GLYPHS.database.body)
    expect(glyphScale).toBe(16 / 24)
  }
})

test('only fragments and inline data stay inside the file', () => {
  expect(externalReference('<svg><use href="#node"/><image href="data:image/png;base64,AA"/></svg>')).toBeUndefined()
  expect(externalReference('<svg><style>@font-face{src:url(data:font/woff2;base64,AA)}</style></svg>')).toBeUndefined()
  expect(externalReference('<svg xmlns="http://www.w3.org/2000/svg"></svg>')).toBeUndefined()
  expect(externalReference('<svg><a href="https://example.com">x</a></svg>')).toBe('href="h')
  expect(externalReference("<svg><a xlink:href='file:///tmp/x'>x</a></svg>")).toBe("href='f")
  expect(externalReference("<svg><style>a{background:url('fonts/a.woff2')}</style></svg>")).toBe("url('f")
})

test('an Archify export is written only when it is an SVG and self-contained', () => {
  const svg = '<?xml version="1.0"?><svg viewBox="0 0 1 1"></svg>'
  expect(acceptExport(svg, 'dual')).toBe(svg)
  expect(acceptExport('<svg viewBox="0 0 1 1"></svg>', 'dark')).toBe('<svg viewBox="0 0 1 1"></svg>')
  expect(() => acceptExport('<html><svg></svg></html>', 'light')).toThrow(/light export is not an SVG/)
  expect(() => acceptExport('<svg><a href="https://example.com"/></svg>', 'dual')).toThrow(/external reference/)
})

test('without a Chrome or Chromium the export refuses with Archify’s message and names the override', () => {
  // ARCHIFY_CHROME pointing at nothing is the one no-browser case every machine can reproduce.
  expect(() => locateChrome({ ARCHIFY_CHROME: '/nonexistent/chrome' })).toThrow(Refusal)
  expect(() => locateChrome({ ARCHIFY_CHROME: '/nonexistent/chrome' })).toThrow(
    'Chrome or Chromium is unavailable. Set ARCHIFY_CHROME to its executable path.'
  )
  const dir = mkdtempSync(join(tmpdir(), 'ki-diagrams-export-test-'))
  try {
    writeFileSync(join(dir, 'a.html'), '<!doctype html><title>a</title>')
    const result = Bun.spawnSync(['bun', `${import.meta.dir}/export-svg.ts`, join(dir, 'a.html'), join(dir, 'a.svg')], {
      env: { ...process.env, ARCHIFY_CHROME: '/nonexistent/chrome' }
    })
    expect(result.exitCode).toBe(1)
    expect(result.stderr.toString()).toContain('export-svg: Chrome or Chromium is unavailable. Set ARCHIFY_CHROME')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('help is asked for with -h or --help, prints without a browser, and names the verified Archify release', () => {
  expect(wantsHelp(['--help'])).toBe(true)
  expect(wantsHelp(['a.html', '-h'])).toBe(true)
  expect(wantsHelp(['a.html', 'a.svg'])).toBe(false)
  expect(VERIFIED_ARCHIFY).toMatch(/^\d+\.\d+\.\d+$/)
  const result = Bun.spawnSync(['bun', `${import.meta.dir}/export-svg.ts`, '--help'], {
    env: { ...process.env, ARCHIFY_CHROME: '/nonexistent/chrome' }
  })
  expect(result.exitCode).toBe(0)
  expect(result.stdout.toString()).toContain(
    'usage: bun scripts/export-svg.ts [--form dual|light|dark|ki|ki-dark|ki-night] <input.html> <output.svg>'
  )
  expect(result.stdout.toString()).toContain(`Verified against Archify ${VERIFIED_ARCHIFY}`)
})
