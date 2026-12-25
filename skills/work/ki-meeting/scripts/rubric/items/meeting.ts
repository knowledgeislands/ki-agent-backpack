import { type AuditOutcome, judgment, type RubricFamily, type RubricItem } from '../../shared/rubric.ts'
import type { FrontMatter, MeetingContext, MeetingEvidence, MeetingMessageEvidence } from '../contexts/meeting.ts'

/** The parts a room holds; anything else in the folder is a work product or a stray. */
const ROOM_ENTRIES = new Set(['_index.md', 'messages', 'brief', 'notes'])

/** The entry file's sections after its front matter, in the order 4.5 sets. */
const ENTRY_SECTIONS = ['Summary', 'Brief', 'Agenda', 'Boundaries', 'Open asks', 'Minutes']

const ROOM_FOLDER = /^(\d{4})(\d{2})(\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)$/

/** A KI field read under its `ki-` name, or under its bare name as a reader does until the meetings are swept (4.5). */
const field = (frontMatter: FrontMatter, key: string): unknown => frontMatter?.[`ki-${key}`] ?? frontMatter?.[key]

const isDay = (year: string, month: string, day: string): boolean => {
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  return date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day)
}

const roomProblems = ({ segments, entries, index }: MeetingEvidence): string[] => {
  const problems: string[] = []
  const [node, room] = segments
  const shape = room === undefined ? null : ROOM_FOLDER.exec(room)
  if (segments.length !== 2 || !shape || !isDay(shape[1] as string, shape[2] as string, shape[3] as string))
    problems.push('the room is not at `meetings/<node id>/<YYYYMMDD>-<slug>/`')
  if (entries.includes('README.md')) problems.push('the entry file is `_index.md`, never `README.md`')
  const strays = entries.filter((entry) => !ROOM_ENTRIES.has(entry) && entry !== 'README.md')
  if (strays.length > 0)
    problems.push(`the room holds ${strays.map((entry) => `\`${entry}\``).join(', ')}, which is not a part of a room`)
  if (index === null) return [...problems, 'the room has no `_index.md`']
  if (index.frontMatter === null) problems.push('`_index.md` does not open with a front matter block')
  else if (shape && node !== undefined) {
    const expected = `meeting:${node}.${shape[4]}`
    const id = field(index.frontMatter, 'id')
    if (id !== expected)
      problems.push(`\`ki-id\` is ${typeof id === 'string' ? `\`${id}\`` : 'missing'}, not \`${expected}\``)
  }
  const headings = index.headings.map((heading) => heading.trim().toLowerCase())
  let cursor = 0
  for (const section of ENTRY_SECTIONS) {
    const at = headings.indexOf(section.toLowerCase(), cursor)
    if (at >= 0) cursor = at + 1
    else
      problems.push(
        headings.includes(section.toLowerCase())
          ? `\`_index.md\` section "${section}" is out of order`
          : `\`_index.md\` section "${section}" is missing`
      )
  }
  return problems
}

const MESSAGE_NAME = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})Z-(.+)\.md$/

/**
 * Messages stamped before 21 November 2026 predate the front matter block, and keep their opening and their older
 * names until pruned (4.8 items 2 and 3); the sender is read from the block, so both checks start with it.
 */
const FRONT_MATTER_FROM = '20261121'

const present = (value: unknown): boolean =>
  (typeof value === 'string' && value.trim() !== '') || (Array.isArray(value) && value.length > 0)

const messageProblems = ({ name, folder, frontMatter }: MeetingMessageEvidence): string[] => {
  if (folder) return ['a folder in `messages/` is not a message; each message is one file']
  const shape = MESSAGE_NAME.exec(name)
  if (
    !shape ||
    !isDay(shape[1] as string, shape[2] as string, shape[3] as string) ||
    Number(shape[4]) > 23 ||
    Number(shape[5]) > 59
  )
    return ['the name is not `<YYYYMMDD>T<HHMM>Z-<actor id>-<subject>.md` from `date -u`']
  const stamp = `${shape[1]}${shape[2]}${shape[3]}`
  if (stamp < FRONT_MATTER_FROM) return []
  if (frontMatter === null) return ['the message does not open with a front matter block']
  const problems = ['from', 'to', 'subject']
    .filter((key) => !present(field(frontMatter, key)))
    .map((key) => `the front matter has no \`ki-${key}\``)
  const from = field(frontMatter, 'from')
  if (typeof from === 'string' && from.trim() !== '') {
    const sender = /^actor:(\S+)$/.exec(from.trim())?.[1]
    if (sender === undefined) problems.push(`\`ki-from\` is \`${from}\`, not an actor id`)
    else if (!(shape[6] as string).startsWith(`${sender}-`))
      problems.push(`the name does not carry the sender's actor id \`${sender}\` after its time`)
  }
  return problems
}

