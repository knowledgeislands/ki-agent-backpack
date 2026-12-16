import type { AuditOutcome, JudgmentVerdict, RubricFamily, RubricItem, ViolationLevel } from '../../shared/rubric.ts'
import type { ToolBinary, ToolRepositoryContext, ToolsRubricContext } from '../contexts/tools.ts'

const STANDARD = 'standard-tool-repositories.md'
const SOURCE = [STANDARD] as const
const one = (outcome: AuditOutcome): readonly AuditOutcome[] => [outcome]

const mechanical = (
  code: string,
  title: string,
  description: string,
  level: ViolationLevel,
  run: (context: ToolRepositoryContext) => readonly AuditOutcome[]
): RubricItem<ToolRepositoryContext> => ({
  code,
  title,
  description,
  sources: SOURCE,
  mechanical: {
    level,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct the evidenced tool-repository issue through the responsible maintainer; hosted conform does not infer tool, release, or documentation semantics.'
    },
    audit: { phase: 'INSPECT', run }
  }
})

const judgment = (
  code: string,
  title: string,
  description: string,
  verdict: JudgmentVerdict
): RubricItem<ToolRepositoryContext> => ({
  code,
  title,
  description,
  sources: SOURCE,
  judgment: {
    scope: 'The target command-line tool repository and the evidence named by this criterion.',
    prompt: description,
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.'
  },
  verdict
})

const notApplicable = (context: ToolRepositoryContext): readonly AuditOutcome[] | null =>
  context.applicable
    ? null
    : one({
        status: 'NOT_APPLICABLE',
        message:
          'ki-repo-tools is not applicable: its repository declaration is absent. Detected tool shape is handled by ki-repo coverage.'
      })

/** The executable directories read, `bin/` or a tool family's `packages/<tool>/bin/`, as one subject. */
const binSubject = (context: ToolRepositoryContext): string =>
  context.binDirectories.length > 0 ? context.binDirectories.join(', ') : 'bin/'

/** A bin file by name under the root `bin/`, and by path in a tool family. */
const binLabel = (context: ToolRepositoryContext, bin: ToolBinary): string =>
  context.binDirectories.every((directory) => directory === 'bin/') ? bin.name : bin.path

const TOOL_BIN = mechanical(
  'TOOL-BIN',
  'Tool executable',
  '`bin/`, or in a tool family each `packages/<tool>/bin/`, exists and holds at least one physical file.',
  'FAIL',
  (context) => {
    if (context.rootState === 'absent')
      return one({ status: 'VIOLATION', message: 'Audit target does not exist.', subject: context.repository })
    if (context.rootState === 'unsafe')
      return one({
        status: 'VIOLATION',
        message: 'Audit target is not a physical directory.',
        subject: context.repository
      })
    const skipped = notApplicable(context)
    if (skipped) return skipped
    if (context.binState === 'unsafe')
      return one({ status: 'VIOLATION', message: 'bin/ is not a physical readable directory.', subject: 'bin/' })
    if (context.binState === 'missing')
      return one({ status: 'VIOLATION', message: 'Tool executable directory is missing.', subject: 'bin/' })
    const subject = binSubject(context)
    if (context.unsafeBinEntries.length > 0)
      return one({
        status: 'VIOLATION',
        message: `${subject} contains unsafe entries: ${context.unsafeBinEntries.join(', ')}.`,
        subject
      })
    return context.bins.length > 0
      ? one({
          status: 'PASS',
          message: `Contains ${context.bins.length} executable candidate(s): ${context.bins.map((bin) => binLabel(context, bin)).join(', ')}.`,
          subject
        })
      : one({ status: 'VIOLATION', message: 'No physical executable files were found.', subject })
  }
)

