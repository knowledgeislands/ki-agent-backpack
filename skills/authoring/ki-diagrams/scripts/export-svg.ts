#!/usr/bin/env bun
/**
 * Purpose: Export the SVG of a finalized Archify diagram through Archify's own `export-svg` command, or paint it in the
 * Tessera palette.
 * Run: bun scripts/export-svg.ts --help
 * Boundary: Reads one finalized Archify HTML file and writes one SVG; needs the installed Archify skill and a system
 * Google Chrome or Chromium, launched headless against local files only, and never edits a diagram source.
 *
 * Usage: bun scripts/export-svg.ts [--form dual|light|dark|ki|ki-dark|ki-night] <input.html> <output.svg>
 *
 * Archify 3.3 ships its own SVG export, `bin/export-svg.mjs <input.html> <output.svg> [auto|light|dark]`, which opens
 * the finalized HTML in headless Chrome and keeps the file the viewer's Export menu downloads. The `dual`, `light` and
 * `dark` forms are that command's `auto`, `light` and `dark` exports, written as Archify writes them: `dual` dark by
 * default and light under `prefers-color-scheme: light`, `light` and `dark` one theme each, fonts inlined. Archify
 * refuses an existing output file, so it writes into a fresh folder and the result is moved into place.
 *
 * The exporter keeps only what Archify's command does not offer: the Tessera-painted `ki` and `ki-dark` forms (`ki-night` is a deprecated alias of `ki-dark`, kept for one release). It
 * takes Archify's `dual` export, then flattens it in Chrome under the Tessera day or night palette: every computed
 * fill, stroke, opacity and text style is written as a plain attribute, colours as hex, the font becomes the Tessera
 * monospace stack, and the stylesheet, custom properties, font data and animation are dropped, so any previewer,
 * `rsvg-convert` included, renders it as the viewer shows it. Each node icon whose meaning a KI symbol carries is drawn
 * with that symbol's glyph. A flattened file that still carries a stylesheet, a `var(` or a font face is refused.
 *
 * The export fails closed. Without Archify it stops with the Rig install instruction, and without a Chrome or Chromium
 * with Archify's own message and the `ARCHIFY_CHROME` override; any result that is not an SVG, or that carries an
 * external reference, is refused rather than written.
 */

import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ARCHIFY_MISSING, archifyExportCommand, findArchify } from './internal/archify.ts'
import { Chrome, findChrome, NO_CHROME } from './internal/chrome.ts'
import { KI_GLYPH_GRID, kiGlyphBodies } from './internal/ki-design-glyphs.ts'
import { kiMonoStack, kiThemeVariables } from './internal/tessera-tokens.ts'

const USAGE = 'usage: bun scripts/export-svg.ts [--form dual|light|dark|ki|ki-dark|ki-night] <input.html> <output.svg>'

/** The committed SVG forms: Archify's own dual, light or dark export, or one Tessera-painted static palette. */
export const SVG_FORMS = ['dual', 'light', 'dark', 'ki', 'ki-dark', 'ki-night'] as const
export type SvgForm = (typeof SVG_FORMS)[number]

/** The forms Archify's own `export-svg` writes, each with the theme argument that command takes for it. */
export const ARCHIFY_THEMES = { dual: 'auto', light: 'light', dark: 'dark' } as const
export type ArchifyForm = keyof typeof ARCHIFY_THEMES

/** The forms this exporter paints itself, from Archify's `dual` export, under the Tessera palette. */
export type KiForm = Exclude<SvgForm, ArchifyForm>

/** Whether Archify's own command writes `form` as it stands. */
export const isArchifyForm = (form: SvgForm): form is ArchifyForm => form in ARCHIFY_THEMES

/** The Archify release whose own `export-svg` this exporter was verified against, its `dual` byte for byte. */
export const VERIFIED_ARCHIFY = '3.3.4'

/** An `href` or `url()` that leaves the file: anything but a fragment or an inline `data:` URI. */
const EXTERNAL = /(?:href\s*=\s*["']|url\(\s*["']?)(?!#|data:)[^"')\s]/i

/** A reason the export was not written, reported as one line rather than a stack. */
export class Refusal extends Error {}

/** Whether `value` names one of the committed SVG forms. */
export const isSvgForm = (value: unknown): value is SvgForm => SVG_FORMS.includes(value as SvgForm)

