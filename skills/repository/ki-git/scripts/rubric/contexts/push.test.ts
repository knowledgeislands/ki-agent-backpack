import { afterEach, expect, test } from 'bun:test'
import { rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { HYGIENE } from '../items/hygiene.ts'
import { isPushRule, parsePushException, pushEvidence, pushOutcomes } from './push.ts'

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const repository = (files: Record<string, string>): string => {
  const root = tempDir('ki-git-push-')
  roots.push(root)
  for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text)
  return root
}

const item = HYGIENE.items.find((candidate) => candidate.code === 'HYGIENE-4')
const run = (root: string) => {
  if (!item?.mechanical) throw new Error('HYGIENE-4 has no mechanical aspect')
  return item.mechanical.audit.run({ push: pushEvidence(root) } as never)
}

test('a sentence making every push conditional is flagged as a warning', () => {
  const root = repository({ 'AGENTS.md': '# Rules\n\nRun the tests. Every push needs the maintainer’s approval.\n' })
  const outcomes = run(root)
  expect(outcomes).toHaveLength(1)
  expect(outcomes[0]).toMatchObject({ status: 'VIOLATION', level: 'WARN', subject: 'AGENTS.md:3' })
})

test('the common forms of a repository push rule are recognised', () => {
  for (const sentence of [
    'Never push to origin.',
    'Do not push without asking.',
    'Ask before pushing.',
    'Push only with the owner’s word.',
    '- Pushing requires sign-off from the lead.',
    'Agents may push after approval.',
    'Push is forbidden.',
    'Only the owner pushes.',
    'Do not run git push.',
    'The agent never pushes without asking.',
    'Agents never push to origin.'
  ])
    expect(isPushRule(sentence)).toBe(true)
})

test('NEGATIVE: an imperative push policy beside a descriptive clause is still a push rule', () => {
  for (const sentence of [
    'The script never pushes and you must ask before pushing.',
    'The script never pushes; you must ask before pushing.',
    'It never pushes, but never push without asking.',
    '`bun run self:release patch` never pushes, and every push needs the owner approval.',
    'The release script never pushes without asking.'
  ])
    expect(isPushRule(sentence), sentence).toBe(true)
  for (const sentence of ['The script never pushes.', 'The script never pushes, and the tag is the release.'])
    expect(isPushRule(sentence), sentence).toBe(false)
})

test('the estate rule, force-push safety and unrelated text are not flagged', () => {
  for (const sentence of [
    'Push follows the session’s authority as the owner grants it, as `ki-git` sets.',
    'Never force-push to main.',
    'Do not push --force.',
    'Pushes follow [the estate rule](references/standard-git.md#431-the-estate-push-rule).',
    'Run the push hooks before you commit.',
    'Commit verified work on main.',
    'Never push secrets or credentials.',
    'Never push --no-verify.',
    'Do not push generated files.',
    'Commit only intended paths and push only with authority.',
    'CI runs on every push to main.',
    'If a push is rejected, fetch and retry.',
    'It never pushes; `git push --follow-tags origin main` publishes it.',
    'It never pushes;',
    '`bun run self:release patch` never pushes.',
    'The release script never pushes, and the tag is the release.',
    'This command does not push.'
  ])
    expect(isPushRule(sentence)).toBe(false)
  const root = repository({
    'CLAUDE.md': '```\nnever push\n```\n\n## Never push heading\n\nPush follows the owner’s grant.\n'
  })
  expect(run(root)).toEqual([expect.objectContaining({ status: 'PASS' })])
})

test('a repository with neither file passes', () => {
  expect(run(repository({}))).toEqual([expect.objectContaining({ status: 'PASS' })])
})

test('a recorded owner-granted exception silences the finding', () => {
  const root = repository({
    'CLAUDE.md': 'Every push needs the maintainer’s approval.\n',
    '.ki.toml': '[skills.ki-git]\npush-exception = { reason = "Regulated release process", granted = "2026-12-05" }\n'
  })
  const outcomes = run(root)
  expect(outcomes).toEqual([expect.objectContaining({ status: 'PASS' })])
  expect(outcomes[0]?.message).toContain('2026-12-05')
})

test('a malformed exception is reported and silences nothing', () => {
  const root = repository({
    'AGENTS.md': 'Never push.\n',
    '.ki.toml': '[skills.ki-git]\npush-exception = { reason = "", granted = "2026-13-40" }\n'
  })
  const outcomes = run(root)
  expect(outcomes.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'VIOLATION'])
  expect(outcomes[1]).toMatchObject({ level: 'WARN', subject: '.ki.toml' })

  const alone = repository({ '.ki.toml': '[skills.ki-git]\npush-exception = "yes"\n' })
  expect(run(alone)).toEqual([expect.objectContaining({ status: 'VIOLATION', subject: '.ki.toml' })])
})

test('exception validation names the problem', () => {
  expect(parsePushException(undefined)).toEqual({ state: 'none' })
  expect(parsePushException({ reason: 'why', granted: '2026-02-29' })).toMatchObject({ state: 'malformed' })
  expect(parsePushException({ reason: 'why', granted: '2026-02-28', extra: 1 })).toMatchObject({ state: 'malformed' })
  expect(parsePushException({ reason: ' why ', granted: '2026-02-28' })).toEqual({
    state: 'recorded',
    exception: { reason: 'why', granted: '2026-02-28' }
  })
})

test('an unparsable .ki.toml leaves the exception unassessed rather than failing', () => {
  const root = repository({ '.ki.toml': '[skills.ki-git\n' })
  const outcomes = pushOutcomes({ push: pushEvidence(root) })
  expect(outcomes.map((outcome) => outcome.status)).toEqual(['PASS', 'INFO'])
})