const TOOL_EXEC: RubricItem<ToolRepositoryContext> = {
  code: 'TOOL-EXEC',
  title: 'Executable bit',
  description:
    "Every physical `bin/<file>`, or a tool family's `packages/<tool>/bin/<file>`, carries the executable bit.",
  sources: SOURCE,
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'automatic' },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = notApplicable(context)
        if (skipped) return skipped
        if (context.binState !== 'present' || context.bins.length === 0)
          return one({
            status: 'NOT_APPLICABLE',
            message: 'No physical bin files are available for executable-bit inspection.'
          })
        const bad = context.bins.filter((bin) => !bin.executable)
        const subject = binSubject(context)
        return bad.length > 0
          ? one({
              status: 'VIOLATION',
              message: `Missing executable bit (chmod +x): ${bad.map((bin) => binLabel(context, bin)).join(', ')}.`,
              subject
            })
          : one({ status: 'PASS', message: `Every physical file in ${subject} is executable.`, subject })
      }
    },
    conform: {
      phase: 'NORMALISE',
      run: (context) => context.requestBinExecutables?.()
    }
  }
}

const TOOL_SCOPE = judgment(
  'TOOL-SCOPE',
  'One command',
  "The repository contains genuinely one tool rather than distinct commands, or one tool family behind a front command under the standard's 4.1 exception.",
  'judgment'
)
const TOOL_XDG = judgment(
  'TOOL-XDG',
  'XDG storage',
  'The tool follows the XDG Base Directory specification for config, state, and cache.',
  'judgment'
)
const TOOL_SCHEMA = judgment(
  'TOOL-SCHEMA',
  'Input and output contracts',
  'New user-authored configuration omits schema metadata; only recognised legacy shapes are read or explicitly repaired. Generated public contracts each identify v1 before 1.0, while private persisted-state migrations retain their needed markers.',
  'judgment'
)

const TOOL_INSTALL: RubricItem<ToolRepositoryContext> = {
  code: 'TOOL-INSTALL',
  title: 'Installer executable',
  description: '`install.sh` is a physical executable file.',
  sources: SOURCE,
  mechanical: {
    level: 'WARN',
    remediation: { class: 'automatic' },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = notApplicable(context)
        if (skipped) return skipped
        if (context.install === 'unsafe')
          return one({
            status: 'VIOLATION',
            message: 'install.sh is not a physical regular file.',
            subject: 'install.sh'
          })
        if (context.install === 'missing')
          return one({
            status: 'VIOLATION',
            message: 'No install.sh exists at the repository root.',
            subject: 'install.sh'
          })
        return context.install === 'executable'
          ? one({ status: 'PASS', message: 'install.sh is present and executable.', subject: 'install.sh' })
          : one({ status: 'VIOLATION', message: 'install.sh lacks the executable bit.', subject: 'install.sh' })
      }
    },
    conform: {
      phase: 'NORMALISE',
      run: (context) => context.requestInstallExecutable?.()
    }
  }
}

const TOOL_INSTALL_QUALITY = judgment(
  'TOOL-INSTALL-QUALITY',
  'Installer quality',
  'The installer is POSIX-ish, honours overrides, verifies downloads, and is idempotent.',
  'judgment'
)

const TOOL_VERSION = judgment(
  'TOOL-VERSION',
  'Version flag',
  "The tool's `--version` runs and prints its version, checked by an isolated opt-in run; this static audit never executes the tool.",
  'judgment'
)

const TOOL_VERSION_SOURCE: RubricItem<ToolRepositoryContext> = {
  code: 'TOOL-VERSION-SOURCE',
  title: 'Version source',
  description:
    'The version marker has one source of truth aligned with the latest tag; from 1.0 onward, the first dated changelog entry agrees too.',
  sources: SOURCE,
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Release the marked version as its vX.Y.Z tag, or bring package.json back to the latest released tag, through the responsible maintainer; fetch tags first when the local clone may be stale.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = notApplicable(context)
        if (skipped) return skipped
        if (context.releaseVersion === null)
          return one({
            status: 'NOT_APPLICABLE',
            message: 'No root package.json version marker to compare with a tag; judgment reviews other markers.',
            subject: 'package.json'
          })
        const tag = context.latestTag()
        if (tag === null)
          return one({
            status: 'NOT_APPLICABLE',
            message: 'The local clone has no v* release tag to compare with.',
            subject: 'package.json'
          })
        return tag === `v${context.releaseVersion}`
          ? one({
              status: 'PASS',
              message: `package.json version ${context.releaseVersion} matches the latest tag ${tag}.`,
              subject: 'package.json'
            })
          : one({
              status: 'VIOLATION',
              message: `package.json version ${context.releaseVersion} differs from the latest local tag ${tag}.`,
              subject: 'package.json'
            })
      }
    }
  },
  judgment: {
    scope: 'The tool version marker, its copies and the release tags.',
    prompt: 'Is the version marker the single source the tool prints, with no second copy that can drift from it?',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.'
  }
}

