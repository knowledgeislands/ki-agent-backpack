import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tempDir } from '#temp-dir'

const script = resolve(import.meta.dir, 'coordinator-footer.sh')
const root = tempDir('ki-coordinator-footer-')
// A coordinating checkout with a roadmap, one without, and an ordinary directory.
const coordinating = join(root, 'harness')
const roadless = join(root, 'capital')
const ordinary = join(root, 'ordinary')
for (const checkout of [coordinating, roadless]) {
  mkdirSync(join(checkout, '+', '_WORK', 'ki.prj.demo'), { recursive: true })
  writeFileSync(join(checkout, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-coordination]\n')
  spawnSync('git', ['init', '--quiet'], { cwd: checkout })
}
mkdirSync(join(coordinating, 'docs', 'roadmap'), { recursive: true })
// A Cairn store and Cairn's config.toml naming it, from which the hook reads a seat's actor.
const unconfigured = join(root, 'unconfigured')
const configured = join(root, 'config')
const store = join(root, 'store')
mkdirSync(join(configured, 'cairn'), { recursive: true })
writeFileSync(join(configured, 'cairn', 'config.toml'), `[rig]\nname = "sol"\n\n[store]\npath = "${store}"\n\n[app]\npath = "elsewhere"\n`)
const seat = (territory: string, id: string, role: string, workers: readonly (readonly [string, string])[]): void => {
  mkdirSync(join(store, 'work', territory, id), { recursive: true })
  const entries = workers.map(([worker, held]) => `  - id: ${worker}\n    role: ${held}\n    tier: leaders\n    status: active\n`).join('')
  writeFileSync(join(store, 'work', territory, id, '_index.md'), `---\nki-id: ${id}\nki-role: ${role}\nki-workers:\n${entries}---\n\n# ${id}\n`)
}
const actor = (id: string, name?: string): void => {
  mkdirSync(join(store, 'roster', 'actors', id), { recursive: true })
  writeFileSync(join(store, 'roster', 'actors', id, '_index.md'), `---\nki-id: actor:${id}\n${name ? `ki-name: ${name}\n` : ''}ki-kind: agent\n---\n`)
}
seat('cairn', 'cairn.apex', 'guardian', [['actor:kitteth', 'guardian'], ['actor:parley', 'voice']])
seat('ki', 'ki.guilds', 'steward', [['actor:moss', 'steward']])
seat('ki', 'ki.cairn', 'lead', [['actor:quire', 'information-architect']])
actor('kitteth', 'Kitteth')
actor('parley', 'Parley')
actor('moss')
actor('quire', '"Quire"')
mkdirSync(ordinary, { recursive: true })

process.on('exit', () => rmSync(root, { recursive: true, force: true }))

const art = [
  '```text',
  '  /==================================================================================\\',
  ' /                                 KNOWLEDGE  ISLANDS                                 \\',
  '|======================================================================================|',
  '```'
].join('\n')
const heading = '### 🤖 → 👤 Handoff to supervisor · at 21:10 GMT'
const counts = '🤖 0 do · 0 defer · 👤 1 do · 0 defer · ⛔ 0 blocked'
const roadmap = '🗺️ roadmap (ki-agent-backpack) · 6 records · 3 open · 2 done awaiting prune · 1 idea'
const pkg = '📦 package · changes 3 · open 2 · held 1 record · meetings 1'
const items = '- 👤 do · FOOTER-HOOK · owner · at 21:10'
const listening = '🤝 in cairn.wayfinder.designs · with Quire, Limner'
const thread = '🧵 ki.prj.demo'
const summaryBody = [
  '# [KI › demo](/tmp/store/work/ki/ki.demo/_index.md)',
  '',
  '**Summary at 21:10 GMT · last mark 20:00 GMT**',
  '',
  '---',
  '',
  '## Summary',
  '',
  '**The hook landed.**',
  '',
  '## Status',
  '',
  '## Queries',
  '',
  'None.'
].join('\n')
const summary = (...footer: string[]): string => [summaryBody, ...footer].join('\n\n')
const fullSummary = summary(art, heading, counts, roadmap, pkg, items, listening, thread)
const rebootstrap = (...banner: string[]): string =>
  ['# [KI › demo](/tmp/store/work/ki/ki.demo/_index.md)', '', '**Bootstrap at 21:10 GMT · last mark 20:00 GMT**', '', '---', '', '## Done', '', 'Coordinator for ki.prj.demo.', ...banner].join('\n\n')
const shortBanner = [heading, counts, items, listening, thread].join('\n\n')

interface Turn {
  readonly owner?: string | readonly unknown[]
  readonly meta?: boolean
  readonly reply?: string
}

let transcripts = 0
const transcript = (turns: readonly Turn[]): string => {
  const path = join(root, `t-${++transcripts}.jsonl`)
  const lines: string[] = []
  for (const turn of turns) {
    if (turn.owner !== undefined)
      lines.push(JSON.stringify({ type: 'user', ...(turn.meta ? { isMeta: true } : {}), message: { role: 'user', content: turn.owner } }))
    if (turn.reply !== undefined) {
      lines.push(JSON.stringify({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Bash', input: {} }] } }))
      lines.push(JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'mark' }] } }))
      lines.push(JSON.stringify({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: turn.reply }] } }))
    }
  }
  // A partly written last line must not stop the reader.
  writeFileSync(path, `${lines.join('\n')}\n{"type":"user","message":`)
  return path
}

// An earlier banner-closing reply makes the session a coordinating one.
const coordinated = (owner: Turn['owner'], meta = false): string =>
  transcript([{ owner: 'Open ki.prj.demo', reply: rebootstrap(shortBanner) }, { owner, meta }])

// Every reply to the owner opens with its id, so a test reply that is not about the id gets the clock's own id put in front;
// a reply that is NO_REPLY alone, or has no text, stays as it is. Pass `bare` to send a reply exactly as given.
const withId = (reply: string): string =>
  /^\s*(\*\*Reply |NO_REPLY\s*$)/.test(reply) ? reply : `**Reply ${new Date().toISOString().slice(11, 16)}**\n\n${reply}`
const stop = (reply: string | undefined, path: string, cwd = coordinating, extra: Record<string, unknown> = {}, bare = false): string =>
  JSON.stringify({
    session_id: 'abc123',
    transcript_path: path,
    cwd,
    permission_mode: 'default',
    hook_event_name: 'Stop',
    stop_hook_active: false,
    ...(reply === undefined ? {} : { last_assistant_message: bare ? reply : withId(reply) }),
    ...extra
  })

interface Outcome {
  readonly status: number | null
  readonly stdout: string
  readonly reason?: string
  readonly warning?: string
}

const run = (input: string, extraEnv: Record<string, string> = {}, shell = 'bash'): Outcome => {
  // No Cairn config by default, so the real store never names a test's seat.
  const env: Record<string, string> = { ...(process.env as Record<string, string>), XDG_CONFIG_HOME: unconfigured }
  Object.assign(env, extraEnv)
  const result = spawnSync(shell, [script], { input, encoding: 'utf8', env, cwd: ordinary })
  const stdout = result.stdout ?? ''
  if (stdout.trim() === '') return { status: result.status, stdout }
  const parsed = JSON.parse(stdout) as { decision?: string; reason?: string; systemMessage?: string }
  if (parsed.systemMessage !== undefined) {
    // A warning lets the reply through: it never blocks as well.
    expect(parsed.decision).toBeUndefined()
    return { status: result.status, stdout, warning: parsed.systemMessage }
  }
  expect(parsed.decision).toBe('block')
  return { status: result.status, stdout, reason: parsed.reason }
}

const silent = { status: 0, stdout: '' }
const plain = transcript([{ owner: 'summary' }])

test('the hook ships executable', () => {
  expect(statSync(script).mode & 0o111).toBe(0o111)
})

test('a Summary with its whole footer passes', () => {
  expect(run(stop(fullSummary, plain))).toEqual(silent)
})

// The Status is the Summary without `## Summary`, and takes the same long footer.
test('a Status takes the long footer, as a Summary does', () => {
  const status = (...footer: string[]): string =>
    [
      summaryBody
        .replace('**Summary at', '**Status at')
        .replace('## Summary\n\n**The hook landed.**\n\n', ''),
      ...footer
    ].join('\n\n')
  expect(run(stop(status(art, heading, counts, roadmap, pkg, items, listening, thread), plain))).toEqual(silent)
  expect(run(stop(status(heading, counts, roadmap, pkg, items, listening, thread), plain)).warning).toStartWith(
    "Footer check: this Summary's footer has no Knowledge Islands art above the banner. "
  )
})

// Anything unusual passes with a warning, so the session can make sure it was intended: only a lost banner or thread
// line holds a reply back.
test('a Summary without the art passes with a warning naming it', () => {
  const outcome = run(stop(summary(heading, counts, roadmap, pkg, items, listening, thread), plain))
  expect(outcome.status).toBe(0)
  expect(outcome.reason).toBeUndefined()
  expect(outcome.warning).toBe(
    "Footer check: this Summary's footer has no Knowledge Islands art above the banner. It was let through; confirm it was intended, since ki-coordination's Banner section sets the usual form."
  )
})

