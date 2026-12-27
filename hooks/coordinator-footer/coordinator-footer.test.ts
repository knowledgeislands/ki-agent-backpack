import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tempDir } from '#temp-dir'

const script = resolve(import.meta.dir, 'coordinator-footer.sh')
const root = tempDir('ki-coordinator-footer-')
// Two coordinating checkouts and an ordinary directory.
const coordinating = join(root, 'harness')
const roadless = join(root, 'capital')
const ordinary = join(root, 'ordinary')
for (const checkout of [coordinating, roadless]) {
  mkdirSync(join(checkout, '+', '_WORK', 'ki.prj.demo'), { recursive: true })
  writeFileSync(join(checkout, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-coordination]\n')
  spawnSync('git', ['init', '--quiet'], { cwd: checkout })
}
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

const art = [
  '```text',
  '  /==================================================================================\\',
  ' /                                 KNOWLEDGE  ISLANDS                                 \\',
  '|======================================================================================|',
  '```'
].join('\n')
const thread = '🧵 ki.prj.demo'
const footer = `🤖 With worker · ${thread}`
const keyThread = '⚒️ 🔑 ki.prj.demo'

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

// An earlier reply closed with a footer makes the session a coordinating one.
const coordinated = (owner: Turn['owner'], meta = false): string =>
  transcript([{ owner: 'Open ki.prj.demo', reply: `Started.\n\n${footer}` }, { owner, meta }])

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

const lost =
  'its footer as the last line, <glyph state> · <thread line>, with at most 📍 reading on <where> and 💳 <alias> between the state and the thread line'
const held = (missing: string): string =>
  `This reply lacks ${missing}, under ki-coordination's Footer section. Give the reply again in full with it, since the last text is what the owner reads.`

test('the hook ships executable', () => {
  expect(statSync(script).mode & 0o111).toBe(0o111)
})

test('every form of the footer passes, with each of the six states and each thread line form', () => {
  const asked = coordinated('and now?')
  for (const state of [
    '🤖 With worker',
    '🤖 → 👤 Handoff to supervisor',
    '👤 With supervisor',
    '👤 → 🤖 Handoff to worker',
    '→ 🎯 Handoff to ki.guilds',
    '🏁 Finished'
  ])
    for (const path of [plain, asked]) expect(run(stop(`Done.\n\n${state} · ${thread}`, path))).toEqual(silent)
  for (const line of [
    `🤖 With worker · ${thread}`,
    `🤖 With worker · 📍 reading on phone · ${thread}`,
    `🤖 With worker · 💳 work · ${thread}`,
    `👤 With supervisor · 📍 reading on terra · 💳 work · ${thread}`,
    `🤖 With worker · ${keyThread}`,
    '🤖 With worker · 📐 ki.cairn@information-architect',
    '🤖 With worker · 🏗️ hnr.apex+website@technical-architect',
    '🤖 With worker · ⚖️ 🔑 ki.guilds',
    '👤 With supervisor · 📍 reading on phone · Hazel (⚒️ 🔑 ki.cairn)'
  ])
    for (const path of [plain, asked]) expect(run(stop(`Done.\n\n${line}`, path))).toEqual(silent)
})

test('the thread line closes the reply: a footer that is not last, or a bare thread line, is held back in a coordinating session', () => {
  const asked = coordinated('and now?')
  for (const reply of [
    `Still going.\n\n${footer}\n\nAnything else?`,
    `Still going.\n\n${thread}`,
    'Still going.',
    `Still going.\n\n🤖 With worker · ${thread} NO_REPLY`,
    `Still going.\n\n🤖 With worker · ${thread}\nNO_REPLY\nMore.`,
    'Still going.\n\n🤖 With worker · ki.prj.demo',
    `Still going.\n\nWith worker · ${thread}`
  ])
    expect(run(stop(reply, asked)).reason).toBe(held(lost))
  // A footer in a coordinating reply is checked the same wherever the session stands.
  expect(run(stop(`Still going.\n\n${footer}\n\nAnything else?`, plain))).toEqual(silent)
})

test('a key-form thread line that is not last is held back', () => {
  const asked = coordinated('and now?')
  expect(run(stop(`Still going.\n\n🤖 With worker · ${keyThread}\n\nAnything else?`, asked)).reason).toBe(held(lost))
  expect(run(stop(`Still going.\n\n${keyThread}`, asked)).reason).toBe(held(lost))
  // A reply closing with a footer is itself coordinating, whatever the session.
  expect(run(stop(`Still going.\n\n🤖 With worker · ${keyThread}\n\nMore`, plain))).toEqual(silent)
})

test('only the reading and account parts may stand between the state and the thread line', () => {
  const asked = coordinated('and now?')
  for (const middle of ['💳 work · 📍 reading on phone', '📍 reading on phone · 📍 reading on terra', 'busy', '📍 reading on', '💳 work · 💳 other'])
    for (const path of [plain, asked]) expect(run(stop(`Done.\n\n🤖 With worker · ${middle} · ${thread}`, path)).reason).toBe(held(lost))
})

test('a reply after an earlier footer is held to the footer, and a conversational session stays quiet', () => {
  expect(run(stop('Still going.', coordinated('and now?'))).reason).toBe(held(lost))
  expect(run(stop('Mark struck.', coordinated('mark'))).reason).toBe(held(lost))
  // A footer the session closed with a key-form or seat-form line counts too.
  const keyed = transcript([{ owner: 'Open ki.prj.demo', reply: `Started.\n\n🤖 With worker · ${keyThread}` }, { owner: 'and now?' }])
  expect(run(stop('Still going.', keyed)).reason).toBe(held(lost))
  const chat = transcript([{ owner: 'What does the hook check?', reply: 'The footer.' }, { owner: 'And the reply block?' }])
  expect(run(stop('That too.', chat))).toEqual(silent)
  expect(run(stop('That too.', chat, roadless))).toEqual(silent)
  expect(run(stop('That too.', plain))).toEqual(silent)
  // A checkout without the declaration is never held to a footer, nor an ordinary directory.
  expect(run(stop('Still going.', coordinated('and now?'), ordinary))).toEqual(silent)
  const conversational = transcript([{ owner: 'What is a 🔑 for?', reply: 'The keyholder mark.' }, { owner: 'mark' }])
  expect(run(stop('Marked.', conversational))).toEqual(silent)
})

// A bare thread line, or a banner with its state heading, is no earlier footer.
test('only a footer, never a bare thread line, makes the session a coordinating one', () => {
  const bare = transcript([{ owner: 'Open ki.prj.demo', reply: `Started.\n\n${thread}` }, { owner: 'and now?' }])
  expect(run(stop('Still going.', bare))).toEqual(silent)
  const heading = transcript([{ owner: 'Open ki.prj.demo', reply: `### 🤖 With worker\n\n${thread}` }, { owner: 'and now?' }])
  expect(run(stop('Still going.', heading))).toEqual(silent)
})

// A peer's thread line, in a SendMessage to it or the message it sent back, is not the
// session's own; only a reply of the session's own closing with a footer makes it a coordinating one.
test("a peer's footer in a message to or from it never makes the session a coordinating one", () => {
  const kitteth = 'Kitteth (🪨 🔑 cairn.apex)'
  const peer = `🤖 With worker · ${kitteth}`
  const path = join(root, 'cross-talk.jsonl')
  const entries = [
    { type: 'user', message: { role: 'user', content: 'Tell Kitteth the shots moved.' } },
    { type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'SendMessage', input: { to: kitteth, message: `Moved.\n\n${peer}` } }] } },
    { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: `Sent to ${kitteth}` }] } },
    { type: 'user', isMeta: true, origin: { kind: 'peer', name: kitteth }, message: { role: 'user', content: `<cross-session-message from-name="${kitteth}">\nThanks.\n\n${peer}\n</cross-session-message>` } },
    { type: 'progress', data: { message: { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: `Done.\n\n${peer}` }] } } } },
    { type: 'assistant', isSidechain: true, message: { role: 'assistant', content: [{ type: 'text', text: `Done.\n\n${peer}` }] } },
    { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: `Kitteth wrote:\n\n${peer}\n\nNoted.` }] } }
  ]
  writeFileSync(path, `${entries.map((entry) => JSON.stringify(entry)).join('\n')}\n`)
  expect(run(stop('Sent.', path))).toEqual(silent)
  const own = { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: `Started.\n\n${footer}` }] } }
  writeFileSync(path, `${[own, ...entries].map((entry) => JSON.stringify(entry)).join('\n')}\n`)
  expect(run(stop('Sent.', path)).reason).toBe(held(lost))
})