const TOOL_RELEASE_MARKERS = mechanical(
  'TOOL-RELEASE-MARKERS',
  'Release marker alignment',
  'From package version 1.0.0 onward, package.json and the first dated CHANGELOG.md release marker agree.',
  'WARN',
  (context) => {
    const skipped = notApplicable(context)
    if (skipped) return skipped
    if (context.releaseVersion?.startsWith('0.'))
      return one({
        status: 'NOT_APPLICABLE',
        message: `Package ${context.releaseVersion} is pre-1.0; changelog release-marker alignment is not evaluated.`
      })
    if (!context.releaseVersion || !context.changelogVersion)
      return one({
        status: 'NOT_APPLICABLE',
        message: 'No comparable local package and changelog release markers are available.'
      })
    return context.releaseVersion === context.changelogVersion
      ? one({
          status: 'PASS',
          message: `Local package and changelog release markers agree at ${context.releaseVersion}.`
        })
      : one({
          status: 'VIOLATION',
          message: `Local release markers disagree: package ${context.releaseVersion}, changelog ${context.changelogVersion}.`
        })
  }
)

const TOOL_CHANGELOG = mechanical(
  'TOOL-CHANGELOG',
  'Changelog presence',
  '`CHANGELOG.md` is a physical regular file.',
  'WARN',
  (context) => {
    const skipped = notApplicable(context)
    if (skipped) return skipped
    if (context.changelog === 'unsafe')
      return one({
        status: 'VIOLATION',
        message: 'CHANGELOG.md is not a physical regular file.',
        subject: 'CHANGELOG.md'
      })
    return context.changelog === 'physical'
      ? one({ status: 'PASS', message: 'Changelog file is present.', subject: 'CHANGELOG.md' })
      : one({ status: 'VIOLATION', message: 'Changelog file is absent.', subject: 'CHANGELOG.md' })
  }
)

const TOOL_DEVELOPER_GUIDES = mechanical(
  'TOOL-DEVELOPER-GUIDES',
  'Developer delivery guides',
  '`docs/guides/developer/definition-of-done.md` and `docs/guides/developer/releasing.md` are physical regular files; their content remains repository-defined.',
  'FAIL',
  (context) => {
    const skipped = notApplicable(context)
    if (skipped) return skipped

    return [
      ['docs/guides/developer/definition-of-done.md', context.developerDefinitionOfDoneGuide],
      ['docs/guides/developer/releasing.md', context.developerReleasingGuide]
    ].map(([path, state]) =>
      state === 'physical'
        ? { status: 'PASS' as const, message: 'Required developer guide is present.', subject: path }
        : {
            status: 'VIOLATION' as const,
            message:
              state === 'missing'
                ? 'Required developer guide is absent.'
                : 'Required developer guide is not a physical regular file.',
            subject: path
          }
    )
  }
)

const TOOL_GUIDE_ALIGNMENT = judgment(
  'TOOL-GUIDE-ALIGNMENT',
  'Developer guide alignment',
  'The local definition of done and release guide name the shared readiness checklists and retain executable tool-specific commands, destinations, risks and handoffs. AGENTS.md and guides route common policy to its skill owner rather than duplicate it, and other local documents link to one canonical verification command list.',
  'judgment'
)

