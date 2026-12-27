import type { RubricFamily } from '../../shared/rubric.ts'
import {
  auditEvidence,
  type DependenciesRubricContext,
  type EngineeringRubricContext
} from '../contexts/engineering.ts'

export const DEPENDENCIES: RubricFamily<EngineeringRubricContext, DependenciesRubricContext> = {
  code: 'DEPS',
  title: 'Dependency freshness',
  description: 'Available dependency updates are surfaced and deliberately applied.',
  standard: 'standard-engineering.md',
  selectContext: (context) => context.dependencies,
  items: [
    {
      code: 'DEPS-1',
      title: 'Dependencies are current',
      description:
        '`bun outdated --recursive` reports no available updates in the root or any workspace package and the `packageManager` Bun runtime is the newest release at least 7 days old; a release may be installed once it is 7 days old, the release age `bunfig.toml` sets as `install.minimumReleaseAge`, and a newer release opens a 28-day adoption window — informational while open, failing once the next unadopted release is more than 28 days old and naming the newest release at least 7 days old as the target to adopt, not the very latest — with deliberate holds recorded as `dependency_holds` in `.ki.toml` (the runtime as `bun`). The finding for a stale runtime names the target and the hand move: `packageManager` and the `mise.toml` `bun` pin together, which `ki:deps:update` does not do.',
      sources: ['standard-engineering.md'],
      mechanical: {
        level: 'WARN',
        overrideLevels: ['FAIL'],
        remediation: {
          class: 'guarded',
          guidance:
            'Review each available dependency or Bun runtime update and apply the selected versions deliberately, then rerun the audit.'
        },
        audit: { phase: 'INSPECT', run: (context) => auditEvidence(context.deps1, 'WARN', ['FAIL']) }
      },
      judgment: {
        scope:
          'Every available dependency or Bun runtime update and its release notes, compatibility impact, and lockfile change.',
        prompt:
          'Should each available update be adopted now without violating repository compatibility or release commitments?',
        outcomes: ['adopt', 'defer', 'exclusion'],
        guidance:
          'Apply the approved update (for the runtime, bump `packageManager` and the `mise.toml` `bun` pin together), or record a deliberate hold as a `dependency_holds` entry (`"<name> — <reason>"`) under `[skills.ki-engineering]` — a hold is visible for as long as it stands and flagged as stale once the package is current.'
      }
    }
  ]
}