test('a footer quoted in a code fence is not a footer', () => {
  const quoted = ['The footer looks like this:', '```markdown', footer, '```', 'Shall I adopt it?'].join('\n\n')
  expect(run(stop(quoted, plain))).toEqual(silent)
  expect(run(stop(quoted, coordinated('and now?'))).reason).toBe(held(lost))
})

test('a footer state outside the six passes with a warning', () => {
  for (const path of [plain, coordinated('and now?')]) {
    for (const state of ['🤖 Busy', '⏸️ On hold', '🤖 → 👤 Handoff to nobody', '🤝 With worker']) {
      const outcome = run(stop(`Done.\n\n${state} · ${thread}`, path))
      expect(outcome.reason).toBeUndefined()
      expect(outcome.warning).toBe(
        `Footer check: this reply has a footer state outside the six in the table of states: ${state}. It was let through; confirm it was intended, since ki-coordination's Footer section sets the usual form.`
      )
    }
  }
  // The reading and account parts are no state.
  expect(run(stop(`Done.\n\n🤖 Busy · 📍 reading on phone · 💳 work · ${thread}`, plain)).warning).toContain('outside the six in the table of states: 🤖 Busy.')
  expect(run(stop(`Done.\n\n🤖 Busy · ${thread}`, plain, coordinating, {}, false), {}, '/bin/bash').warning).toContain('outside the six')
})

