import { expect, test } from 'bun:test'
import { inspectGovernedScriptSurface } from '../contexts/audit-evidence.ts'

const claims = [{ script: 'ki:deps:update', skill: 'example/harness:ki-engineering' }] as const

// A Cloudflare Workers Builds dashboard stores `bun run site:build` outside the repository, so that exact bare name is
// externally constrained (standard-engineering.md §4.6.1) and kept by exact exclusion; every other script is renamed.
const scripts = {
  'ki:deps:update': 'bun update --latest --recursive',
  'site:build': 'bun run self:site:sync && cd site && bunx --bun eleventy',
  'self:site:sync': 'cp -R content site/src',
  'self:site:dev': 'bun run self:site:sync && bunx --bun eleventy --serve'
}

test('a bare script named in a hosted build command is kept by one exact exclusion', () => {
  expect(
    inspectGovernedScriptSurface('[skills.ki-engineering]\nscript_exclusions = ["site:build"]\n', scripts, claims)
  ).toEqual({ namingOffenders: [], claimProblems: [] })
})

test('without the exclusion the same bare script is an ungoverned name', () => {
  const result = inspectGovernedScriptSurface('[skills.ki-engineering]\n', scripts, claims)
  expect(result.namingOffenders).toEqual(['site:build'])
})

test('the exclusion is exact: it does not cover its sibling bare names', () => {
  const result = inspectGovernedScriptSurface(
    '[skills.ki-engineering]\nscript_exclusions = ["site:build"]\n',
    { ...scripts, 'site:deploy': 'wrangler deploy' },
    claims
  )
  expect(result.namingOffenders).toEqual(['site:deploy'])
})
