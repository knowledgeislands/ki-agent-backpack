import type { AuditOutcome, RubricFamily, RubricItem, RubricOutcomes } from '../../shared/rubric.ts'
import { type ActivitiesContext, type ActivityNote, indexLinkTargets } from '../contexts/activities.ts'
import { oldFormMessage, oldFormOf } from '../contexts/fields.ts'
import { withHeldScope } from '../contexts/held.ts'
import type { KbRubricContext } from '../contexts/kb.ts'

const SOURCE = 'standard-activities.md'
/** The theme cutover: the first UTC day on which legacy initiative fields fail. */
const legacyInitiativeOutcome = (
  initiative: string,
  subject: string,
  today = new Date().toISOString().slice(0, 10)
): AuditOutcome => ({
  status: 'VIOLATION',
  level: today < '2026-11-07' ? 'WARN' : 'FAIL',
  message: `legacy: initiative '${initiative}' becomes optional theme; home is the territory's regular work; fails from 2026-11-07`,
  subject
})

const KNOWN_REALIZATIONS = ['slash-command', 'scheduled-task', 'conversational', 'manual', 'workflow'] as const
const KNOWN_STATUSES = ['active', 'paused', 'retired'] as const

const unavailable = (context: ActivitiesContext): RubricOutcomes<AuditOutcome> | null =>
  !context.repository.available
    ? [{ status: 'VIOLATION', message: 'audit target is not an existing directory', subject: context.repository.path }]
    : !context.collection.pathSafe || context.collection.unsafeEntry
      ? [{ status: 'NOT_APPLICABLE', message: 'activity collection location is unsafe; ACT-S-2 owns this finding' }]
      : !context.collection.available
        ? [
            {
              status: 'NOT_APPLICABLE',
              message: 'no activities directory — nothing to audit',
              subject: `${context.collection.relative}/`
            }
          ]
        : null

/** An Activity's top-level field, `ki-<name>`. */
const field = (note: ActivityNote, name: string): string | undefined => note.frontmatter?.[`ki-${name}`] || undefined

/** The one warning an Activity field standing only in its old form earns; its value is never read. */
const oldForm = (note: ActivityNote, name: string, level?: 'WARN'): AuditOutcome | undefined => {
  const old = oldFormOf(note.keys, `ki-${name}`)
  return old
    ? {
        status: 'VIOLATION',
        ...(level ? { level } : {}),
        message: oldFormMessage(old, `ki-${name}`),
        subject: note.relative
      }
    : undefined
}

const notesWithFrontmatter = (context: ActivitiesContext): readonly ActivityNote[] =>
  context.notes.filter((note) => note.frontmatter !== null)

const oneOrMore = <Outcome>(values: readonly Outcome[]): RubricOutcomes<Outcome> => {
  if (values.length === 0) throw new Error('expected one or more rubric outcomes')
  return [values[0], ...values.slice(1)]
}

