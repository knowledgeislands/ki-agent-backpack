/**
 * Purpose: Find the installed Archify skill, its command line and its own SVG export command.
 * Boundary: Reads the file system only; it runs nothing.
 *
 * Archify is found at `ARCHIFY_HOME` when set, otherwise as the installed Agent Skill under
 * `~/.claude/skills/archify` or `~/.agents/skills/archify`, the places the Rig install puts it.
 */

import { existsSync } from 'node:fs'
import { join } from 'node:path'

/** The remedy when no Archify is found, the Rig install instruction. */
export const ARCHIFY_MISSING =
  'Archify is not installed: add [skill.archify] (source tt-a1i/archify) to the Rig skills configuration and apply it, or set ARCHIFY_HOME.'

/** The installed Archify skill directory, the first candidate holding `bin/archify.mjs`, or `undefined`. */
export const findArchify = (env: NodeJS.ProcessEnv, home: string): string | undefined =>
  [
    ...(env.ARCHIFY_HOME ? [env.ARCHIFY_HOME] : []),
    join(home, '.claude/skills/archify'),
    join(home, '.agents/skills/archify')
  ].find((root) => existsSync(join(root, 'bin/archify.mjs')))

/** Archify's own SVG export command, `bin/export-svg.mjs`, which Archify 3.3 added. */
export const archifyExportCommand = (root: string): string => join(root, 'bin/export-svg.mjs')