const MEETING_1: RubricItem<MeetingContext> = {
  code: 'MEETING-1',
  title: 'a meeting is worth calling and is called from the right node',
  description:
    'A meeting is optional: it is held for either of two first-class uses, to reach a seat outside Orca or as a shared workbench where participants share resources and work together in a sitting, never only as a route between sessions that reach each other by Orca mail; it sits at one node of the work tree with a type, a purpose and its participants, and is called by the session holding that node or one above it.',
  sources: ['standard-meeting.md#41-when-to-meet', 'standard-meeting.md#42-who-calls-keeps-and-owns-a-meeting'],
  judgment: judgment(
    'Did the meeting serve a seat outside Orca or a shared workbench, rather than stand in for Orca mail, and was it called at one node by the session holding it or one above it?'
  ),
  verdict: 'judgment'
}

const MEETING_2: RubricItem<MeetingContext> = {
  code: 'MEETING-2',
  title: 'the folder and its entry file keep the standard shape',
  description:
    'The meeting lives in its own folder at `meetings/<node id>/<date>-<slug>/`, holding `_index.md`, `messages/`, `brief/` and `notes/` and no designs or other work products, which live in the project or design system they belong to; `_index.md` opens with the front matter block tools read and then gives the summary, brief, agenda, boundaries, open asks and minutes.',
  sources: ['standard-meeting.md#44-where-a-meeting-is-kept', 'standard-meeting.md#45-the-entry-file'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Keep the room at `meetings/<node id>/<YYYYMMDD>-<slug>/` with only `_index.md`, `messages/`, `brief/` and `notes/`, moving any work product to its project; give `_index.md`, never `README.md`, its front matter block with `ki-id: meeting:<node id>.<slug>`, then the Summary, Brief, Agenda, Boundaries, Open asks and Minutes sections in that order.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ meetings }) => {
        const found = meetings()
        if (found.length === 0)
          return [{ status: 'NOT_APPLICABLE', message: 'the repository keeps no meeting under `meetings/`' }]
        return found.map((meeting): AuditOutcome => {
          const problems = roomProblems(meeting)
          return problems.length === 0
            ? {
                status: 'PASS',
                subject: meeting.folder,
                message: 'the room and its entry file keep the standard shape'
              }
            : { status: 'VIOLATION', subject: meeting.folder, message: problems.join('; ') }
        })
      }
    }
  },
  judgment: judgment(
    'Is the entry file’s front matter block current, and do `brief/` and `notes/` hold only what participants work from and notes, with no design or other work product?'
  )
}

const MEETING_3: RubricItem<MeetingContext> = {
  code: 'MEETING-3',
  title: 'each participant reaches the room by the first route that works',
  description:
    "Each participant's route is stated in the agenda and is the first of the four that works: Orca mail, the agent host's own messaging only for a session outside Orca, the meeting folder, or exchange mode only as the exception.",
  sources: ['standard-meeting.md#46-routes'],
  judgment: judgment(
    "Is each participant's route stated, and is exchange mode used only where no other route reaches the folder?"
  ),
  verdict: 'judgment'
}

const MEETING_4: RubricItem<MeetingContext> = {
  code: 'MEETING-4',
  title: 'each sitting opens with its agenda and a roll call and ends with short minutes',
  description:
    'Each sitting opens with its agenda posted in the room and, unless it is asynchronous, a roll call in which every participant gives its clock from `date -u`, its role and the goal in its own words; the first sitting proves each route with a join check; each sitting is adjourned with minutes of current actions and open questions only, every action with its owner and deadline, each open point carried to the next agenda, and a resume note.',
  sources: ['standard-meeting.md#47-sittings-and-the-roll-call', 'standard-meeting.md#414-minutes'],
  judgment: judgment(
    'Did each sitting open with its agenda and, unless asynchronous, a full roll call, and end with short minutes giving every action an owner and a deadline, and a resume note where it was adjourned?'
  ),
  verdict: 'judgment'
}

const MEETING_5: RubricItem<MeetingContext> = {
  code: 'MEETING-5',
  title: 'messages are one immutable, clock-named file each',
  description:
    "Each message is one file in `messages/`, never edited once written, named from `date -u` with its sender's actor id, and opens with a front matter block of Orca mail's fields, at least from, to and subject, closing with its asks; the caller keeps the open asks in the entry file until each is answered, and prunes messages with `scripts/prune-room.ts` at adjournment, at close and, in a sitting that runs on, as the pruning criterion sets.",
  sources: ['standard-meeting.md#48-messages', 'standard-meeting.md#417-pruning'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Post each message as one `<YYYYMMDD>T<HHMM>Z-<actor id>-<subject>.md` file in `messages/`, named from `date -u` with the sender's actor id, opening with a front matter block carrying `ki-from`, `ki-to` and `ki-subject`; a correction is a new message naming the one it corrects."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ meetings }) => {
        const found = meetings()
        if (found.length === 0)
          return [{ status: 'NOT_APPLICABLE', message: 'the repository keeps no meeting under `meetings/`' }]
        return found.flatMap((meeting): AuditOutcome[] => {
          const faults = meeting.messages.flatMap((message) =>
            messageProblems(message).map(
              (problem): AuditOutcome => ({
                status: 'VIOLATION',
                subject: `${meeting.folder}/messages/${message.name}`,
                message: problem
              })
            )
          )
          if (faults.length > 0) return faults
          return [
            meeting.messages.length === 0
              ? { status: 'NOT_APPLICABLE', subject: meeting.folder, message: 'the room holds no messages' }
              : {
                  status: 'PASS',
                  subject: meeting.folder,
                  message: 'every message is clock-named from its sender with its front matter'
                }
          ]
        })
      }
    }
  },
  judgment: judgment(
    'Was every message left unedited once written, does each close with what it asks, and were messages pruned by the script as the standard sets?'
  )
}

