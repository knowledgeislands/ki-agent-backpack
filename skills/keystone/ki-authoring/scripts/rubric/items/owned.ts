import type { AuditOutcome, RubricFamily, RubricItem, RubricOutcomes } from '../../shared/rubric.ts'
import type { AuthoringRubricContext, OwnedFileEvidence, OwnedRubricContext } from '../contexts/authoring.ts'

const ownedFileAudit = (file: OwnedFileEvidence): AuditOutcome => {
  if (file.state === 'held')
    return {
      status: 'INFO',
      message: `${file.name} is held, not evaluated: the repository declares it held, so it was never opened`,
      subject: file.name
    }
  if (file.exception && file.state === 'canonical')
    return {
      status: 'VIOLATION',
      message: `${file.name} matches the house template but retains a declared exception — remove it because ${file.exception}`,
      subject: file.name
    }
  if (file.exception && file.state === 'drifted')
    return {
      status: 'INFO',
      message: `${file.name} uses a declared owned-file exception: ${file.exception}`,
      subject: file.name
    }
  if (file.state === 'canonical')
    return { status: 'PASS', message: `${file.name} matches the house template`, subject: file.name }
  if (file.state === 'unsafe')
    return {
      status: 'VIOLATION',
      message: `${file.name} is not a regular non-symlink file — replace it with a regular file before running CONFORM`,
      subject: file.name
    }
  if (file.undeclaredExclusions?.length)
    return {
      status: 'VIOLATION',
      message: `${file.name} excludes ${file.undeclaredExclusions.map((entry) => JSON.stringify(entry)).join(', ')}, which no rumdl_exclude declares — declare them under [skills.ki-authoring] in .ki.toml; CONFORM leaves the file as it is until then`,
      subject: file.name
    }
  const reason = file.state === 'missing' ? 'is missing' : 'has drifted from the house template'
  return {
    status: 'VIOLATION',
    message: `${file.name} ${reason} — run "ki repo conform --skill ki-authoring" to ${file.state === 'missing' ? 'scaffold it' : 'correct it'}`,
    subject: file.name
  }
}

const exceptionAudit = (exception: OwnedRubricContext['exceptions'][number]): AuditOutcome | undefined => {
  if (!exception.issue) return undefined
  return {
    status: 'VIOLATION',
    message: `owned_file_exceptions[${JSON.stringify(exception.name)}] ${exception.issue}`,
    subject: 'owned_file_exceptions'
  }
}

const exclusionAudit = (declared: NonNullable<OwnedRubricContext['declaredExclusions']>): readonly AuditOutcome[] =>
  declared.issues.length > 0
    ? declared.issues.map(({ entry, issue }) => ({
        status: 'VIOLATION',
        message:
          entry === 'rumdl_exclude'
            ? `rumdl_exclude ${issue}`
            : `rumdl_exclude[${JSON.stringify(entry)}] ${issue} — CONFORM leaves .rumdl.toml as it is until it is corrected`,
        subject: 'rumdl_exclude'
      }))
    : declared.entries.length === 0
      ? []
      : [
          {
            status: 'INFO',
            message: `.rumdl.toml excludes the declared ${declared.entries.map((entry) => JSON.stringify(entry)).join(', ')}`,
            subject: 'rumdl_exclude'
          }
        ]

