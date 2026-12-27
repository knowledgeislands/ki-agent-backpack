import type { RubricFamily, RubricItem, ViolationLevel } from '../../shared/rubric.ts'
import {
  auditEvidence,
  type EngineeringEvidence,
  type EngineeringRubricContext,
  type TestRubricContext
} from '../contexts/engineering.ts'

const mechanical = (
  code: string,
  title: string,
  description: string,
  level: ViolationLevel,
  evidence: (context: TestRubricContext) => EngineeringEvidence,
  { overrideLevels, cost }: { overrideLevels?: readonly ViolationLevel[]; cost?: number } = {}
): RubricItem<TestRubricContext> => ({
  code,
  title,
  description,
  sources: ['standard-engineering.md'],
  mechanical: {
    level,
    ...(overrideLevels ? { overrideLevels } : {}),
    ...(cost ? { cost } : {}),
    remediation: {
      class: 'diagnostic',
      guidance:
        'Align the test runner or Vitest coverage configuration with the declared test capability, then rerun the audit.'
    },
    audit: { phase: 'INSPECT', run: (context) => auditEvidence(evidence(context), level, overrideLevels) }
  }
})

export const TEST: RubricFamily<EngineeringRubricContext, TestRubricContext> = {
  code: 'TEST',
  title: 'Tests',
  description: 'Runner-neutral tests and the conditional Vitest coverage profile.',
  standard: 'standard-engineering.md',
  selectContext: (context) => context.test,
  items: [
    mechanical(
      'TEST-1',
      'Test capability and Vitest profile',
      'Test-capable repos expose bare `test`; a recognised root Vitest config requires the canonical test, coverage, and watch scripts, where `test` may only be `vitest run` or the vendored packages’ verify steps and then `vitest run`, while no capability is not applicable.',
      'WARN',
      (context) => context.test1,
      { overrideLevels: ['FAIL'] }
    ),
    mechanical(
      'TEST-2',
      'Vitest coverage thresholds',
      'Under the Vitest profile, coverage thresholds are exactly 100% for lines, functions, branches, and statements.',
      'FAIL',
      (context) => context.test2
    ),
    mechanical(
      'TEST-3',
      'Vitest test-source exclusion',
      'Under the Vitest profile, coverage excludes `src/**/*.test.ts`.',
      'WARN',
      (context) => context.test3
    ),
    mechanical(
      'TEST-4',
      'Vitest report output and workspace scoping',
      'Under the Vitest profile, coverage writes to reports/coverage and monorepos keep reports and test globs inside the owning workspace.',
      'FAIL',
      (context) => context.test4
    ),
    mechanical(
      'TEST-5',
      'Vitest coverage command passes',
      'Under the Vitest profile, `bun run test:coverage` exits clean when the companion script exists.',
      'FAIL',
      (context) => context.test5,
      // The dearest criterion in the catalogue by an order of magnitude: a full suite under
      // coverage instrumentation, against the sub-second gates that are its nearest siblings.
      { cost: 60 }
    ),
    {
      code: 'TEST-6',
      title: 'Tests are placed as the profile sets and genuinely complete',
      description:
        'Under the Vitest profile, test files sit in the profile-set `src/**/*.test.ts` layout and the coverage evidence genuinely reaches the 100% bar through supported interfaces.',
      sources: ['standard-engineering.md'],
      judgment: {
        scope: 'The Vitest test files, covered source files, and coverage evidence.',
        prompt:
          'Are test files where the profile puts them, and does coverage reached through supported interfaces substantiate the 100% claim?',
        outcomes: ['conforming', 'gap', 'exclusion'],
        guidance: 'Move or strengthen the tests, record a named Gap, or record an explicit capability exclusion.'
      },
      verdict: 'mechanical-unbuilt'
    },
    {
      code: 'TEST-7',
      title: 'Tests enter at significant boundaries',
      description:
        'Tests enter at architecturally significant boundaries (a supported API, CLI, package export, service interface, or documented module boundary), no export or seam exists only for a test, and coverage evidence starts from supported observable behaviour: reachable paths are proven through their public boundary, unreachable paths are removed or refactored away, any remaining annotation names its reason at the line, and fault injection stays at a documented interface boundary.',
      sources: ['standard-engineering.md#410-testing-capability-the-repo-ships-tests'],
      judgment: {
        scope:
          'The supported public contract, covered implementation paths, tests, exports and seams the tests use, and any documented interface-level fault injection.',
        prompt:
          'Do the tests enter at significant boundaries rather than internal units; does any export or seam exist only so a test can reach it; are the thresholds met through supported interfaces rather than by testing internals; does each reachable path have evidence through the nearest supported public boundary, with unsupported paths removed or refactored away rather than preserved for coverage; does every `/* v8 ignore */` name a reason no fixture could defeat rather than standing in for a test nobody wrote; and is any fault injection a documented interface failure that cannot be exercised deterministically through that boundary?',
        outcomes: ['conforming', 'gap', 'exception'],
        guidance:
          'Move an internal-unit test up to the nearest supported boundary, remove an export or seam that exists only for a test, add or strengthen an observable-contract case, remove or refactor away unsupported unreachable code, replace an unexplained annotation with one that names its reason, or document why a necessary interface-level fault injection cannot be exercised through the ordinary public entrypoint.'
      },
      verdict: 'judgment'
    },
    {
      code: 'TEST-8',
      title: 'Browser-launching code cleans up its headless browser',
      description:
        'Any test, script or tool that starts a headless browser uses a throwaway profile, records its pid, closes it in finally or afterAll and on exit and signals, ties it to its parent and deletes the profile, and a test proves no process or profile is left after the suite.',
      sources: [
        'standard-engineering.md#426-the-users-working-environment',
        'standard-engineering.md#410-testing-capability-the-repo-ships-tests'
      ],
      judgment: {
        scope:
          'Code that launches a browser: search for `--headless`, `puppeteer`, `playwright`, `chrome-launcher`, `remote-debugging` and spawns of Chrome, Chromium or Firefox, with each launcher, its cleanup paths and the suite’s no-leftover test.',
        prompt:
          'Does each launcher use a throwaway profile, record the pid, close in a finally or afterAll and on exit, SIGINT and SIGTERM, die with its parent rather than run detached, and delete its profile? Does a test or final step prove no browser process or profile is left after the suite, including after a failing test? On a shared workstation, does the suite run serial and headless under the shared lock (`lockf /tmp/<machine>-browser.lock`), with screenshots taken only through the shared Obscura browser?',
        outcomes: [
          'conforming',
          'missing cleanup path',
          'detached or no pid',
          'no leftover test',
          'not serial or not under the lock'
        ],
        guidance:
          'Add the missing cleanup path, launch the browser tied to its parent, record the pid, and add a test that fails when a process or profile remains. Run the suite serially under the shared lock. The housekeepers’ 30-minute reaper is a safety net, not the fix.'
      },
      verdict: 'judgment'
    },
    {
      code: 'TEST-9',
      title: 'Tests are isolated from the real home and runtime state',
      description:
        'Tests run against a temporary home and fixtures they create and pass in, never the real home folder, agent state such as `~/.claude` or `~/.codex`, editor storage or any other live store, and the suite clears inherited runtime environment variables such as `CLAUDECODE`, `CLAUDE_CONFIG_DIR` and `CODEX_HOME` before each test and restores them after.',
      sources: ['standard-engineering.md#410-testing-capability-the-repo-ships-tests'],
      judgment: {
        scope:
          'Tests and their helpers that read or write a home, agent state or editor storage (search for `homedir`, `HOME`, `~/.claude`, `~/.codex` and `workspaceStorage`), and the test preload or setup that handles inherited environment variables.',
        prompt:
          'Does every test that touches a home or agent store use a temporary home and fixtures it creates and passes in, never the real home or a live store? Does the suite, ideally in one preload, clear the runtime environment variables it inherits, such as `CLAUDECODE`, `CLAUDE_CONFIG_DIR`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY` and `CODEX_HOME`, before each test and restore them after, so a run inside an agent session behaves as it does in CI?',
        outcomes: ['conforming', 'touches the real home', 'inherits runtime variables'],
        guidance:
          'Point the test at a temporary home it creates and passes in, and clear and restore the inherited runtime variables once in the suite’s preload or setup rather than in each test file.'
      },
      verdict: 'judgment'
    }
  ]
}