const ACT_S_1: RubricItem<ActivitiesContext> = {
  code: 'ACT-S-1',
  title: 'activity index',
  description:
    'The collection opens on its `_index.md` folder page when one or more activity notes exist, linking every note with Markdown or Obsidian wikilinks; a same-name `Activities.md` is its old form and warns.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: { class: 'automatic' },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        if (context.notes.length === 0)
          return [{ status: 'NOT_APPLICABLE', message: 'no activity notes found — index check not applicable' }]
        if (context.index.unsafeEntry)
          return [
            {
              status: 'VIOLATION',
              message: 'index path is not a regular file and cannot be inspected safely',
              subject: context.index.relative
            }
          ]
        if (context.index.oldPage)
          return [
            {
              status: 'VIOLATION',
              message: `${context.index.oldPage} is the old form of the folder page ${context.index.relative}; the one-time migration renames it`,
              subject: context.index.oldPage
            }
          ]
        if (!context.index.content)
          return [
            {
              status: 'VIOLATION',
              message: 'index is absent — create an index listing all activities',
              subject: context.index.relative
            }
          ]
        const targets = indexLinkTargets(context.index.content)
        const missing = context.notes.filter((note) => !targets.has(note.indexLink))
        return missing.length
          ? oneOrMore(
              missing.map((note) => ({
                status: 'VIOLATION' as const,
                message: `activity note is absent from the index: ${note.indexLink}`,
                subject: context.index.relative
              }))
            )
          : [
              {
                status: 'PASS',
                message: `index lists all ${context.notes.length} activity note(s)`,
                subject: context.index.relative
              }
            ]
      }
    },
    conform: {
      phase: 'DERIVED',
      run: (context) => {
        context.ensureIndex?.()
      }
    }
  },
  judgment: {
    scope: 'The Activities index, its note entries, ordering, and reader-facing descriptions.',
    prompt: 'Is the index current, well ordered, and informative rather than merely mechanically complete?',
    outcomes: ['conforming', 'index revision required', 'index structure decision required'],
    guidance:
      'Revise the index ordering or descriptions so a reader can understand and navigate the active activity set; record a structure decision for a material reorganisation.'
  }
}

const ACT_S_2: RubricItem<ActivitiesContext> = {
  code: 'ACT-S-2',
  title: 'activity collection location',
  description: 'The configured activity collection resolves safely beneath an existing base.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct activities_dir so it resolves safely beneath the selected base, or repair the unsafe collection entry without following links.'
    },
    audit: {
      phase: 'PREPARE',
      run: (context) => {
        if (!context.repository.available)
          return [
            {
              status: 'VIOLATION',
              message: 'audit target is not an existing directory',
              subject: context.repository.path
            }
          ]
        if (!context.collection.pathSafe)
          return [
            {
              status: 'VIOLATION',
              message: 'activities_dir must resolve beneath the base',
              subject: context.collection.relative
            }
          ]
        if (context.collection.unsafeEntry)
          return [
            {
              status: 'VIOLATION',
              message: 'activity collection path is not a real directory',
              subject: context.collection.relative
            }
          ]
        return [
          {
            status: 'PASS',
            message: 'activity collection location resolves safely beneath the base',
            subject: context.collection.relative
          }
        ]
      }
    }
  }
}

const ACT_S_3: RubricItem<ActivitiesContext> = {
  code: 'ACT-S-3',
  title: 'current Activity configuration',
  description:
    "activities_dir and backpack sit in [skills.ki-repo-kb]; harness is read as backpack's old name and warned. CONFIG-1 owns the table's other keys.",
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Rename harness to backpack, or remove harness where backpack is already declared.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const keys = context.configuration.keys
        if (!keys.includes('harness'))
          return [{ status: 'PASS', message: 'no retired Activity configuration key is present', subject: '.ki.toml' }]
        return [
          {
            status: 'VIOLATION',
            message: keys.includes('backpack')
              ? '[skills.ki-repo-kb] declares both backpack and its old name harness; remove harness'
              : '[skills.ki-repo-kb] key harness is the old name of backpack; rename it to backpack',
            subject: '.ki.toml'
          }
        ]
      }
    }
  }
}

