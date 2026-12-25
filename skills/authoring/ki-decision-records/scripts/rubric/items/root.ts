import type { AuditOutcome, RubricFamily, RubricItem, RubricOutcomes } from '../../shared/rubric.ts'
import type { DecisionRecordsRubricContext, RootRubricContext } from '../contexts/decision-records.ts'

const SOURCE = 'standard-decision-records.md'

const outcomes = (values: AuditOutcome[], passMessage: string): RubricOutcomes<AuditOutcome> =>
  (values.length > 0 ? values : [{ status: 'PASS', message: passMessage }]) as RubricOutcomes<AuditOutcome>

const ROOT_1: RubricItem<RootRubricContext> = {
  code: 'ROOT-1',
  title: 'The scope is the repository code',
  description:
    "The `<SCOPE>` comes from the repository's `[skills.ki-repo].repo_code`, so `.ki.toml` declares no `[skills.ki-decision-records].scope`.",
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Remove `scope` from `[skills.ki-decision-records]` in `.ki.toml`. The scope is always `[skills.ki-repo].repo_code`; where existing records use another scope, rename them with a human review.'
    },
    audit: {
      phase: 'PREPARE',
      run: (context: RootRubricContext) =>
        outcomes(
          context.declaredScope === undefined
            ? []
            : [
                {
                  status: 'VIOLATION',
                  message: `[skills.ki-decision-records].scope = "${context.declaredScope}" is retired; the scope is always repo_code.`,
                  subject: '.ki.toml'
                } satisfies AuditOutcome
              ],
          'No retired Decision Record scope is declared.'
        )
    }
  }
}

const ROOT_2: RubricItem<RootRubricContext> = {
  code: 'ROOT-2',
  title: 'Every record scope belongs to the repository',
  description:
    "Every Decision Record identifier's `<SCOPE>` equals the repository's `[skills.ki-repo].repo_code` or begins with `<repo_code>-` for a sub-domain. There is no exception, including for a record mirrored from another repository.",
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Rename the record under the repository code (`<PREFIX>-<repo_code>-NNN`, or `<PREFIX>-<repo_code>-<SUB>-NNN` for a sub-domain), renumber it into that series, and update its index entry and every citation. A record owned by another repository is cited by its canonical URL rather than copied.'
    },
    audit: {
      phase: 'PREPARE',
      run: (context: RootRubricContext) => {
        const code = context.repoCode
        if (code === undefined)
          return [{ status: 'PASS', message: 'No repo_code is declared, so record scopes are not compared.' }] as const
        return outcomes(
          context.records
            .filter((record) => record.scope !== code && !record.scope.startsWith(`${code}-`))
            .map(
              (record) =>
                ({
                  status: 'VIOLATION',
                  message: `${record.id} has scope ${record.scope}; the scope must be ${code} or begin with ${code}-, for example ${record.prefix}-${code}-NNN.`,
                  subject: record.file
                }) satisfies AuditOutcome
            ),
          `Every record scope is ${code} or begins with ${code}-.`
        )
      }
    }
  }
}

/** The most records a collection normally holds; more suggests ordinary choices are being recorded. */
const RECORD_CEILING = 20

const ROOT_3: RubricItem<RootRubricContext> = {
  code: 'ROOT-3',
  title: 'The collection stays small',
  description: `A collection normally holds fewer than ${RECORD_CEILING} records: Decision Records are for rare, high-level architecture and strategy decisions, so more suggests that ordinary choices are being recorded.`,
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Delete each record that states an ordinary choice, which belongs in the standard it changes, and merge overlapping records; Git keeps what is deleted.'
    },
    audit: {
      phase: 'PREPARE',
      run: (context: RootRubricContext) =>
        outcomes(
          context.records.length < RECORD_CEILING
            ? []
            : [
                {
                  status: 'VIOLATION',
                  message: `The collection holds ${context.records.length} records, at or past ${RECORD_CEILING}.`,
                  subject: 'docs/decisions'
                } satisfies AuditOutcome
              ],
          'The collection is within its ceiling.'
        )
    }
  }
}

export const ROOT: RubricFamily<DecisionRecordsRubricContext, RootRubricContext> = {
  code: 'ROOT',
  title: 'collection-root checks',
  description: 'Every record is scoped to the repository code, and the collection stays small.',
  standard: SOURCE,
  selectContext: (context) => context.root,
  items: [ROOT_1, ROOT_2, ROOT_3]
}
