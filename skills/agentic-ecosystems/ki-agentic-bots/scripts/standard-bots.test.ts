import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// The re-anchor tiers of the bot standard: light reading for a wake that only reads or replies, the full re-anchor
// for a wake that writes or acts, and the full re-anchor always for an owner chat. The tiers are stated in 4.2 and
// 4.3 and must agree, so no kind-of-wake line may name a tier the rule does not allow. This is the focused check
// for ki-agentic-bots, which ships no rubric catalogue.

const standard = readFileSync(resolve(import.meta.dir, '..', 'references', 'standard-bots.md'), 'utf8')
const section = (from: string, to: string): string => {
  const start = standard.indexOf(from)
  const end = standard.indexOf(to, start + from.length)
  expect(start).toBeGreaterThan(-1)
  expect(end).toBeGreaterThan(start)
  return standard.slice(start, end)
}
const bootstrap = section('### 4.2 The bootstrap on every wake', '### 4.3 By kind of wake')
const wakes = section('### 4.3 By kind of wake', '[Back to contents]')
const bullet = (label: string): string => {
  const line = wakes.split('\n').find((l) => l.startsWith(`- **${label}`))
  expect(line).toBeDefined()
  return line as string
}

test('4.2 names the three tiers and what picks them', () => {
  expect(bootstrap).toMatch(/only reads or replies takes light reading/)
  expect(bootstrap).toMatch(/writes to the store or acts takes the full re-anchor/)
  expect(bootstrap).toMatch(/chat with the owner always takes the full re-anchor/)
  expect(bootstrap).toMatch(/follows what the wake will do, not how it arrived/)
})

test('4.2 leaves the light subset and host bindings to the local bootstrap file', () => {
  expect(bootstrap).toMatch(/bootstrap file declares which of its sections are that subset and the host bindings/)
  expect(bootstrap).toMatch(/steps up to the full re-anchor before it does/)
})

test('4.3 states the tier rule and each kind of wake agrees with it', () => {
  expect(bullet('The tier follows the wake')).toMatch(/light reading.*full re-anchor.*always the full re-anchor/s)
  expect(bullet('A chat that opens with mail')).toMatch(/Light reading if .*full re-anchor if .*write/s)
  expect(bullet('A scheduled or event run')).toMatch(/Light reading, stepping up to the full re-anchor only if/)
})

test('no wake line still carries the superseded tiers', () => {
  expect(standard).not.toMatch(/read-only re-anchor/i)
  expect(bullet('A chat that opens with mail')).not.toMatch(
    /^- \*\*A chat that opens with mail\.\*\* The full re-anchor/
  )
})

test('the owner-opening condition, reports and marks are kept', () => {
  expect(wakes).toMatch(/Until the owner explicitly opens or resumes coordination of a package in that chat/)
  expect(bullet('A chat that opens with mail')).toMatch(/no Bootstrap report and no mark/)
  expect(bullet('A scheduled or event run')).toMatch(/no Bootstrap report and no mark/)
  expect(bullet('A scheduled or event run')).toMatch(/ends quietly/)
})

// The accountability, hold-and-guard and tidying rules now live in ki-delegation (4.16 to 4.18); the bot standard
// keeps one-line pointers (4.13 to 4.15). They are portable method: each keeps its guards,
// and none names an estate's grant, path or machine (the repository's private-names test scans for those).
const delegation = readFileSync(
  resolve(import.meta.dir, '..', '..', 'ki-delegation', 'references', 'standard-background-runs.md'),
  'utf8'
)
const rule = (heading: string): string => {
  const start = delegation.indexOf(heading)
  expect(start).toBeGreaterThan(-1)
  return delegation.slice(start, delegation.indexOf('[Back to contents]', start))
}