/** The input HTML, output SVG and form named on the command line, or a refusal with the usage line. */
export const parseArguments = (
  argv: readonly string[]
): { readonly source: string; readonly target: string; readonly form: SvgForm } => {
  const positional: string[] = []
  let form: SvgForm = 'dual'
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index] as string
    if (arg !== '--form') {
      positional.push(arg)
      continue
    }
    const value = argv[++index]
    if (!isSvgForm(value)) throw new Refusal(`--form must be one of ${SVG_FORMS.join(', ')}: ${value ?? ''}`)
    form = value
  }
  const [input, output, ...rest] = positional
  if (!input || !output || rest.length > 0) throw new Refusal(USAGE)
  if (!input.endsWith('.html')) throw new Refusal(`the input must be a finalized Archify HTML file: ${input}`)
  if (!output.endsWith('.svg')) throw new Refusal(`the output must be an .svg file: ${output}`)
  return { source: resolve(input), target: resolve(output), form }
}

/** The first reference that leaves the file, or `undefined` when the SVG is self-contained. */
export const externalReference = (svg: string): string | undefined => svg.match(EXTERNAL)?.[0]

/** The first stylesheet, custom property or font face left in a flattened SVG, or `undefined` when it is static. */
export const dynamicStyle = (svg: string): string | undefined => svg.match(/<style|var\(|@font-face/)?.[0]

/** Refuse a flattened KI SVG that still depends on CSS or carries a reference out of the file. */
export const acceptFlattened = (svg: string, form: KiForm): string => {
  if (!svg.includes('<svg')) throw new Refusal(`the ${form} flattening did not return an SVG`)
  const dynamic = dynamicStyle(svg)
  if (dynamic) throw new Refusal(`the ${form} SVG still carries ${dynamic}`)
  const external = externalReference(svg)
  if (external) throw new Refusal(`the ${form} SVG carries an external reference: ${external}`)
  return svg
}

/** The Archify theme, Tessera variable overrides, font stack and node-icon glyphs each KI form is flattened under. */
export const flatteningFor = (
  form: KiForm
): {
  readonly theme: 'light' | 'dark'
  readonly variables: Record<string, string>
  readonly font: string
  readonly glyphs: Record<string, string>
  readonly glyphScale: number
} => ({
  theme: form === 'ki' ? 'light' : 'dark',
  variables: kiThemeVariables(form === 'ki' ? 'light' : 'dark'),
  font: kiMonoStack(),
  glyphs: kiGlyphBodies(),
  glyphScale: 16 / KI_GLYPH_GRID
})

/** Refuse an Archify export that is not an SVG, or one that is not self-contained. */
export const acceptExport = (svg: string, form: ArchifyForm): string => {
  if (!/^\s*(?:<\?xml[^?]*\?>\s*)?<svg\b/.test(svg)) throw new Refusal(`Archify's ${form} export is not an SVG`)
  const external = externalReference(svg)
  if (external) throw new Refusal(`Archify's ${form} export carries an external reference: ${external}`)
  return svg
}

/**
 * Archify's own SVG export command, or a refusal: the Rig install instruction without Archify, and an update
 * instruction where the installed Archify predates the command; `env` and `home` are injectable for the tests.
 */
export const locateArchifyExport = (env: NodeJS.ProcessEnv = process.env, home = homedir()): string => {
  const root = findArchify(env, home)
  if (!root) throw new Refusal(ARCHIFY_MISSING)
  const command = archifyExportCommand(root)
  if (!existsSync(command))
    throw new Refusal(`Archify at ${root} has no bin/export-svg.mjs, which Archify 3.3 added: update it through Rig.`)
  return command
}

/** The browser to launch, or the refusal Archify's own gate would give; `env` is injectable for the tests. */
export const locateChrome = (env: NodeJS.ProcessEnv = process.env): string => {
  const chrome = findChrome({ env })
  if (!chrome) throw new Refusal(NO_CHROME)
  return chrome
}

/**
 * The page-side flattening, run in Chrome on the exported SVG opened as its own document. It pins the theme, stops
 * animation, applies the variable overrides, swaps each mapped node icon's body for its KI glyph, scaling its group
 * from the glyph's grid to Archify's, reads every element's computed paint and text style, and writes each as
 * a presentation attribute where it differs from what the element would otherwise inherit or default to. Colours are
 * resolved through a canvas pixel to hex plus an opacity, so `color-mix()` and any colour space come out as plain
 * sRGB. It then removes every stylesheet, `style` and `class` attribute and returns the serialised document.
 */
const FLATTEN = `(({ theme, variables, font, glyphs, glyphScale }) => {
  const NS = 'http://www.w3.org/2000/svg'
  const svg = document.documentElement
  svg.setAttribute('data-theme', theme)
  svg.removeAttribute('data-animation')
  const still = document.createElementNS(NS, 'style')
  still.textContent = '*, *::before, *::after { animation: none !important; transition: none !important; }'
  svg.appendChild(still)
  for (const [name, value] of Object.entries(variables)) svg.style.setProperty(name, value)
  for (const sigil of svg.querySelectorAll('[data-semantic-sigil]')) {
    const body = glyphs[sigil.getAttribute('data-semantic-sigil')]
    if (!body) continue
    const glyph = new DOMParser().parseFromString('<svg xmlns="' + NS + '">' + body + '</svg>', 'image/svg+xml')
    sigil.replaceChildren(...[...glyph.documentElement.children].map((shape) => document.importNode(shape, true)))
    const transform = sigil.getAttribute('transform') || ''
    const scale = Number(transform.match(/scale\\(([^)]*)\\)/)?.[1] ?? '1')
    sigil.setAttribute('transform', transform.replace(/\\s*scale\\([^)]*\\)/, '') + ' scale(' + scale * glyphScale + ')')
  }

  const pixel = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
  const colours = new Map()
  const colour = (value) => {
    if (!colours.has(value)) {
      pixel.clearRect(0, 0, 1, 1)
      pixel.fillStyle = '#000'
      pixel.fillStyle = value
      pixel.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data
      const hex = '#' + [r, g, b].map((part) => part.toString(16).padStart(2, '0')).join('')
      colours.set(value, { hex, alpha: a / 255 })
    }
    return colours.get(value)
  }
  const reference = (value) => value.match(/url\\(\\s*["']?(#[^"')\\s]+)/)?.[1]

  const INHERITED = ['fill', 'fill-opacity', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-dasharray',
    'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'font-size', 'font-weight', 'font-style',
    'text-anchor', 'dominant-baseline', 'letter-spacing', 'visibility', 'marker-start', 'marker-mid', 'marker-end']
  const OWN = { opacity: '1', 'stop-color': '#000000', 'stop-opacity': '1', filter: 'none', mask: 'none',
    'clip-path': 'none', 'vector-effect': 'none' }
  const DEFAULTS = { fill: 'rgb(0, 0, 0)', 'fill-opacity': '1', stroke: 'none', 'stroke-opacity': '1',
    'stroke-width': '1px', 'stroke-dasharray': 'none', 'stroke-dashoffset': '0px', 'stroke-linecap': 'butt',
    'stroke-linejoin': 'miter', 'font-size': '16px', 'font-weight': '400', 'font-style': 'normal',
    'text-anchor': 'start', 'dominant-baseline': 'auto', 'letter-spacing': 'normal', visibility: 'visible',
    'marker-start': 'none', 'marker-mid': 'none', 'marker-end': 'none' }

  const read = (element) => {
    const style = getComputedStyle(element)
    const values = {}
    for (const name of [...INHERITED, ...Object.keys(OWN)]) values[name] = style.getPropertyValue(name).trim()
    for (const [paint, opacity] of [['fill', 'fill-opacity'], ['stroke', 'stroke-opacity'], ['stop-color', 'stop-opacity']]) {
      const value = values[paint]
      if (!value || value === 'none' || value.startsWith('context-')) continue
      const url = reference(value)
      if (url) { values[paint] = 'url(' + url + ')'; continue }
      const { hex, alpha } = colour(value)
      values[paint] = hex
      const combined = Number(values[opacity] || '1') * alpha
      values[opacity] = String(Math.round(combined * 1000) / 1000)
    }
    for (const name of ['filter', 'mask', 'clip-path', 'marker-start', 'marker-mid', 'marker-end']) {
      const url = reference(values[name])
      values[name] = url ? 'url(' + url + ')' : 'none'
    }
    return { display: style.display, values }
  }

  const elements = [svg, ...svg.querySelectorAll('*')].filter((element) => element !== still)
  const computed = new Map(elements.map((element) => [element, read(element)]))
  const hidden = []
  for (const element of elements) {
    const { display, values } = computed.get(element)
    if (display === 'none' && !element.closest('defs')) { hidden.push(element); continue }
    const parent = element === svg ? undefined : computed.get(element.parentElement)
    for (const name of INHERITED) {
      const value = values[name]
      const inherited = parent ? parent.values[name] : DEFAULTS[name]
      if (value && value !== inherited) element.setAttribute(name, value)
    }
    for (const [name, initial] of Object.entries(OWN)) {
      const value = values[name]
      if (value && value !== initial) element.setAttribute(name, value)
    }
  }
  for (const element of hidden) element.remove()
  for (const element of [...svg.querySelectorAll('style')]) element.remove()
  for (const element of [svg, ...svg.querySelectorAll('*')]) {
    element.removeAttribute('style')
    element.removeAttribute('class')
  }
  svg.setAttribute('font-family', font)
  return '<?xml version="1.0" encoding="UTF-8"?>\\n' + new XMLSerializer().serializeToString(svg)
})`

/** Open Archify's dual export at `file` as its own document in Chrome and return it flattened under `form`. */
const flattenSvg = async (chrome: Chrome, file: string, form: KiForm): Promise<string> => {
  const session = await chrome.session
  const loaded = chrome.protocol.waitFor('Page.loadEventFired', session)
  loaded.catch(() => {})
  const navigation = await chrome.protocol.send('Page.navigate', { url: pathToFileURL(file).href }, session)
  if (navigation.errorText) throw new Refusal(`Chrome could not open the exported SVG: ${navigation.errorText}`)
  await loaded
  const svg = await chrome.evaluate<string>(`${FLATTEN}(${JSON.stringify(flatteningFor(form))})`)
  return acceptFlattened(svg, form)
}

/** How long Archify's `export-svg` may run before the exporter stops it: two minutes, in milliseconds. */
export const ARCHIFY_EXPORT_TIMEOUT_MS = 120_000

/**
 * Run Archify's own `export-svg` on `source` for `form`, writing into the fresh folder `staging`, since the command
 * refuses an existing output, and return the exported file's text. A run past the timeout is stopped and refused.
 */
const exportThroughArchify = async (
  command: string,
  source: string,
  form: ArchifyForm,
  staging: string
): Promise<string> => {
  const output = join(staging, `${form}.svg`)
  const result = spawnSync('node', [command, source, output, ARCHIFY_THEMES[form]], {
    encoding: 'utf8',
    shell: false,
    timeout: ARCHIFY_EXPORT_TIMEOUT_MS,
    killSignal: 'SIGKILL'
  })
  if ((result.error as NodeJS.ErrnoException | undefined)?.code === 'ETIMEDOUT')
    throw new Refusal(
      `Archify's export-svg did not finish exporting ${source} within ${ARCHIFY_EXPORT_TIMEOUT_MS / 1000} seconds and was stopped; check that Chrome or Chromium starts headless, or set ARCHIFY_CHROME`
    )
  if (result.error || result.status !== 0) {
    const reason = (result.stderr ?? '').trim().split('\n').at(-1) || result.error?.message || 'it failed'
    throw new Refusal(`Archify's export-svg could not export ${source}: ${reason}`)
  }
  if (!existsSync(output)) throw new Refusal(`Archify's export-svg wrote no file for ${source}`)
  return acceptExport(await readFile(output, 'utf8'), form)
}

const HELP = `${USAGE}

Export the SVG of a finalized Archify diagram through Archify's own export-svg command: dual, the default, is
its dual-theme export, and light and dark its single-theme ones. --form ki or ki-dark (ki-night, deprecated) flattens the dual export
into a static SVG under the Tessera day or night palette, with no stylesheet, custom properties or embedded
fonts, drawing the node icons a KI symbol carries with its glyph.
Needs the installed Archify skill, found at ARCHIFY_HOME, otherwise under ~/.claude/skills/archify or
~/.agents/skills/archify, and a system Google Chrome or Chromium, the browser Archify's own browser gate drives;
set ARCHIFY_CHROME to choose the executable. Verified against Archify ${VERIFIED_ARCHIFY}.`

/** Whether the command line asks for help rather than an export. */
export const wantsHelp = (argv: readonly string[]): boolean => argv.some((arg) => arg === '-h' || arg === '--help')

const main = async (argv: readonly string[]): Promise<void> => {
  if (wantsHelp(argv)) {
    console.log(HELP)
    return
  }
  const { source, target, form } = parseArguments(argv)
  if (form === 'ki-night')
    console.error('ki-night is deprecated: use ki-dark (same output); the alias goes after one release')
  if (!(await Bun.file(source).exists())) throw new Refusal(`no such file: ${source}`)

  const chromePath = locateChrome()
  const command = locateArchifyExport()
  const staging = await mkdtemp(join(tmpdir(), 'ki-diagrams-export-'))
  try {
    let svg: string
    if (isArchifyForm(form)) svg = await exportThroughArchify(command, source, form, staging)
    else {
      const canonical = join(staging, 'dual.svg')
      await exportThroughArchify(command, source, 'dual', staging)
      const chrome = new Chrome(chromePath)
      try {
        svg = await flattenSvg(chrome, canonical, form)
      } finally {
        await chrome.close()
      }
    }
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, svg)
    console.log(`${target} (${Buffer.byteLength(svg)} bytes)`)
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
}

if (import.meta.main)
  await main(process.argv.slice(2)).catch((error: unknown) => {
    if (!(error instanceof Refusal)) throw error
    console.error(`export-svg: ${error.message}`)
    process.exitCode = 1
  })