test('a session already continuing from a Stop hook is never held back again, only warned', () => {
  const outcome = run(stop('Mark struck.', coordinated('mark'), coordinating, { stop_hook_active: true }))
  expect(outcome.reason).toBeUndefined()
  expect(outcome.warning).toBe(`Footer check: this reply lacks ${lost}; it was let through, since the hook never holds a reply back twice in a row.`)
  expect(run(stop(`Done.\n\n${footer}`, plain, coordinating, { stop_hook_active: true }))).toEqual(silent)
})

test('without the reply text the hook reads the last reply from the transcript', () => {
  const path = transcript([{ owner: 'summary', reply: withId('Done.\n\n🤖 Busy · 🧵 ki.prj.demo') }])
  expect(run(stop(undefined, path)).warning).toContain('outside the six')
  expect(run(stop(undefined, transcript([{ owner: 'summary', reply: withId(`Done.\n\n${footer}`) }])))).toEqual(silent)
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
  '{"hook_event_name":"SubagentStop","last_assistant_message":"Done."}',
  '{"hook_event_name":"Stop","last_assistant_message":{}}',
  '{"hook_event_name":"Stop","stop_hook_active":"yes","last_assistant_message":"Done."}'
])('unusable or foreign input %s fails open', (input) => {
  expect(run(input)).toEqual(silent)
})

test('a missing jq fails open', () => {
  expect(run(stop('Still going.', coordinated('and now?')), { PATH: '/nonexistent' }, '/bin/bash')).toEqual(silent)
})

test('the system Bash runs the same checks', () => {
  expect(run(stop(`Done.\n\n${footer}`, coordinated('and now?')), {}, '/bin/bash')).toEqual(silent)
  expect(run(stop('Done.\n\n🤖 With worker · 🪨 🔑 cairn.apex', coordinated('and now?')), { XDG_CONFIG_HOME: configured }, '/bin/bash').reason).toContain('Kitteth (🪨 🔑 cairn.apex)')
  expect(run(stop('Mark struck.', coordinated('mark')), {}, '/bin/bash').reason).toBe(held(lost))
})

// Where a seat's actor is named, the name comes first and the bare seat form follows in brackets: a named seat closes
// `<Name> (<seat form>)`, the name as its roster's `ki-name` writes it; an unnamed seat keeps the bare form.
test('a named seat thread line passes, keyholder or keyless', () => {
  for (const line of [
    'Kitteth (🪨 🔑 cairn.apex)',
    'Eugene (🏛️ 🔑 5ge.apex)',
    'Hob Sol (🏠 🔑 personal.rig.sol)',
    'Quire (📐 ki.cairn@information-architect)'
  ])
    for (const path of [plain, coordinated('and now?')]) expect(run(stop(`Done.\n\n🤖 With worker · ${line}`, path), { XDG_CONFIG_HOME: configured })).toEqual(silent)
  for (const invalid of ['(🪨 🔑 cairn.apex) Kitteth', 'Kitteth (cairn.apex)'])
    expect(run(stop(`Done.\n\n🤖 With worker · ${invalid}`, coordinated('and now?'))).reason).toBe(held(lost))
})

// A bare `🪨 🔑 cairn.apex` must not pass where Kitteth holds the seat: the hook reads the seat's actor from the Cairn store that Cairn's config.toml names, and holds back a bare line it can name. An unnamed
// seat, a package or store it cannot find, and a named line pass, so a lookup never blocks.
test('a bare thread line whose actor the store names is held back with the named line', () => {
  const env = { XDG_CONFIG_HOME: configured }
  const asked = coordinated('how is the run doing?')
  for (const path of [plain, asked]) {
    expect(run(stop('Still going.\n\n🤖 With worker · 🪨 🔑 cairn.apex', path), env).reason).toBe(
      "This reply lacks the thread line in its named form, Kitteth (🪨 🔑 cairn.apex), since the seat's actor is named, under ki-coordination's Footer section. Give the reply again in full with it, since the last text is what the owner reads."
    )
    expect(run(stop('Still going.\n\n👤 With supervisor · 📐 ki.cairn@information-architect', path), env).reason).toContain('Quire (📐 ki.cairn@information-architect)')
    expect(run(stop('Still going.\n\n🤖 With worker · 📍 reading on phone · 💳 work · 🪨 🔑 cairn.apex', path), env).reason).toContain('Kitteth (🪨 🔑 cairn.apex)')
  }
  // Never twice in a row: the second pass only warns.
  expect(run(stop('Still going.\n\n🤖 With worker · 🪨 🔑 cairn.apex', asked, coordinating, { stop_hook_active: true }), env).warning).toContain('Kitteth (🪨 🔑 cairn.apex)')
})

