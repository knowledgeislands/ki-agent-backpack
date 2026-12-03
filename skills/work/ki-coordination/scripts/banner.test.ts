import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { generate } from './generate/index.ts'

// The report heading and the glyph banner are normative text: every
// coordinator renders both the same way, so the standard and the output style
// must agree. The report heading is rich text rather than fixed-width text,
// with a single horizontal rule, so no saved report opens with `---`. Its form
// line names the reply structure, the time and the last mark, with no state, and
// the banner heading alone shows the state. The banner is the Work Process
// note's: the glyphs come first and the last glyph is whose move it is, a settled state shows its holder's glyph
// alone and an arrow appears only in a handoff state. The block-letter frames
// retired with the work model. This test is the mechanical check the COORD rubric
// cannot run against a repository, because the transcripts the banners appear in
// are not tracked.

const skillRoot = resolve(import.meta.dir, '..')
const backpackRoot = resolve(skillRoot, '..', '..', '..')
const references = resolve(skillRoot, 'references')
/** The standard's reference files, core first, so an assertion holds wherever its rule lands. */
const standardFiles = readdirSync(references)
  .filter((name) => /^(?:standards?|migration)-.*\.md$/.test(name))
  .sort(
    (a, b) => Number(b === 'standard-coordination.md') - Number(a === 'standard-coordination.md') || a.localeCompare(b)
  )
const readReference = (name: string): string => readFileSync(resolve(references, name), 'utf8')
const core = readReference('standard-coordination.md')
/** Joins the reference files so a fenced block never runs on from one file into the next. */
const FILE_BREAK = '\n<!-- ki-coordination:file -->\n'
const standard = standardFiles.map(readReference).join(FILE_BREAK)
const outputStyle = readFileSync(resolve(backpackRoot, 'output-styles', 'ki-coordinator.md'), 'utf8')
const hook = readFileSync(resolve(backpackRoot, 'hooks', 'coordinator-reminder', 'coordinator-reminder.sh'), 'utf8')

/**
 * The package's entry file in the Cairn store, the one link a report heading carries: never a repository, README or
 * theme page. The whole heading, the package's name, links to it.
 */
const PACKAGE_INDEX = '/Users/krisbrown/kis/cairn/ki-cairn-store/work/ki/ki.ways-of-working/_index.md'
/** The report heading opening a Summary, as the standard and the output style draw it. */
const HEADING_EXAMPLE = [
  `# [KI › ways-of-working](${PACKAGE_INDEX})`,
  '',
  '**Summary at 23:52 BST · last mark 22:34 BST**',
  '',
  '---',
  '',
  '## Summary'
].join('\n')
/**
 * The `#` heading: the package's name, its territory then the rest of its id joined by ` › `,
 * linked whole to its `_index.md` by absolute path or `<store>`, and for a run report ` › <run name>` after the link.
 */
const HEADING_LINE = /^# \[[^\]›]+(?: › [^\]›]+)+\]\((?:\/|<store>\/)[^)]+\/_index\.md\)( › [a-z0-9-]+)?$/
/** A glyph state: a settled holder's glyph alone, or an arrow in a handoff state, with an optional reason; never a target in brackets. */
const GLYPH_STATE = `(?:🤖 With worker|👤 With supervisor|🤖 → 👤 Handoff to supervisor(?: · blocked)?|👤 → 🤖 Handoff to worker|→ 🎯 Handoff to [^·*]+|⏸️ On hold(?: · paused until [^·*]+)?|💤 Snoozing \\(on hold\\)|🏁 Finished)`
/** A friendly time: the local time and zone, naming the day where it is not today. */
const FRIENDLY_TIME = String.raw`(?:yesterday |[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2} )?\d{2}:\d{2} [A-Z]{3,4}`
/**
 * The form line: the reply structure, the local time and the last mark, bold, in friendly times and
 * with no state; a hold's Stop names the hold's own mark.
 */
const FORM_LINE = new RegExp(
  String.raw`^\*\*(?:(?:Summary|Status|Bootstrap|Run report|Stop) at ${FRIENDLY_TIME} · last mark|Stop at ${FRIENDLY_TIME} · mark) ${FRIENDLY_TIME}\*\*$`,
  'u'
)
/** The banner heading: `### <glyph state> · at <time>`, or Finished's close line. */
const BANNER_HEADING = new RegExp(
  String.raw`^### (?:${GLYPH_STATE} · at \d{2}:\d{2} [A-Z]{3,4}|🏁 Finished · .+ closed at \d{2}:\d{2} [A-Z]{3,4})$`,
  'u'
)
/** A glyph without its variation selector, so `🅿️` and `🅿` read alike. */
const bare = (glyph: string): string => glyph.replace(/\uFE0F/gu, '')
/** The backticked glyphs of a Markdown table's first cell. */
const cellGlyphs = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/gu)].map((match) => bare(match[1] ?? ''))
/** The rows of the first Markdown table after `marker` in `text`, each as its trimmed cells. */
const tableAfter = (text: string, marker: string): string[][] => {
  const lines = (text.split(marker)[1] ?? '').split('\n')
  const start = lines.findIndex((line) => line.startsWith('| '))
  const end = lines.findIndex((line, at) => at > start && !line.startsWith('|'))
  return lines.slice(start + 2, end).map((line) =>
    line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim())
  )
}
/**
 * The one table of glyphs, holding every glyph used. Read from the core, so the test holds no copy of it.
 */
const GLYPH_ROWS = tableAfter(core, '**One table of glyphs.**')
/** Every agreed glyph, retired ones included: a provisional glyph clashes with none of them. */
const AGREED = new Set(GLYPH_ROWS.flatMap(([glyph = '']) => cellGlyphs(glyph)))
/** The agreed glyphs that open a banner item, F6 in the table's Where it appears. */
const ITEM_GLYPHS = new Set(
  GLYPH_ROWS.filter(([, , where = '']) => /\bF6\b/.test(where)).flatMap(([glyph = '']) => cellGlyphs(glyph))
)
/**
 * The role glyphs, which the table links to `ki-work-package`'s role catalogue rather than copying, read from its Glyph
 * column by the header, since the catalogue has a Rank column.
 */
const ROLE_GLYPHS = ((): Set<string> => {
  const roles = readFileSync(resolve(skillRoot, '..', 'ki-work-package', 'references', 'standard-roles.md'), 'utf8')
  const header =
    (roles.split('### 4.3 Role catalogue')[1] ?? '').split('\n').find((line) => line.startsWith('| ')) ?? ''
  const column = header
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim())
    .indexOf('Glyph')
  return new Set(tableAfter(roles, '### 4.3 Role catalogue').map((row) => bare(row[column] ?? '')))
})()
/** The bracketed state words agreed glyphs replaced, so never written in brackets. */
const RETIRED_WORDS = new Set(
  'running queued with-you stuck blocked parked release finished window scheduled stranded branch stash'
    .split(' ')
    .map((word) => word.replace('-', ' '))
)
/**
 * The form of a banner item, `- <glyph> <what>`: an agreed item glyph alone; a provisional glyph, clashing with no agreed or role glyph, followed by its bracketed state word; or the
 * bracketed state word alone, never one an agreed glyph already names. An agreed glyph with brackets has no form. The live
 * items name a holder and end `· at <time>`; housekeeping lives in the report body.
 */
