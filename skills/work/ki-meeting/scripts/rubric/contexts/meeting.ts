import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { RubricContextOptions, RubricPublicationContext, RubricSession } from '../../shared/rubric.ts'

type BunYamlRuntime = { Bun: { YAML: { parse: (source: string) => unknown } } }

/** A file's front matter block read as a mapping; null where the file has no block or it is not a mapping. */
export type FrontMatter = Readonly<Record<string, unknown>> | null

export type MeetingMessageEvidence = {
  /** The entry's name directly inside `messages/`. */
  readonly name: string
  /** True for a folder, which is never a message. */
  readonly folder: boolean
  readonly frontMatter: FrontMatter
}

export type MeetingEvidence = {
  /** Repository-relative path of the meeting folder, as `meetings/cairn.apex/20261204-voice`. */
  readonly folder: string
  /** The path segments between `meetings/` and the folder: `[node id, <date>-<slug>]` at the standard depth. */
  readonly segments: readonly string[]
  /** The names directly inside the folder, dot files left out. */
  readonly entries: readonly string[]
  /** The entry file's front matter and H2 headings in order; null where the folder has no `_index.md`. */
  readonly index: { readonly frontMatter: FrontMatter; readonly headings: readonly string[] } | null
  readonly messages: readonly MeetingMessageEvidence[]
}

/** The meeting evidence: the rubric publication and, read once on first use, the repository's meeting folders. */
export type MeetingContext = {
  readonly rubric: RubricPublicationContext
  readonly meetings: () => readonly MeetingEvidence[]
}

/** The names that mark a folder under `meetings/` as a meeting room: its entry file and its three parts. */
const ROOM_PARTS = new Set(['_index.md', 'README.md', 'messages', 'brief', 'notes'])
const SKIPPED_FOLDERS = new Set(['.git', 'node_modules'])

/** The repository's files under `meetings/`, tracked or untracked but not ignored; outside Git, the files on disk. */
const meetingFiles = (repository: string): readonly string[] => {
  if (!existsSync(join(repository, 'meetings'))) return []
  try {
    return execFileSync(
      'git',
      ['-C', repository, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'meetings'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    )
      .split('\0')
      .filter((path) => path !== '' && existsSync(join(repository, path)))
  } catch {
    const files: string[] = []
    const walk = (folder: string): void => {
      for (const entry of readdirSync(join(repository, folder), { withFileTypes: true })) {
        const path = `${folder}/${entry.name}`
        if (entry.isDirectory() && !SKIPPED_FOLDERS.has(entry.name)) walk(path)
        else if (entry.isFile()) files.push(path)
      }
    }
    walk('meetings')
    return files
  }
}

const readFrontMatter = (text: string): FrontMatter => {
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1]
  if (block === undefined) return null
  try {
    const parsed = (globalThis as typeof globalThis & BunYamlRuntime).Bun.YAML.parse(block)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

const headingsOf = (text: string): string[] =>
  [...text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').matchAll(/^##\s+(.+?)\s*#*\s*$/gm)].map((match) => match[1] as string)

/**
 * Each meeting room under `meetings/`: a folder at the standard depth, `meetings/<node id>/<folder>/`, or one level up,
 * holding an entry file or one of the room's parts. A folder holding none of them, such as a retired room's kept
 * `designs/`, is not a room.
 */
export const readMeetings = (repository: string): readonly MeetingEvidence[] => {
  const files = meetingFiles(repository)
  const folders = new Set<string>()
  for (const parts of files.map((path) => path.split('/')))
    for (const depth of [2, 3]) {
      const entry = parts[depth]
      const isFile = parts.length === depth + 1
      if (entry !== undefined && ROOM_PARTS.has(entry) && isFile === entry.endsWith('.md'))
        folders.add(parts.slice(0, depth).join('/'))
    }
  const rooms = new Map<string, Set<string>>()
  for (const folder of [...folders].sort())
    if (![...rooms.keys()].some((room) => folder.startsWith(`${room}/`))) rooms.set(folder, new Set())
  for (const path of files)
    for (const [folder, entries] of rooms) {
      if (!path.startsWith(`${folder}/`)) continue
      const name = path.slice(folder.length + 1).split('/')[0] as string
      if (!name.startsWith('.')) entries.add(name)
    }
  return [...rooms]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([folder, entries]): MeetingEvidence => {
      const indexPath = join(repository, folder, '_index.md')
      const indexText = entries.has('_index.md') ? readFileSync(indexPath, 'utf8') : null
      const messagesFolder = join(repository, folder, 'messages')
      const messages = entries.has('messages')
        ? readdirSync(messagesFolder, { withFileTypes: true })
            .filter((entry) => !entry.name.startsWith('.'))
            .map((entry) => ({
              name: entry.name,
              folder: entry.isDirectory(),
              frontMatter: entry.isFile()
                ? readFrontMatter(readFileSync(join(messagesFolder, entry.name), 'utf8'))
                : null
            }))
            .sort((left, right) => left.name.localeCompare(right.name))
        : []
      return {
        folder,
        segments: folder.split('/').slice(1),
        entries: [...entries].sort(),
        index: indexText === null ? null : { frontMatter: readFrontMatter(indexText), headings: headingsOf(indexText) },
        messages
      }
    })
}

export const createMeetingSession = ({
  publication,
  repository
}: RubricContextOptions): RubricSession<MeetingContext> => {
  let meetings: readonly MeetingEvidence[] | undefined
  const context: MeetingContext = {
    rubric: { publication },
    meetings: () => {
      meetings ??= readMeetings(repository)
      return meetings
    }
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['MEETING'], context: () => context }
    ],
    proposal: () => ({ writes: [] })
  }
}