test('an unnamed seat, an unresolvable seat and an unconfigured store pass a bare line', () => {
  const env = { XDG_CONFIG_HOME: configured }
  const line = (seatLine: string): string => `Done.\n\n🤖 With worker · ${seatLine}`
  expect(run(stop(line('⚖️ 🔑 ki.guilds'), plain), env)).toEqual(silent)
  expect(run(stop(line('🏛️ 🔑 5ge.apex'), plain), env)).toEqual(silent)
  expect(run(stop(line('🎨 ki.cairn@graphic-designer'), plain), env)).toEqual(silent)
  expect(run(stop(line(thread), plain), env)).toEqual(silent)
  expect(run(stop(line('🪨 🔑 cairn.apex'), plain))).toEqual(silent)
  expect(run(stop(line('🪨 🔑 cairn.apex'), plain), { XDG_CONFIG_HOME: 'relative', HOME: unconfigured })).toEqual(silent)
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
  const block = (lines: string): string => `\`\`\`text\n${lines}\n\`\`\``
  const asked = coordinated('and now?')
  expect(run(stop(`${replyId}\n\nOne thing.\n\n${block('1 · Now\nPUSH a (high): push now')}\n\n${footer}`, asked))).toEqual(silent)
  expect(run(stop(`One thing.\n\n${block('PUSH a (high): push now')}\n\n${footer}`, asked)).reason).toStartWith(
    "This reply's reply block does not open with its first group heading, 1 · <what the group is>; "
  )
  const both = run(stop(`One thing.\n\n${block('1 · Now\nPUSH a')}`, asked))
  expect(both.reason).toStartWith(`This reply lacks ${lost}, under ki-coordination's Footer section. This reply's reply block has a line without (high), (medium) or (low) after the letter: PUSH a; `)
  expect(both.reason).toEndWith('Give the reply again in full with it, since the last text is what the owner reads.')
  const warned = run(stop(`One thing.\n\n${block('1 · Now\nPUSH a')}\n\n🤖 Busy · ${thread}`, asked))
  expect(warned.reason).toEndWith(
    "Give the reply again in full with the reply block put right, since the last text is what the owner reads. It also has a footer state outside the six in the table of states: 🤖 Busy; keep that only where the owner asked for it."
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
  expect(run(stop(`Done.\n\n${footer}\nNO_REPLY`, plain))).toEqual(silent)
  expect(run(stop(`Done.\n\n${footer}\nNO_REPLY\n`, asked))).toEqual(silent)
  expect(run(stop('Still going.\n\nNO_REPLY', asked)).reason).toBe(held(lost))
  expect(run(stop(`Done.\n\n${footer}\n\nAnything else?\n\nNO_REPLY`, asked)).reason).toBe(held(lost))
  expect(run(stop(`Done.\n\n${footer}\nNO_REPLY`, plain), {}, '/bin/bash')).toEqual(silent)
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
  expect(run(stop(undefined, transcript([{ owner: 'Open ki.prj.demo', reply: `Started.\n\n${footer}` }, { owner: orcaMail('handoff'), reply: 'NO_REPLY' }])))).toEqual(silent)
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
  // Any other text, the marker dressed or worded round, a reply id before it included, is checked as a reply and asks for its footer.
  for (const reply of ['NO_REPLY.', '**NO_REPLY**', 'NO_REPLY, noted', 'Noted. NO_REPLY', 'Noted.\nNO_REPLY']) {
    expect(run(stop(reply, asked)).reason).toBe(held(lost))
  }
  // A fixed clock far from the id, so the reply id check speaks whatever the real time is.
  expect(run(stop('**Reply 10:51**\n\nNO_REPLY', asked, coordinating, {}, true), at('14:00')).reason).toContain('Reply id check')
})

test('a reply closing its footer before NO_REPLY still makes the session a coordinating one', () => {
  const quietly = transcript([{ owner: 'Open ki.prj.demo', reply: `Started.\n\n${footer}\n\nNO_REPLY` }, { owner: 'and now?' }])
  expect(run(stop('Still going.', quietly)).reason).toBe(held(lost))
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
  const warned = run(stop(`**Reply 13:27**\n\nDone.\n\n🤖 Busy · ${thread}`, plain, coordinating, { stop_hook_active: true }), at('14:00')).warning
  expect(warned).toContain('outside the six in the table of states')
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
