import { existsSync } from 'node:fs'
import { join } from 'node:path'

const escapePattern = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * One vendored package's verify step: exactly `bun run self:<name>:verify`, where a root `<name>-lock.json` locks the
 * copy and the script `self:<name>:verify` is exactly the vendoring tool's `verify`, a runtime (`bun`, `node` or `tsx`)
 * on an existing tool file inside `packages/<name>/` or `packages/<name>-<part>/` with `verify` as its one argument.
 */
const verifyStep = (root: string, scripts: Readonly<Record<string, unknown>>, step: string): boolean => {
  const name = /^bun +run +self:([\w.-]+):verify$/.exec(step)?.[1]
  if (name === undefined || !existsSync(join(root, `${name}-lock.json`))) return false
  const body = scripts[`self:${name}:verify`]
  if (typeof body !== 'string') return false
  const words = body.trim().split(/\s+/)
  const [runtime = '', file = '', argument] = words
  return (
    words.length === 3 &&
    ['bun', 'node', 'tsx'].includes(runtime) &&
    argument === 'verify' &&
    new RegExp(`^packages/${escapePattern(name)}(?:-[\\w.-]+)?/[\\w./-]+$`).test(file) &&
    !file.split('/').includes('..') &&
    existsSync(join(root, file))
  )
}

/**
 * The test runner a root `test` script runs once the vendored packages' verify steps have passed. A script of one or
 * more verify steps joined by `&&` and then one last command yields that last command; any other script, a plain
 * runner included, yields itself, so the caller's exact runner check judges the whole script. Only the root script
 * may lead with verify steps, because only the root carries the vendoring locks and their `self:` scripts.
 */
export const testRunner = (root: string, scripts: Readonly<Record<string, unknown>> | undefined): unknown => {
  const script = scripts?.test
  if (typeof script !== 'string' || scripts === undefined) return script
  const parts = script.split('&&').map((part) => part.trim())
  const runner = parts.pop()
  return parts.length > 0 && parts.every((step) => verifyStep(root, scripts, step)) ? runner : script
}
