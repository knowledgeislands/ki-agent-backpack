import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { HousekeepingRubricContext, RepoRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const HOUSE_1: RubricItem<HousekeepingRubricContext> = {
  code: 'HOUSE-1',
  title: 'Declared housekeeping has a register row',
  description:
    'Each job listed under `jobs` in `[skills.ki-repo.housekeeping]` has one row, by id, in the chezmoi jobs register (AUTOMATION-HOME a, Kris, 8 December 2026). It warns and never fails: a repository declaring no housekeeping is not applicable, and a register that cannot be read here (`KI_JOBS_REGISTER`, else `~/.config/rig/jobs.json`) is reported as information, so the check is not made.',
  sources: [`${SOURCE}#416-repository-housekeeping`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Add the job to the jobs register in the same commit that declares it, naming its owner and home; or remove it from `[skills.ki-repo.housekeeping]` if the repository no longer runs it.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.house1 }
  }
}

const HOUSE_2: RubricItem<HousekeepingRubricContext> = {
  code: 'HOUSE-2',
  title: 'Declared housekeeping runs and has an owner',
  description:
    "Each declared housekeeping job's register row is enabled and names an owner, so the job runs and its failures go to the repository's owning bot. It warns and never fails, and is not applicable or informational under the same conditions as `HOUSE-1`.",
  sources: [`${SOURCE}#416-repository-housekeeping`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Enable the row, or retire the job and remove it from `[skills.ki-repo.housekeeping]`; name the repository's owning bot as the row's owner."
    },
    audit: { phase: 'INSPECT', run: (context) => context.house2 }
  }
}

const HOUSE_J1: RubricItem<HousekeepingRubricContext> = {
  code: 'HOUSE-J1',
  title: 'Housekeeping belongs to the repository',
  description:
    "A repository's recurring housekeeping (layout and lint checks, syncs, drift, index rebuilds) is declared in its tracked configuration and run by Hob Sol, Hob Terra or CI, with failures going to its owning bot; only a job that wakes a bot is an Orca automation on that bot's seat.",
  sources: [`${SOURCE}#416-repository-housekeeping`],
  judgment: {
    scope:
      "The repository's declared housekeeping, its register rows and any Orca automation that checks the repository.",
    prompt:
      'Does each recurring check of this repository sit in its own declared housekeeping, run by a housekeeper or CI, rather than in a bot-level automation, and do its failures reach the owning bot?',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Declare the job under `[skills.ki-repo.housekeeping]` and move it to the housekeeper or CI; where Orca stays the runner, keep the cheap precheck so a bot wakes only on failure; or record a named gap or exclusion.'
  }
}

export const HOUSE: RubricFamily<RepoRubricContext, HousekeepingRubricContext> = {
  code: 'HOUSE',
  title: 'Housekeeping',
  description: 'Declared repository housekeeping has a jobs-register row, runs and has an owner.',
  standard: SOURCE,
  selectContext: (context) => context.housekeeping,
  items: [HOUSE_1, HOUSE_2, HOUSE_J1]
}
