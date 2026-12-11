import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

// PreToolUse on Agent refuses a launch naming model opus without effort high (MODEL-TIER b, 11 December 2026).
const script = join(import.meta.dir, 'agent-opus-effort.sh')

const launch = (toolInput: Record<string, unknown>, toolName = 'Agent'): string =>
  JSON.stringify({ session_id: 's', cwd: '/tmp', hook_event_name: 'PreToolUse', tool_name: toolName, tool_input: toolInput })

const run = (input: string): { status: number | null; denied: boolean; reason: string } => {
  const result = spawnSync('bash', [script], { input, encoding: 'utf8' })
  const stdout = result.stdout ?? ''
  if (stdout.trim() === '') return { status: result.status, denied: false, reason: '' }
  const out = (JSON.parse(stdout) as { hookSpecificOutput: { permissionDecision: string; permissionDecisionReason: string } }).hookSpecificOutput
  return { status: result.status, denied: out.permissionDecision === 'deny', reason: out.permissionDecisionReason }
}

test('an Opus run at high effort passes, in any case', () => {
  for (const model of ['opus', 'Opus', 'claude-opus-5-5'])
    expect(run(launch({ prompt: 'x', model, effort: 'high' })).denied).toBe(false)
})

test('an Opus run without effort, or at another effort, is refused with the reason', () => {
  const none = run(launch({ prompt: 'x', model: 'opus' }))
  expect(none.denied).toBe(true)
  expect(none.status).toBe(0)
  expect(none.reason).toContain('sets no effort')
  for (const effort of ['medium', 'low', 'xhigh', 'max']) {
    const outcome = run(launch({ prompt: 'x', model: 'opus', effort }))
    expect(outcome.denied).toBe(true)
    expect(outcome.reason).toContain(`sets effort ${effort}`)
  }
  expect(run(launch({ prompt: 'x', model: 'opus' }, 'Task')).denied).toBe(true)
})

test('a launch of another model, or with no model, passes whatever its effort', () => {
  expect(run(launch({ prompt: 'x', model: 'sonnet' })).denied).toBe(false)
  expect(run(launch({ prompt: 'x', model: 'haiku', effort: 'low' })).denied).toBe(false)
  expect(run(launch({ prompt: 'x' })).denied).toBe(false)
})

test('another tool, another event and unreadable input pass silently', () => {
  expect(run(launch({ model: 'opus' }, 'Bash')).denied).toBe(false)
  expect(run(JSON.stringify({ hook_event_name: 'Stop', tool_name: 'Agent', tool_input: { model: 'opus' } })).denied).toBe(false)
  expect(run('not json')).toEqual({ status: 0, denied: false, reason: '' })
  expect(run('')).toEqual({ status: 0, denied: false, reason: '' })
  expect(run(launch({ model: 5, effort: 5 })).denied).toBe(false)
})