const MEETING_6: RubricItem<MeetingContext> = {
  code: 'MEETING-6',
  title: 'the caller listens and checks in while the meeting is open',
  description:
    "The caller watches the whole folder while the meeting is open, the agenda states each participant's listening interval, and the caller posts a check-in every 15 minutes while work is running, which each participant answers unless it wrote in that time, and between rounds only when there is news.",
  sources: ['standard-meeting.md#49-listening-and-check-ins'],
  judgment: judgment(
    'Did the caller listen to the whole folder, did the agenda state each interval, and were check-ins sent as the standard sets?'
  ),
  verdict: 'judgment'
}

const MEETING_7: RubricItem<MeetingContext> = {
  code: 'MEETING-7',
  title: 'Git and private data are handled as the standard sets',
  description:
    "Each participant that reaches the repository commits its own files and pushes fast-forward only; the caller commits for a participant without Git or in exchange mode; store data stays in the meeting folder, and the caller's side renders anything that carries it.",
  sources: ['standard-meeting.md#412-git-and-private-data'],
  judgment: judgment(
    "Was every file committed by its writer or by the caller for one without Git, and did store data stay in the folder and on the caller's side?"
  ),
  verdict: 'judgment'
}

const MEETING_8: RubricItem<MeetingContext> = {
  code: 'MEETING-8',
  title: 'decisions go to change documents, never the meeting',
  description:
    "Each decision the owner takes goes into its change document as it is taken, and each choice left to the owner is carried into that document's open questions with its recommendation; the meeting holds the conversation, never the decision, and a refusal goes to the owner rather than round it.",
  sources: ['standard-meeting.md#413-decisions', 'standard-meeting.md#414-minutes'],
  judgment: judgment(
    'Is every decision the meeting led to held in a change document, with every choice left to the owner carried there with its recommendation?'
  ),
  verdict: 'judgment'
}

const MEETING_9: RubricItem<MeetingContext> = {
  code: 'MEETING-9',
  title: "the caller's last message closes the meeting",
  description:
    "The meeting closes only by the caller's last message, naming each outcome and the change document that holds it; listening then ends, the work that landed gets its record, its messages are pruned once the minutes carry the outcomes, and the folder is removed once the owner has reviewed the record of the work that landed.",
  sources: ['standard-meeting.md#415-closing'],
  judgment: judgment(
    'Was the meeting closed by a message naming each outcome and its change document, with listening ended and the record written?'
  ),
  verdict: 'judgment'
}

const MEETING_10: RubricItem<MeetingContext> = {
  code: 'MEETING-10',
  title: 'a message that asks nothing is pruned 24 hours after it is posted',
  description:
    'A room message that asks nothing, one whose `ki-type` is not `question`, `handoff`, `escalation` or `decision_gate`, such as a status or a check-in, is pruned by the first prune 24 hours or more after it is posted, whether or not anyone acknowledged it; a message that asks stays until a message whose `ki-answers` names it has answered it.',
  sources: ['standard-meeting.md#417-pruning', 'standard-meeting.md#48-messages'],
  judgment: judgment(
    'Did each prune remove every message that asks nothing and was posted 24 hours or more before it, acknowledged or not, and does every message that asks stay until it is answered?'
  ),
  verdict: 'mechanical-unbuilt'
}

export const MEETING: RubricFamily<MeetingContext, MeetingContext> = {
  code: 'MEETING',
  title: 'Meeting conduct',
  description:
    'A meeting is worth calling, kept in the standard folder, reached by the first route that works, held in sittings with roll calls, clock-named messages, listening and check-ins, careful with Git and private data, pruned of its messages, and closed with its decisions in change documents.',
  standard: 'standard-meeting.md',
  selectContext: (context) => context,
  items: [MEETING_1, MEETING_2, MEETING_3, MEETING_4, MEETING_5, MEETING_6, MEETING_7, MEETING_8, MEETING_9, MEETING_10]
}