const ACT_F_1: RubricItem<ActivitiesContext> = {
  code: 'ACT-F-1',
  title: 'activity status',
  description: 'Frontmatter-bearing activity notes declare `ki-status` as `active`, `paused`, or `retired`.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Add a valid activity status that reflects the activity’s actual lifecycle state.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const outcomes: AuditOutcome[] = []
        for (const note of context.notes) {
          if (note.malformedFrontmatter)
            outcomes.push({
              status: 'VIOLATION',
              message: 'frontmatter is malformed and cannot be validated safely',
              subject: note.relative
            })
          else if (!note.frontmatter)
            outcomes.push({
              status: 'INFO',
              message: 'no frontmatter block — judgment check only',
              subject: note.relative
            })
          else if (!field(note, 'status'))
            outcomes.push(
              oldForm(note, 'status') ?? {
                status: 'VIOLATION',
                message: "missing required field 'ki-status' (active | paused | retired)",
                subject: note.relative
              }
            )
          else if (!KNOWN_STATUSES.includes(field(note, 'status') as (typeof KNOWN_STATUSES)[number]))
            outcomes.push({
              status: 'VIOLATION',
              message: `ki-status '${field(note, 'status')}' is not one of active / paused / retired`,
              subject: note.relative
            })
          else
            outcomes.push({
              status: 'PASS',
              message: `ki-status '${field(note, 'status')}' is valid`,
              subject: note.relative
            })
        }
        return outcomes.length
          ? oneOrMore(outcomes)
          : [{ status: 'NOT_APPLICABLE', message: 'no activity notes found' }]
      }
    }
  }
}

const ACT_F_2: RubricItem<ActivitiesContext> = {
  code: 'ACT-F-2',
  title: 'activity realization',
  description: 'Frontmatter-bearing activity notes declare a `ki-realization`.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Declare the activity realization that accurately describes how the activity is invoked or operated.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const outcomes: AuditOutcome[] = []
        for (const note of notesWithFrontmatter(context))
          outcomes.push(
            field(note, 'realization')
              ? {
                  status: 'PASS',
                  message: `ki-realization '${field(note, 'realization')}' declared`,
                  subject: note.relative
                }
              : (oldForm(note, 'realization') ?? {
                  status: 'VIOLATION',
                  message: "missing required field 'ki-realization'",
                  subject: note.relative
                })
          )
        return outcomes.length
          ? oneOrMore(outcomes)
          : [{ status: 'NOT_APPLICABLE', message: 'no frontmatter-bearing activity notes found' }]
      }
    }
  }
}

const ACT_F_3: RubricItem<ActivitiesContext> = {
  code: 'ACT-F-3',
  title: 'recognized realization',
  description: 'Unknown realization values are surfaced for environment documentation without blocking extension.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Document an unknown realization in the agentic environment or select a known realization only when it accurately describes the activity.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const outcomes = notesWithFrontmatter(context)
          .filter((note) => field(note, 'realization'))
          .map((note) =>
            KNOWN_REALIZATIONS.includes(field(note, 'realization') as (typeof KNOWN_REALIZATIONS)[number])
              ? {
                  status: 'PASS' as const,
                  message: `ki-realization '${field(note, 'realization')}' is known`,
                  subject: note.relative
                }
              : {
                  status: 'INFO' as const,
                  message: `ki-realization '${field(note, 'realization')}' is not in the known list — ensure the agentic environment is documented`,
                  subject: note.relative
                }
          )
        return outcomes.length
          ? oneOrMore(outcomes)
          : [{ status: 'NOT_APPLICABLE', message: 'no realized activity notes found' }]
      }
    }
  }
}

const ACT_F_4: RubricItem<ActivitiesContext> = {
  code: 'ACT-F-4',
  title: 'activity author',
  description: 'Frontmatter-bearing activity notes declare in `ki-author` who authored or adopted the activity.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Declare the person or agent that authored or adopted the activity according to its actual provenance.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const outcomes = notesWithFrontmatter(context).map(
          (note): AuditOutcome =>
            field(note, 'author')
              ? { status: 'PASS', message: `ki-author '${field(note, 'author')}' declared`, subject: note.relative }
              : (oldForm(note, 'author') ?? {
                  status: 'VIOLATION',
                  message: "missing required field 'ki-author'",
                  subject: note.relative
                })
        )
        return outcomes.length
          ? oneOrMore(outcomes)
          : [{ status: 'NOT_APPLICABLE', message: 'no frontmatter-bearing activity notes found' }]
      }
    }
  }
}