const itemForm = (line: string): 'agreed' | 'provisional' | 'bracketed' | undefined => {
  const match = /^- (?:([^\s!-~]+) )?(?:\[([a-z][a-z -]*)\] )?(?!\[)\S.*$/u.exec(line)
  if (!match) return undefined
  const [, glyph, word] = match
  if (glyph === undefined) return word === undefined || RETIRED_WORDS.has(word) ? undefined : 'bracketed'
  const known = AGREED.has(bare(glyph)) || ROLE_GLYPHS.has(bare(glyph))
  if (word === undefined) return ITEM_GLYPHS.has(bare(glyph)) ? 'agreed' : undefined
  return known ? undefined : 'provisional'
}
/** The items moved out of the banner and into the report body. */
const BODY_ITEM = /^- \[(handoff|committed|uncommitted|recovered|unlogged|behind)\]/
/** A holder: the owner, a run, a repository, an actor's roster name, or a seat's actor id or `worker` where it has none. */
const HOLDER = String.raw`(?:run\/[\w-]+|repo\/[\w-]+|\p{Lu}[\p{L}-]*|[a-z][a-z0-9-]*)`
/**
 * A live item naming its holder: a robot's or the owner's reads `do` with the time it took its place or `defer` with its
 * release, `until <date>` or `after <change title> (<n>)`; a pile's rest line counts the items past its three with their
 * holders; a stuck or blocked item keeps `· at <time>`.
 */
const HOLDER_ITEM = new RegExp(
  String.raw`^- (?:(?:🤖|👤) \d+ more in the change documents(?: · ${HOLDER}(?:, ${HOLDER})*)?|(?:🤖|👤) do · [^·]+ · ${HOLDER} · at \d{2}:\d{2}|(?:🤖|👤) defer · [^·]+ · ${HOLDER} · (?:until \d{1,2} \p{Lu}\p{Ll}+(?: \d{2}:\d{2})?|after .+ \(\d+\)(?: step \d+)?)|⛔ [^·]+ · ${HOLDER} · at \d{2}:\d{2})$`,
  'u'
)
const PROJECT_THREAD_LINE = '⚒️ 🔑 ki.ways-of-working'
const TERRITORY_THREAD_LINE = '🧵 ki.sop.main'
/**
 * The thread line: `<role glyph> 🔑 <work-id>`, or `🧵 <work-id>` for a session with no role yet and for every run
 * report; and `<role glyph> <package>@<role>` for a seat working in a package without its keys, the package a
 * sub-package's `<parent id>+<slug>` where the seat works one.
 */
const SEAT_FORM = String.raw`[^\s!-~]+ 🔑 [a-z0-9-]+(?:\.[a-z0-9-]+){0,2}|[^\s!-~]+ [a-z0-9-]+(?:\.[a-z0-9-]+){1,3}(?:\+[a-z0-9-]+)?@[a-z]+(?:-[a-z]+)*`
/**
 * A seat whose actor is named puts the actor's roster `ki-name` first and the
 * seat's form in brackets, as `Kitteth (🪨 🔑 cairn.summit)`; `🧵 <work-id>` never takes a name.
 */
const THREAD_LINE = new RegExp(
  String.raw`^(?:🧵 [a-z0-9-]+(?:\.[a-z0-9-]+){0,2}|${SEAT_FORM}|[A-Za-z][A-Za-z0-9.-]*(?: [A-Za-z][A-Za-z0-9.-]*)* \((?:${SEAT_FORM})\))$`,
  'u'
)
/** The heading-for line: what the worker is doing, an arrow and the hold or handoff it is heading for. */
const HEADING_FOR_LINE =
  /^↪️ (?:draining → (?:⏸️ On hold|💤 Snoozing \(on hold\))|(?:draining|finishing) → 👤 Handoff to supervisor|finishing → 🎯 Handoff to [^·*]+)$/u
/** The counts line of a live state: each actor's do and defer, then blocked and parked, zeros written, and the records awaiting acceptance only from 1. */
const COUNTS_LINE =
  /^🤖 \d+ do · \d+ defer · 👤 \d+ do · \d+ defer · ⛔ \d+ blocked · 🅿️ \d+ parked(?: · 📥 [1-9]\d* to accept)?$/u
/** A meeting's id in the meeting line: its folder's name. */
const MEETING_ID = '[a-z0-9-]+(?:\\.[a-z0-9-]+)*'
/** A participant in the meeting line: its roster name, or its seat's id where it has none. */
const PARTICIPANT = '(?:\\p{Lu}[\\p{L}-]*(?: \\p{Lu}[\\p{L}-]*)*|[a-z0-9-]+(?:\\.[a-z0-9-]+)*@[a-z-]+)'
/** One meeting in the meeting line, with who the session works with there where it has company. */
const ONE_MEETING = `${MEETING_ID}(?: · with ${PARTICIPANT}(?:, ${PARTICIPANT})*)?`
/** The meeting line: each meeting the session is in, with its own list, joined by `, `. */
const MEETING_LINE = new RegExp(`^🤝 in ${ONE_MEETING}(?:, ${ONE_MEETING})*$`, 'u')
/** The reading line: where the owner reads while it is not the session's rig, from the Cairn store's `roster/reading.md`. */
const READING_LINE = /^📍 reading on (?:phone|sol|terra)$/u
/** The listening line naming meetings, before the meeting line replaced it, read only in past reports. */
const LISTEN_MEETING_LINE = /^👂 in [a-z0-9-]+(?:\.[a-z0-9-]+)*(?:, [a-z0-9-]+(?:\.[a-z0-9-]+)*)*$/u
/** The listening line while the inbox watcher was armed, before the listening line named meetings, read only in past reports. */
const LISTEN_LINE = /^👂 listening$/u
/** The listening line an earlier report form gave a hold waiting for a message, later replaced with plain listening. */
const LISTEN_HOLD_LINE = '👂 listening · a message releases the hold'
/** The listening line otherwise, its earlier default, read only in past reports. */
const LISTEN_OFF_LINE = /^🔇 not listening$/u
/** The roadmap line, in a Full reply's footer, reading none where the repository has no roadmap. */
const ROADMAP_LINE =
  /^🗺️ roadmap · (?:none|(?:1 record|(?!1 )\d+ records) · \d+ open · \d+ done awaiting prune · (?:1 idea|(?!1 )\d+ ideas))$/u
/** The package line, beside the roadmap line in a Full reply's footer. */
const PACKAGE_LINE = /^📦 package · changes \d+ · open \d+ · held \d+ · meetings \d+$/u
/** The sync line, removed from every banner, read only in past reports. */
const SYNC_LINE = /^🔄 (?:not )?syncing for [a-z0-9<>-]+$/u
/** The standard less its Generated surfaces sources, whose text is checked through what they render. */
const withoutSources = (text: string): string =>
  text.replace(/<!-- ki-coordination:source [\w-]+ -->\n\n(`{3,})[a-z]*\n[\s\S]*?\n\1\n/g, '')

/** Every fenced `markdown` block in a document, as lines. */
const markdownBlocks = (text: string): string[][] =>
  text.split(FILE_BREAK).flatMap((file) =>
    withoutSources(file)
      .split('```markdown\n')
      .slice(1)
      .map((block) => block.split('\n```')[0]?.split('\n') ?? [])
  )

/** The blocks that open with a `#` report heading. */
const headings = (text: string): string[][] =>
  markdownBlocks(text).filter((lines) => lines.some((line) => line.startsWith('# ')))

/** The blocks that open with a `###` glyph banner heading. */
const banners = (text: string): string[][] =>
  markdownBlocks(text).filter((lines) => BANNER_HEADING.test(lines[0] ?? ''))

/** A report heading: the `#` heading, a blank line, the form line, a blank line, one rule, a blank line, then the first section. */
const expectReportHeading = (lines: string[] | undefined): void => {
  expect(lines).toBeDefined()
  if (!lines) return
  expect(lines[0]).toMatch(HEADING_LINE)
  expect(lines[1]).toBe('')
  expect(lines[2]).toMatch(FORM_LINE)
  expect(lines[3]).toBe('')
  expect(lines[4]).toBe('---')
  expect(lines[5]).toBe('')
  expect(lines[6]).toMatch(/^## (Done|Summary)$/)
  expect(lines.slice(7).filter((line) => line !== '')).toEqual([])
}

/**
 * A banner, top to bottom: the heading, a blank line, a counts line where live, a blank line, then in a Full reply's
 * footer the roadmap line and the package line, each followed by a blank line, the items, then each closing line after a
 * blank line: the heading-for line where one stands, the meeting line while the session is in a meeting and never at
 * Finished, the reading line while the owner reads anywhere but the session's rig, and the thread line last.
 */
const expectBanner = (lines: string[]): void => {
  expect(lines[0]).toMatch(BANNER_HEADING)
  expect(lines[1]).toBe('')
  const finished = lines[0]?.startsWith('### 🏁') ?? false
  expect(lines.at(-1)).toMatch(THREAD_LINE)
  expect(lines.filter((line) => THREAD_LINE.test(line))).toHaveLength(1)
  let end = lines.length - 1
  const closing: string[] = []
  while (end > 1 && lines[end - 1] === '' && !lines[end - 2]?.startsWith('- ')) {
    closing.unshift(lines[end - 2] ?? '')
    end -= 2
  }
  expect(lines[end - 1]).toBe('')
  let at = 0
  if (HEADING_FOR_LINE.test(closing[at] ?? '')) at += 1
  const listening = MEETING_LINE.test(closing[at] ?? '')
  if (listening) at += 1
  if (READING_LINE.test(closing[at] ?? '')) at += 1
  expect(at).toBe(closing.length)
  if (finished) expect(listening).toBe(false)
  let first = 2
  if (!finished) {
    const hold = /^### (?:⏸️|💤)/u.test(lines[0] ?? '')
    expect(lines[2]).toMatch(hold ? /^(?:⏸️|💤) [a-z ]+ · 🅿️ \d+ quer(?:y|ies) parked$/u : COUNTS_LINE)
    expect(lines[3]).toBe('')
    first = 4
    if (ROADMAP_LINE.test(lines[first] ?? '')) {
      expect(lines[first + 1]).toBe('')
      expect(lines[first + 2]).toMatch(PACKAGE_LINE)
      first += 2
    }
    if (PACKAGE_LINE.test(lines[first] ?? '')) {
      expect(lines[first + 1]).toBe('')
      first += 2
    }
  }
  const items = lines.slice(first, end - 1)
  expect(items.length).toBeGreaterThan(0)
  for (const item of items) expect([item, itemForm(item)]).toEqual([item, 'agreed'])
  for (const item of items.filter((line) => /^- (?:🤖|👤|⛔) /u.test(line))) expect(item).toMatch(HOLDER_ITEM)
  for (const item of items) expect(item).not.toMatch(/decision \d|#\d/)
}

// Glyphs rather than square brackets, never both: each holder line opens with its state's glyph alone.
test('each holder line opens with its state glyph alone, never a bracketed state word', () => {
  for (const line of [
    '- 👤 do · Ten decisions from the window · owner · at 07:47',
    '- 👤 defer · CAPITAL-INOUT · owner · after Repository shapes (11)',
    '- 🤖 do · work-model · run/work-model · at 23:20',
    '- 🤖 defer · RIG-RELEASE-GOV · Ferris · until 4 December',
    '- 🤖 15 more in the change documents · Kitteth',
    '- 👤 7 more in the change documents · owner',
    '- ⛔ work-model stuck · run/work-model · at 23:20',
    '- 🅿️ 2 queries in the change documents',
    '- ⏸️ after the backpack migration lands, or `resume`',
    '- 💤 a message arrives, or `resume`',
    '- 🏁 14 work items accepted',
    '- 🧹 stranded run/work-model · ki.ways-of-working',
    '- 🪟 until 08:00 GMT · stop the wake'
  ])
    expect([line, itemForm(line)]).toEqual([line, 'agreed'])
  for (const line of [
    '- [with you] WORK-HOME · owner · at 22:58',
    '- 👤 [with you] WORK-HOME · owner · at 22:58',
    '- [parked] 1',
    '- [release] a message arrives, or `resume`'
  ])
    expect([line, itemForm(line)]).toEqual([line, undefined])
  for (const text of [standard]) {
    expect(text).not.toMatch(
      /`(?:- )?\[(?:running|queued|with you|stuck|blocked|parked|release|finished|scheduled|window|state)\]/
    )
    for (const lines of banners(text)) expect(lines.some((line) => line.startsWith('- ['))).toBe(false)
  }
  expect(standard).toContain('`- <glyph> <what> · <holder> · at <time>`')
})

// One table holds every glyph used: every glyph the standard and the output style write is in
// the core's one table, or is a role glyph the table links to the role catalogue.
test('one table holds every glyph the coordination surfaces use', () => {
  expect(GLYPH_ROWS.length).toBeGreaterThan(20)
  for (const row of GLYPH_ROWS) expect([row.join(' | '), row.length]).toEqual([row.join(' | '), 3])
  expect([...ITEM_GLYPHS].sort()).toEqual(['🤖', '👤', '⛔', '🅿️', '⏸️', '💤', '🪟', '⏰', '🏁', '🧹'].map(bare).sort())
  for (const glyph of ['→', '↪️', '🎯', '📥', '🗺️', '📦', '🤝', '🧵', '🔑', '🌐'].map(bare))
    expect(AGREED).toContain(glyph)
  expect(ROLE_GLYPHS.size).toBeGreaterThan(10)
  expect(
    GLYPH_ROWS.some(([glyph = '', , where = '']) => glyph === 'Role glyph' && where.includes('#43-role-catalogue'))
  ).toBe(true)
  for (const glyph of ROLE_GLYPHS) expect([glyph, AGREED.has(glyph)]).toEqual([glyph, false])
  const used = new Set(
    [standard, outputStyle].flatMap((text) =>
      [...text.matchAll(/(?:\p{Extended_Pictographic}\uFE0F?|→)(?! \[)/gu)].map(([glyph]) => bare(glyph))
    )
  )
  for (const glyph of used) expect([glyph, AGREED.has(glyph) || ROLE_GLYPHS.has(glyph)]).toEqual([glyph, true])
  for (const name of ['standard-unattended.md', 'standard-territory.md', 'standard-report-forms.md'])
    expect(readReference(name)).toContain('[table of glyphs](standard-coordination.md#46-banner)')
  expect(core).toContain('so it is the one place to look')
})

// A glyph wherever one serves, otherwise square brackets; a glyph the session chooses that is not yet recognised shows
// with its value in brackets.
test('an item takes an agreed glyph alone, a provisional glyph with its word in brackets, or the bracketed word alone', () => {
  expect(itemForm('- 🤖 work-model · run/work-model · at 23:20')).toBe('agreed')
  expect(itemForm('- 🌀 [rebasing] ki-agent-backpack · run/rebase · at 09:58')).toBe('provisional')
  expect(itemForm('- [rebasing] ki-agent-backpack · run/rebase · at 09:58')).toBe('bracketed')
  for (const line of [
    '- 🤖 [running] work-model · run/work-model · at 23:20',
    '- 🅿️ [rebasing] ki-agent-backpack · run/rebase · at 09:58',
    '- 🗺️ [rebasing] ki-agent-backpack · run/rebase · at 09:58',
    '- 🔇 [rebasing] ki-agent-backpack · run/rebase · at 09:58',
    '- 📐 [rebasing] ki-agent-backpack · run/rebase · at 09:58',
    '- 🌀 rebasing ki-agent-backpack · run/rebase · at 09:58',
    '- 🗺️ ki-agent-backpack · run/rebase · at 09:58',
    '- [running] work-model · run/work-model · at 23:20',
    '- 🌀 [rebasing] [rebasing] ki-agent-backpack · run/rebase · at 09:58'
  ])
    expect([line, itemForm(line)]).toEqual([line, undefined])
  for (const text of [core]) {
    expect(text).toContain('`- 🌀 [rebasing] <what> · <holder> · at <time>`')
    expect(text).toContain('`- [rebasing] <what> · <holder> · at <time>`')
  }
  expect(core).toContain('An agreed glyph is never paired with brackets.')
  expect(core).toContain('until the owner agrees it into the table')
  expect(readFileSync(resolve(skillRoot, 'SKILL.md'), 'utf8')).toContain(
    'List the provisional glyphs and bracketed state words seen in reports since the last refresh'
  )
})

test('the standard carries the report heading linking only the package, the form line and one rule', () => {
  const found = headings(standard)
  expect(found).toHaveLength(3)
  const [summary, territory, runReport] = found
  expect(summary?.join('\n')).toBe(HEADING_EXAMPLE)
  expectReportHeading(summary)
  expect(territory?.[0]).toBe('# [<Territory> › summit](<store>/work/<territory>/<territory>.summit/_index.md)')
  expect(territory?.[2]).toBe('**Bootstrap at 09:13 BST · last mark yesterday 18:05 BST**')
  expect(territory?.[6]).toBe('## Done')
  expectReportHeading(territory)
  expect(runReport?.[0]).toBe(`# [KI › ways-of-working](${PACKAGE_INDEX}) › migrate-phase1`)
  expect(runReport?.[2]).toBe('**Run report at 20:40 BST · last mark 14:54 BST**')
  expectReportHeading(runReport)
})

test('the form line names the reply structure, the local time and the last mark, in friendly times and with no state', () => {
  for (const structure of ['Summary', 'Status', 'Bootstrap', 'Run report', 'Stop'])
    expect(`**${structure} at 19:13 BST · last mark 14:54 BST**`).toMatch(FORM_LINE)
  expect('**Bootstrap at 09:13 BST · last mark yesterday 18:05 BST**').toMatch(FORM_LINE)
  expect('**Summary at 09:13 GMT · last mark Thu 5 Nov 09:12 GMT**').toMatch(FORM_LINE)
  expect('**Stop at 15:02 BST · mark 14:58 BST**').toMatch(FORM_LINE)
  expect('**Summary at 15:02 BST · mark 14:58 BST**').not.toMatch(FORM_LINE)
  expect('**🤖 With worker · Summary at 19:13 BST · last mark 14:54 BST**').not.toMatch(FORM_LINE)
  expect('**🤖 With worker · Summary at 19:13 BST · since 14:54 BST**').not.toMatch(FORM_LINE)
  expect('**⏸️ On hold · Hold report at 15:02 BST · mark 14:58 BST**').not.toMatch(FORM_LINE)
  for (const retired of ['Recap', 'Full summary', 'Re-bootstrap', 'Finish report', 'Position', 'Update'])
    expect(`**${retired} at 09:05 GMT · last mark 08:54 GMT**`).not.toMatch(FORM_LINE)
  expect('**Summary at 2026-10-14T17:03:02Z · last mark 14:54 BST**').not.toMatch(FORM_LINE)
  expect('# [Cairn › summit](/s/work/cairn/cairn.summit/_index.md)').toMatch(HEADING_LINE)
  expect('# [Personal › rig › sol](/s/work/personal/personal.rig.sol/_index.md)').toMatch(HEADING_LINE)
  expect('# [KI › ways-of-working › x](/a/b.md)').not.toMatch(HEADING_LINE)
  expect('# [Inbox](/s/work/personal/personal.inbox/_index.md)').not.toMatch(HEADING_LINE)
  expect('# Model › [Ways of working](/s/work/ki/ki.ways-of-working/_index.md)').not.toMatch(HEADING_LINE)
  expect('# [Cairn](/s/work/cairn/cairn.summit/_index.md) › State of play').not.toMatch(HEADING_LINE)
  expect('# [ki-agent-backpack](/Users/krisbrown/kis/ki/ki-agent-backpack)').not.toMatch(HEADING_LINE)
  expect('# [KI › tools](/a/README.md)').not.toMatch(HEADING_LINE)
})

test('the glyph banner shows a settled holder alone and an arrow only in a handoff state', () => {
  for (const settled of ['🤖 With worker', '👤 With supervisor', '💤 Snoozing (on hold)'])
    expect(`### ${settled} · at 07:40 BST`).toMatch(BANNER_HEADING)
  for (const handoff of ['🤖 → 👤 Handoff to supervisor', '👤 → 🤖 Handoff to worker', '→ 🎯 Handoff to run/obs-push'])
    expect(`### ${handoff} · at 07:55 BST`).toMatch(BANNER_HEADING)
  expect('### 👤 → 👤 With supervisor · at 07:40 BST').not.toMatch(BANNER_HEADING)
  expect('### 🤖 Handoff to supervisor · at 07:40 BST').not.toMatch(BANNER_HEADING)
  expect('### 🏁 Finished · Ways of working closed at 18:00 BST').toMatch(BANNER_HEADING)
})

// While work is With worker but deliberately moving towards a hold or a handoff, the banner says so, in a line of its
// own below the list, since the heading says who holds the work. The line is not a state or a move, so the counts and items keep their shape and the target is never a count or an item.
test('With worker names the hold or handoff it is heading for in its own line below the list, never in brackets', () => {
  const targets = [
    'draining → ⏸️ On hold',
    'draining → 👤 Handoff to supervisor',
    'finishing → 👤 Handoff to supervisor',
    'finishing → 🎯 Handoff to <target>'
  ]
  for (const target of targets) {
    expect(`↪️ ${target}`).toMatch(HEADING_FOR_LINE)
    expect(`### 🤖 With worker (${target}) · at 13:05 GMT`).not.toMatch(BANNER_HEADING)
    for (const text of [standard]) expect(text).toContain(`\`↪️ ${target}\``)
  }
  expect('↪️ draining').not.toMatch(HEADING_FOR_LINE)
  expect('↪️ finishing → ⏸️ On hold').not.toMatch(HEADING_FOR_LINE)
  expect('(draining → ⏸️ On hold)').not.toMatch(HEADING_FOR_LINE)
  const draining = banners(standard).find((lines) => lines.some((line) => HEADING_FOR_LINE.test(line)))
  expect(draining?.[0]).toBe('### 🤖 With worker · at 23:41 BST')
  expect(draining?.[2]).toBe('🤖 2 do · 0 defer · 👤 1 do · 0 defer · ⛔ 0 blocked · 🅿️ 0 parked')
  expect(draining?.slice(-5)).toEqual([
    '- 👤 do · WORK-HOME · owner · at 22:58',
    '',
    '↪️ draining → ⏸️ On hold',
    '',
    PROJECT_THREAD_LINE
  ])
  expect(standard).toContain('**Heading for a hold or a handoff.**')
  for (const text of [standard]) {
    expect(text).toContain('the target is never a count or an item')
    expect(text).toContain('runs still finishing are listed as `🤖 do` items and never counted')
  }
})

// The meeting line names each meeting the session is in, with who it works with there, under a meeting glyph, and is
// left off in none; nothing says a session is not listening, and the inbox watcher keeps its status fields and has no
// line. The sync line is gone from the banner entirely, as Cairn keeps machines in sync.
test('the meeting line names the meetings the session is in and who it works with there, is left off in none, and there is no sync line', () => {
  expect('🤝 in cairn.wayfinder.designs · with Quire, Limner').toMatch(MEETING_LINE)
  expect('🤝 in cairn.summit.voice · with Kitteth, cairn.wayfinder.designs · with Quire, Limner').toMatch(MEETING_LINE)
  expect('🤝 in cairn.wayfinder.designs · with Hob Sol, ki.cairn@information-architect').toMatch(MEETING_LINE)
  expect('🤝 in cairn.summit.voice').toMatch(MEETING_LINE)
  expect('👂 in cairn.wayfinder.designs').toMatch(LISTEN_MEETING_LINE)
  for (const line of [
    '👂 listening',
    '🔇 not listening',
    '👂 in cairn.wayfinder.designs',
    '🤝 in',
    '🤝 not in a meeting',
    '🤝 in cairn.wayfinder.designs · with',
    '🤝 in cairn.wayfinder.designs · Quire, Limner',
    '🤝 in cairn.summit.voice,cairn.wayfinder.designs',
    '🧵 ki.sop.main'
  ])
    expect(line).not.toMatch(MEETING_LINE)
  const banner = (closing: string[]): string[] => [
    '### 🤖 With worker · at 09:00 GMT',
    '',
    '🤖 1 do · 0 defer · 👤 0 do · 0 defer · ⛔ 0 blocked · 🅿️ 0 parked',
    '',
    '- 🤖 do · host pass · run/host-pass · at 08:58',
    '',
    ...closing.flatMap((line) => [line, '']),
    '🧵 personal.reg.rig-sol'
  ]
  expectBanner(banner([]))
  expectBanner(banner(['↪️ draining → ⏸️ On hold']))
  expectBanner(banner(['🤝 in cairn.summit.voice · with Kitteth']))
  expectBanner(banner(['📍 reading on phone']))
  expectBanner(banner(['↪️ draining → ⏸️ On hold', '🤝 in cairn.summit.voice · with Kitteth', '📍 reading on terra']))
  expectBanner(
    banner([
      '↪️ draining → ⏸️ On hold',
      '🤝 in cairn.summit.voice · with Kitteth, cairn.wayfinder.designs · with Quire, Limner'
    ])
  )
  for (const closing of [
    ['👂 listening'],
    ['🔇 not listening'],
    ['👂 in cairn.summit.voice'],
    ['🤝 in cairn.summit.voice · with Kitteth', '🔄 syncing for sol'],
    ['📍 reading on phone', '🤝 in cairn.summit.voice · with Kitteth'],
    ['📍 reading on rig']
  ])
    expect(() => expectBanner(banner(closing))).toThrow()
  expect(() =>
    expectBanner([
      '### 🏁 Finished · Demo closed at 18:00 GMT',
      '',
      '- 🏁 3 work items accepted',
      '',
      '🤝 in cairn.summit.voice · with Kitteth',
      '',
      '🧵 ki.prj.demo'
    ])
  ).toThrow()
  for (const lines of banners(standard)) {
    expect(lines.some((line) => SYNC_LINE.test(line))).toBe(false)
    expect(
      lines.some((line) => LISTEN_LINE.test(line) || LISTEN_OFF_LINE.test(line) || LISTEN_MEETING_LINE.test(line))
    ).toBe(false)
  }
  const [withWorker, handoff, draining, hold, snoozing] = banners(standard)
  expect(handoff?.at(-3)).toBe('🤝 in cairn.wayfinder.designs · with Quire, Limner')
  for (const lines of [withWorker, draining, hold, snoozing])
    expect(lines?.some((line) => line.startsWith('🤝') || line.startsWith('👂'))).toBe(false)
  expect(standard).toContain('**Mode lines.**')
  expect(standard).toContain('- **Inbox watch:**')
  for (const text of [standard]) {
    expect(text).toContain('`🤝 in <meeting> · with <names>`')
    expect(text).toContain('as in `🤝 in cairn.wayfinder.designs · with Quire, Limner`')
    expect(text).toContain('nothing shows in its place')
    expect(text).toContain('a sitting under way')
    expect(withoutSources(text)).not.toMatch(/^🔄 /mu)
    for (const field of ['listening-enabled', 'listening-status', 'syncing-enabled', 'syncing-status'])
      expect(text).toContain(field)
    expect(text).not.toContain('draining, so not listening')
    expect(text).not.toContain('not the sync thread for <host>')
    expect(text).toContain('the inbox watcher')
  }
  expect(outputStyle).not.toContain('`👂 listening`')
  expect(outputStyle).not.toContain('`👂 in <meeting>`')
  expect(outputStyle).not.toContain('`🔇 not listening`')
  expect(standard).toContain(
    'closes with one plain Markdown line, after a blank line following its reading line or meeting line, or its list or heading-for line where it has neither'
  )
})

// While the owner reads anywhere but the session's rig, every banner carries the reading line, the last mode line above
// the thread line, and every one-line footer carries it between the glyph state and the thread line; at the default
// nothing shows. The field it reads lapses to the rig after 12 hours unless its until-time holds it.
test("the reading line shows where the owner reads, only while it is not the session's rig", () => {
  expect(standard).toContain("| `📍` | Where the owner is reading, while it is not the session's rig |")
  expect(standard).toContain('**Where the owner is reading.**')
  expect(standard).toContain('`👤 With supervisor · 📍 reading on phone · Wayland (⚒️ 🔑 ki.cairn)`')
  for (const text of [standard]) {
    expect(text).toContain('`📍 reading on <where>`')
    expect(text).toContain('`roster/reading.md`')
    expect(text).toContain('`ki-reading-until`')
    expect(text).toContain('12 hours')
  }
  expect(standard).toContain("A run report's banner carries no mode lines and no heading-for line")
})

// Any coordinating thread may listen, but only when expressly asked. Listening is opt-in, recorded in its change document's Steps; the Rig host sync threads listen
// by their role; "stop listening" ends it; the heartbeat while runs go is separate.
test('a thread listens only when the owner asks it to, and a Rig host sync thread by its role', () => {
  expect(standard).toContain('heartbeat while runs go is separate and stays, listening or not')
  for (const text of [standard]) {
    expect(text).toContain('"listen for messages" or "keep listening"')
    expect(text).toContain('"stop the wake" or "stop listening"')
    expect(text).toContain('Rig host sync thread')
  }
  for (const text of [standard]) expect(text).not.toContain('no listening line at all')
  expect(standard).not.toContain('keep one inbox watcher armed whenever')
})

// A resync does not finish until it is clean. A thread may hold listening and host sync, each switched on only by express word or an agreed
// role; host sync repeats each pass until clean and level, stays quiet on quiet passes and implies listening.
test('a session may hold listening and host sync, and the banner shows only the meeting line', () => {
  expect(standard).toContain('### 4.2 Session capabilities')
  expect(standard).toContain('[Session capabilities](standard-listening.md#42-session-capabilities)')
  expect(standard).toContain('Host sync implies listening.')
  for (const text of [standard]) {
    expect(text).toContain('until the Mac and GitHub are clean and level')
    expect(text).not.toContain('`🔄 syncing for sol`')
  }
})

// Unattended mode keeps the chat session alive, and so keeps awake the machine leading that chat session.
test('an unattended window keeps its session and machine awake and says so at entry, on top of normal coordination', () => {
  expect(standard).toContain('- **Awake:**')
  expect(standard).toContain('says how the session and its machine are kept awake')
  for (const text of [standard]) {
    expect(text).toContain('`caffeinate -dims -w <session pid>`')
    expect(text).toMatch(/mode on top of normal coordination/)
  }
})

test('the standard carries the With worker, handoff, draining, On hold, Snoozing and Finished banners, in that order', () => {
  const found = banners(standard)
  expect(found.map((lines) => lines[0]?.split(' · ')[0])).toEqual([
    '### 🤖 With worker',
    '### 🤖 → 👤 Handoff to supervisor',
    '### 🤖 With worker',
    '### ⏸️ On hold',
    '### 💤 Snoozing (on hold)',
    '### 🏁 Finished'
  ])
  for (const lines of found) expectBanner(lines)
  const [withWorker, handoff, , hold] = found
  expect(withWorker?.[2]).toBe('🤖 7 do · 1 defer · 👤 1 do · 1 defer · ⛔ 1 blocked · 🅿️ 0 parked')
  expect(withWorker).toContain('- 🤖 do · work-model · run/work-model · at 23:20')
  expect(withWorker).toContain('- 🤖 4 more in the change documents · Kitteth')
  expect(withWorker).toContain('- 👤 defer · WORK-ROUTES · owner · after Work model (20)')
  expect(handoff).toContain('- 🅿️ 1')
  expect(found.flat().some((line) => BODY_ITEM.test(line))).toBe(false)
  expect(handoff?.some((line) => line.startsWith('- 🤖'))).toBe(false)
  expect(hold?.[0]).toBe('### ⏸️ On hold · paused until the backpack migration lands · at 00:10 BST')
  expect(hold).toContain('- ⏸️ after the backpack migration lands, or `resume`')
  expect(hold?.[2]).toBe('⏸️ drained · 🅿️ 9 queries parked')
  expect(hold?.filter((line) => line.startsWith('- ')).every((line) => /^- (?:🅿️|⏸️) /u.test(line))).toBe(true)
})

test('reports omit routine push state, and an On hold banner lists nothing waiting', () => {
  for (const text of [standard]) {
    expect(text).not.toContain('who decides the push')
    expect(text).not.toContain('- [on hold] committed')
    expect(text).not.toContain('- ⏸️ committed and pushed')
    expect(text).toContain('`⏸️ drained · 🅿️ <n> queries parked`')
    expect(text).toContain("Items: only `🅿️` parked and the release under the hold's own glyph")
    for (const lines of banners(text)) {
      for (const item of lines.filter((line) => line.startsWith('- '))) expect(item).not.toMatch(/push/i)
      if (!lines[0]?.startsWith('### ⏸️')) continue
      expect(lines[2]).not.toContain('with you')
      expect(lines.some((line) => /^- (?:👤|🤖|\[)/u.test(line))).toBe(false)
    }
  }
  expect(standard).toContain('**Push state stays out of reports.**')
  expect(standard).toContain('**A hold lists nothing waiting.**')
  expect(standard).toContain('A Stop keeps nothing about pushes beyond a failure.')
  for (const text of [standard]) {
    expect(text).toContain('own unit could not be published because its push failed')
    expect(text).not.toMatch(/names? the other sessions' stacked commits once|show them only as `\[unpushed\]`/)
  }
})

test('the output style carries the report heading and the With worker banner byte-identical to the standard', () => {
  const styledHeadings = headings(outputStyle)
  expect(styledHeadings).toHaveLength(1)
  expect(styledHeadings[0]?.join('\n')).toBe(HEADING_EXAMPLE)
  const styled = banners(outputStyle)
  expect(styled).toEqual(banners(standard).slice(0, 1))
})

// The output style is a short core loaded on every coordinating turn: it states the hard rules, the reply forms, the
// banner and every rule the footer hook checks, and points by link to the standard's sections for the rest, so it never
// grows back into a copy of the standard. The standard test resolves each of its links.
test('the output style is a short core stating every footer-hook rule and pointing to the standard', () => {
  const words = outputStyle.split(/\s+/).filter(Boolean).length
  expect(words).toBeLessThan(2000)
  for (const rule of [
    '`**Reply HH:MM**`',
    '`### <glyph state> · at <local time>`',
    '`🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked · 🅿️ <n> parked`',
    '`- 🤖 do · <what> · <holder> · at <time>`',
    '`- 👤 defer · <what> · owner · <release>`',
    '`<glyph state> · <thread line>`',
    '`<role glyph> 🔑 <work-id>`',
    '`🧵 <work-id>`',
    '`<Name> (<role glyph> 🔑 <work-id>)`',
    'It opens with its `1 ·` heading',
    '`(high)`, `(medium)` or `(low)`',
    'never `?`',
    'Each tag stands on one line only',
    '`NO_REPLY`',
    'It **holds a reply back** for:',
    'It **warns** on:',
    "retired seat forms, `⭐` or `🔧` beside the role glyph, `<work-id>+<role>` and `🧵` in the role glyph's place",
    "T1 a gap, Kris's message 30 minutes or more after his last while a query is with him, or 120 minutes without a Full reply",
    '`<glyph state> · 📍 reading on <where> · <thread line>`',
    'read `roster/reading.md` at each wake and before each reply',
    'within the repositories its package names, never another session',
    'a `🧹` item naming no holder',
    '[Work between packages](../skills/work/ki-coordination/references/standard-messages.md#43-work-between-packages)'
  ])
    expect([rule, outputStyle.includes(rule)]).toEqual([rule, true])
  const linked = new Set(
    [...outputStyle.matchAll(/\]\(\.\.\/skills\/work\/ki-coordination\/references\/(standard-[a-z-]+\.md)#/g)].map(
      ([, file]) => file
    )
  )
  for (const file of [
    'standard-coordination.md',
    'standard-report-forms.md',
    'standard-reporting.md',
    'standard-queries.md'
  ])
    expect(linked).toContain(file)
})

// The agents suggest that a thread would be better restarted, but only when it is necessary. The restart suggestion is the second named exception to the
// no-paste rule, beside the bootstrap rename line, and both the standard and the output style carry its triggers.
test('the restart suggestion is a named exception with narrow triggers, placed before the banner', () => {
  expect(standard).toContain('**Restart suggestion.**')
  expect(standard).toContain(
    'It is the second named exception to the rule that a report carries no send, resume or paste line'
  )
  for (const text of [standard]) {
    expect(text).toContain('**Restart suggested:**')
    expect(text).toContain('compacted twice or more')
    expect(text).toContain('filled from its `_index.md` under')
    expect(text).toContain('Never for length, age, a change of state, a hold or a model switch alone.')
  }
  expect(standard).not.toContain("hook's stale-method advisory")
  expect(standard).toContain('A Stop, run report or conversational reply never carries it.')
  expect(outputStyle).toContain('a warranted restart suggestion')
})

test('every banner closes with its work identity and never emits a send or resume prompt', () => {
  for (const text of [standard]) {
    for (const lines of banners(text)) expect(lines.at(-1)).toBe(PROJECT_THREAD_LINE)
    expect(text).toContain('`<role glyph> 🔑 <work-id>` for every explicitly coordinating package')
    expect(text).not.toMatch(/^(?:Send|Resume) <label>/m)
    expect(text).not.toContain('To bring this work back and continue it, paste this:')
    expect(text).not.toContain('{{send-line}}')
    expect(text).not.toContain('{{hold-send-line}}')
    expect(text).toContain('**Stop at <local time> · mark <local time>**')
  }
  expect(PROJECT_THREAD_LINE).toMatch(THREAD_LINE)
  expect(TERRITORY_THREAD_LINE).toMatch(THREAD_LINE)
  for (const invalid of [
    '🧵 State of play thread · Ways of working (ki.ways-of-working)',
    '🧵 Coordination thread · KI > SoP (ki)',
    '🧵 Coordination thread · Too many segments (ki.regular.intake.extra)',
    '🧵 Coordination thread · Missing id'
  ])
    expect(invalid).not.toMatch(THREAD_LINE)
  for (const surface of generate(backpackRoot)) {
    expect(surface.content).not.toMatch(/^(?:Send|Resume) <label>/m)
    if (surface.path.includes('ki-delegation/assets/')) {
      expect(surface.content).toContain('🧵 <work-id>')
      expect(surface.content).toContain('using the work you report to')
    }
  }
  expect(standard).toContain('### 4.1 Putting work on hold')
  expect(standard).toContain('### 4.4 Picking work up')
  expect(standard).toContain('### 4.2 Pushing beneath other sessions')
})

// The reply block returns whenever a reply carries a query: one fenced `text` block, its queries grouped by priority
// under numbered headings and each line carrying the recommended option's confidence in brackets.
test('the standard and the output style carry the reply block and retire the block-letter frames', () => {
  for (const text of [standard]) {
    expect(text).toContain('one fenced `text` block')
    expect(text).toContain('`<n> · <what the group is>`')
    expect(text).toContain("`, can run while you're away`")
    expect(text).toContain('`<TAG> a (high)`, `(medium)` or `(low)`')
    expect(text).toContain('with nothing to strip out')
    expect(text).not.toContain('`<TAG> a`,')
    expect(withoutSources(text)).not.toMatch(/^╭─/m)
    expect(text).not.toContain('- [at rest]')
  }
  expect(standard).toContain('#### 4.2.1 Answers')
  expect(standard).toContain('Taken as: <the instruction it will act on>')
  expect(standard).toContain(
    'the numbered group headings are ignored, and so is a bracketed confidence after the letter'
  )
})

/** A reply block's group heading, `<n> · <what the group is>[, can run while you're away]`. */
const REPLY_GROUP = /^(\d+) · (\S.*)$/
/** A reply block's answer line, `<TAG> <letter>`, its bracketed confidence and a gloss after a colon optional on the way back. */
const REPLY_LINE = /^([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*) ([a-z])(?: \((high|medium|low)\))?(?:: \S.*)?$/

/** The groups of a reply block, refusing any line that is neither a heading, an answer line nor a blank between groups. */
const replyGroups = (block: string): { readonly heading: string; readonly lines: readonly string[] }[] => {
  const groups: { heading: string; lines: string[] }[] = []
  for (const line of block.split('\n')) {
    const heading = REPLY_GROUP.exec(line)
    if (heading) {
      expect(Number(heading[1])).toBe(groups.length + 1)
      groups.push({ heading: heading[2] ?? '', lines: [] })
    } else if (line === '') expect(groups.at(-1)?.lines.length ?? 0).toBeGreaterThan(0)
    else {
      expect(line).toMatch(REPLY_LINE)
      expect(groups.length).toBeGreaterThan(0)
      groups.at(-1)?.lines.push(line)
    }
  }
  return groups
}

/** The answers a block sent back gives, read as Answers sets: headings ignored, a bracketed confidence ignored. */
const replyAnswers = (block: string): Record<string, string> =>
  Object.fromEntries(
    replyGroups(block)
      .flatMap(({ lines }) => lines)
      .map((line) => {
        const [, tag, letter] = REPLY_LINE.exec(line) ?? []
        return [tag ?? '', letter ?? '']
      })
  )

test('the reply block groups its queries by priority under numbered headings, each line carrying its confidence', () => {
  const reporting = readReference('standard-reporting.md')
  const example = /A reply block:\n\n {2}```text\n([\s\S]*?)\n {2}```\n/.exec(reporting)?.[1]?.replaceAll(/^ {2}/gm, '')
  expect(example).toBeDefined()
  const groups = replyGroups(example ?? '')
  expect(groups.map(({ heading }) => heading)).toEqual([
    "Baseline build, can run while you're away",
    'Window design',
    'Outside Cairn'
  ])
  // Each line carries its gloss, and each tag stands once, its recommended option only.
  const lines = groups.flatMap(({ lines }) => lines)
  for (const line of lines) expect(line).toMatch(/^\S+ a \((?:high|medium|low)\): \S/)
  expect(new Set(lines.map((line) => line.split(' ')[0])).size).toBe(lines.length)
  expect(replyAnswers(example ?? '')).toEqual({
    'WINDOW-BUILD': 'a',
    'ROADMAP-ATL003': 'a',
    'CON-PROFILE': 'a',
    'HANDOFF-OBS': 'a'
  })

  const template = /```text +B6\n([\s\S]*?)\n```\n/.exec(readReference('standard-report-forms.md'))?.[1]
  expect(template).toContain("1 · <what the most pressing group is>, can run while you're away")
  expect(template).toContain('<TAG> a (<high, medium or low>): <gloss>')
  expect(template?.split('\n\n')).toHaveLength(2)
})

test('a reply block sent back as it stands, or changed, still answers every query', () => {
  const answered = [
    "1 · Baseline build, can run while you're away",
    'WINDOW-BUILD a (high)',
    'ROADMAP-ATL003 b (high)',
    '',
    '2 · Window design',
    'CON-PROFILE a',
    '',
    '3 · Roadmap housekeeping',
    'ROADMAP-PRUNE a (high): prune the done records',
    'ROADMAP-NET005 c (low)'
  ].join('\n')
  expect(replyAnswers(answered)).toEqual({
    'WINDOW-BUILD': 'a',
    'ROADMAP-ATL003': 'b',
    'CON-PROFILE': 'a',
    'ROADMAP-PRUNE': 'a',
    'ROADMAP-NET005': 'c'
  })
  expect('ROADMAP-PRUNE a (certain)').not.toMatch(REPLY_LINE)
  expect('2 Window design').not.toMatch(REPLY_GROUP)
})

// Every reply to the owner, in every form, opens with its
// reply id, `**Reply HH:MM**` in UTC from the clock, and every reply asking the owner to decide anything ends with the
// reply block, a conversational reply included.
test('every reply opens with its reply id, and every reply asking a decision ends with the reply block', () => {
  const reporting = readReference('standard-reporting.md')
  expect(reporting).toContain('opens with its id as a bold first line, `**Reply HH:MM**`')
  expect(reporting).toContain('`date -u +%H:%M`, never guessed')
  expect(reporting).toContain(
    'Every reply that asks the owner to decide anything ends with the reply block, whatever its form'
  )
  expect(reporting).toContain('as `<TAG> a (high): what it does`')
  expect(reporting).toContain('and so is a gloss after a colon')
  expect(reporting).not.toContain("A conversational session's report carries none")
  expect(reporting).not.toContain('A question for the owner is one line')
  expect(readReference('standard-report-forms.md')).toContain('**Reply id.** Every reply to the owner, in every layout')
  expect(outputStyle).toContain(
    'Every reply opens with one bold line, `**Reply HH:MM**`, the UTC time from `date -u +%H:%M`'
  )
  expect(outputStyle).toContain('or asking Kris to decide anything, closes its body with one fenced `text` block')
  for (const source of [/^line='(.*)'$/m, /^pointer='(.*)'$/m])
    expect(source.exec(hook)?.[1]).toEndWith(
      'Every reply opens with **Reply HH:MM** (date -u); one asking a decision ends with the reply block. A turn only noting status mail gives NO_REPLY alone, without an id.'
    )
})

// Every coordinating reply closes with its thread line, which the footer hook enforces; the trigger sets only the
// footer's depth. An Update or Answer closes with the one-line footer, the short banner only on change.
test("every coordinating reply ends with its thread line, its structure, which its trigger chooses, setting the footer's depth", () => {
  expect(standard).toContain('**When it appears.**')
  expect(standard).toContain('every Summary, Status, Bootstrap, run report, Stop and Position closes with it')
  expect(standard).toContain(
    "An Update or Answer, the Minimal layout, closes instead with the **one-line footer**, the banner heading's glyph state without its time, then ` · ` and the thread line"
  )
  expect(standard).toContain(
    "gives the Position's short banner only where the state, the counts or the items have changed since the session's previous reply"
  )
  expect(standard).toContain('<glyph state> · <thread line>')
  expect(standard).toContain('never a judgement of whether a reply answers where the work stands')
  expect(standard).not.toContain('an Update or Answer, the Minimal layout, has none')
  expect(standard).not.toContain('Minimal has no footer')
  expect(outputStyle).toContain('An Update or Answer closes with the one-line footer, `<glyph state> · <thread line>`')
  expect(outputStyle).toContain('6. **Thread line,** the last line.')
  expect(outputStyle).not.toContain('an Update or Answer has none')
  for (const text of [standard])
    expect(text).not.toContain(
      "moves the mark, changes the work's state or answers where the work stands ends with the banner"
    )
})

// The mark is only a timestamp, and one Summary form replaces the Summary,
// recap and full summary, with no table after the queries. Its footer's art and
// lines are Cairn's. Its section is `## Summary`, with no time, and its status
// table has a row per live change and one catch-all.
test('the Summary runs its summary, the two-column status table, the queries in full, then the footer', () => {
  const summaryAt = standard.indexOf('#### 4.1.7 The Summary')
  const summary = standard.slice(summaryAt, standard.indexOf('### 4.1 Coordinating work', summaryAt))
  const parts = [
    'the Answer where there is one, `## Summary`',
    '`## Status`',
    '`## Findings` while one is open',
    '`## Queries` with the open queries in full, at most three under the [query cap](standard-queries.md#42-query-cap), and the reply block',
    'then the footer'
  ]
  const at = parts.map((part) => summary.indexOf(part))
  expect(at.every((index) => index > 0)).toBe(true)
  expect([...at].sort((a, b) => a - b)).toEqual(at)
  expect(summary).toContain('| Change | Where it stands |')
  expect(summary).not.toContain('| Focus |')
  expect(summary).not.toContain('Waiting on you |')
  for (const glyph of ['👤 the owner', '🤖 a worker or run', '🧵 another session', '🌐 the outside world'])
    expect(summary).toContain(glyph)
  expect(summary).toContain('then, for 🤖 and 👤, `do` or `defer`')
  expect(summary).not.toContain('⏳')
  // The catch-all row is Other live work, glossed like every other row.
  expect(summary).toContain('**Other live work**')
  expect(summary).toContain("Live items no change document holds: other bots' work, runs, and your own tasks")
  expect(summary).not.toContain('Not in a change yet')
  expect(outputStyle).not.toContain('Not in a change yet')
  expect(summary).not.toContain('**\\_emerging**')
  expect(summary).toContain("in the order `_index.md`'s Changes section lists them")
  for (const verb of ['mark', 'mark only', 'summary', 'summary since 14:00']) {
    expect(standard).toContain(`/ki-coordination ${verb} `)
  }
  expect(standard).toContain('Adding `no art` to any of them leaves the art out of the footer.')
  expect(standard).toContain('The mark is only a timestamp')
  expect(standard).not.toContain('### Full summary')
  expect(standard).not.toContain('### Recap since the mark')
  expect(standard).not.toContain('- **Status:** the Summary that follows a mark')
  expect(summary).toContain("The **Summary** is the coordinator's one summary form")
  expect(outputStyle).not.toContain('What I heard')
})

// A long summary is read and discussed before its queries, which it only counts.
test('a Summary whose summary runs long gives only the count of its queries, then offers the pass', () => {
  const summaryAt = standard.indexOf('#### 4.1.7 The Summary')
  const summary = standard.slice(summaryAt, standard.indexOf('### 4.2 Banner detail', summaryAt))
  expect(summary).toContain('**Summary first.**')
  expect(summary).toContain('runs past ten lines or has any sub-heading')
  expect(summary).toContain('only the count of open queries and where they are held')
  expect(summary).toContain('no query in full and no reply block')
  expect(summary).toContain('inline one by one or the [interactive pass]')
  expect(summary).toContain('A long summary is read and discussed before its queries')
  expect(outputStyle).toContain(
    '[The Summary](../skills/work/ki-coordination/references/standard-report-forms.md#417-the-summary)'
  )
})

test('the core retains all five hard rules and lists every purpose file', () => {
  for (const name of standardFiles.filter((file) => file !== 'standard-coordination.md'))
    expect(core).toContain(`](${name})`)
  const line = core
  expect(line).toContain(
    'Follow the coordinating-work standard (skills/work/ki-coordination/references/standard-coordination.md) and the Work Process note it cites'
  )
  expect(line).toContain(
    'Hard rules: 1) delegate every unit of work to a detached background agent and stay responsive'
  )
  expect(line).toContain(
    '2) an owner message never pre-empts work in flight: stop an agent only when the owner names it and says stop'
  )
  expect(line).toContain(
    '3) while work lies with a worker, give a timed one-to-two-line update when you launch work and when a run finishes, keeping one background check armed that wakes you only when a run finishes, with no timed bound, and no heartbeat otherwise'
  )
  expect(line).toContain(
    '4) give every reply the structure and layout its trigger sets in the ki-coordination reply format, a Summary or Status in full, a Bootstrap or Stop in the owner-report shape, heading block to glyph banner, a Position as the banner, an update or plain answer closing with the one-line footer, its state and thread line, or the short banner where the state, counts or items have changed, so every reply closes with its thread line'
  )
  expect(line).toContain('with a reply block whenever there is a query')
  expect(line).toContain(
    'a Summary and a Bootstrap restating the open queries in full, at most three, most critical first'
  )
  expect(line).toContain(
    'every medium- or low-confidence query, and any high-confidence destructive, deletion or publication one, goes to one blind review before it reaches the owner'
  )
  expect(line).toContain('5) commit your own work and the work package by explicit path after every finished change')
  expect(line).not.toContain('6)')
})

test('unknown-session hook sources stay short and conditional while the style retains refresh and re-anchoring', () => {
  const line = /^line='(.*)'$/m.exec(hook)?.[1] ?? ''
  const pointer = /^pointer='(.*)'$/m.exec(hook)?.[1] ?? ''
  expect(line).toContain('Only if the owner explicitly opened or resumed coordination')
  expect(line).toContain('Otherwise use its conversational Reply forms')
  expect(line.length).toBeLessThan(375)
  expect(pointer).toContain('Only if explicitly coordinating')
  expect(pointer).toContain('Re-anchoring after compaction')
  expect(pointer.length).toBeLessThan(400)
  expect(outputStyle).toContain('[Refreshing this guidance]')
  expect(outputStyle).toContain('[Re-anchoring after compaction]')
  expect(outputStyle).toContain('re-reading this file, `output-styles/ki-coordinator.md`, from disk')
  for (const text of [standard]) {
    expect(text).toContain('before each update of the state in `_index.md`')
    expect(text).toContain('method-read')
    expect(text).toContain('the change documents in hand in full')
    expect(text).toContain('one blind review')
  }
})

test('the run-report and footer-report sources carry the quiet-tools rule and the reply block', () => {
  expect(standard).toContain('#### 4.2.2 Quiet tools')
  const quiet = 'run Git with `-q`, never paste gate, audit or Git output, and report each outcome in one line.'
  for (const surface of generate(backpackRoot).filter(({ path }) => path.includes('ki-delegation/assets/'))) {
    expect(surface.content).toContain(quiet)
    expect(surface.content).toContain('**Run report at <local time> · last mark <local time>**')
    expect(surface.content).toContain('closing the queries with a reply block')
    expect(surface.content).toContain('the queries grouped under numbered headings in priority order')
    expect(surface.content).toContain('as `<TAG> a (high)`')
    expect(surface.content).not.toContain('no reply block')
  }
})

test('the run-report and footer-report sources head a run report with the package heading, never the retired forms', () => {
  const heading = '`# [<Territory> › <rest of the id>](<package _index.md>) › <run name>`'
  const run = (name: string): string => {
    const marker = `<!-- ki-coordination:source ${name} -->`
    const at = standard.indexOf(marker)
    expect(at).toBeGreaterThanOrEqual(0)
    return standard.slice(at, standard.indexOf('\n```\n', standard.indexOf('```', at) + 3))
  }
  const generated = generate(backpackRoot).filter(({ path }) => path.includes('ki-delegation/assets/'))
  expect(generated.length).toBeGreaterThan(0)
  for (const text of [run('run-report'), run('footer-report'), ...generated.map(({ content }) => content)]) {
    expect(text).toContain(heading)
    expect(text).not.toContain('<Theme> ›')
    expect(text).not.toContain('[<Project>]')
    expect(text).not.toContain('[<title>]')
  }
})

test('the coordinator reply format and its output style give only the package heading, never the retired forms', () => {
  for (const text of [core]) {
    expect(text).toContain('`# [<Territory> › <rest of the id>](<package _index.md>)`')
    expect(text).not.toContain('<Theme> ›')
    expect(text).not.toContain('[<Project>]')
    expect(text).not.toContain('[<title>]')
    expect(text).not.toContain('[<Territory>](<package _index.md>) › State of play')
  }
})

test('the hook line, the pointer and the output style confine the coordinator forms to coordinating work', () => {
  expect(hook).toContain("line='Only if the owner explicitly opened or resumed coordination")
  expect(hook).toContain('Otherwise use its conversational Reply forms')
  expect(hook).toContain('Only if explicitly coordinating, follow Re-anchoring after compaction')
  expect(outputStyle).toContain(
    'Only while the owner explicitly opens or resumes coordination on a valid work package.'
  )
  expect(outputStyle).toContain("A bot's home selecting this style makes no chat a coordinating one.")
  expect(standard).toContain('### 4.1 Reply forms')
})

test('every generated surface matches what the standard renders, so none is edited by hand', () => {
  const surfaces = generate(backpackRoot)
  for (const tier of ['none', 'push', 'prune', 'release']) {
    const footer = surfaces.find((surface) => surface.path.endsWith(`rules-${tier}.md`))
    expect(footer).toBeDefined()
    expect(footer?.content).toContain('Owner reports, run reports and banners omit routine push state')
    expect(footer?.content).toContain('own unit could not be published because its push failed')
  }
  const prompt = surfaces.find((surface) => surface.path.endsWith('run-prompt.md'))
  expect(prompt?.content).toContain('Owner reports, run reports and banners omit routine push state')
  const brief = surfaces.find((surface) => surface.path.endsWith('ki-work/assets/design/brief.md'))
  for (const surface of [prompt, brief])
    expect(surface?.content).toContain('**Independence**, in a review run: form your own view from the evidence')
  expect(prompt?.content).toContain('own unit could not be published because its push failed')
  for (const surface of surfaces)
    expect({
      path: surface.path,
      content: readFileSync(resolve(backpackRoot, surface.path), 'utf8')
    }).toEqual({
      path: surface.path,
      content: surface.content
    })
})

test('housekeeping and behind findings go in the report body, with all level-check triggers', () => {
  const orderedBanner = standard.split('**Glyph banner.**')[1]?.split('\n')[0] ?? ''
  for (const item of ['[handoff]', '[committed]', '[uncommitted]', '[recovered]', '[unlogged]', '[behind]'])
    expect(orderedBanner).not.toContain(item)
  expect(standard).toContain('`<repository>: <count> commits behind`')
  expect(standard).toContain('**State in the banner, housekeeping in the body.**')
  expect(standard).toContain('until a fresh check proves it level')
  expect(standard).toContain('before work resumes on another Mac, at every mark and before leaving a host')
  expect(standard).toContain('a failed or unavailable check is unknown, never level')
})

test('regular coordination is explicit, capability-checked and uses its real work heading', () => {
  expect(standard).toContain('`territory`, `project` and `regular` are all eligible')
  expect(standard).toContain('A package, id, level, binding or capability declaration alone never selects the role')
  expect(standard).toContain("Acquire's already-approved intake exception remains usable")
  expect(standard).toContain('Ending that episode does not finish or hold the package, move its mark or abandon runs')
  expect(standard).toContain('Bootstrap as <id> regular work under ki-coordination.')
  expect(standard).toContain('A summit, a node, a Project and regular or ad hoc work take the same form')
  expect(outputStyle).toContain('including regular or ad hoc work without a coordinating opener')
  for (const id of [
    'ki.sop.main',
    'ki.sop.topic',
    'ki.prj.ways-of-working',
    'personal.reg.main',
    'personal.reg.acquire-intake',
    'personal.regular.acquire-intake',
    'ki.ways-of-working',
    'ki'
  ]) {
    expect(`🧵 ${id}`).toMatch(THREAD_LINE)
    expect(`⚖️ 🔑 ${id}`).toMatch(THREAD_LINE)
  }
  for (const seat of [
    '📐 ki.cairn@information-architect',
    '🏗️ ki.cairn@technical-architect',
    '🎨 ki.cairn@graphic-designer',
    '🦜 cairn.summit@voice',
    '🐝 ki.ways-of-working@journeyman',
    '📐 hnr.summit+website@information-architect'
  ])
    expect(seat).toMatch(THREAD_LINE)
  for (const invalid of [
    '🔑 ki.reg.guilds',
    '⚖️ ki.reg.guilds',
    '⚖️ 🔑 KI.reg.guilds',
    'guild 🔑 ki.reg.guilds',
    '📐 🔑 ki.cairn@information-architect',
    'information-architect ki.cairn@information-architect',
    '📐 ki.cairn@Information-architect',
    '📐 ki.cairn+architect'
  ])
    expect(invalid).not.toMatch(THREAD_LINE)
  expect(standard).toContain('Reports saved before this change retain their original closing line and remain readable')
  for (const surface of generate(backpackRoot).filter((surface) =>
    /(?:run-prompt|rules-[^/]+)\.md$/.test(surface.path)
  )) {
    expect(surface.content).toContain('# [<Territory> › <rest of the id>](<package _index.md>) › <run name>')
    expect(surface.content).toContain('regular and ad hoc work')
    expect(surface.content).toContain('including regular or ad hoc work without coordination')
  }
})

// A named actor's name comes first, then the seat's form in brackets; a report heading links its package's
// `_index.md` in the Cairn store and nothing else, the whole heading being the package's name.
test('a named seat puts its name first and its form in brackets, an unnamed seat keeps the bare form', () => {
  for (const named of [
    'Kitteth (🪨 🔑 cairn.summit)',
    'Eugene (🏛️ 🔑 5ge.summit)',
    'Hob Sol (🏠 🔑 personal.rig.sol)',
    'Quire (📐 ki.cairn@information-architect)'
  ])
    expect(named).toMatch(THREAD_LINE)
  for (const bareLine of ['⚖️ 🔑 ki.guilds', '🧵 cairn.summit', '📐 ki.cairn@information-architect'])
    expect(bareLine).toMatch(THREAD_LINE)
  for (const invalid of [
    '(🪨 🔑 cairn.summit) Kitteth',
    'Kitteth (🧵 cairn.summit)',
    'Kitteth (cairn.summit)',
    'Kitteth 🪨 🔑 cairn.summit',
    'Kitteth (🪨 🔑 cairn.summit',
    'Quire (📐 ki.cairn+architect)'
  ])
    expect(invalid).not.toMatch(THREAD_LINE)
  for (const text of [standard]) {
    expect(text).toContain('Kitteth (🪨 🔑 cairn.summit)')
  }
})

test('an interactive pass ends a timed first reply with the read-back and context, then shows only the card in the reply the timer wakes', () => {
  for (const text of [standard]) {
    expect(text).toContain('Query <n> of <total>')
    expect(text).toContain('## <TAG>: <plain title>')
    expect(text).toContain('**Where things stand**')
    expect(text).toContain('(recommended, <confidence> confidence)')
    expect(text).toContain("Orca's card also drops line breaks in its title")
    expect(text).toContain('a short background timer, about 5 seconds')
    expect(text).toContain('**Second reply.** Woken by the timer')
    expect(text).toContain('holds only the card')
    expect(text).not.toContain('never in the same one')
    expect(text).toContain('Reply with a number, or your own words.')
    expect(text).not.toContain('Reply with 1, 2 or 3')
    expect(text).not.toContain('Never ask through a question tool')
    // The read-back says what the answer changes, in card and chat mode.
    expect(text).toContain('what gets recorded, what gets built and what is left alone')
    expect(text).toContain('the read-back of the previous answer and what it changes')
    expect(text).not.toContain('one-line read-back')
    // Every query offers talk now or come back at the end, in card and chat mode.
    expect(text).toContain('Talk it through now')
    expect(text).toContain('Come back at the end')
    expect(text).toContain('at most two real choices')
    expect(text).toContain('then the two discussion options')
    expect(text).toContain('in the order they were deferred')
  }
  expect(standard).toContain('A query deferred to the end keeps its number')
  expect(standard).toContain('that nothing is recorded yet')
  expect(standard).toContain('it is not parked beyond the set')
  expect(standard).not.toContain('The coordinator never asks through')
  expect(standard).toContain('Where the runtime has no question card, or no way for a timer to wake the coordinator')
  expect(standard).toContain('Orca folds everything in a reply under "Worked for" except its last text')
  expect(standard).toContain('**Pairs:** two related questions may share one card, each with a short header')
})

// A quick round collects a set of answers first and acts on them together: every answer is read back, then the decided
// work launches together, and a query that needs discussion goes to the one-at-a-time pass.
test('a quick round reads every answer back, then launches the decided work together', () => {
  for (const text of [standard]) {
    expect(text).toContain('by asking for it or by answering several queries at once')
    expect(text).toContain('one-at-a-time pass')
    // Every option set gives one recommendation, so the reply block's no-recommendation form is retired.
    expect(text).not.toContain('(your call)')
  }
  expect(standard).toContain('Unless the owner takes a [quick round](#431-quick-round), the pass never batches')
  expect(standard).toContain('reads every answer back in one list')
  expect(standard).toContain("the decided work launches together once the round's answers are in")
})

// A listening thread also helps manage and refine the work packages and keep them in good state: it makes at most one
// small, silent tidy of its own package at a wake and only points out problems in another's.
test('a listening thread tends its own work package at its wakes', () => {
  expect(standard).toContain('#410-the-tidy')
  for (const text of [standard]) {
    expect(text).toContain('at most one small tidy')
    expect(text).toContain('of its own package')
  }
})

// A listening thread gives no update unless new information has landed. The watcher is one long-running loop that fetches and
// fast-forwards silently and exits only on news; a run finishing is itself the wake, and nothing is timed while idle.
test('the inbox watcher wakes only on news, with no timed bound or timed heartbeat', () => {
  for (const text of [standard]) {
    expect(text).toContain('fetches and fast-forwards')
    expect(text).toContain("a run in this coordinator's group finishing")
    expect(text).toContain('so a quiet period')
    expect(text).toContain('"stop the wake" or "stop listening"')
    for (const gone of [
      'fifteen otherwise',
      'five minutes while runs go',
      'after 5 minutes',
      'bare timeout',
      'quiet wake'
    ])
      expect(text).not.toContain(gone)
  }
  expect(outputStyle).toContain('wakes you only when a run finishes')
  expect(standard).toContain('a run finishing is itself the wake')
})

// Threads are named by their thread line, as `🧵 personal.reg.rig-terra`. The bootstrap and
// re-bootstrap Done line renames the thread to its thread line.
test('the bootstrap rename line names the thread by its thread line', () => {
  for (const text of [standard]) {
    expect(text).toContain('`Rename thread: /rename <thread line>`')
    expect(text).not.toContain('/rename <label> (<id>)')
  }
})

// A session opened from its opener starts with the thread name
// `🧵 <work-id>`, the same as the rename line and every report's thread line.
test('the opener launches the session under its thread line', () => {
  expect(standard).toContain('`claude --name "<thread line>"`')
  expect(standard).not.toContain('claude --name "<label> (<id>)"')
})

// A sent line awaiting its ACK is no longer listed as an `[awaiting ACK]` item, the package line no longer counts it,
// and since the message queue retired there is no ACK at all.
test('the banner lists no `[awaiting ACK]` item', () => {
  const banner = [
    '### 👤 With supervisor · at 23:52 GMT',
    '',
    '🤖 0 do · 0 defer · 👤 1 do · 0 defer · ⛔ 0 blocked · 🅿️ 0 parked',
    '',
    '🗺️ roadmap · none',
    '',
    '📦 package · changes 2 · open 1 · held 0 · meetings 0',
    '',
    '- 👤 do · WORK-HOME · owner · at 22:58',
    '',
    '🤝 in cairn.summit.voice · with Kitteth',
    '',
    '🧵 ki.sop.main'
  ]
  expectBanner(banner)
  const listed = [...banner]
  listed.splice(9, 0, '- [awaiting ACK] MSG-8029f0fa · to personal.reg.assistant-sol · at 22:27')
  expect(() => expectBanner(listed)).toThrow()
  for (const lines of banners(standard)) expect(lines.some((line) => line.startsWith('- [awaiting ACK]'))).toBe(false)
  for (const text of [standard]) expect(text).not.toContain('`- [awaiting ACK] <id>')
})

// Beneath the counts line, the hold line on hold, a Full reply's footer carries one roadmap line and one package line,
// the roadmap line reading none where there is no roadmap; the Medium and Short layouts carry neither, and the
// thread line stays last.
test("a Full reply's footer carries the roadmap and package lines beneath its counts line, and the other layouts neither", () => {
  expect('🗺️ roadmap · 1 record · 0 open · 1 done awaiting prune · 0 ideas').toMatch(ROADMAP_LINE)
  expect('🗺️ roadmap · none').toMatch(ROADMAP_LINE)
  expect('📦 package · changes 0 · open 0 · held 0 · meetings 0').toMatch(PACKAGE_LINE)
  for (const line of [
    '🗺️ roadmap · 1 records · 0 open · 0 done awaiting prune · 0 ideas',
    '🗺️ roadmap · 2 records · 1 open · 0 done awaiting prune · 1 ideas'
  ])
    expect(line).not.toMatch(ROADMAP_LINE)
  expect('📦 package · changes 0').not.toMatch(PACKAGE_LINE)
  expect('📦 package · inbox 0 · outbox 0 · held 0 · awaiting ACK 0').not.toMatch(PACKAGE_LINE)
  expect(() =>
    expectBanner([
      '### 👤 With supervisor · at 23:52 GMT',
      '',
      '🤖 0 do · 0 defer · 👤 1 do · 0 defer · ⛔ 0 blocked · 🅿️ 0 parked',
      '',
      '🗺️ roadmap · 1 record · 0 open · 1 done awaiting prune · 0 ideas',
      '',
      '- 👤 do · WORK-HOME · owner · at 22:58',
      '',
      '🤝 in cairn.summit.voice · with Kitteth',
      '',
      '🧵 ki.sop.main'
    ])
  ).toThrow()
  const [withWorker, handoff, draining, hold, finished] = banners(standard)
  expect(withWorker?.slice(2, 7)).toEqual([
    '🤖 7 do · 1 defer · 👤 1 do · 1 defer · ⛔ 1 blocked · 🅿️ 0 parked',
    '',
    '🗺️ roadmap · 6 records · 4 open · 1 done awaiting prune · 1 idea',
    '',
    '📦 package · changes 3 · open 2 · held 0 · meetings 0'
  ])
  expect(handoff?.[4]).toMatch(ROADMAP_LINE)
  expect(handoff?.[6]).toMatch(PACKAGE_LINE)
  for (const lines of [draining, hold, finished])
    expect(lines?.some((line) => PACKAGE_LINE.test(line) || ROADMAP_LINE.test(line))).toBe(false)
  for (const text of [standard]) {
    expect(text).toContain('`🗺️ roadmap · <n> records · <n> open · <n> done awaiting prune · <n> ideas`')
    expect(text).toContain('`🗺️ roadmap · none`')
    expect(text).toContain('`📦 package · changes <n> · open <n> · held <n> · meetings <n>`')
    expect(text).toContain('`ki repo roadmap summary`')
  }
  expect(standard).toContain('Medium and Short replies carry neither.')
  expect(standard).toContain('**Roadmap and package lines.**')
  expect(standard).toContain("a Full reply's footer carries one line of roadmap counts and one of package counts")
  expect(standard).toContain('In a Full reply on work On hold the counts line is the hold line')
})

// One complete template per form, and the status table without the history part: each reply structure has its
// template, and a Stop folds the hold and finish reports.
test('each reply structure has one template, and the form line carries no state', () => {
  const templates = standard.split('#### 4.1.5 Templates\n')[1]?.split('\n#### 4.1.6 Verbs\n')[0] ?? ''
  for (const structure of [
    '**Summary**',
    '**Status**',
    '**Bootstrap**',
    '**Run report**',
    '**Stop**',
    '**Stop while Snoozing**',
    '**Stop at Finished**',
    '**Position**',
    '**Update** and **Answer**'
  ])
    expect(templates).toContain(structure)
  for (const line of [
    '**Summary at <now> · last mark <mark time>**',
    '**Bootstrap at <now> · last mark <mark time>**',
    "**Stop at <now> · mark <the hold's mark>**",
    '**Stop at <now> · last mark <mark time>**'
  ])
    expect(templates).toContain(line)
  for (const retired of [
    '**Re-bootstrap report**',
    '**Hold report**',
    '**Finish report**',
    '<glyph state> · Summary at'
  ])
    expect(templates).not.toContain(retired)
  expect(standard).toContain('- **Times:**')
  expect(standard).toContain('- **Snoozing:**')
  expect(standard).toContain('/ki-coordination mark, status only')
  expect(standard).toContain('/ki-coordination status ')
  for (const text of [standard]) {
    expect(text).toContain('`mark, status only`')
    expect(text).not.toContain('· since <window start>')
  }
})

// Snoozing is the better term for a hold that expects more: it gets the z's, keeps listening and so is not drained;
// one table of states renders every state the same way; and the banner heading says "at", since "since" adds nothing.
test('Snoozing has its own glyph, keeps its watcher, is never drained, and one table renders every state', () => {
  const snoozing = banners(standard).find((lines) => lines[0]?.startsWith('### 💤'))
  expect(snoozing?.[0]).toBe('### 💤 Snoozing (on hold) · at 23:58 GMT')
  expect(snoozing?.[2]).toBe('💤 waiting for a message · 🅿️ 2 queries parked')
  expect(snoozing).toContain('- 💤 a message arrives, or `resume`')
  expect(snoozing?.some((line) => line.startsWith('🤝'))).toBe(false)
  expect(snoozing?.some((line) => line.includes('drained'))).toBe(false)
  expect(snoozing?.filter((line) => line.startsWith('- ')).every((line) => /^- (?:🅿️|💤) /u.test(line))).toBe(true)
  expect('**Stop at 23:58 GMT · mark 23:55 GMT**').toMatch(FORM_LINE)
  expect('### ⏸️ On hold · more expected · at 23:58 GMT').not.toMatch(BANNER_HEADING)
  expect('### 👤 With supervisor · since 23:52 GMT').not.toMatch(BANNER_HEADING)
  expect('↪️ draining → 💤 Snoozing (on hold)').toMatch(HEADING_FOR_LINE)
  const table = standard.split('**One table of states.**')[1]?.split('\n\n**')[0] ?? ''
  expect(table).toContain(
    '| State | Glyph | Banner heading | Counts line | Allowed items | Meeting line | Reply structure |'
  )
  for (const state of [
    'With worker',
    'Handoff to supervisor',
    'With supervisor',
    'Handoff to worker',
    'On hold, paused',
    'Snoozing (on hold)',
    'Finished'
  ])
    expect(table).toContain(`| ${state} |`)
  for (const text of [standard]) {
    expect(text).not.toContain(`\`${LISTEN_HOLD_LINE}\`;`)
    expect(text).not.toContain('hold, more expected` and push')
    expect(text).toContain('`docs(work): <id> hold, snoozing`')
    expect(text).toContain('`💤 waiting for a message · 🅿️ <n> queries parked`')
  }
  expect(outputStyle).not.toContain(LISTEN_HOLD_LINE)
  expect(standard).not.toContain('- **Listening hold:**')
})

// The robot's do pile, as agreed with tools-ki on 2 December 2026: steps are read from the files and runs listed ahead
// of them, each pile shows three and a rest line, and the banner call passes runs, deferred items and tags. Since
// COUNT-MISMATCH (3 December 2026) every count covers every line listed under it, passed lines included.
test('each count covers its listed lines, and the banner call passes --do, --defer and --ask', () => {
  for (const text of [standard]) {
    expect(text).toContain('Each count covers every line listed under it')
    expect(text).toContain('A count and its list never disagree.')
    expect(text).not.toContain('listed and not counted')
    expect(text).not.toContain('listed but not counted')
    expect(text).not.toContain('does not add to them and is listed ahead of the steps')
    expect(text).toContain('`- 🤖 15 more in the change documents · Kitteth`')
    expect(text).toContain('`--do "<what> · run/<name> · at <time>"`')
    expect(text).toContain('`--defer "<what> · <holder> · <release>"`')
    expect(text).toContain('`--ask <TAG>`')
    expect(text).not.toContain('`--defer <n>`')
  }
})
