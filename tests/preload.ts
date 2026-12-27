import { afterAll, afterEach, beforeEach } from 'bun:test'
import { removeAllTempDirs } from '#temp-dir'

// Loaded before every test file (bunfig.toml), so its hooks apply to every test in the run.

// A run inside an agent session inherits that runtime's variables, which the checkers read from the process. Each test
// starts without them, as it would in CI, and the run's own values come back after it.
const runtimeVariable = (name: string): boolean =>
  name === 'CLAUDECODE' || name.startsWith('CLAUDE_') || name.startsWith('CODEX_')
const inherited = Object.fromEntries(Object.keys(process.env).flatMap((name) => (runtimeVariable(name) ? [[name, process.env[name]]] : [])))

const clearRuntimeVariables = (): void => {
  for (const name of Object.keys(process.env)) if (runtimeVariable(name)) delete process.env[name]
}

beforeEach(clearRuntimeVariables)

afterEach(() => {
  clearRuntimeVariables()
  Object.assign(process.env, inherited)
})

// Each file's folders go when that file ends, whether or not the run isolates modules per file.
afterAll(removeAllTempDirs)