test('art drawn below the banner heading does not count', () => {
  expect(run(stop(summary(heading, counts, roadmap, pkg, art, items, listening, thread), plain)).warning).toContain('no Knowledge Islands art')
})

test('no art, asked for plainly or through the command, leaves the art out', () => {
  const footer = summary(heading, counts, roadmap, pkg, items, listening, thread)
  expect(run(stop(footer, transcript([{ owner: 'mark no art' }])))).toEqual(silent)
  const command = '<command-name>/ki-coordination</command-name>\n<command-args>summary since 14:00 no art</command-args>'
  expect(run(stop(footer, transcript([{ owner: [{ type: 'text', text: command }] }])))).toEqual(silent)
})

test('an unreadable transcript leaves the art unasked but still checks the rest', () => {
  expect(run(stop(summary(heading, counts, roadmap, pkg, items, listening, thread), join(root, 'gone.jsonl')))).toEqual(silent)
  expect(run(stop(summary(heading, counts, roadmap, items, listening, thread), join(root, 'gone.jsonl'))).warning).toContain('has no 📦 package line.')
})

test('a Summary without its roadmap and package lines passes with a warning naming both', () => {
  const outcome = run(stop(summary(art, heading, counts, items, listening, thread), plain))
  expect(outcome.warning).toStartWith("Footer check: this Summary's footer has no 🗺️ roadmap line and no 📦 package line. ")
})

test('a repository without a roadmap still shows the roadmap line, reading none', () => {
  expect(run(stop(summary(art, heading, counts, '🗺️ roadmap · none', pkg, items, listening, thread), plain, roadless))).toEqual(silent)
  expect(run(stop(summary(art, heading, counts, pkg, items, listening, thread), plain, roadless)).warning).toStartWith("Footer check: this Summary's footer has no 🗺️ roadmap line. ")
})

test('footer lines above the banner heading do not count', () => {
  expect(run(stop(summary(art, roadmap, pkg, heading, counts, items, listening, thread), plain)).warning).toContain('no 🗺️ roadmap line and no 📦 package line')
})

test('a Summary whose banner is missing is held back, naming the lost structure and the rest', () => {
  const outcome = run(stop(summaryBody, plain))
  expect(outcome.reason).toBe(
    "This Summary's footer lacks the banner's ### state heading and the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last, under ki-coordination's Banner section. Give the reply again in full with them, since the last text is what the owner reads. It also has no Knowledge Islands art above the banner, no 🗺️ roadmap line and no 📦 package line; keep that only where the owner asked for it."
  )
})

test('the thread line must close the reply', () => {
  expect(run(stop(`${fullSummary}\n\nAnything else?`, plain)).reason).toStartWith("This Summary's footer lacks the thread line as the very last line, ")
  expect(run(stop(`${fullSummary}\n\n`, plain))).toEqual(silent)
})

test('a list straight after the heading is no counts line', () => {
  expect(run(stop(summary(art, heading, items, roadmap, pkg, listening, thread), plain)).warning).toContain('no counts line beneath the state heading')
})

test('an odd counts line or an unrecognised state heading passes with a warning', () => {
  expect(run(stop(summary(art, heading, 'Two runs going', roadmap, pkg, items, listening, thread), plain)).warning).toContain(
    'a counts line opening with none of the counts glyphs'
  )
  const unknown = '### 🌙 Resting · at 21:10 GMT'
  expect(run(stop(rebootstrap(unknown, counts, items, listening, thread), plain)).warning).toStartWith(
    "Footer check: this reply's banner has a state heading the table of states does not name. "
  )
})

// Do and defer for each actor: the counts line gives the robots' and the owner's do
// and defer, then blocked, with 📥 only from 1; the earlier running, queued and with you form warns, and so
// does a robot's or the owner's item reading neither do nor defer, other than a pile's rest line.
test('the counts line and the items read do and defer, and the earlier forms warn', () => {
  const banner = (line: string, item = items): string => summary(art, heading, line, roadmap, pkg, item, listening, thread)
  for (const line of [
    counts,
    '🤖 2 do · 1 defer · 👤 3 do · 5 defer · ⛔ 1 blocked',
    '🤖 0 do · 0 defer · 👤 1 do · 0 defer · ⛔ 0 blocked · 📥 2 to accept'
  ])
    expect(run(stop(banner(line), plain))).toEqual(silent)
  for (const item of [
    '- 🤖 15 more in the change documents · Kitteth',
    '- 👤 7 more in the change documents · owner',
    '- 👤 5 more in the change documents'
  ])
    expect(run(stop(banner(counts, `${items}\n${item}`), plain))).toEqual(silent)
  expect(run(stop(banner('🤖 0 running · ⏳ 0 queued · 👤 1 with you · ⛔ 0 blocked'), plain)).warning).toContain(
    'a counts line in the earlier running, queued and with you form'
  )
  for (const line of [
    '🤖 0 do · 👤 1 do · ⛔ 0 blocked',
    '🤖 0 do · 0 defer · 👤 1 do · 0 defer · ⛔ 0 blocked · 📥 0 to accept',
    '👤 1 do · 0 defer · 🤖 0 do · 0 defer · ⛔ 0 blocked'
  ])
    expect(run(stop(banner(line), plain)).warning).toContain('a counts line not in the form')
  for (const item of ['- 👤 FOOTER-HOOK · owner · at 21:10', '- 🤖 work-model · run/work-model · at 21:00'])
    expect(run(stop(banner(counts, item), plain)).warning).toContain('a 🤖 or 👤 item reading neither do nor defer')
})

test('a query or finding heading is no state heading', () => {
  expect(run(stop(rebootstrap('### FOOTER-HOOK - Relax the hook', thread), plain)).reason).toStartWith(
    "This reply's banner lacks the banner's ### state heading, "
  )
})

test('a re-bootstrap report needs the short banner only', () => {
  expect(run(stop(rebootstrap(shortBanner), plain))).toEqual(silent)
  const outcome = run(stop(rebootstrap(), plain))
  expect(outcome.reason).toStartWith(
    "This reply's banner lacks the banner's ### state heading and the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last, "
  )
  expect(run(stop(rebootstrap(heading, items, listening, thread), plain)).warning).toContain('no counts line')
})

test('a Stop and a Finished banner pass in their own shapes', () => {
  const finished = [
    '**Stop at 21:10 GMT · last mark 21:10 GMT**',
    '## Done',
    '### 🏁 Finished · Demo closed at 18:00 GMT',
    '- 🏁 3 work items accepted',
    thread
  ].join('\n\n')
  // A Finished banner carries no counts line.
  expect(run(stop(finished, plain))).toEqual(silent)
  expect(run(stop(finished.replace('### 🏁 Finished · Demo closed at 18:00 GMT\n\n', ''), plain)).reason).toContain(
    "the banner's ### state heading"
  )
  // The retired On hold and Snoozing headings are no longer in the table of states, so they warn and never block.
  const retired = ['**Stop at 21:10 GMT · mark 21:10 GMT**', '## Done', '### ⏸️ On hold · paused until Monday · at 21:10 GMT', '⏸️ drained', thread].join('\n\n')
  expect(run(stop(retired, plain)).warning).toContain('a state heading the table of states does not name')
  // A heading in the earlier form, with `since`, passes too.
  expect(run(stop(finished.replace('closed at 18:00 GMT', 'closed since 18:00 GMT'), plain)).status).toBe(0)
})

// The meeting line names the meetings the
// session is in and who it works with there, and is left off in none, so a banner without it passes quietly, and an
// earlier listening line warns.
test('the meeting line is optional, and an earlier listening form warns', () => {
  expect(run(stop(rebootstrap(heading, counts, items, thread), plain))).toEqual(silent)
  expect(
    run(stop(rebootstrap(heading, counts, items, '🤝 in cairn.apex.voice · with Kitteth, cairn.wayfinder.designs · with Quire, Limner', thread), plain))
  ).toEqual(silent)
  for (const old of ['👂 listening', '🔇 not listening', '👂 in cairn.wayfinder.designs'])
    expect(run(stop(rebootstrap(heading, counts, items, old, thread), plain)).warning).toStartWith(
      "Footer check: this reply's banner has a meeting line in an earlier form, 👂 listening, 🔇 not listening or 👂 in <meeting>, which the current form replaces with 🤝 in <meeting> · with <names>, or no line in no meeting. "
    )
})

// While the owner reads anywhere but the session's rig, the reading line stands last of the mode lines, above the thread
// line, and between the glyph state and the thread line of a one-line footer; either passes quietly.
test('the reading line passes in a banner and in a one-line footer', () => {
  expect(run(stop(rebootstrap(heading, counts, items, '📍 reading on phone', thread), plain))).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, '🤝 in cairn.apex.voice · with Kitteth', '📍 reading on terra', thread), plain))).toEqual(silent)
  for (const footer of ['👤 With supervisor · 📍 reading on phone · Wayland (⚒️ 🔑 ki.cairn)', '🤖 With worker · 📍 reading on sol · 🧵 ki.prj.demo'])
    expect(run(stop(`The run is still going.\n\n${footer}`, coordinated('how is the run doing?')))).toEqual(silent)
})

