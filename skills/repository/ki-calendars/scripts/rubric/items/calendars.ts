import { contactDetails, fieldsOffAllowlist } from '../../calendars/handoff.ts'
import { AUTOMATIC_REMEDIATION, judgment, type RubricFamily, type RubricItem } from '../../shared/rubric.ts'
import type { CalendarsContext } from '../contexts/calendars.ts'

const STANDARD = 'standard-calendars.md'

const CAL_1: RubricItem<CalendarsContext> = {
  code: 'CAL-1',
  title: 'every declared source reads whole',
  description:
    'Each source reads completely: a registry file parses and holds a list for every set it serves, and every dated note in a frontmatter folder parses with its frontmatter closed, names its item id and writes each mapped date as a string or a bare YAML date. A source that fails to read stops every target from being built, so a failed read never yields an empty calendar.',
  sources: [`${STANDARD}#44-sources`, `${STANDARD}#48-failed-reads`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Repair the source the finding names; nothing is built until every source reads whole.'
    },
    audit: {
      phase: 'PRIMARY',
      run: ({ reads }) =>
        reads.map((read) =>
          read.ok
            ? { status: 'PASS' as const, message: 'the source reads whole', subject: `source ${read.id}` }
            : { status: 'VIOLATION' as const, message: read.problem, subject: `source ${read.id}` }
        )
    }
  }
}

const CAL_2: RubricItem<CalendarsContext> = {
  code: 'CAL-2',
  title: 'no private set reaches a target',
  description:
    'In version 1 a private set stays unpublished: it reaches no target, public or private, so no feed, site or account ever carries it. It lives only in the repository’s own files.',
  sources: [`${STANDARD}#47-privacy`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Remove the private set from the target’s `sets`; publishing it waits on a later, separately approved adapter.'
    },
    audit: {
      phase: 'PRIMARY',
      run: ({ targets }) =>
        targets.map(({ target, privateSets }) =>
          privateSets.length === 0
            ? { status: 'PASS' as const, message: 'the target carries no private set', subject: `target ${target.id}` }
            : {
                status: 'VIOLATION' as const,
                message: `private set ${privateSets.map((id) => `\`${id}\``).join(', ')} stays unpublished in version 1`,
                subject: `target ${target.id}`
              }
        )
    }
  }
}

const CAL_3: RubricItem<CalendarsContext> = {
  code: 'CAL-3',
  title: 'each committed hand-off is exactly its regeneration',
  description:
    'Regenerating a target from the declaration reproduces its committed output byte for byte, so the declared sources are the one home of every date and nobody edits the hand-off by hand. Not applicable while a source fails to read or the target names a private set; CONFORM writes the regenerated file.',
  sources: [`${STANDARD}#46-targets-and-the-hand-off`, `${STANDARD}#49-checks`],
  mechanical: {
    level: 'FAIL',
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'DERIVED',
      run: ({ targets }) =>
        targets.map(({ target, build, committed }) => {
          const subject = target.output
          if (!build.ok) return { status: 'NOT_APPLICABLE' as const, message: build.problem, subject }
          if (committed === build.content)
            return { status: 'PASS' as const, message: 'the hand-off is its regeneration', subject }
          return {
            status: 'VIOLATION' as const,
            message:
              committed === null
                ? 'the hand-off is missing; conform writes it'
                : 'the hand-off differs from its regeneration; conform rewrites it',
            subject
          }
        })
    },
    conform: { phase: 'DERIVED', run: (context) => context.conformHandoffs() }
  }
}

const CAL_4: RubricItem<CalendarsContext> = {
  code: 'CAL-4',
  title: 'a hand-off carries only the fields its target allows',
  description:
    'Every entry in a committed hand-off carries only Stoa’s required fields and the optional fields its target lists in `fields`, so a description, source or link meant for one place cannot leak into another.',
  sources: [`${STANDARD}#47-privacy`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Regenerate the hand-off with CONFORM, or allow the field in the target’s `fields` if it belongs there.'
    },
    audit: {
      phase: 'PRIMARY',
      run: ({ targets }) =>
        targets.map(({ target, committed }) => {
          const subject = target.output
          if (committed === null)
            return { status: 'NOT_APPLICABLE' as const, message: 'no committed hand-off to read', subject }
          const off = fieldsOffAllowlist(committed, target)
          if (off === null)
            return { status: 'VIOLATION' as const, message: 'the hand-off is not a calendar set of entries', subject }
          return off.length === 0
            ? { status: 'PASS' as const, message: 'every entry carries only allowed fields', subject }
            : {
                status: 'VIOLATION' as const,
                message: `fields off the target’s allowlist: ${off.slice(0, 5).join(', ')}${off.length > 5 ? ` and ${off.length - 5} more` : ''}`,
                subject
              }
        })
    }
  }
}

const CAL_5: RubricItem<CalendarsContext> = {
  code: 'CAL-5',
  title: 'a public hand-off holds no contact details',
  description:
    'A backstop only: a public target’s committed hand-off holds nothing that looks like an email address or a telephone number. Passing it does not prove that no private narrative is present.',
  sources: [`${STANDARD}#47-privacy`],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance: 'Remove the detail from the source, or keep the entry out of the public set.'
    },
    audit: {
      phase: 'PRIMARY',
      run: ({ targets }) =>
        targets
          .filter(({ target }) => target.visibility === 'public')
          .map(({ target, committed }) => {
            const subject = target.output
            if (committed === null)
              return { status: 'NOT_APPLICABLE' as const, message: 'no committed hand-off to read', subject }
            const found = contactDetails(committed)
            return found.length === 0
              ? { status: 'PASS' as const, message: 'no contact details found', subject }
              : {
                  status: 'VIOLATION' as const,
                  message: `the public hand-off holds what looks like ${found.join(' and ')}`,
                  subject
                }
          })
    }
  }
}

const CAL_J1: RubricItem<CalendarsContext> = {
  code: 'CAL-J1',
  title: 'each date has one editable home',
  description:
    'Each date is written once, in a declared source; no page, table or list keeps its own copy of the same dates, and no date is taken from prose or invented.',
  sources: [`${STANDARD}#42-dated-items-and-one-home`],
  judgment: judgment(
    'Is every date the repository shows or publishes written once, in a declared source, with no undeclared copy and none inferred from prose?'
  ),
  verdict: 'judgment'
}

const CAL_J2: RubricItem<CalendarsContext> = {
  code: 'CAL-J2',
  title: 'Stoa stays the only owner of the entry and the feed',
  description:
    'The consuming site hands each hand-off to Stoa’s Calendar unchanged and checks it with its own copy of `validateSet`; nothing in the repository re-implements an entry rule, a feed rule or a view that Stoa owns.',
  sources: [`${STANDARD}#41-what-this-skill-owns-and-what-stoa-owns`],
  judgment: judgment(
    'Does the site pass the hand-off to Stoa unchanged and validate it with its own copy of Stoa, with no local copy of a Stoa check, feed rule or view?'
  ),
  verdict: 'judgment'
}

export const CAL: RubricFamily<CalendarsContext, CalendarsContext> = {
  code: 'CAL',
  title: 'Dated sources and their hand-off',
  description: 'Each source reads whole, private sets stay unpublished, and each hand-off is its exact regeneration.',
  standard: STANDARD,
  selectContext: (context) => context,
  items: [CAL_1, CAL_2, CAL_3, CAL_4, CAL_5, CAL_J1, CAL_J2]
}