const ACT_F_5: RubricItem<ActivitiesContext> = {
  code: 'ACT-F-5',
  title: 'activity home and theme',
  description:
    "An active Activity's home is the territory's regular work, or the Project named in `ki-project` when it is that Project's own recurring check. A theme, `ki-theme` at the top level or `theme` in its housekeeping profile, is an optional label and the two agree; the former `ki-initiative`, or `initiative` in the profile, warns until 2026-11-07 and fails from that day. A home or theme field in its old form warns and is not read.",
  sources: [`${SOURCE}#43-home`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Rename the former initiative to the optional theme, agreed with the Activity owner; name `ki-project` only for a Project's own recurring check."
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const outcomes = notesWithFrontmatter(context)
          .filter((note) => field(note, 'status') === 'active')
          .map((note): AuditOutcome => {
            const old = ['initiative', 'theme', 'project'].map((name) => oldForm(note, name)).find(Boolean)
            if (old) return old
            const legacy = field(note, 'initiative') ?? note.recurringInitiative
            if (legacy) return legacyInitiativeOutcome(legacy, note.relative)
            const declared = field(note, 'theme')
            const profile = note.recurringTheme
            if (declared && profile && declared !== profile)
              return {
                status: 'VIOLATION',
                message: `theme '${declared}' disagrees with the housekeeping profile's '${profile}'`,
                subject: note.relative
              }
            const project = field(note, 'project')
            if (project !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project))
              return {
                status: 'VIOLATION',
                message: `ki-project '${project}' must be a Project registry slug`,
                subject: note.relative
              }
            const home = project ? `Project '${project}'` : "the territory's regular work"
            const theme = declared ?? profile
            return {
              status: 'PASS',
              message: theme ? `home is ${home}, theme '${theme}'` : `home is ${home}`,
              subject: note.relative
            }
          })
        return outcomes.length
          ? oneOrMore(outcomes)
          : [{ status: 'NOT_APPLICABLE', message: 'no active frontmatter-bearing activity notes found' }]
      }
    }
  }
}

const ACT_R_1: RubricItem<ActivitiesContext> = {
  code: 'ACT-R-1',
  title: 'slash-command skill field',
  description: 'A `slash-command` activity declares its `ki-skill` field.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Declare the owning SKILL.md for the slash-command activity after confirming the command’s intended capability.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const notes = notesWithFrontmatter(context).filter((note) => field(note, 'realization') === 'slash-command')
        if (notes.length === 0) return [{ status: 'NOT_APPLICABLE', message: 'no slash-command activities found' }]
        return oneOrMore(
          notes.map(
            (note): AuditOutcome =>
              field(note, 'skill')
                ? { status: 'PASS', message: `ki-skill '${field(note, 'skill')}' declared`, subject: note.relative }
                : (oldForm(note, 'skill') ?? {
                    status: 'VIOLATION',
                    message: "slash-command requires a 'ki-skill' field naming the SKILL.md",
                    subject: note.relative
                  })
          )
        )
      }
    }
  }
}

const ACT_R_2: RubricItem<ActivitiesContext> = {
  code: 'ACT-R-2',
  title: 'slash-command skill resolution',
  description: 'A declared slash-command skill resolves when a backpack path is supplied.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct the declared skill or configure the intended backpack path; do not infer a substitute capability automatically.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const notes = notesWithFrontmatter(context).filter(
          (note) => field(note, 'realization') === 'slash-command' && field(note, 'skill')
        )
        if (notes.length === 0) return [{ status: 'NOT_APPLICABLE', message: 'no declared slash-command skills found' }]
        if (!context.backpack)
          return oneOrMore(
            notes.map((note) => ({
              status: 'INFO' as const,
              message: `ki-skill '${field(note, 'skill')}' declared but no backpack path is configured under [skills.ki-repo-kb]`,
              subject: note.relative
            }))
          )
        return oneOrMore(
          notes.map((note) =>
            context.backpack?.hasSkill(field(note, 'skill') ?? '')
              ? {
                  status: 'PASS' as const,
                  message: `ki-skill '${field(note, 'skill')}' exists in the backpack`,
                  subject: note.relative
                }
              : {
                  status: 'VIOLATION' as const,
                  message: `ki-skill '${field(note, 'skill')}' is absent from the backpack`,
                  subject: note.relative
                }
          )
        )
      }
    }
  }
}