// The account part, `💳 <alias>`, is optional: with or without it, immediately before the thread line, a footer passes quietly.
test('the account part passes in a banner and in a one-line footer, and its absence still passes', () => {
  expect(run(stop(rebootstrap(heading, counts, items, '📍 reading on phone', '💳 work', thread), plain))).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, '💳 personal', thread), plain))).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, thread), plain))).toEqual(silent)
  for (const footer of [
    '🤖 With worker · 💳 work · Gilder (⚖️ 🔑 ki.guilds)',
    '🤖 With worker · 💳 unknown · 🧵 ki.prj.demo',
    '👤 With supervisor · 📍 reading on phone · 💳 work · Wayland (⚒️ 🔑 ki.cairn)',
    '🤖 With worker · Gilder (⚖️ 🔑 ki.guilds)'
  ])
    expect(run(stop(`The run is still going.\n\n${footer}`, coordinated('how is the run doing?')))).toEqual(silent)
  // The account part never stands in the thread line's place: the thread line must still be last.
  expect(run(stop('The run is still going.\n\n🤖 With worker · 💳 work', coordinated('how is the run doing?'))).reason).toBeDefined()
})

// A quiet seat, With worker with no work in hand, shows `💤 waiting for work` among the mode lines, and in a one-line
// footer after the glyph state; both pass quietly, beside or apart from the resting session's own line. Under any other
// state it warns, since only a With worker seat is quiet.
test('the quiet-seat line passes in a banner and in a one-line footer, and warns under another state', () => {
  const worker = '### 🤖 With worker · at 21:10 GMT'
  const zero = '🤖 0 do · 0 defer · 👤 0 do · 0 defer · ⛔ 0 blocked'
  expect(run(stop(rebootstrap(worker, zero, '💤 waiting for work', thread), plain))).toEqual(silent)
  expect(run(stop(rebootstrap(worker, zero, '💤 waiting for a message', '💤 waiting for work', '📍 reading on phone', '💳 work', thread), plain))).toEqual(silent)
  for (const footer of [
    '🤖 With worker · 💤 waiting for work · 💳 work · Sage (🪨 🔑 hnr.platform-guide)',
    '🤖 With worker · 💤 waiting for work · 🧵 ki.prj.demo',
    '🤖 With worker · 💤 waiting for work · 📍 reading on phone · 💳 unknown · 🧵 ki.prj.demo'
  ])
    expect(run(stop(`Nothing is running.\n\n${footer}`, coordinated('how is it going?')))).toEqual(silent)
  const misplaced = run(stop(rebootstrap(heading, counts, items, '💤 waiting for work', thread), plain))
  expect(misplaced.warning).toContain('the quiet-seat line 💤 waiting for work under a state other than 🤖 With worker')
  const oneLine = run(stop('Nothing is running.\n\n👤 With supervisor · 💤 waiting for work · 🧵 ki.prj.demo', coordinated('how is it going?')))
  expect(oneLine.warning).toContain('the quiet-seat line 💤 waiting for work')
})

test('a reply that opens a banner but leaves it unfinished is held back', () => {
  expect(run(stop(`Launched the run.\n\n${heading}\n\n${counts}`, plain)).reason).toStartWith("This reply's banner lacks the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last, ")
  expect(run(stop(`Launched the run.\n\n${thread}`, plain)).reason).toContain("the banner's ### state heading")
})

// The hook enforces the banner: every reply in a coordinating session closes with the banner and its thread line, not only the reply to an owner's mark or state word.
test("an owner's mark or state word in a coordinating session needs the banner", () => {
  for (const word of ['mark', 'Mark.', 'mark only', 'mark, status only', 'pause', 'done for now', 'snooze', 'with me', 'status', 'summary since 14:00', 'where are we', "what's the state"]) {
    const outcome = run(stop('Mark struck at 21:10.', coordinated(word)))
    expect(outcome.reason).toStartWith("This reply's banner lacks the banner's ### state heading and the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last, ")
  }
  const command = '<command-name>/ki-coordination</command-name>\n<command-args>drain</command-args>'
  expect(run(stop('Draining.', coordinated(command))).reason).toContain('the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>')
  expect(run(stop(`Mark struck.\n\n${shortBanner}`, coordinated('mark')))).toEqual(silent)
  // A subdirectory of the coordinating checkout counts.
  expect(run(stop('Mark noted.', coordinated('mark'), join(coordinating, '+', '_WORK'))).reason).toContain('the banner')
})

test('the same words are quiet in a conversational session or an ordinary checkout', () => {
  expect(run(stop('Mark noted.', transcript([{ owner: 'mark' }])))).toEqual(silent)
  expect(run(stop('Mark noted.', coordinated('mark'), ordinary))).toEqual(silent)
})

test('every reply in a coordinating session needs the banner, a plain answer, a wake and a meta line included', () => {
  const lacks = "This reply's banner lacks the banner's ### state heading and the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last, "
  expect(run(stop('The run is still going.', coordinated('how is the run doing?'))).reason).toStartWith(lacks)
  expect(run(stop('21:10 GMT - footer-hook finished.', coordinated('<task-notification>\n<task-id>b1</task-id>\nmark</task-notification>'))).reason).toStartWith(lacks)
  const metaLast = transcript([{ owner: 'Open ki.prj.demo', reply: rebootstrap(shortBanner) }, { owner: 'what next?' }, { owner: 'mark', meta: true }])
  expect(run(stop('Next is the review.', metaLast)).reason).toStartWith(lacks)
  // An Answer or an Update closing with the short banner passes, as a Position does.
  expect(run(stop(`The run is still going.\n\n${shortBanner}`, coordinated('how is the run doing?')))).toEqual(silent)
  expect(run(stop(`21:10 GMT - footer-hook finished.\n\n${shortBanner}`, coordinated('<task-notification>\n<task-id>b1</task-id>\n</task-notification>')))).toEqual(silent)
  // A thread line that is not last still holds the reply back.
  expect(run(stop(`${shortBanner}\n\nAnything else?`, coordinated('how is the run doing?'))).reason).toContain('the thread line as the very last line')
})

// An Update or Answer need not repeat the footer's information every time: it may close with one line, its state then
// its thread line, in place of the banner. The thread line inside it is held to the same checks, and a reply with none
// is held back.
test('an Update or Answer closing with the one-line footer passes, its thread line checked as a banner\'s', () => {
  const asked = coordinated('how is the run doing?')
  for (const footer of [
    '🤖 With worker · 🧵 ki.prj.demo',
    '👤 With supervisor · ⚒️ 🔑 ki.prj.demo',
    '👤 With supervisor · 🧵 ki.prj.demo',
    '🤖 → 👤 Handoff to supervisor · 📐 ki.cairn@information-architect',
    '🤖 With worker · Kitteth (🪨 🔑 cairn.apex)',
    '👤 With supervisor · Wayland (⚒️ 🔑 ki.cairn)'
  ]) {
    expect(run(stop(`The run is still going.\n\n${footer}`, asked))).toEqual(silent)
    expect(run(stop(`21:10 GMT - footer-hook finished.\n\n${footer}`, coordinated('<task-notification>\n<task-id>b1</task-id>\n</task-notification>')))).toEqual(silent)
  }
  // A session whose replies have closed only with the one-line footer is still a coordinating one.
  const oneLiners = transcript([{ owner: 'Open ki.prj.demo', reply: 'Started.\n\n🤖 With worker · 🧵 ki.prj.demo' }, { owner: 'and now?' }])
  expect(run(stop('Still going.', oneLiners)).reason).toStartWith("This reply's banner lacks the banner's ### state heading and the thread line, ")
})

test('a bare reply with no footer is still held back, and told of the one-line footer', () => {
  const outcome = run(stop('The run is still going.', coordinated('how is the run doing?')))
  expect(outcome.reason).toStartWith("This reply's banner lacks the banner's ### state heading and the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last, ")
  expect(outcome.reason).toContain('An Update or Answer may close instead with the one-line footer, <glyph state> · <thread line>, as 🤖 With worker · 🧵 <work-id>')
  // A one-line footer that is not last, or whose thread line is not one, closes nothing.
  for (const reply of ['Still going.\n\n🤖 With worker · 🧵 ki.prj.demo\n\nAnything else?', 'Still going.\n\n🤖 With worker · ki.prj.demo', 'Still going.\n\nWith worker · 🧵 ki.prj.demo'])
    expect(run(stop(reply, coordinated('how is the run doing?'))).reason).toContain('the thread line')
  // A report with a heading block or form line still needs its banner.
  expect(run(stop(rebootstrap('🤖 With worker · 🧵 ki.prj.demo'), plain)).reason).toContain("the banner's ### state heading")
  expect(run(stop(summary(art, '🤖 With worker · 🧵 ki.prj.demo'), plain)).reason).toContain("the banner's ### state heading")
  // In a reply with a heading block, the hint is not given.
  expect(run(stop(rebootstrap('🤖 With worker · 🧵 ki.prj.demo'), plain)).reason).not.toContain('one-line footer')
})