const PRE_1_BASELINE = /^pre-1\.0 baseline$/i
const ZERO_RELEASE = /^\[?v?0\.\d+\.\d+/
const RELEASE_HEADING = /^\[?v?\d+\.\d+\.\d+/
const DATED =
  /\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}\b/

const TOOL_CHANGELOG_FORMAT: RubricItem<ToolRepositoryContext> = {
  code: 'TOOL-CHANGELOG-FORMAT',
  title: 'Changelog format',
  description:
    'Before 1.0, the changelog has one consolidated Pre-1.0 command and behaviour baseline, not per-release 0.x entries; from 1.0 onward, it has dated release entries.',
  sources: SOURCE,
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Before 1.0, fold the 0.x release sections into one ## Pre-1.0 baseline; from 1.0 onward, date the top release entry. The maintainer authors the consolidated text.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = notApplicable(context)
        if (skipped) return skipped
        if (context.changelog !== 'physical')
          return one({
            status: 'NOT_APPLICABLE',
            message: 'No readable CHANGELOG.md; TOOL-CHANGELOG owns its presence.',
            subject: 'CHANGELOG.md'
          })
        const marker = context.versionMarker
        if (marker === null)
          return one({
            status: 'NOT_APPLICABLE',
            message: 'No package.json or <NAME>_VERSION= marker gives the tool version.',
            subject: 'CHANGELOG.md'
          })
        const headings = context.changelogHeadings
        if (marker.version.startsWith('0.')) {
          const baselines = headings.filter((heading) => PRE_1_BASELINE.test(heading)).length
          const releases = headings.filter((heading) => ZERO_RELEASE.test(heading))
          const problems = [
            ...(baselines === 1 ? [] : [`${baselines} "## Pre-1.0 baseline" headings, not one`]),
            ...(releases.length === 0
              ? []
              : [`${releases.length} per-release 0.x headings (${releases.slice(0, 3).join('; ')})`])
          ]
          return problems.length === 0
            ? one({
                status: 'PASS',
                message: `Pre-1.0 (${marker.version}): one consolidated baseline and no 0.x release sections.`,
                subject: 'CHANGELOG.md'
              })
            : one({
                status: 'VIOLATION',
                message: `Pre-1.0 (${marker.version}) changelog has ${problems.join(' and ')}.`,
                subject: 'CHANGELOG.md'
              })
        }
        const top = headings.find((heading) => RELEASE_HEADING.test(heading))
        if (top === undefined)
          return one({
            status: 'VIOLATION',
            message: `Version ${marker.version} is 1.0 or later but the changelog has no release entry.`,
            subject: 'CHANGELOG.md'
          })
        return DATED.test(top)
          ? one({ status: 'PASS', message: `The top release entry "${top}" is dated.`, subject: 'CHANGELOG.md' })
          : one({
              status: 'VIOLATION',
              message: `The top release entry "${top}" carries no date.`,
              subject: 'CHANGELOG.md'
            })
      }
    }
  },
  judgment: {
    scope: 'The tool CHANGELOG.md against its current command surface.',
    prompt:
      'Is the pre-1.0 baseline a consolidated account of the current surface, with no pending work labelled Unreleased or as an in-progress 1.0 release, and do 1.0+ entries group changes in Keep a Changelog style?',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.'
  }
}

const TOOL_CLI = judgment(
  'TOOL-CLI',
  'Shared CLI conventions',
  'Root help [command], completion <shell>, share-safe diag, and read-only doctor keep their distinct roles. Diagnostics share factual execution context with proven or unknown installation provenance; doctor reports checked scope, verdict and pass/warn/fail/skipped counts without implying package freshness. Tables adapt to terminals while preserving values and plain redirected output. Owned repair is preview-first with an explicit write path; init and bootstrap appear only where meaningful. Help, completion, manual, README, guides, changelog, errors, and exit status agree, with isolated native tests covering diagnostic redaction, provenance, health counts, table layout and repeatable command relationships.',
  'judgment'
)

const TOOL_CI = mechanical(
  'TOOL-CI',
  'CI workflow',
  'At least one physical workflow YAML file is present.',
  'WARN',
  (context) => {
    const skipped = notApplicable(context)
    if (skipped) return skipped
    if (context.workflows === 'unsafe' || context.unsafeWorkflowEntries.length > 0)
      return one({
        status: 'VIOLATION',
        message: `Workflow evidence is unsafe or unreadable${context.unsafeWorkflowEntries.length > 0 ? `: ${context.unsafeWorkflowEntries.join(', ')}` : ''}.`,
        subject: '.github/workflows/'
      })
    return context.workflowFiles.length > 0
      ? one({
          status: 'PASS',
          message: `${context.workflowFiles.length} CI workflow file(s) are present.`,
          subject: '.github/workflows/'
        })
      : one({
          status: 'VIOLATION',
          message: 'No .github/workflows/*.yml workflow exists.',
          subject: '.github/workflows/'
        })
  }
)