const ACT_R_3: RubricItem<ActivitiesContext> = {
  code: 'ACT-R-3',
  title: 'scheduled-task name',
  description: 'A `scheduled-task` activity declares its `ki-schedule-name`.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Declare the external scheduler’s actual task name for the scheduled activity.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const notes = notesWithFrontmatter(context).filter((note) => field(note, 'realization') === 'scheduled-task')
        if (notes.length === 0) return [{ status: 'NOT_APPLICABLE', message: 'no scheduled-task activities found' }]
        return oneOrMore(
          notes.map(
            (note): AuditOutcome =>
              field(note, 'schedule-name')
                ? {
                    status: 'PASS',
                    message: `schedule '${field(note, 'schedule-name')}' declared`,
                    subject: note.relative
                  }
                : (oldForm(note, 'schedule-name') ?? {
                    status: 'VIOLATION',
                    message: "scheduled-task requires a 'ki-schedule-name' field",
                    subject: note.relative
                  })
          )
        )
      }
    }
  }
}

const ACT_R_4: RubricItem<ActivitiesContext> = {
  code: 'ACT-R-4',
  title: 'scheduled-task registration',
  description: 'Scheduled-task registrations are surfaced for verification in their external environment.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Verify the named task in its external scheduler and update the activity note or scheduler registration through the owning environment.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const notes = notesWithFrontmatter(context).filter(
          (note) => field(note, 'realization') === 'scheduled-task' && field(note, 'schedule-name')
        )
        if (notes.length === 0)
          return [{ status: 'NOT_APPLICABLE', message: 'no named scheduled-task activities found' }]
        return oneOrMore(
          notes.map((note) => ({
            status: 'INFO' as const,
            message: `verify '${field(note, 'schedule-name')}' is registered and active in ${field(note, 'schedule-env') ?? 'the external scheduling system'}`,
            subject: note.relative
          }))
        )
      }
    }
  }
}

const ACT_R_5: RubricItem<ActivitiesContext> = {
  code: 'ACT-R-5',
  title: 'recurring-work lifecycle owner',
  description:
    'An Activity with a ki-housekeeping mapping requires declared ki-work-recurring; that capability validates its schedule, identity, and run evidence in the same note. A housekeeping mapping in its old form warns and is not read.',
  sources: [`${SOURCE}#45-recurring-work-profile`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Declare and activate ki-work-recurring for recurring-work Activities, then audit its profile. Do not create a duplicate template or start a run.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const stop = unavailable(context)
        if (stop) return stop
        const old = context.notes.flatMap((note) => oldForm(note, 'housekeeping', 'WARN') ?? [])
        const notes = context.notes.filter((note) => note.recurring)
        if (!notes.length && !old.length)
          return [{ status: 'NOT_APPLICABLE', message: 'No Activities opt into the recurring-work lifecycle.' }]
        return [
          ...old,
          ...notes.map(
            (note): AuditOutcome => ({
              status: context.configuration.housekeepingDeclared ? 'PASS' : 'VIOLATION',
              message: context.configuration.housekeepingDeclared
                ? 'Recurring-work lifecycle owner is declared; ki-work-recurring validates this same Activity note.'
                : 'A housekeeping profile requires [skills.ki-work-recurring] and its installed capability.',
              subject: note.relative
            })
          )
        ]
      }
    }
  }
}