test('a named seat closing a one-line footer with its bare thread line is still held back', () => {
  const env = { XDG_CONFIG_HOME: configured }
  const asked = coordinated('how is the run doing?')
  expect(run(stop('Still going.\n\n🤖 With worker · 🪨 🔑 cairn.apex', asked), env).reason).toStartWith(
    "This reply's banner lacks the thread line in its named form, Kitteth (🪨 🔑 cairn.apex), since the seat's actor is named, under ki-coordination's Banner section. Give the reply again in full with it, "
  )
  expect(run(stop('Still going.\n\n👤 With supervisor · 📐 ki.cairn@information-architect', asked), env).reason).toContain('Quire (📐 ki.cairn@information-architect)')
  expect(run(stop('Still going.\n\n🤖 With worker · Kitteth (🪨 🔑 cairn.apex)', asked), env)).toEqual(silent)
  expect(run(stop('Still going.\n\n🤖 With worker · ⚖️ 🔑 ki.guilds', asked), env)).toEqual(silent)
  // The thread line's own warnings still apply inside the one-line footer.
  expect(run(stop('Still going.\n\n🤖 With worker · 📐 ki.cairn+architect', asked)).warning).toContain('a seat line in the earlier <work-id>+<role> form')
  expect(run(stop('Still going.\n\n🤖 With worker · 🧵 cairn.apex', asked))).toEqual(silent)
})

test('a session that has closed no reply with a thread line stays conversational, even in a coordinating checkout', () => {
  const chat = transcript([{ owner: 'What does the hook check?', reply: 'The footer.' }, { owner: 'And the reply block?' }])
  expect(run(stop('That too.', chat))).toEqual(silent)
  expect(run(stop('That too.', chat, roadless))).toEqual(silent)
})

// A peer's thread line, in a SendMessage to it or the message it sent back, is not the
// session's own; only a reply of the session's own closing with a thread line makes it a coordinating one.
test("a peer's thread line in a message to or from it never makes the session a coordinating one", () => {
  const kitteth = 'Kitteth (🪨 🔑 cairn.apex)'
  const path = join(root, 'cross-talk.jsonl')
  const entries = [
    { type: 'user', message: { role: 'user', content: 'Tell Kitteth the shots moved.' } },
    { type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'SendMessage', input: { to: kitteth, message: `Moved.\n\n${kitteth}` } }] } },
    { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: `Sent to ${kitteth}` }] } },
    { type: 'user', isMeta: true, origin: { kind: 'peer', name: kitteth }, message: { role: 'user', content: `<cross-session-message from-name="${kitteth}">\nThanks.\n\n${kitteth}\n</cross-session-message>` } },
    { type: 'progress', data: { message: { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: `Done.\n\n${kitteth}` }] } } } },
    { type: 'assistant', isSidechain: true, message: { role: 'assistant', content: [{ type: 'text', text: `Done.\n\n${kitteth}` }] } },
    { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: `Kitteth wrote:\n\n${kitteth}\n\nNoted.` }] } }
  ]
  writeFileSync(path, `${entries.map((entry) => JSON.stringify(entry)).join('\n')}\n`)
  expect(run(stop('Sent.', path))).toEqual(silent)
  const own = { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: rebootstrap(shortBanner) }] } }
  writeFileSync(path, `${[own, ...entries].map((entry) => JSON.stringify(entry)).join('\n')}\n`)
  expect(run(stop('Sent.', path)).reason).toContain('the thread line')
})

test('a banner quoted in a code fence is not a footer', () => {
  const quoted = ['The banner looks like this:', '```markdown', '## Summary', heading, thread, '```', 'Shall I adopt it?'].join('\n\n')
  expect(run(stop(quoted, plain))).toEqual(silent)
})

test('a session already continuing from a Stop hook is never held back again, only warned', () => {
  const outcome = run(stop(summaryBody, plain, coordinating, { stop_hook_active: true }))
  expect(outcome.reason).toBeUndefined()
  expect(outcome.warning).toStartWith(
    "Footer check: this Summary's footer has a footer without the banner's ### state heading and the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last, and no Knowledge Islands art"
  )
  expect(run(stop('Mark struck.', coordinated('mark'), coordinating, { stop_hook_active: true })).warning).toContain("a footer without the banner's")
  expect(run(stop(fullSummary, plain, coordinating, { stop_hook_active: true }))).toEqual(silent)
})

test('without the reply text the hook reads the last reply from the transcript', () => {
  const path = transcript([{ owner: 'summary', reply: withId(summary(art, heading, counts, items, listening, thread)) }])
  expect(run(stop(undefined, path)).warning).toContain('no 🗺️ roadmap line and no 📦 package line')
  expect(run(stop(undefined, transcript([{ owner: 'summary', reply: withId(fullSummary) }])))).toEqual(silent)
  expect(run(stop(undefined, join(root, 'gone.jsonl')))).toEqual(silent)
  expect(run(stop('', plain))).toEqual(silent)
})

test.each([
  '',
  '{not json',
  'null',
  '[]',
  '42',
  '"text"',
  '{"hook_event_name":"UserPromptSubmit","prompt":"mark"}',
  '{"hook_event_name":"SubagentStop","last_assistant_message":"## Summary since 20:00 GMT"}',
  '{"hook_event_name":"Stop","last_assistant_message":{}}',
  '{"hook_event_name":"Stop","stop_hook_active":"yes","last_assistant_message":"## Summary since 20:00 GMT"}'
])('unusable or foreign input %s fails open', (input) => {
  expect(run(input)).toEqual(silent)
})

test('a missing jq fails open', () => {
  expect(run(stop(summaryBody, plain), { PATH: '/nonexistent' }, '/bin/bash')).toEqual(silent)
})

test('the system Bash runs the same checks', () => {
  expect(run(stop(fullSummary, plain), {}, '/bin/bash')).toEqual(silent)
  expect(run(stop('Still going.\n\n🤖 With worker · 🧵 ki.prj.demo', coordinated('and now?')), {}, '/bin/bash')).toEqual(silent)
  expect(run(stop('Still going.\n\n🤖 With worker · 🪨 🔑 cairn.apex', coordinated('and now?')), { XDG_CONFIG_HOME: configured }, '/bin/bash').reason).toContain('Kitteth (🪨 🔑 cairn.apex)')
  expect(run(stop('Mark struck.', coordinated('mark')), {}, '/bin/bash').reason).toContain('the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>')
  expect(run(stop(summary(heading, counts, roadmap, pkg, items, listening, thread), plain), {}, '/bin/bash').warning).toContain('no Knowledge Islands art')
})

// The hook accepts both forms, blocks only a missing banner heading or thread line, and warns on the unusual. A seat with a role closes `<role glyph> 🔑 <work-id>`; ⭐, 🔧 and 🧵 in the role
// glyph's place pass with a warning under the role migration file.
const keyThread = '⚒️ 🔑 ki.prj.demo'
const keySummary = summary(art, heading, counts, roadmap, pkg, items, listening, keyThread)

test('a key-form Summary and banner pass, in the session name form of the role standard', () => {
  expect(run(stop(keySummary, plain))).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, '⚖️ 🔑 ki.reg.guilds'), plain))).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, '🏛️ 🔑 ki.sop.main'), plain))).toEqual(silent)
})

// A seat working in a package without its keys closes `<role glyph> <package>@<role>`, its catalogue glyph, no key and its seat's id, with
// `+<slug>` for a sub-package; the earlier `<work-id>+<role>` passes with a warning.
test('a keyless seat thread line passes as the thread line', () => {
  expect(run(stop(rebootstrap(heading, counts, items, listening, '📐 ki.cairn@information-architect'), plain))).toEqual(silent)
  expect(run(stop(summary(art, heading, counts, roadmap, pkg, items, listening, '🎨 ki.cairn@graphic-designer'), plain))).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, '🏗️ hnr.apex+website@technical-architect'), plain))).toEqual(silent)
  expect(run(stop(`${rebootstrap(heading, counts, items, listening, '📐 ki.cairn@information-architect')}\n\nAnything else?`, plain)).reason).toContain(
    'the thread line as the very last line'
  )
  expect(run(stop(rebootstrap(heading, counts, items, listening, '📐 ki.cairn+architect'), plain)).warning).toContain(
    'a seat line in the earlier <work-id>+<role> form'
  )
  const seated = transcript([
    { owner: 'Join the meeting', reply: rebootstrap(heading, counts, items, listening, '📐 ki.cairn@information-architect') },
    { owner: 'mark' }
  ])
  expect(run(stop('Mark struck.', seated)).reason).toContain('the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>')
})

