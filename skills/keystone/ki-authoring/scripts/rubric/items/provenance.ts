import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { AuthoringRubricContext, ProvenanceRubricContext } from '../contexts/authoring.ts'
import { exceptionIssueMessage } from '../contexts/decision-codes.ts'
import type { ProvenanceKind } from '../contexts/provenance.ts'

const SOURCE = 'standard-authoring.md#49-no-history-in-documents'

const item = (
  code: string,
  kind: ProvenanceKind,
  title: string,
  description: string,
  guidance: string
): RubricItem<ProvenanceRubricContext> => ({
  code,
  title,
  description: `${description} Read: the documents 4.9 names, whole, except the exemptions it lists. The check fails, never warns. \`provenance-added-lines.ts\` runs it on the lines a commit adds, and also refuses a decision code added to a source file's comments or test names or to a changelog; PROV-codes reads source comments and test names whole.`,
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: `${guidance} History stays in Git. Never edit declared chronology material.`
    },
    audit: {
      phase: 'INSPECT',
      run: ({ hits }) => {
        const found = hits.filter((hit) => hit.kind === kind)
        if (found.length === 0) return [{ status: 'PASS', message: title }]
        return found.map((hit) => ({
          status: 'VIOLATION' as const,
          message: `line ${hit.line}: ${hit.text.length > 160 ? `${hit.text.slice(0, 157)}...` : hit.text}`,
          subject: hit.path
        }))
      }
    }
  }
})

const CODES_TITLE = 'no source comment or test name carries a decision code'

/**
 * PROV-codes: the whole-file reading of source comments and test names. A folder declared in `decision_code_exceptions`
 * with its reason is skipped and reports nothing, so a kept record raises no warning; a declaration that cannot be
 * honoured is a finding of its own, and its folder is still read.
 */
const codes: RubricItem<ProvenanceRubricContext> = {
  code: 'PROV-codes',
  title: CODES_TITLE,
  description:
    'No source file carries a decision code, a hyphenated tag with its option letter, decider or dated decision, in its comments or test names, read whole. Read: the source files 4.9 names that Git tracks or does not ignore, up to 256 KB each, except the exemptions it lists and the folders `decision_code_exceptions` under `[skills.ki-authoring]` declares, each `{ path, reason }`. A declared folder reports nothing; an entry with no reason, or whose path is not one tidy existing folder inside the repository, named with its exact case and through no link, is a finding and is not honoured. Outside a Git work tree it does not run. The check fails, never warns; `provenance-added-lines.ts --all` runs the same reading on demand. Changelogs are read on added lines only.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Delete the tag, option letter, date and decider from the comment or test name, and say what the code does in plain words. Where a folder must keep older material as it is, declare it in `decision_code_exceptions` with `path` and `reason`. History stays in Git.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ codes: hits, codesRead, codeExceptions, codeExceptionIssues }) => {
        const issues = codeExceptionIssues.map((issue) => ({
          status: 'VIOLATION' as const,
          message: exceptionIssueMessage(issue),
          subject: 'decision_code_exceptions'
        }))
        const found = hits.map((hit) => ({
          status: 'VIOLATION' as const,
          message: `line ${hit.line}: ${hit.text.length > 160 ? `${hit.text.slice(0, 157)}...` : hit.text}`,
          subject: hit.path
        }))
        if (issues.length + found.length > 0) return [...issues, ...found]
        if (!codesRead)
          return [
            {
              status: 'NOT_APPLICABLE',
              message: 'not a Git work tree: the whole-file reading takes its file list from Git, so it did not run'
            }
          ]
        const skipped = codeExceptions.map(({ path }) => path).join(', ')
        return [
          { status: 'PASS', message: skipped ? `${CODES_TITLE}; declared exceptions skipped: ${skipped}` : CODES_TITLE }
        ]
      }
    }
  }
}

export const PROVENANCE: RubricFamily<AuthoringRubricContext, ProvenanceRubricContext> = {
  code: 'PROV',
  title: 'No history in documents',
  description: 'Documents hold the current state, with no decision tag, option letter, date, decider or history.',
  standard: SOURCE,
  selectContext: (context: AuthoringRubricContext) => context.provenance,
  items: [
    item(
      'PROV-tags',
      'tag',
      'no document carries a decision tag, option letter or dated decision',
      "No document carries a decision tag with its option letter, hyphenated or a single word, a name with a full date in brackets, or a decision with its full date. A bare tag heading an open question in a change document's Open section is not a breach, nor is a plain document id in a link.",
      "Delete the tag, option letter, date and decider; write the result in plain words where it applies, in the change document's Scope, Terms and definitions or Outline."
    ),
    item(
      'PROV-history',
      'history',
      'no document words its own history or dates a change document body',
      'No document carries history wording such as `formerly`, `was renamed` or `previously called`; and a change document body carries no full date.',
      'Say what is true now and delete the account of how it got there; a date in a change document belongs in Git.'
    ),
    item(
      'PROV-state',
      'state',
      'no minutes archive and no record sign-off state',
      'Meeting minutes have no Agreed, Decided or Outcomes heading, and a store record carries no awaiting, approved or sign-off state.',
      'Keep only current actions and open questions in minutes, and only brief news in a record.'
    ),
    codes
  ]
}