const TOOL_TAP = judgment(
  'TOOL-TAP',
  'Companion formula',
  'A companion Homebrew formula exists in the governed tap.',
  'mechanical-unbuilt'
)

const TOOL_TESTS = mechanical(
  'TOOL-TESTS',
  'Test directory',
  'A physical `tests/` or `src/tests/` directory is present.',
  'WARN',
  (context) => {
    const skipped = notApplicable(context)
    if (skipped) return skipped
    if (context.tests === 'unsafe')
      return one({
        status: 'VIOLATION',
        message: 'tests/ or src/tests/ is not a physical readable directory.',
        subject: 'tests/'
      })
    return context.tests === 'present'
      ? one({
          status: 'PASS',
          message: `Test directory is present: ${context.testDirectories.join(', ')}.`,
          subject: context.testDirectories[0]
        })
      : one({ status: 'VIOLATION', message: 'tests/ and src/tests/ directories are absent.', subject: 'tests/' })
  }
)

const TOOL_ENGINEERING: RubricItem<ToolRepositoryContext> = {
  code: 'TOOL-ENGINEERING',
  title: 'Engineering declaration',
  description: 'A package.json-bearing repository declares ki-engineering.',
  sources: SOURCE,
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'guarded',
      guidance:
        'Declare [skills.ki-engineering] in .ki.toml through the repository owner’s configuration decision, or remove a package.json that is not a TS/Bun toolchain, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = notApplicable(context)
        if (skipped) return skipped
        if (context.packageJson === 'missing')
          return one({
            status: 'NOT_APPLICABLE',
            message: 'No root package.json; ki-engineering is not required.',
            subject: 'package.json'
          })
        return context.engineeringDeclared
          ? one({
              status: 'PASS',
              message: 'The package-bearing tool declares [skills.ki-engineering].',
              subject: '.ki.toml'
            })
          : one({
              status: 'VIOLATION',
              message: 'A root package.json is present but .ki.toml has no [skills.ki-engineering] declaration.',
              subject: '.ki.toml'
            })
      }
    }
  },
  judgment: {
    scope: 'The physical .ki.toml and the root package.json.',
    prompt:
      'Where the declaration is missing, is the package.json a TS/Bun toolchain the owner means ki-engineering to govern, or incidental metadata to remove?',
    outcomes: ['conforming', 'configuration revision', 'exclusion'],
    guidance:
      'Add the declaration only through the repository owner’s configuration decision; do not infer activation from package.json alone.'
  }
}
const TOOL_LANGUAGE = judgment(
  'TOOL-LANGUAGE',
  'Other-language toolchain',
  'A non-shell, non-JavaScript tool wires its own lint and test toolchain into CI.',
  'judgment'
)
const TOOL_RELEASE_CHECK = judgment(
  'TOOL-RELEASE-CHECK',
  'Release alignment',
  'Version markers, tags, and releases agree; a pre-1.0 changelog baseline reflects the current surface, and a 1.0+ dated entry names the release.',
  'mechanical-unbuilt'
)

export const TOOL: RubricFamily<ToolsRubricContext, ToolRepositoryContext> = {
  code: 'TOOL',
  title: 'tool repository',
  description: 'Layout, executable, distribution, versioning, and judgment criteria.',
  standard: STANDARD,
  selectContext: (context) => context.tool,
  items: [
    TOOL_BIN,
    TOOL_EXEC,
    TOOL_SCOPE,
    TOOL_XDG,
    TOOL_SCHEMA,
    TOOL_INSTALL,
    TOOL_INSTALL_QUALITY,
    TOOL_VERSION,
    TOOL_VERSION_SOURCE,
    TOOL_RELEASE_MARKERS,
    TOOL_CHANGELOG,
    TOOL_DEVELOPER_GUIDES,
    TOOL_GUIDE_ALIGNMENT,
    TOOL_CHANGELOG_FORMAT,
    TOOL_CLI,
    TOOL_CI,
    TOOL_TAP,
    TOOL_TESTS,
    TOOL_ENGINEERING,
    TOOL_LANGUAGE,
    TOOL_RELEASE_CHECK
  ]
}