// Where a seat's actor is named, the name comes first and the bare seat form follows in brackets: a named seat closes
// `<Name> (<seat form>)`, the name as its roster's `ki-name` writes it; an unnamed seat keeps the bare form.
test('a named seat thread line passes, keyholder or keyless, and is read as the bare form inside its brackets', () => {
  for (const line of [
    'Kitteth (🪨 🔑 cairn.apex)',
    'Eugene (🏛️ 🔑 5ge.apex)',
    'Hob Sol (🏠 🔑 personal.rig.sol)',
    'Quire (📐 ki.cairn@information-architect)'
  ]) {
    expect(run(stop(rebootstrap(heading, counts, items, listening, line), plain))).toEqual(silent)
    expect(run(stop(summary(art, heading, counts, roadmap, pkg, items, listening, line), plain))).toEqual(silent)
  }
  expect(run(stop(rebootstrap(heading, counts, items, listening, '⚖️ 🔑 ki.guilds'), plain))).toEqual(silent)
  expect(run(stop(`${rebootstrap(heading, counts, items, listening, 'Kitteth (🪨 🔑 cairn.apex)')}\n\nAnything else?`, plain)).reason).toContain(
    'the thread line as the very last line'
  )
  expect(run(stop(rebootstrap(heading, counts, items, listening, 'Kitteth (🦉⭐ 🔑 cairn.apex)'), plain)).warning).toContain(
    '⭐ or 🔧 beside the role glyph'
  )
  expect(run(stop(rebootstrap(heading, counts, items, listening, 'Quire (📐 ki.cairn+architect)'), plain)).warning).toContain(
    'a seat line in the earlier <work-id>+<role> form'
  )
  for (const invalid of ['Kitteth (🧵 cairn.apex)', '(🪨 🔑 cairn.apex) Kitteth', 'Kitteth (cairn.apex)'])
    expect(run(stop(rebootstrap(heading, counts, items, listening, invalid), plain)).reason).toContain('the thread line')
  const named = transcript([
    { owner: 'Open cairn.apex', reply: rebootstrap(heading, counts, items, listening, 'Kitteth (🪨 🔑 cairn.apex)') },
    { owner: 'mark' }
  ])
  expect(run(stop('Mark struck.', named)).reason).toContain('the thread line, <role glyph> 🔑 <work-id>')
})

// A bare `🪨 🔑 cairn.apex` must not pass where Kitteth holds the seat: the hook reads the seat's actor from the Cairn store that Cairn's config.toml names, and holds back a bare line it can name. An unnamed
// seat, a package or store it cannot find, and a named line pass, so a lookup never blocks.
test('a bare seat line whose actor the store names is held back with the named line', () => {
  const env = { XDG_CONFIG_HOME: configured }
  const bare = run(stop(rebootstrap(heading, counts, items, listening, '🪨 🔑 cairn.apex'), plain), env)
  expect(bare.reason).toStartWith(
    "This reply's banner lacks the thread line in its named form, Kitteth (🪨 🔑 cairn.apex), since the seat's actor is named, under ki-coordination's Banner section. Give the reply again in full with it, "
  )
  expect(run(stop(summary(art, heading, counts, roadmap, pkg, items, listening, '📐 ki.cairn@information-architect'), plain), env).reason).toContain(
    'Quire (📐 ki.cairn@information-architect)'
  )
  expect(run(stop(rebootstrap(heading, counts, items, listening, 'Kitteth (🪨 🔑 cairn.apex)'), plain), env)).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, 'Quire (📐 ki.cairn@information-architect)'), plain), env)).toEqual(silent)
  // Never twice in a row: the second pass only warns.
  expect(run(stop(rebootstrap(heading, counts, items, listening, '🪨 🔑 cairn.apex'), plain, coordinating, { stop_hook_active: true }), env).warning).toContain(
    'Kitteth (🪨 🔑 cairn.apex)'
  )
})

test('an unnamed seat, an unresolvable seat and an unconfigured store pass a bare line', () => {
  const env = { XDG_CONFIG_HOME: configured }
  expect(run(stop(rebootstrap(heading, counts, items, listening, '⚖️ 🔑 ki.guilds'), plain), env)).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, '🏛️ 🔑 5ge.apex'), plain), env)).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, '🎨 ki.cairn@graphic-designer'), plain), env)).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, thread), plain), env)).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, '🪨 🔑 cairn.apex'), plain))).toEqual(silent)
  expect(run(stop(rebootstrap(heading, counts, items, listening, '🪨 🔑 cairn.apex'), plain), { XDG_CONFIG_HOME: 'relative', HOME: unconfigured })).toEqual(silent)
})

