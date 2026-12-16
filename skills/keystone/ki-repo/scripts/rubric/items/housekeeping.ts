import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { HousekeepingRubricContext, RepoRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const HOUSE_1: RubricItem<HousekeepingRubricContext> = {
  code: 'HOUSE-1',
  title: 'Housekeeping and register rows agree',
  description:
    'Each job listed under `jobs` in `[skills.ki-repo.housekeeping]` has one row, by id, in the chezmoi jobs register (AUTOMATION-HOME a) whose `repository` names this repository as `<territory>/<name>` in its registered path, and every row naming this repository is declared. It warns and never fails: a repository with no declared job and no row naming it is not applicable, and a register that cannot be read here (`KI_JOBS_REGISTER`, else `~/.config/rig/jobs.json`, `schema` 1) is reported as information, so the check is not made. A checkout outside the repositories root has no register identity, so only the declared ids are looked up.',
  sources: [`${SOURCE}#416-repository-housekeeping`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Add the job to the jobs register in the same commit that declares it, naming its owner, home and `repository`; correct a row that names another repository; declare a row that names this one; or remove the job from `[skills.ki-repo.housekeeping]` if the repository no longer runs it.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.house1 }
  }
}

const HOUSE_2: RubricItem<HousekeepingRubricContext> = {
  code: 'HOUSE-2',
  title: 'Housekeeping runs and has an owner',
  description:
    "Each of the repository's housekeeping jobs (declared, or a row naming it) has a register row that is enabled and names an owner, and its last run, read with `scheduled/status --last-run <id>` (`KI_JOBS_STATUS`, else `~/bin/scheduled/status`), exists, did not fail (`failed`, `error`, `cancelled`, `timed_out`) and is not stale: older than twice the longest gap of the row's Rig `cadence`, where it has one. It warns and never fails. A last run that cannot be read here (no status command, an Orca or Beacon runner with no record, Orca not answering) is information, and the item is not applicable or informational under the same conditions as `HOUSE-1`.",
  sources: [`${SOURCE}#416-repository-housekeeping`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Enable the row, or retire the job and remove it from `[skills.ki-repo.housekeeping]`; name the repository's owning bot as the row's owner; and have the owner look at a job that has never run, failed its last run or gone stale."
    },
    audit: { phase: 'INSPECT', run: (context) => context.house2 }
  }
}

const HOUSE_J1: RubricItem<HousekeepingRubricContext> = {
  code: 'HOUSE-J1',
  title: 'Housekeeping belongs to the repository',
  description:
    "A repository's recurring housekeeping (layout and lint checks, syncs, drift, index rebuilds) is declared in its tracked configuration and run by the machine housekeeper or CI, with failures going to its owning bot; only a job that wakes a bot is an Orca automation on that bot's seat.",
  sources: [`${SOURCE}#416-repository-housekeeping`],
  judgment: {
    scope:
      "The repository's declared housekeeping, the register rows that name it and any Orca automation that checks the repository. Whether a job runs, and ran well last time, is `HOUSE-2`'s, not this judgment's.",
    prompt:
      'Does each recurring check of this repository sit in its own declared housekeeping, run by a housekeeper or CI, rather than in a bot-level automation, and do its failures reach the owning bot?',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Declare the job under `[skills.ki-repo.housekeeping]` and move it to the housekeeper or CI; where Orca stays the runner, keep the cheap precheck so a bot wakes only on failure; or record a named gap or exclusion.'
  },
  verdict: 'judgment'
}

export const HOUSE: RubricFamily<RepoRubricContext, HousekeepingRubricContext> = {
  code: 'HOUSE',
  title: 'Housekeeping',
  description: 'Declared repository housekeeping and its jobs-register rows agree, run and have an owner.',
  standard: SOURCE,
  selectContext: (context) => context.housekeeping,
  items: [HOUSE_1, HOUSE_2, HOUSE_J1]
}
