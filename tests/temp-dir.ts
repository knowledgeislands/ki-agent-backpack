/**
 * The one way a backpack test makes a throwaway folder. `tempDir` makes it under the system temp folder and remembers its
 * exact path; the folder is removed when the test file that made it ends (`afterAll`), and again when the process exits or
 * is signalled (SIGINT, SIGTERM, SIGHUP). Only the exact paths made here are removed,
 * never a pattern. `tests/scan-temp-dirs.test.ts` fails when a test or tool makes a temp folder any other way.
 *
 * Skills are self-contained, so a skill's test reaches this helper through the package import `#temp-dir`, not a
 * relative path.
 */
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll } from 'bun:test'

const made = new Set<string>()
let hooked = false

/** Synchronous: safe inside an `exit` handler. */
export function removeAllTempDirs(): void {
  for (const dir of made) rmSync(dir, { recursive: true, force: true })
  made.clear()
}

// Registered when the helper loads, which is while a test file loads, so it runs after that file's tests. With
// `--isolate` that is every file; without it the preload below covers the files that load after the first.
afterAll(removeAllTempDirs)

function hook(): void {
  if (hooked) return
  hooked = true
  process.on('exit', removeAllTempDirs)
  for (const [sig, code] of [
    ['SIGINT', 130],
    ['SIGTERM', 143],
    ['SIGHUP', 129]
  ] as const)
    process.on(sig, () => {
      removeAllTempDirs()
      process.exit(code)
    })
}

export function tempDir(prefix: string): string {
  hook()
  const dir = mkdtempSync(join(tmpdir(), prefix))
  made.add(dir)
  return dir
}
