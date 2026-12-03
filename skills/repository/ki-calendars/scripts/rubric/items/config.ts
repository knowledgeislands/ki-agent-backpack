import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { CalendarsContext } from '../contexts/calendars.ts'

const STANDARD = 'standard-calendars.md'

const CONFIG_1: RubricItem<CalendarsContext> = {
  code: 'CONFIG-1',
  title: 'the declaration is well formed',
  description:
    '`[skills.ki-calendars]` names its time zone and its sets, sources and targets, each with its required keys and no unknown one; every set names a declared source, every target only declared sets and a `.json` output inside the repository, a frontmatter source serves one set and no frontmatter folder lies inside another, and no id or output is used twice. Only the declaration is checked: an entry’s own rules are Stoa’s.',
  sources: [`${STANDARD}#43-the-declaration`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Correct `[skills.ki-calendars]` in `.ki.toml` as the finding says, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ declaration }) => {
        if (declaration.state === 'valid')
          return [{ status: 'PASS', message: 'the declaration is well formed', subject: '.ki.toml' }]
        if (declaration.state === 'unset')
          return [{ status: 'VIOLATION', message: '`[skills.ki-calendars]` declares nothing', subject: '.ki.toml' }]
        return declaration.problems.map((problem) => ({
          status: 'VIOLATION' as const,
          message: problem,
          subject: '.ki.toml'
        }))
      }
    }
  }
}

export const CONFIG: RubricFamily<CalendarsContext, CalendarsContext> = {
  code: 'CONFIG',
  title: 'Calendars declaration',
  description: 'The declaration that names where a repository’s dates live, its sets and its hand-off targets.',
  standard: STANDARD,
  selectContext: (context) => context,
  items: [CONFIG_1]
}
