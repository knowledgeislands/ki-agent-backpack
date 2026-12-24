import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { generate } from './generate/index.ts'

// The one-line footer, the short output style and the generated surfaces are normative text: every coordinator
// renders the footer the same way, so the standard, the output style and the hooks must agree. The footer is the last
// line of a coordinating reply, `<glyph state> · <thread line>`, with no heading block, banner or counts. This test is
// the mechanical check the COORD rubric cannot run against a repository, because the transcripts the footers appear in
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
/** The standard less its Generated surfaces sources, whose text is checked through what they render. */
const withoutSources = (text: string): string =>
  text.replace(/<!-- ki-coordination:source [\w-]+ -->\n\n(`{3,})[a-z]*\n[\s\S]*?\n\1\n/g, '')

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
 * seat's form in brackets, as `Alder (🪨 🔑 cairn.apex)`; `🧵 <work-id>` never takes a name.
 */
const THREAD_LINE = new RegExp(
  String.raw`^(?:🧵 [a-z0-9-]+(?:\.[a-z0-9-]+){0,2}|${SEAT_FORM}|[A-Za-z][A-Za-z0-9.-]*(?: [A-Za-z][A-Za-z0-9.-]*)* \((?:${SEAT_FORM})\))$`,
  'u'
)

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

// Unattended mode keeps the chat session alive, and so keeps awake the machine leading that chat session.
test('an unattended window keeps its session and machine awake and says so at entry, on top of normal coordination', () => {
  expect(standard).toContain('- **Awake:**')
  expect(standard).toContain('says how the session and its machine are kept awake')
  for (const text of [standard]) {
    expect(text).toContain('`caffeinate -dims -w <session pid>`')
    expect(text).toMatch(/mode on top of normal coordination/)
  }
})

// The output style is a short core loaded on every coordinating turn: it states the three hard rules, NO_REPLY, the
// reply id, the reply block, the footer and every rule the footer hook checks, and points by link to the standard's
// sections for the rest, so it never grows back into a copy of the standard. The standard test resolves each of its
// links.
test('the output style is a short core holding its five parts and every footer-hook rule', () => {
  const words = outputStyle.split(/\s+/).filter(Boolean).length
  expect(words).toBeLessThan(560)
  for (const part of ['## The hard rules', '**No reply.**', '**Reply id.**', '**Reply block.**', '**Footer.**'])
    expect([part, outputStyle.includes(part)]).toEqual([part, true])
  for (const rule of [
    '`NO_REPLY`',
    '`**Reply HH:MM**`',
    'more than 2 minutes off the clock',
    'It opens with its `1 · <what the group is>` heading',
    '`<TAG> a (high): <gloss>`',
    '`(high)`, `(medium)` or `(low)`',
    'never `?`',
    'each tag on one line only',
    '`<glyph state> · <thread line>`',
    '`🤖 With worker · Alder (🪨 🔑 cairn.apex)`',
    '`📍 reading on <where>`',
    '`💳 <alias>`',
    'a last line that is not the footer',
    "a bare thread line where the seat's actor is named",
    'a `medium` or `low` confidence with no confidence checks',
    'a footer state that is not one of the six',
    'within the repositories its package names, never another session',
    "A bot's home selecting this style makes no chat a coordinating one."
  ])
    expect([rule, outputStyle.includes(rule)]).toEqual([rule, true])
  for (const state of [
    '🤖 With worker',
    '🤖 → 👤 Handoff to supervisor',
    '👤 With supervisor',
    '👤 → 🤖 Handoff to worker',
    '→ 🎯 Handoff to <target>',
    '🏁 Finished'
  ])
    expect([state, outputStyle.includes(`\`${state}\``)]).toEqual([state, true])
  for (const gone of ['Summary', 'banner', 'Banner', 'counts line', 'report-forms', 'trigger'])
    expect([gone, outputStyle.includes(gone)]).toEqual([gone, false])
  const linked = new Set(
    [...outputStyle.matchAll(/\]\(\.\.\/skills\/work\/ki-coordination\/references\/(standard-[a-z-]+\.md)#/g)].map(
      ([, file]) => file
    )
  )
  for (const file of ['standard-coordination.md', 'standard-reporting.md']) expect(linked).toContain(file)
  expect(linked).not.toContain('standard-report-forms.md')
})

