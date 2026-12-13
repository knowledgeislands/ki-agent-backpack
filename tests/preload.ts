import { afterAll } from 'bun:test'
import { removeAllTempDirs } from '#temp-dir'

// Loaded before every test file (bunfig.toml), so each file's folders go when that file ends, whether or not the run
// isolates modules per file.
afterAll(removeAllTempDirs)
