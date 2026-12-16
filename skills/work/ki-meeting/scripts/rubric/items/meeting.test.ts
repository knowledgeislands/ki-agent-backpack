import { expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { createMeetingSession } from '../contexts/meeting.ts'
import { MEETING } from './meeting.ts'

const ENTRY = `---
ki-id: meeting:cairn.apex.voice
ki-document-type: meeting
ki-kind: review
---

# Meeting: voice

## Summary

## Brief

## Agenda

## Boundaries

## Open asks

## Minutes

### Sitting A
`

const MESSAGE = `---
ki-document-type: message
ki-from: actor:alder
ki-to: [actor:natter]
ki-subject: "Sitting A opens"
---

# Sitting A opens
`

const repository = (files: Record<string, string>): string => {
  const root = tempDir('ki-meeting-')
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  return root
}

const run = (code: string, root: string) => {
  const item = MEETING.items.find((candidate) => candidate.code === code)
  if (!item?.mechanical) throw new Error(`${code} has no mechanical aspect`)
  const session = createMeetingSession({
    mode: 'audit',
    repository: root,
    userHome: root,
    configuration: {},
    packageScriptClaims: []
  })
  const subject = session.subjects.find(({ families }) => families.includes('MEETING'))
  if (!subject) throw new Error('Missing meeting subject')
  return item.mechanical.audit.run(subject.context())
}

const ROOM = 'meetings/cairn.apex/20261204-voice'

test('a room in the standard shape passes, its kept designs folder elsewhere ignored', () => {
  const root = repository({
    [`${ROOM}/_index.md`]: ENTRY,
    [`${ROOM}/brief/questions.md`]: 'what we work from\n',
    [`${ROOM}/messages/20261210T1403Z-alder-sitting-a-opens.md`]: MESSAGE,
    [`${ROOM}/messages/.gitkeep`]: '',
    'meetings/cairn.wayfinder.designs/designs/board.png': 'png'
  })
  expect(run('MEETING-2', root)).toEqual([
    { status: 'PASS', subject: ROOM, message: 'the room and its entry file keep the standard shape' }
  ])
  expect(run('MEETING-5', root)).toEqual([
    { status: 'PASS', subject: ROOM, message: 'every message is clock-named from its sender with its front matter' }
  ])
})

test('MEETING-2 reports the folder name, README entry, strays, a wrong id and missing or misordered sections', () => {
  const room = 'meetings/cairn.apex/voice'
  const entry = ENTRY.replace('## Brief\n\n## Agenda', '## Agenda\n\n## Brief').replace('## Minutes\n', '')
  const root = repository({
    [`${room}/_index.md`]: entry,
    [`${room}/README.md`]: 'old\n',
    [`${room}/board.svg`]: '<svg/>',
    'meetings/cairn.apex/20261204-other/_index.md': ENTRY,
    'meetings/legacy/messages/old.md': 'old\n'
  })
  const outcomes = run('MEETING-2', root)
  expect(outcomes.map(({ subject, status }) => [subject, status])).toEqual([
    ['meetings/cairn.apex/20261204-other', 'VIOLATION'],
    [room, 'VIOLATION'],
    ['meetings/legacy', 'VIOLATION']
  ])
  expect(outcomes[0]?.message).toBe('`ki-id` is `meeting:cairn.apex.voice`, not `meeting:cairn.apex.other`')
  expect(outcomes[1]?.message).toBe(
    'the room is not at `meetings/<node id>/<YYYYMMDD>-<slug>/`; the entry file is `_index.md`, never `README.md`; the room holds `board.svg`, which is not a part of a room; `_index.md` section "Agenda" is out of order; `_index.md` section "Minutes" is missing'
  )
  expect(outcomes[2]?.message).toBe(
    'the room is not at `meetings/<node id>/<YYYYMMDD>-<slug>/`; the room has no `_index.md`'
  )
})

test('MEETING-5 reports a bad name, a missing block or field, and a name without its sender, sparing older messages', () => {
  const root = repository({
    [`${ROOM}/_index.md`]: ENTRY,
    [`${ROOM}/messages/20261119T1012Z-builder-role-update.md`]: '# An older message without a block\n',
    [`${ROOM}/messages/2026-12-10-alder-note.md`]: MESSAGE,
    [`${ROOM}/messages/20261210T1404Z-alder-no-block.md`]: '# No block\n',
    [`${ROOM}/messages/20261210T1405Z-alder-no-subject.md`]: MESSAGE.replace(/^ki-subject.*\n/m, ''),
    [`${ROOM}/messages/20261210T1406Z-natter-wrong-sender.md`]: MESSAGE,
    [`${ROOM}/messages/20261210T1407Z-alder-bare-fields.md`]: MESSAGE.replaceAll('ki-from', 'from')
  })
  expect(run('MEETING-5', root).map(({ subject, message }) => [subject?.split('/').at(-1), message])).toEqual([
    ['2026-12-10-alder-note.md', 'the name is not `<YYYYMMDD>T<HHMM>Z-<actor id>-<subject>.md` from `date -u`'],
    ['20261210T1404Z-alder-no-block.md', 'the message does not open with a front matter block'],
    ['20261210T1405Z-alder-no-subject.md', 'the front matter has no `ki-subject`'],
    ['20261210T1406Z-natter-wrong-sender.md', "the name does not carry the sender's actor id `alder` after its time"]
  ])
})

test('the meeting criteria are not applicable without meetings, and MEETING-5 not for a room without messages', () => {
  expect(run('MEETING-2', repository({ 'docs/readme.md': 'no meetings\n' })).map(({ status }) => status)).toEqual([
    'NOT_APPLICABLE'
  ])
  expect(run('MEETING-5', repository({ 'docs/readme.md': 'no meetings\n' })).map(({ status }) => status)).toEqual([
    'NOT_APPLICABLE'
  ])
  expect(run('MEETING-5', repository({ [`${ROOM}/_index.md`]: ENTRY })).map(({ status }) => status)).toEqual([
    'NOT_APPLICABLE'
  ])
})