const ACT_J_1: RubricItem<ActivitiesContext> = {
  code: 'ACT-J-1',
  title: 'activity note clarity',
  description: 'Each activity note body explains what the activity does, when it runs, and why it was adopted.',
  sources: [SOURCE],
  judgment: {
    scope: 'Every activity note body and its stated purpose, trigger, and adoption rationale.',
    prompt: 'Does each activity note clearly explain what it does, when it runs, and why it was adopted?',
    outcomes: ['conforming', 'narrative revision required', 'rationale required'],
    guidance:
      'Add a concise explanation of behaviour, trigger or cadence, and adoption rationale while retaining the note’s operational focus.'
  },
  verdict: 'judgment'
}

const ACT_J_2: RubricItem<ActivitiesContext> = {
  code: 'ACT-J-2',
  title: 'activity index quality',
  description: 'The activity index is current, ordered, and useful to a reader.',
  sources: [SOURCE],
  judgment: {
    scope: 'The Activities index and its ordering, descriptions, and current activity coverage.',
    prompt: 'Is the activity index current, ordered, and useful rather than just mechanically complete?',
    outcomes: ['conforming', 'index revision required', 'organisation decision required'],
    guidance:
      'Revise ordering and descriptions to aid a reader, or record the organisation decision that explains a non-obvious index structure.'
  },
  verdict: 'judgment'
}

const ACT_J_3: RubricItem<ActivitiesContext> = {
  code: 'ACT-J-3',
  title: 'retirement rationale',
  description: 'Retired activities document why they were retired rather than disappearing silently.',
  sources: [SOURCE],
  judgment: {
    scope: 'Every retired activity note and its lifecycle history.',
    prompt: 'Do retired activities document a clear retirement rationale?',
    outcomes: ['conforming', 'rationale required', 'status correction required'],
    guidance:
      'Record why the activity was retired and the relevant replacement or cessation context, or correct a status that does not reflect retirement.'
  },
  verdict: 'judgment'
}

const ACT_J_4: RubricItem<ActivitiesContext> = {
  code: 'ACT-J-4',
  title: 'slash-command documentation',
  description: 'Slash-command activities link to their skill documentation or trigger description.',
  sources: [SOURCE],
  judgment: {
    scope: 'Every slash-command activity and its linked skill documentation or trigger guidance.',
    prompt: 'Does every slash-command activity link to useful skill documentation or trigger guidance?',
    outcomes: ['conforming', 'documentation link required', 'trigger guidance required'],
    guidance:
      'Link the activity to its authoritative skill documentation or add clear trigger guidance that explains how it is invoked.'
  },
  verdict: 'judgment'
}

const ACT_J_5: RubricItem<ActivitiesContext> = {
  code: 'ACT-J-5',
  title: 'scheduled-task narrative',
  description: 'Scheduled-task activities document cadence and expected outcome.',
  sources: [SOURCE],
  judgment: {
    scope: 'Every scheduled-task activity note, its cadence, and expected outcome.',
    prompt: 'Does every scheduled-task note state its cadence and expected outcome?',
    outcomes: ['conforming', 'cadence required', 'outcome required'],
    guidance:
      'State the scheduler cadence and the expected observable outcome so operators can distinguish normal execution from drift.'
  },
  verdict: 'judgment'
}

// The Activity checks came from ki-repo-kb-activities, keeping their codes.
export const ACT: RubricFamily<KbRubricContext, ActivitiesContext> = withHeldScope(
  {
    code: 'ACT',
    title: 'knowledge-base activities',
    description: 'Activity note structure, frontmatter, realization-specific declarations, and safe index maintenance.',
    standard: SOURCE,
    selectContext: (context) => context.activities,
    items: [
      ACT_S_1,
      ACT_S_2,
      ACT_S_3,
      ACT_F_1,
      ACT_F_2,
      ACT_F_3,
      ACT_F_4,
      ACT_F_5,
      ACT_R_1,
      ACT_R_2,
      ACT_R_3,
      ACT_R_4,
      ACT_R_5,
      ACT_J_1,
      ACT_J_2,
      ACT_J_3,
      ACT_J_4,
      ACT_J_5
    ]
  },
  (context) => context.held
)