// Every coordinating reply closes with the one-line footer, which the footer hook enforces: the glyph state, then the
// thread line, with the reading and account parts between them only where they apply.
test('every coordinating reply ends with the one-line footer, `<glyph state> · <thread line>`', () => {
  const footer =
    /^(?:🤖 With worker|🤖 → 👤 Handoff to supervisor|👤 With supervisor|👤 → 🤖 Handoff to worker|→ 🎯 Handoff to [^·]+|🏁 Finished)(?: · 📍 reading on (?:phone|[a-z][a-z0-9-]*))?(?: · 💳 [a-z0-9-]+)? · (.+)$/u
  for (const line of [
    '🤖 With worker · Alder (🪨 🔑 cairn.apex)',
    '👤 With supervisor · 📍 reading on phone · Hazel (⚒️ 🔑 ki.cairn)',
    '🤖 With worker · 💳 work · Alder (🪨 🔑 cairn.apex)',
    '🤖 With worker · 📍 reading on phone · 💳 work · 🧵 ki.sop.main',
    '→ 🎯 Handoff to ki.cairn · 🐝 ki.ways-of-working@journeyman',
    '🏁 Finished · 🧵 ki.sop.main'
  ]) {
    const thread = footer.exec(line)?.[1] ?? ''
    expect([line, THREAD_LINE.test(thread)]).toEqual([line, true])
  }
  for (const invalid of [
    '### 🤖 With worker · at 09:00 BST',
    '🤖 With worker · at 09:00 BST · Alder (🪨 🔑 cairn.apex)',
    '⏸️ On hold · Alder (🪨 🔑 cairn.apex)',
    '🤖 With worker'
  ])
    expect(footer.test(invalid) && THREAD_LINE.test(footer.exec(invalid)?.[1] ?? '')).toBe(false)
  expect(core).toContain('### 4.6 Footer')
  expect(core).toContain('It is one line, the last of every reply in a coordinator session')
  expect(core).toContain('`<glyph state> · <thread line>`')
  expect(core).toContain('### 5.3 The forms of the footer')
  expect(core).toContain('`🤖 With worker · Alder (🪨 🔑 cairn.apex)`')
  expect(core).toContain('Reports saved before this form keep their banners and are never rewritten for it.')
  expect(outputStyle).toContain("every reply's last line is `<glyph state> · <thread line>`")
  for (const text of [core, outputStyle]) {
    expect(text).not.toContain('Minimal layout')
    expect(text).not.toContain('Glyph banner')
  }
})

// No reply carries a send or resume prompt; a thread line takes one of its agreed forms.
test('no reply carries a send or resume prompt, and thread lines take their agreed forms', () => {
  for (const text of [standard]) {
    expect(text).toContain("`<role glyph> 🔑 <work-id>` for a seat holding the package's keys")
    expect(text).not.toMatch(/^(?:Send|Resume) <label>/m)
    expect(text).not.toContain('To bring this work back and continue it, paste this:')
    expect(text).not.toContain('{{send-line}}')
    expect(text).not.toContain('{{hold-send-line}}')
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
  }
  expect(standard).toContain('### 4.1 Draining and resting a session')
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

  const template = /- A reply block:\n\n {2}```text\n([\s\S]*?)\n {2}```\n/
    .exec(readReference('standard-reporting.md'))?.[1]
    ?.replace(/^ {2}/gm, '')
  expect(template).toContain("1 · Baseline build, can run while you're away")
  expect(template).toContain('WINDOW-BUILD a (high): build the window baseline')
  expect(template?.split('\n\n')).toHaveLength(3)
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
  expect(reporting).toContain('Every reply that asks the owner to decide anything ends its body with the reply block')
  expect(reporting).toContain('as `<TAG> a (high): what it does`')
  expect(reporting).toContain('and so is a gloss after a colon')
  expect(reporting).not.toContain("A conversational session's report carries none")
  expect(reporting).not.toContain('A question for the owner is one line')
  expect(outputStyle).toContain('opens with one bold line, `**Reply HH:MM**`, the UTC time from `date -u +%H:%M`')
  expect(outputStyle).toContain('asking the owner to decide anything ends its body with one fenced `text` block')
  for (const source of [/^line='(.*)'$/m, /^pointer='(.*)'$/m])
    expect(source.exec(hook)?.[1]).toEndWith(
      'Every reply opens with **Reply HH:MM** (date -u); one asking a decision ends with the reply block. A turn only noting status mail gives NO_REPLY alone, without an id.'
    )
})

test('the core retains all five hard rules and lists every purpose file', () => {
  for (const name of standardFiles.filter((file) => file !== 'standard-coordination.md'))
    expect(core).toContain(`](${name})`)
  const line = core.split('\n').find((text) => text.startsWith('The five hard rules remain authoritative here: ')) ?? ''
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
    '4) open every reply with its reply id, **Reply HH:MM**, the UTC time read from the clock, and close every coordinating reply with the one-line footer, its state and thread line; give NO_REPLY alone on a turn with nothing for the owner'
  )
  expect(line).toContain('ending with the reply block whenever the owner is to decide')
  expect(line).toContain('the open queries in full, at most three, most critical first')
  expect(line).toContain(
    'every medium- or low-confidence query, and any high-confidence destructive, deletion or publication one, goes to one blind review before it reaches the owner'
  )
  expect(line).toContain('5) commit your own work and the work package by explicit path after every finished change')
  expect(line).not.toContain('6)')
})

