import { existsSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The vendored copy a tool file sits in: its folder under `packages/` is `<name>` or `<name>-<part>` for a `<name>` whose
 * `<name>-lock.json` is at the repository root (npm's `package-lock.json` apart).
 */
const vendored = (root: string, file: string): boolean => {
  const [top, folder = '', ...rest] = file.split('/')
  if (top !== 'packages' || rest.length === 0 || !/^[\w.-]+$/.test(folder)) return false
  const parts = folder.split('-')
  return parts.some((_part, index) => {
    const name = parts.slice(0, index + 1).join('-')
    return name !== 'package' && existsSync(join(root, `${name}-lock.json`))
  })
}

/**
 * One vendored package's verify step: exactly `bun run self:<package>:verify`, where the script `self:<package>:verify`
 * is exactly the vendoring tool's `verify`: a runtime (`bun`, `node` or `tsx`) on an existing tool file inside a
 * vendored copy, with `verify` as its one argument.
 */
const verifyStep = (root: string, scripts: Readonly<Record<string, unknown>>, step: string): boolean => {
  const name = /^bun +run +self:([\w.-]+):verify$/.exec(step)?.[1]
  const body = name === undefined ? undefined : scripts[`self:${name}:verify`]
  if (typeof body !== 'string') return false
  const words = body.trim().split(/\s+/)
  const [runtime = '', file = '', argument] = words
  return (
    words.length === 3 &&
    ['bun', 'node', 'tsx'].includes(runtime) &&
    argument === 'verify' &&
    /^[\w./-]+$/.test(file) &&
    !file.split('/').includes('..') &&
    vendored(root, file) &&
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