const OWN_1: RubricItem<OwnedRubricContext> = {
  code: 'OWN-1',
  title: 'owned authoring configuration matches the house templates',
  description:
    "The skill owns `.editorconfig` and `.rumdl.toml` wholly (SHAPE-16 `owns:`): AUDIT warns on unexplained drift from the house templates, while CONFORM transactionally scaffolds missing files and overwrites drifted regular files. A repository whose generated or imported Markdown has its own validation declares those folders in `rumdl_exclude`: the expected `.rumdl.toml` is the template with the declared entries, sorted, appended to its exclude list, so AUDIT accepts them and still warns on any other drift, CONFORM writes them back, and the in-process Markdown audits leave them out too; a drifted `.rumdl.toml` holding other exclusions that no `rumdl_exclude` declares is WARN too, and CONFORM leaves it as it is until they are declared, so a deliberate exclusion is never silently dropped; an entry must be one existing folder of generated or imported content, never a glob, a README or a Markdown file, and must have a verifier in `rumdl_exclude_verifiers`, a `lock` and a `check` package script reached from the test, verify, check or validate script as a command of a `&&` chain, in the root `package.json` or in the one nested folder its optional `package` names (a regular `package.json` that holds both the excluded folder and the lock, never a link, held, glob, escaping or unrelated package; the check then runs from that folder), in one of three forms: a Stoa nested-package lock (`stoa-lock.json` at the root, version 1 or 2, source `../packages-stoa`, the folder `packages/<name>` or the lock's storybook folder, run by `bun packages/<base>/tooling/stoa.js verify`, the base being `stoa-base-elements`, or `stoa` in a lock from before the rename), an HNR profile lock (`hnr-site-profile-lock.json` at the root, version 1, source `../packages-hnr-site-profile`, the folder `packages/hnr-site-profile`, run by `bun packages/hnr-site-profile/tooling/hnr.ts verify`), or a generator lock outside the folder that names its generator and records the sha256 of every Markdown file in the folder, run by a runner on a file that names it; each is checked by the raw bytes of every Markdown file, including Markdown the vendoring tool does not walk, and never through a link, a held path or an escaping path; an entry that is not a string, is empty or absolute, or escapes the repository with `..`, or that breaks these rules, is WARN, the Markdown audits keep reading it, and CONFORM leaves `.rumdl.toml` as it is. A reasoned `owned_file_exceptions` declaration reports INFO and suppresses only the named regular drifted-file write; missing, unsafe, malformed, and stale exceptions remain WARN. An exception is never a local template. Each template is stored already formatted to the house width so CONFORM output is a fixed point of the governing formatter; a template the repository would reformat leaves every governed repository permanently drifted.",
  sources: ['standard-authoring.md#41-owned-configuration'],
  mechanical: {
    level: 'WARN',
    remediation: { class: 'automatic' },
    audit: {
      phase: 'INSPECT',
      run: (context): RubricOutcomes<AuditOutcome> => {
        if (!context.targetExists) return [{ status: 'NOT_APPLICABLE', message: 'audit target does not exist' }]
        return context.files
          .map(ownedFileAudit)
          .concat(context.exceptions.flatMap((exception) => exceptionAudit(exception) ?? []))
          .concat(context.declaredExclusions ? exclusionAudit(context.declaredExclusions) : [])
      }
    },
    conform: {
      phase: 'PREPARE',
      run: (context) => {
        for (const file of context.files) if (file.state !== 'canonical') file.synchronise?.()
      }
    }
  }
}

const OWN_2: RubricItem<OwnedRubricContext> = {
  code: 'OWN-2',
  title: 'retired Markdown configuration is absent',
  description:
    'rumdl owns Markdown formatting and linting together, so `.prettierrc.json`, `.prettierignore`, and `.markdownlint-cli2.jsonc` are retired: AUDIT warns while any of them survives and CONFORM removes them. A leftover file is not inert — an editor extension reads it and reformats Markdown against a standard the repository no longer holds, producing drift that the gate then reports without explaining.',
  sources: ['standard-authoring.md#41-owned-configuration'],
  mechanical: {
    level: 'WARN',
    remediation: { class: 'automatic' },
    audit: {
      phase: 'INSPECT',
      run: (context): RubricOutcomes<AuditOutcome> => {
        if (!context.targetExists) return [{ status: 'NOT_APPLICABLE', message: 'audit target does not exist' }]
        return context.retired.map((file) =>
          file.held
            ? {
                status: 'INFO' as const,
                message: `${file.name} is held, not evaluated: the repository declares it held, so its presence was never tested`,
                subject: file.name
              }
            : file.present
              ? {
                  status: 'VIOLATION',
                  message: `${file.name} is retired — run "ki repo conform --skill ki-authoring" to remove it`,
                  subject: file.name
                }
              : { status: 'PASS', message: `${file.name} is absent`, subject: file.name }
        )
      }
    },
    conform: {
      phase: 'PREPARE',
      run: (context) => {
        for (const file of context.retired) if (file.present) file.remove?.()
      }
    }
  }
}

export const OWNED: RubricFamily<AuthoringRubricContext, OwnedRubricContext> = {
  code: 'OWN',
  title: 'Owned authoring configuration',
  description: 'Configuration files wholly owned by the authoring convention.',
  standard: 'standard-authoring.md#41-owned-configuration',
  selectContext: (context: AuthoringRubricContext) => context.owned,
  items: [OWN_1, OWN_2]
}