// The report heading links only its package's `_index.md` in the Cairn store, by absolute path, never a repository,
// README or theme note, and the whole heading is that one link, the package's name, as
// `Cairn › apex`, so `State of play`, a theme or a title outside the link drifts. The hook warns, never blocks.
test('a report heading that is not one link to its package entry file passes with a warning', () => {
  const headed = (h1: string): string => rebootstrap(heading, counts, items, listening, keyThread).replace(/^# .*$/m, h1)
  for (const good of [
    '# [Cairn › apex](/Users/me/cairn-store/work/cairn/cairn.apex/_index.md)',
    '# [KI › ways-of-working](/Users/me/cairn-store/work/ki/ki.ways-of-working/_index.md)',
    '# [Personal › rig › sol](/s/work/personal/personal.rig.sol/_index.md)',
    '# [Personal › inbox](/s/work/personal/personal.inbox/_index.md) › migrate-phase1'
  ])
    expect(run(stop(headed(good), plain))).toEqual(silent)
  for (const [bad, warning] of [
    ['# [Personal › tower](/Users/me/personal-tower/README.md)', 'whose link is not its package'],
    ['# [Personal](/s/work/personal/personal.apex/_index.md) › State of play', 'not one link covering its whole text'],
    ['# Model › [Ways of working](/s/work/ki/ki.ways-of-working/_index.md)', 'not one link covering its whole text'],
    ['# [Inbox](/s/work/personal/personal.inbox/_index.md)', 'not one link covering its whole text'],
    ['# [Model](/p/Streams/Themes/model.md) › [Ways of working](/s/work/ki/ki.ways-of-working/_index.md)', 'whose link is not its package'],
    ['# Tower › Personal > Tower', 'links no package'],
    ['# [KI › demo](work/ki/ki.demo/_index.md)', 'whose link is not its package']
  ]) {
    const outcome = run(stop(headed(bad ?? ''), plain))
    expect(outcome.reason).toBeUndefined()
    expect(outcome.warning).toContain(warning ?? '')
  }
  expect(run(stop(headed('# [Personal](/s/work/personal/personal.apex/_index.md) › State of play'), plain)).warning).not.toContain(
    'State of play'
  )
  // A heading inside a fence is quoted, not the reply's own.
  const quoted = headed('# [KI › demo](/s/work/ki/ki.demo/_index.md)').replace(
    'Coordinator for ki.prj.demo.',
    'Coordinator for ki.prj.demo.\n\n```markdown\n# [Tower](/x/README.md)\n```'
  )
  expect(run(stop(quoted, plain))).toEqual(silent)
})

test('a key-form thread line that is not last is held back', () => {
  expect(run(stop(`${keySummary}\n\nAnything else?`, plain)).reason).toStartWith(
    "This Summary's footer lacks the thread line as the very last line, "
  )
})

test('⭐, 🔧 or 🧵 standing as the role glyph passes with a warning', () => {
  for (const line of ['🦉⭐ 🔑 personal.reg.inbox-terra', '🎨🔧 🔑 ki.prj.demo'])
    expect(run(stop(rebootstrap(heading, counts, items, listening, line), plain)).warning).toContain('⭐ or 🔧 beside the role glyph')
  expect(run(stop(rebootstrap(heading, counts, items, listening, '🧵 🔑 ki.prj.demo'), plain)).warning).toContain(
    "🧵 in the role glyph's place"
  )
})

test("an owner's mark word engages after an earlier key-form reply, and a conversational session stays quiet", () => {
  const keyed = transcript([
    { owner: 'Open ki.prj.demo', reply: rebootstrap(heading, counts, items, listening, keyThread) },
    { owner: 'mark' }
  ])
  expect(run(stop('Mark struck.', keyed)).reason).toContain('the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>')
  const conversational = transcript([{ owner: 'What is a 🔑 for?', reply: 'The keyholder mark.' }, { owner: 'mark' }])
  expect(run(stop('Marked.', conversational))).toEqual(silent)
})

// In every session, coordinating or not, a reply asking the owner to decide,
// a fenced `text` block holding `<TAG> <letter>` lines, needs the block to open with a `1 · ` group heading and every
// such line to carry `(high)`, `(medium)` or `(low)` after the letter. Each
// line needs its `: <gloss>` too, and each tag takes one line only, the recommended option's, never alternatives.
// The clock's own time, so the reply id check stays quiet.
const replyId = `**Reply ${new Date().toISOString().slice(11, 16)}**`
const decision = (...block: string[]): string =>
  [replyId, 'Two things need your word: whether to push now, and whether to keep the old hook.', ['```text', ...block, '```'].join('\n')].join('\n\n')
const shape =
  "under ki-coordination's owner report, a reply block opens with a 1 · <what the group is> heading and gives each tag one line, its recommended option only, reading <TAG> <letter> (high), (medium) or (low): <gloss>, every query carrying one recommended option"
const conversation = transcript([{ owner: 'Should we push?' }])

test('a conversational reply with a well-formed reply block passes, glosses and all', () => {
  const block = decision(
    "1 · Landing, can run while you're away",
    'PUSH a (high): push now',
    'HOOK-KEEP b (low): keep the old hook',
    '',
    '2 · Later',
    '04-RULE2 a (medium): the second rule'
  ).replace('whether to keep the old hook.', 'whether to keep the old hook. Confidence checks on the second rule: read the standard.')
  expect(run(stop(block, conversation, ordinary))).toEqual(silent)
  expect(run(stop(block, conversation))).toEqual(silent)
  expect(run(stop(block, join(root, 'gone.jsonl'), join(root, 'missing')))).toEqual(silent)
})

test('a reply block without its first group heading is held back in any session', () => {
  const outcome = run(stop(decision('PUSH a (high): push now'), conversation, ordinary))
  expect(outcome.reason).toBe(
    `This reply's reply block does not open with its first group heading, 1 · <what the group is>; ${shape}. Give the reply again in full with the reply block put right, since the last text is what the owner reads.`
  )
  expect(run(stop(decision('2 · Later', 'PUSH a (high): push now'), conversation, ordinary)).reason).toContain('does not open with its first group heading')
})

test('a reply block line without its confidence is held back, naming the line', () => {
  expect(run(stop(decision('1 · Now', 'PUSH a'), conversation, ordinary)).reason).toStartWith(
    "This reply's reply block has a line without (high), (medium) or (low) after the letter: PUSH a; "
  )
  const outcome = run(stop(decision('PUSH a', 'HOOK-KEEP b (certain)', 'GLOSS c: no confidence'), conversation, ordinary))
  expect(outcome.reason).toStartWith(
    "This reply's reply block does not open with its first group heading, 1 · <what the group is> and has lines without (high), (medium) or (low) after the letter: PUSH a, HOOK-KEEP b, GLOSS c; "
  )
})

test('a reply block line without its gloss is held back, naming the line', () => {
  expect(run(stop(decision('1 · Now', 'PUSH a (high)'), conversation, ordinary)).reason).toBe(
    `This reply's reply block has a line without : <gloss> after the confidence: PUSH a; ${shape}. Give the reply again in full with the reply block put right, since the last text is what the owner reads.`
  )
  for (const line of ['PUSH a (high):', 'PUSH a (high): ', 'PUSH a (high) push now', 'PUSH a (high):push now'])
    expect(run(stop(decision('1 · Now', line), conversation, ordinary)).reason).toContain('without : <gloss> after the confidence: PUSH a')
  // A line without its confidence is named for that alone.
  expect(run(stop(decision('1 · Now', 'PUSH a'), conversation, ordinary)).reason).not.toContain('<gloss> after the confidence')
})

test('a tag given more than once, offering alternatives, is held back, naming the tag', () => {
  expect(run(stop(decision('1 · Now', 'PUSH a (high): push now', 'PUSH b (low): wait for review'), conversation, ordinary)).reason).toBe(
    `This reply's reply block gives a tag more than once, offering alternatives: PUSH; ${shape}. Give the reply again in full with the reply block put right, since the last text is what the owner reads.`
  )
  // Across groups too, and each tag is named once however often it repeats.
  expect(
    run(stop(decision('1 · Now', 'PUSH a (high): push now', 'KEEP a (high): keep it', '', '2 · Later', 'PUSH b (low): wait', 'KEEP b (low): drop it', 'PUSH c (low): never'), conversation, ordinary)).reason
  ).toStartWith("This reply's reply block gives tags more than once, offering alternatives: PUSH, KEEP; ")
  // A tag may stand once in each of two separate blocks.
  const twoBlocks = [decision('1 · Now', 'PUSH a (high): push now'), '```text\n1 · Again\nPUSH a (high): push now\n```'].join('\n\n')
  expect(run(stop(twoBlocks, conversation, ordinary))).toEqual(silent)
})

test('every fault in a reply block is named together', () => {
  expect(run(stop(decision('PUSH a', 'KEEP a (high)', 'KEEP b (low): drop it'), conversation, ordinary)).reason).toStartWith(
    "This reply's reply block does not open with its first group heading, 1 · <what the group is>, has a line without (high), (medium) or (low) after the letter: PUSH a, has a line without : <gloss> after the confidence: KEEP a and gives a tag more than once, offering alternatives: KEEP; "
  )
})

// Every option set gives one recommendation, so a line giving ? in place of the recommended option's letter is held
// back, whatever follows it, and the retired `(your call)` form with it.
test('a ? line in place of a recommendation is held back, naming the line', () => {
  for (const line of [
    'NAME ? (your call): pick the name',
    'NAME ? (your call)',
    'NAME ?',
    'NAME ?: pick the name',
    'NAME ? (high): pick the name'
  ])
    expect(run(stop(decision('1 · Now', line), conversation, ordinary)).reason).toBe(
      `This reply's reply block has a line with ? in place of the recommended letter: NAME ?; ${shape}. Give the reply again in full with the reply block put right, since the last text is what the owner reads.`
    )
  expect(
    run(stop(decision('1 · Now', 'PUSH a (high): push now', 'NAME ? (your call): pick the name'), conversation, ordinary)).reason
  ).toContain("with ? in place of the recommended letter: NAME ?")
  expect(run(stop(decision('NAME ? (your call): pick the name'), conversation, ordinary)).reason).toContain('does not open with its first group heading')
})

// Only a ? where the letter goes is held back: a gloss may still ask a question.
test('a gloss holding a ? passes', () => {
  expect(run(stop(decision('1 · Now', 'NAME a (high): is Cairn the name?', 'PUSH a (high): push now?'), conversation, ordinary))).toEqual(silent)
})

// A medium or low confidence, in a reply-block line or a query's recommended option, needs its Confidence checks
// somewhere in the reply, found under that label or under To raise confidence or What would raise it; their absence
// warns and never holds the reply back.
const raise =
  "Confidence checks missing: this reply gives a medium or low confidence but no Confidence checks, which say what check, fact, document or answer would move the confidence up a level. It was let through; ki-coordination's queries standard, 4.1.1, asks for them with every medium or low confidence, and with a high one wherever anything would raise it."

test('a medium or low reply-block line without Confidence checks warns', () => {
  for (const line of ['PUSH a (medium): push now', 'HOOK-KEEP a (low): keep the old hook'])
    expect(run(stop(decision('1 · Now', 'NAME a (high): call it Cairn', line), conversation, ordinary))).toMatchObject({ status: 0, warning: raise })
  // Warns the same on a second stop in a row, since it never held the reply back.
  expect(run(stop(decision('1 · Now', 'PUSH a (medium): push now'), conversation, ordinary, { stop_hook_active: true })).warning).toBe(raise)
})

test('a medium or low recommended option without Confidence checks warns', () => {
  for (const option of [
    'a) (recommended, confidence medium - a real case for waiting) keep 18 December',
    'a) (recommended, confidence low - a fact is missing) keep 18 December',
    '1. **Keep it** _(recommended, medium confidence)_. Why: it can be undone.',
    'a) (Recommended, Low confidence - a close call) keep it'
  ])
    expect(run(stop(`${replyId}\n\n${option}`, conversation, ordinary)).warning).toBe(raise)
})

test('Confidence checks anywhere in the reply keep the warning quiet', () => {
  expect(run(stop(`${decision('1 · Now', 'PUSH a (medium): push now')}\n\n**Confidence checks:** read the log.`, conversation, ordinary))).toEqual(silent)
  expect(run(stop(`${replyId}\n\na) (recommended, confidence medium - a real case for waiting) keep it\n\nConfidence checks: ask the owner.`, conversation, ordinary))).toEqual(silent)
  expect(run(stop(`${replyId}\n\na) (recommended, confidence low - a fact is missing) keep it\n\nconfidence checks, check the log.`, conversation, ordinary))).toEqual(silent)
})

test('the older labels To raise confidence and What would raise it keep the warning quiet too', () => {
  for (const label of ['**To raise confidence:** read the log.', 'To raise the confidence: ask the owner.', 'to raise confidence, check the log.', '**What would raise it:** read the log.', 'What would raise the confidence: ask the owner.'])
    for (const reply of [
      `${decision('1 · Now', 'PUSH a (medium): push now')}\n\n${label}`,
      `${replyId}\n\na) (recommended, confidence low - a fact is missing) keep it\n\n${label}`
    ])
      expect(run(stop(reply, conversation, ordinary))).toEqual(silent)
})

test('a single Confidence check keeps the warning quiet, and What would raise must end its label', () => {
  expect(run(stop(`${decision('1 · Now', 'PUSH a (medium): push now')}\n\n**Confidence check:** read the log.`, conversation, ordinary))).toEqual(silent)
  expect(run(stop(`${decision('1 · Now', 'PUSH a (medium): push now')}\n\nWhat would raise its odds is unclear.`, conversation, ordinary)).warning).toBe(raise)
})

test('a medium or low confidence with neither label still warns', () => {
  expect(run(stop(`${decision('1 · Now', 'PUSH a (medium): push now')}\n\nThe confidence is medium; check it later.`, conversation, ordinary)).warning).toBe(raise)
  expect(run(stop(`${replyId}\n\na) (recommended, confidence low - a fact is missing) keep it\n\nRaising it needs a check.`, conversation, ordinary)).warning).toBe(raise)
})

test('high confidence, and other uses of the words, do not warn', () => {
  expect(run(stop(decision('1 · Now', 'PUSH a (high): push now'), conversation, ordinary))).toEqual(silent)
  expect(run(stop(`${replyId}\n\na) (recommended, confidence high - the patch is on main) push it\n\nThe medium and low confidence levels are explained in the standard.`, conversation, ordinary))).toEqual(silent)
})

test('the Confidence checks warning joins a reply block warning but never holds a reply back', () => {
  const outcome = run(stop(decision('1 · Now', 'PUSH a (medium)'), conversation, ordinary, { stop_hook_active: true }))
  expect(outcome.warning).toStartWith("Reply block check: this reply's reply block has a line without : <gloss>")
  expect(outcome.warning).toEndWith(raise)
  // A reply held back for its block is held on the block alone; the re-given reply is then checked for this too.
  expect(run(stop(decision('1 · Now', 'PUSH a (medium)'), conversation, ordinary)).reason).not.toContain('Confidence checks')
})

test('a tag given twice is held back when one of its lines is a ? line', () => {
  for (const block of [
    ['1 · Now', 'NAME a (high): call it Cairn', 'NAME ? (your call): pick the name'],
    ['1 · Now', 'NAME ? (your call): pick the name', '', '2 · Later', 'NAME ? (your call): pick it again']
  ])
    expect(run(stop(decision(...block), conversation, ordinary)).reason).toContain(
      'gives a tag more than once, offering alternatives: NAME; '
    )
})

test('text blocks that ask nothing stay quiet', () => {
  for (const reply of [
    ['Here is the art:', art].join('\n\n'),
    ['The log:', '```text', 'hello world', 'A b', 'TODO write the tests', 'M a', '```'].join('\n'),
    ['The shape:', '```text', '1 · <what the group is>', '<TAG> a (high)', '```'].join('\n'),
    ['Quoted inside another fence:', '````markdown', '```text', 'PUSH a', '```', '````'].join('\n'),
    ['A Markdown block:', '```markdown', 'PUSH a', '```'].join('\n'),
    'No block at all: PUSH a.'
  ])
    expect(run(stop(reply, conversation, ordinary))).toEqual(silent)
})

test('a reply block left unclosed at the end of the reply is still read', () => {
  expect(run(stop(`${replyId}\n\n\`\`\`text\n1 · Now\nPUSH a (high): push now`, conversation, ordinary))).toEqual(silent)
  expect(run(stop(`${replyId}\n\n\`\`\`text\nPUSH a (high): push now`, conversation, ordinary)).reason).toContain('does not open with its first group heading')
})

test('a reply block is never held back twice in a row, only warned', () => {
  const outcome = run(stop(decision('1 · Now', 'PUSH a'), conversation, ordinary, { stop_hook_active: true }))
  expect(outcome.warning).toBe(
    `Reply block check: this reply's reply block has a line without (high), (medium) or (low) after the letter: PUSH a; ${shape}. It was let through, since the hook never holds a reply back twice in a row.`
  )
})

test("a coordinating reply's reply block and footer are checked together", () => {
  const withBlock = (block: string): string => fullSummary.replace('None.', `### PUSH - Push now\n\n${block}`)
  expect(run(stop(`${replyId}\n\n${withBlock('```text\n1 · Now\nPUSH a (high): push now\n```')}`, plain))).toEqual(silent)
  expect(run(stop(withBlock('```text\nPUSH a (high): push now\n```'), plain)).reason).toStartWith(
    "This reply's reply block does not open with its first group heading, 1 · <what the group is>; "
  )
  const both = run(stop(summaryBody.replace('None.', '```text\n1 · Now\nPUSH a\n```'), plain))
  expect(both.reason).toStartWith(
    "This Summary's footer lacks the banner's ### state heading and the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last, under ki-coordination's Banner section. This reply's reply block has a line without (high), (medium) or (low) after the letter: PUSH a; "
  )
  expect(both.reason).toContain('Give the reply again in full with them, since the last text is what the owner reads. It also has no Knowledge Islands art')
  const warned = run(stop(withBlock('```text\n1 · Now\nPUSH a\n```').replace(`\n\n${art}`, ''), plain))
  expect(warned.reason).toEndWith(
    "Give the reply again in full with the reply block put right, since the last text is what the owner reads. The Summary's footer also has no Knowledge Islands art above the banner; keep that only where the owner asked for it."
  )
})

// One table holds every glyph, and a banner item takes an agreed glyph alone, a provisional glyph with its word in brackets, or the bracketed word alone. The hook
// warns on an agreed glyph with brackets, from its own copy of the table, which this test holds to the standard.
test("the hook's agreed glyphs are the standard's one table of glyphs", () => {
  const bare = (glyph: string): string => glyph.replace(/\uFE0F/gu, '')
  const standard = readFileSync(
    resolve(import.meta.dir, '..', '..', 'skills', 'work', 'ki-coordination', 'references', 'standard-coordination.md'),
    'utf8'
  )
  const lines = (standard.split('**One table of glyphs.**')[1] ?? '').split('\n')
  const start = lines.findIndex((line) => line.startsWith('| '))
  const end = lines.findIndex((line, at) => at > start && !line.startsWith('|'))
  const table = lines
    .slice(start + 2, end)
    .flatMap((line) => [...(line.split('|')[1] ?? '').matchAll(/`([^`]+)`/gu)].map((match) => bare(match[1] ?? '')))
  const copy = /^agreed='([^']*)'$/mu.exec(readFileSync(script, 'utf8'))?.[1]?.split(' ').map(bare)
  expect(table.length).toBeGreaterThan(20)
  expect(copy?.sort()).toEqual(table.sort())
})

test('a banner item with an agreed glyph and brackets warns; a provisional glyph or a bracketed word passes', () => {
  const banner = (item: string): string => summary(art, heading, counts, roadmap, pkg, item, listening, thread)
  for (const item of [
    '- 👤 do · FOOTER-HOOK · owner · at 21:10',
    '- 👤 defer · CAPITAL-INOUT · owner · after Repository shapes (11)',
    '- 🤖 defer · RIG-RELEASE-GOV · Ferris · until 4 December',
    '- 🌀 [rebasing] ki-agent-backpack · run/rebase · at 21:10',
    '- [rebasing] ki-agent-backpack · run/rebase · at 21:10'
  ])
    expect(run(stop(banner(item), plain))).toEqual(silent)
  for (const item of [
    '- 👤 [with you] FOOTER-HOOK · owner · at 21:10',
    '- ⛔ [blocked] 2 queries in the change documents',
    '- ⛔ [blocked] 2 queries in the change documents',
    '- 🤖 [rebasing] ki-agent-backpack · run/rebase · at 21:10'
  ])
    expect(run(stop(banner(item), plain)).warning).toContain('a banner item pairing an agreed glyph with a bracketed state word')
  expect(run(stop(banner('- 👤 [with you] FOOTER-HOOK · owner · at 21:10'), plain), {}, '/bin/bash').warning).toContain(
    'a banner item pairing an agreed glyph'
  )
})

// The hook lets any turn end silently. Orca tells nobody of a reply whose last line is NO_REPLY,
// though its chat still shows any text before it.
const orcaMail = (kind: string, from = 'ORCA_SESSION_ID:ABC (orca_session_id:abc)'): string =>
  [
    `──── From: ${from} (${kind}) ────`,
    'Subject: A rule landed',
    'Nothing to answer.',
    '────────────────────────────────────────────────────────────'
  ].join('\n')

test('a last NO_REPLY line after a well-formed footer passes, and the rest is checked as usual', () => {
  const asked = coordinated('how is the run doing?')
  expect(run(stop(`${rebootstrap(shortBanner)}\n\nNO_REPLY`, plain))).toEqual(silent)
  expect(run(stop(`${fullSummary}\nNO_REPLY\n`, plain))).toEqual(silent)
  expect(run(stop('Still going.\n\n🤖 With worker · 🧵 ki.prj.demo\nNO_REPLY', asked))).toEqual(silent)
  expect(run(stop('Still going.\n\nNO_REPLY', asked)).reason).toContain('the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last')
  expect(run(stop(`${rebootstrap(shortBanner)}\n\nAnything else?\n\nNO_REPLY`, plain)).reason).toContain('the thread line as the very last line')
  expect(run(stop(summary(heading, counts, roadmap, pkg, items, listening, thread, 'NO_REPLY'), plain)).warning).toContain('no Knowledge Islands art')
  // NO_REPLY inside a line, or not last, is no quiet ending.
  expect(run(stop('Still going.\n\n🤖 With worker · 🧵 ki.prj.demo NO_REPLY', asked)).reason).toContain('the thread line')
  expect(run(stop('Still going.\n\n🤖 With worker · 🧵 ki.prj.demo\nNO_REPLY\nMore.', asked)).reason).toContain('the thread line')
  expect(run(stop(`${rebootstrap(shortBanner)}\n\nNO_REPLY`, plain), {}, '/bin/bash')).toEqual(silent)
})

test('a reply of NO_REPLY alone passes on any turn, in every session', () => {
  const image = [{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AA==' } }]
  const owners: readonly Turn['owner'][] = [
    orcaMail('status'),
    orcaMail('handoff'),
    orcaMail('question'),
    `${orcaMail('status')}\n\n${orcaMail('handoff')}`,
    '<task-notification>\n<task-id>b1</task-id>\n</task-notification>',
    'how is the run doing?',
    image
  ]
  for (const owner of owners) {
    expect(run(stop('NO_REPLY', coordinated(owner)))).toEqual(silent)
    expect(run(stop('NO_REPLY', coordinated(owner)), {}, '/bin/bash')).toEqual(silent)
  }
  // A conversational session, a reply read from the transcript alone and a second stop pass it too.
  expect(run(stop('NO_REPLY', transcript([{ owner: 'and now?' }])))).toEqual(silent)
  expect(run(stop(undefined, transcript([{ owner: 'Open ki.prj.demo', reply: rebootstrap(shortBanner) }, { owner: orcaMail('handoff'), reply: 'NO_REPLY' }])))).toEqual(silent)
  expect(run(stop('NO_REPLY', coordinated('and now?'), coordinating, { stop_hook_active: true }))).toEqual(silent)
  // It carries no reply id, so a clock far from any id raises no warning.
  expect(run(stop('NO_REPLY', coordinated('and now?')), at('14:00'))).toEqual(silent)
})

test('a bare NO_REPLY is the whole reply, whitespace aside, and nothing else passes as one', () => {
  const asked = coordinated(orcaMail('handoff'))
  for (const reply of ['  NO_REPLY', 'NO_REPLY  \n', '\n\t NO_REPLY \n\n']) {
    expect(run(stop(reply, asked))).toEqual(silent)
    expect(run(stop(reply, asked), {}, '/bin/bash')).toEqual(silent)
  }
  // Any other text, the marker dressed or worded round, a reply id before it included, is checked as a reply and asks for its banner.
  for (const reply of ['NO_REPLY.', '**NO_REPLY**', 'NO_REPLY, noted', 'Noted. NO_REPLY', 'Noted.\nNO_REPLY', '**Reply 10:51**\n\nNO_REPLY']) {
    expect(run(stop(reply, asked)).reason).toContain("the banner's ### state heading")
  }
})

test('a reply closing its footer before NO_REPLY still makes the session a coordinating one', () => {
  const quietly = transcript([{ owner: 'Open ki.prj.demo', reply: 'Started.\n\n🤖 With worker · 🧵 ki.prj.demo\n\nNO_REPLY' }, { owner: 'and now?' }])
  expect(run(stop('Still going.', quietly)).reason).toContain('the thread line')
})

// The hook holds a reply back once when its id is more than 2 minutes from the clock's UTC time, and warns the second time.
const clockBin = join(root, 'clock')
mkdirSync(clockBin, { recursive: true })
writeFileSync(join(clockBin, 'date'), '#!/bin/sh\nprintf "%s\\n" "$KI_TEST_UTC"\n', { mode: 0o755 })
const at = (utc: string): Record<string, string> => ({ PATH: `${clockBin}:${process.env.PATH ?? ''}`, KI_TEST_UTC: utc })

test('a reply id within 2 minutes of the clock passes, across midnight too', () => {
  for (const [id, utc] of [
    ['13:27', '13:27'],
    ['13:27', '13:29'],
    ['13:27', '13:25'],
    ['23:59', '00:01'],
    ['00:01', '23:59']
  ])
    expect(run(stop(`**Reply ${id}**\n\nDone.`, plain), at(utc))).toEqual(silent)
  const now = new Date().toISOString().slice(11, 16)
  expect(run(stop(`**Reply ${now}**\n\nDone.`, plain))).toEqual(silent)
})

test('a reply id more than 2 minutes from the clock is held back, and let through with a warning the second time', () => {
  expect(run(stop('**Reply 13:27**\n\nDone.', plain), at('13:30')).reason).toBe(
    "Reply id check: this reply's id, Reply 13:27, is 3 minutes from the clock's 13:30 UTC. Read it with date -u +%H:%M as the reply is written, under ki-coordination's reply id rule. Read the clock and give the reply again in full with the right id, since the last text is what the owner reads."
  )
  expect(run(stop('**Reply 23:50**\n\nDone.', plain), at('00:02')).reason).toContain('is 12 minutes from')
  expect(run(stop('**Reply 00:10**\n\nDone.', plain), at('23:55')).reason).toContain('is 15 minutes from')
  expect(run(stop('\n**Reply 09:00** · a late one\n\nDone.', plain), at('21:00')).reason).toContain('is 720 minutes from')
  expect(run(stop('**Reply 13:27**\n\nDone.', plain), at('13:40'), '/bin/bash').reason).toContain('is 13 minutes from')
  const again = run(stop('**Reply 13:27**\n\nDone.', plain, coordinating, { stop_hook_active: true }), at('13:40'))
  expect(again.reason).toBeUndefined()
  expect(again.warning).toContain('is 13 minutes from')
  expect(again.warning).toContain('never holds a reply back twice in a row')
  // Only the first line counts, and only in the id's own form; an id anywhere else, or in another form, is no id. An unreadable clock says nothing.
  expect(run(stop('Done.\n\n**Reply 09:00**', plain, coordinating, {}, true), at('13:40')).reason).toContain('has no **Reply HH:MM** id opening it')
  expect(run(stop('**Reply 9:00**\n\nDone.', plain, coordinating, {}, true), at('13:40')).reason).toContain('has no **Reply HH:MM** id opening it')
  expect(run(stop('**Reply 13:27**\n\nDone.', plain), at('soon'))).toEqual(silent)
  // Beside a footer that is held back, the id's note rides along in the reason.
  expect(run(stop('**Reply 13:27**\n\nStill going.', coordinated('and now?')), at('14:00')).reason).toContain("Reply id check: this reply's id, Reply 13:27, is 33 minutes")
  expect(run(stop('**Reply 14:00**\n\nStill going.', coordinated('and now?')), at('14:00')).reason).not.toContain('Reply id check')
  // Beside other warnings, it joins them.
  const warned = run(stop(`**Reply 13:27**\n\n${summary(heading, counts, roadmap, pkg, items, listening, thread)}`, plain, coordinating, { stop_hook_active: true }), at('14:00')).warning
  expect(warned).toContain('no Knowledge Islands art')
  expect(warned).toContain('is 33 minutes from')
})

test('a reply to the owner with no id opening it is held back, and let through with a warning the second time', () => {
  const missing =
    "Reply id check: this reply has no **Reply HH:MM** id opening it. Every reply to the owner opens with its id as a bold first line, the UTC time read with date -u +%H:%M as the reply is written, under ki-coordination's reply id rule. Read the clock and give the reply again in full with the right id, since the last text is what the owner reads."
  expect(run(stop('Done.', plain, coordinating, {}, true)).reason).toBe(missing)
  expect(run(stop('Done.', plain, coordinating, {}, true), {}, '/bin/bash').reason).toBe(missing)
  expect(run(stop('Done.', coordinated('and now?'), coordinating, {}, true)).reason).toContain('has no **Reply HH:MM** id opening it')
  const again = run(stop('Done.', plain, coordinating, { stop_hook_active: true }, true))
  expect(again.reason).toBeUndefined()
  expect(again.warning).toContain('has no **Reply HH:MM** id opening it')
  expect(again.warning).toContain('never holds a reply back twice in a row')
})

test('a bare NO_REPLY, a turn with no text, a correct id and an id read at the clock pass', () => {
  expect(run(stop('NO_REPLY', plain, coordinating, {}, true))).toEqual(silent)
  expect(run(stop(undefined, plain, coordinating, {}, true))).toEqual(silent)
  expect(run(stop('**Reply 13:27**\n\nDone.', plain, coordinating, {}, true), at('13:28'))).toEqual(silent)
  expect(run(stop('**Reply 13:27**\n\nDone.', plain, coordinating, {}, true), at('13:31')).reason).toContain('is 4 minutes from')
})
