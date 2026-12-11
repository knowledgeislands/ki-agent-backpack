import { afterAll, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// PreToolUse on Bash refuses a git commit that adds a decision line timed later than the commit (DELIVER-TIME a).
const script = join(import.meta.dir, 'decision-time.sh')
const root = mkdtempSync(join(tmpdir(), 'decision-time-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))

const git = (cwd: string, ...args: string[]): void => {
  spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' })
}
const repo = (name: string): string => {
  const dir = join(root, name)
  mkdirSync(dir, { recursive: true })
  git(dir, 'init', '-q')
  git(dir, 'config', 'user.email', 't@example.invalid')
  git(dir, 'config', 'user.name', 't')
  writeFileSync(join(dir, 'a.md'), 'start\n')
  git(dir, 'add', 'a.md')
  git(dir, 'commit', '-q', '-m', 'init')
  return dir
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const written = (offsetMinutes: number): string => {
  const d = new Date(Date.now() + offsetMinutes * 60_000)
  const hh = String(d.getUTCHours()).padStart(2, '0')
  const mm = String(d.getUTCMinutes()).padStart(2, '0')
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}:${mm} UTC`
}
const hook = (cwd: string, command = 'git commit -m x', event = 'PreToolUse', tool = 'Bash'): { denied: boolean; reason: string; status: number | null } => {
  const input = JSON.stringify({ hook_event_name: event, tool_name: tool, cwd, tool_input: { command } })
  const result = spawnSync('bash', [script], { input, encoding: 'utf8' })
  const out = (result.stdout ?? '').trim()
  if (out === '') return { denied: false, reason: '', status: result.status }
  const parsed = JSON.parse(out) as { hookSpecificOutput: { permissionDecision: string; permissionDecisionReason: string } }
  return { denied: parsed.hookSpecificOutput.permissionDecision === 'deny', reason: parsed.hookSpecificOutput.permissionDecisionReason, status: result.status }
}
const stage = (dir: string, line: string): void => {
  writeFileSync(join(dir, 'a.md'), `start\n${line}\n`)
  git(dir, 'add', 'a.md')
}

test('a decision timed later than the commit is refused, naming the time', () => {
  const dir = repo('late')
  stage(dir, `- **X a** (Kris, ${written(30)}): decided.`)
  const outcome = hook(dir)
  expect(outcome.denied).toBe(true)
  expect(outcome.status).toBe(0)
  expect(outcome.reason).toContain('timed later than the commit')
  expect(outcome.reason).toContain(written(30))
})

test('a decision timed now or earlier passes, and one minute ahead is allowed for', () => {
  for (const offset of [0, -5, -600, 1]) {
    const dir = repo(`ok${offset}`)
    stage(dir, `- **X a** (Kris, ${written(offset)}): decided.`)
    expect(hook(dir).denied).toBe(false)
  }
})

test('only added lines count: an old line already in the file is left alone', () => {
  const dir = repo('old')
  writeFileSync(join(dir, 'a.md'), `start\n- (Kris, ${written(300)}): earlier\n`)
  git(dir, 'add', 'a.md')
  git(dir, 'commit', '-q', '-m', 'seed')
  writeFileSync(join(dir, 'a.md'), `start\n- (Kris, ${written(300)}): earlier\nmore\n`)
  git(dir, 'add', 'a.md')
  expect(hook(dir).denied).toBe(false)
})

test('a commit with -a reads the tracked working-tree changes', () => {
  const dir = repo('all')
  writeFileSync(join(dir, 'a.md'), `start\n- (Kris, ${written(45)}): decided.\n`)
  expect(hook(dir, 'git commit -am x').denied).toBe(true)
  expect(hook(dir, 'git commit -m x').denied).toBe(false)
})

test('the heredoc commit form, git -C and the staging forms are read; a quoted -a is not', () => {
  const dir = repo('forms')
  stage(dir, `- **X a** (Kris, ${written(40)}): decided.`)
  const elsewhere = join(root, 'elsewhere')
  mkdirSync(elsewhere, { recursive: true })
  expect(hook(dir, "git commit -m \"$(cat <<'EOF'\nmessage\nEOF\n)\"").denied).toBe(true)
  expect(hook(elsewhere, `git -C ${dir} commit -m x`).denied).toBe(true)
  const loose = repo('loose')
  writeFileSync(join(loose, 'a.md'), `start\n- (Kris, ${written(40)}): decided.\n`)
  expect(hook(loose, 'git commit --only -m x -- a.md').denied).toBe(true)
  expect(hook(loose, 'git add -- a.md && git commit -m x').denied).toBe(true)
  expect(hook(loose, 'git commit -m "fix -a flag"').denied).toBe(false)
  expect(hook(dir, 'git commit-tree HEAD^{tree}').denied).toBe(false)
})

test('a future window end or deadline outside a name parenthesis is left alone', () => {
  const dir = repo('window')
  stage(dir, `- **Window:** until ${written(300)} · stop the wake`)
  expect(hook(dir).denied).toBe(false)
})

test('other commands, tools, events and unreadable input pass silently', () => {
  const dir = repo('other')
  stage(dir, `- (Kris, ${written(60)}): decided.`)
  expect(hook(dir, 'git status').denied).toBe(false)
  expect(hook(dir, 'git commit -m x', 'PreToolUse', 'Read').denied).toBe(false)
  expect(hook(dir, 'git commit -m x', 'Stop').denied).toBe(false)
  expect(hook(join(root, 'nowhere')).denied).toBe(false)
  expect(spawnSync('bash', [script], { input: 'not json', encoding: 'utf8' }).status).toBe(0)
  expect(spawnSync('bash', [script], { input: '', encoding: 'utf8' }).status).toBe(0)
})