test('unknown-session hook sources stay short and conditional', () => {
  const line = /^line='(.*)'$/m.exec(hook)?.[1] ?? ''
  const pointer = /^pointer='(.*)'$/m.exec(hook)?.[1] ?? ''
  expect(line).toContain('Only if the owner explicitly opened or resumed coordination')
  expect(line).toContain('Otherwise use its conversational Reply forms')
  expect(line.length).toBeLessThan(375)
  expect(pointer).toContain('Only if explicitly coordinating')
  expect(pointer).toContain('Re-anchoring after compaction')
  expect(pointer.length).toBeLessThan(400)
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
    expect(surface.content).toContain('`**Run report at <local time>**`')
    expect(surface.content).toContain('closing the queries with a reply block')
    expect(surface.content).toContain('the queries grouped under numbered headings in priority order')
    expect(surface.content).toContain('as `<TAG> a (high)`')
    expect(surface.content).not.toContain('no reply block')
  }
})

test('the run-report and footer-report sources head a run report `# <work title> › <run name>` with no banner', () => {
  const heading = '`# <work title> › <run name>`'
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
    expect(text).toContain('The report carries no reply id and no footer')
    expect(text).not.toContain('banner')
    expect(text).not.toContain('last mark')
    expect(text).not.toContain('<Theme> ›')
    expect(text).not.toContain('[<Project>]')
  }
})

test('the hook line, the pointer and the output style confine the coordinator forms to coordinating work', () => {
  expect(hook).toContain("line='Only if the owner explicitly opened or resumed coordination")
  expect(hook).toContain('Otherwise use its conversational Reply forms')
  expect(hook).toContain('Only if explicitly coordinating, follow Re-anchoring after compaction')
  expect(outputStyle).toContain(
    'apply only while the owner has explicitly opened or resumed coordination of a work package'
  )
  expect(outputStyle).toContain("A bot's home selecting this style makes no chat a coordinating one.")
  expect(standard).toContain('### 4.1 Reply forms')
})

test('every generated surface matches what the standard renders, so none is edited by hand', () => {
  const surfaces = generate(backpackRoot)
  for (const tier of ['none', 'push', 'prune', 'release']) {
    const footer = surfaces.find((surface) => surface.path.endsWith(`rules-${tier}.md`))
    expect(footer).toBeDefined()
    expect(footer?.content).toContain('Owner reports and run reports omit routine push state')
    expect(footer?.content).toContain('own unit could not be published because its push failed')
  }
  const prompt = surfaces.find((surface) => surface.path.endsWith('run-prompt.md'))
  expect(prompt?.content).toContain('Owner reports and run reports omit routine push state')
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

test('regular coordination is explicit, capability-checked and uses its real work heading', () => {
  expect(standard).toContain('`territory`, `project` and `regular` are all eligible')
  expect(standard).toContain('A package, id, level, binding or capability declaration alone never selects the role')
  expect(standard).toContain("Acquire's already-approved intake exception remains usable")
  expect(standard).toContain('Ending that episode does not finish the package, move its mark or abandon runs')
  expect(standard).toContain('Bootstrap as <id> regular work under ki-coordination.')
  expect(standard).toContain(
    'A session with no coordinating opener is conversational. It may do bounded work directly, including regular or ad hoc work'
  )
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
    '🦜 cairn.apex@voice',
    '🐝 ki.ways-of-working@journeyman',
    '📐 hnr.apex+website@information-architect'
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
  expect(standard).toContain('Reports saved before this form keep their banners and are never rewritten for it')
  for (const surface of generate(backpackRoot).filter((surface) =>
    /(?:run-prompt|rules-[^/]+)\.md$/.test(surface.path)
  )) {
    expect(surface.content).toContain('# <work title> › <run name>')
  }
})

// A named actor's name comes first, then the seat's form in brackets; a report heading links its package's
// `_index.md` in the Cairn store and nothing else, the whole heading being the package's name.
test('a named seat puts its name first and its form in brackets, an unnamed seat keeps the bare form', () => {
  for (const named of [
    'Alder (🪨 🔑 cairn.apex)',
    'Birch (🏛️ 🔑 5ge.apex)',
    'Cedar (🏠 🔑 personal.rig.alpha)',
    'Elm (📐 ki.cairn@information-architect)'
  ])
    expect(named).toMatch(THREAD_LINE)
  for (const bareLine of ['⚖️ 🔑 ki.guilds', '🧵 cairn.apex', '📐 ki.cairn@information-architect'])
    expect(bareLine).toMatch(THREAD_LINE)
  for (const invalid of [
    '(🪨 🔑 cairn.apex) Alder',
    'Alder (🧵 cairn.apex)',
    'Alder (cairn.apex)',
    'Alder 🪨 🔑 cairn.apex',
    'Alder (🪨 🔑 cairn.apex',
    'Elm (📐 ki.cairn+architect)'
  ])
    expect(invalid).not.toMatch(THREAD_LINE)
  for (const text of [standard]) {
    expect(text).toContain('Alder (🪨 🔑 cairn.apex)')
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
  expect(standard).toContain('it is not left open beyond the set')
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
  expect(core).toContain('that wakes you only when a run finishes')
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