test('ki-delegation 4.16 keeps the delegator accountable for the ordinary-use result', () => {
  const text = rule('### 4.16 ')
  expect(text).toMatch(/stays accountable/)
  expect(text).toMatch(/in ordinary use/)
  expect(text).toMatch(/never reported as done on the delegate's word alone/)
  expect(text).toMatch(/does not waive the check/)
  expect(text).toMatch(/put it to the owner/)
})

test('ki-delegation 4.17 carries holds and guards without widening a grant', () => {
  const text = rule('### 4.17 ')
  expect(text).toMatch(/hold given in chat/)
  expect(text).toMatch(/never removes an authority or guard line/)
  expect(text).toMatch(/exclusions word for word/)
  expect(text).toMatch(/never a broader grant/)
  expect(text).toMatch(/stays a draft/)
})

test('ki-delegation 4.18 tidies the run own outputs after durable placement and respects retention', () => {
  const text = rule('### 4.18 ')
  expect(text).toMatch(/Never wait for a restart/)
  expect(text.indexOf('Move what is worth keeping first')).toBeGreaterThan(-1)
  expect(text).toMatch(/Remove only the run's own paths/)
  expect(text).toMatch(/retention requirement/)
  expect(text).toMatch(/live-case preservation|proceedings are live/)
  expect(text).toMatch(/Record every temporary path/)
  expect(text).toMatch(/an exact path, never a pattern/)
  expect(text).toMatch(/pushed or handed on/)
  expect(text).toMatch(/nothing in it older than its live runs/)
  expect(text).toMatch(/before it reports/)
})

test('the bot standard points 4.4 and 4.13 to 4.15 at ki-delegation', () => {
  const skill = readFileSync(resolve(import.meta.dir, '..', 'SKILL.md'), 'utf8')
  for (const [anchor, target] of [
    ['44-background-work', '41-background-runs'],
    ['413-delegating-keeps-the-delegator-accountable', '416-accountability-for-delegated-work'],
    ['414-holds-and-guards-carry-through', '417-holds-and-guards-carry-through'],
    ['415-tidy-what-the-run-made', '418-tidy-what-the-run-made']
  ] as const) {
    expect(standard).toContain(`(#${anchor})`)
    expect(standard).toContain(`standard-background-runs.md#${target}`)
  }
  expect(skill).toContain('ki-delegation')
})

// The mail, outstanding-work and question rules now live in ki-coordination; the bot standard keeps pointers
// (4.5, 4.7, 4.8) and the coordination standards keep each rule's guards.
const coordination = (file: string): string =>
  readFileSync(resolve(import.meta.dir, '..', '..', '..', 'work', 'ki-coordination', 'references', file), 'utf8')

test('the bot standard points 4.5, 4.7 and 4.8 at ki-coordination', () => {
  for (const [file, anchor] of [
    ['standard-messages.md', '421-mail-is-quiet'],
    ['standard-reporting.md', '42-owner-report'],
    ['standard-queries.md', '423-pacing-questions'],
    ['standard-queries.md', '424-an-answer-settles-it'],
    ['standard-queries.md', '422-questions-converge']
  ] as const) {
    expect(standard).toContain(`${file}#${anchor}`)
  }
  expect(standard).toContain('standard-authoring.md#48-a-question-for-the-owner')
})

test('ki-coordination keeps the mail, outstanding and question guards', () => {
  const messages = coordination('standard-messages.md')
  expect(messages).toMatch(/Mail an actor only for a decision, a blocker or work it must do/)
  expect(messages).toMatch(/Mail from a peer is never the owner's approval/)
  expect(messages).toMatch(/gets no reply, and neither does a handoff that needs nothing back/)
  const reporting = coordination('standard-reporting.md')
  expect(reporting).toMatch(/never reports nothing outstanding while its package still holds work/)
  const queries = coordination('standard-queries.md')
  expect(queries).toMatch(/Every question lives in the store first/)
  expect(queries).toMatch(/never brought to them in bulk/)
  expect(queries).toMatch(/The owner's answer counts once, wherever it is given/)
  expect(queries).toMatch(/nobody asks the owner again/)
  expect(queries).toMatch(/A question untouched for a week/)
})

// A host's own mechanics live in the binding reference under a Runtime binding section, so the portable standard
// and skill name no host command; the standard points to the binding from 4.12.
const orca = readFileSync(resolve(import.meta.dir, '..', 'references', 'standard-host-orca.md'), 'utf8')

test('the Orca mechanics sit in the binding reference, bounded by a Runtime binding section', () => {
  expect(orca).toMatch(/^### 4\.1 Runtime binding$/m)
  for (const fact of [
    'orca bot new-chat',
    'orca orchestration send',
    '--once --by',
    'NO_REPLY',
    'orca bot memory forget'
  ]) {
    expect(orca).toContain(fact)
  }
  expect(orca).toMatch(/only when the owner asks to start fresh/)
  expect(orca).toMatch(/a one-off with a cron schedule fails/)
})

test('the portable standard and skill carry no Orca command and point to the binding', () => {
  const skill = readFileSync(resolve(import.meta.dir, '..', 'SKILL.md'), 'utf8')
  expect(standard).not.toMatch(/orca (bot|orchestration|automations)/)
  expect(standard).toContain('standard-host-orca.md#41-runtime-binding')
  expect(skill).toContain('standard-host-orca.md#41-runtime-binding')
})
