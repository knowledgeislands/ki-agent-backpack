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

const TOOL_VERSION_SOURCE = judgment(
  'TOOL-VERSION-SOURCE',
  'Version source',
  'The version marker has one source of truth aligned with the latest tag; from 1.0 onward, the first dated changelog entry agrees too.',
  'mechanical-unbuilt'
)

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

const TOOL_CHANGELOG_FORMAT = judgment(
  'TOOL-CHANGELOG-FORMAT',
  'Changelog format',
  'Before 1.0, the changelog has one consolidated Pre-1.0 command and behaviour baseline, not per-release 0.x entries; from 1.0 onward, it has dated release entries.',
  'mechanical-unbuilt'
)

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

const TOOL_ENGINEERING = judgment(
  'TOOL-ENGINEERING',
  'Engineering declaration',
  'A package.json-bearing repository declares ki-engineering.',
  'mechanical-unbuilt'
)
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
