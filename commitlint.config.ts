import { commitSubjectCarriesTag } from './skills/keystone/ki-authoring/scripts/rubric/contexts/provenance.ts'

export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'subject-no-decision-tag': (parsed: { subject?: string | null }) => [
          !commitSubjectCarriesTag(parsed.subject ?? ''),
          'the subject must not carry a decision tag with its option letter'
        ]
      }
    }
  ],
  rules: {
    'scope-case': [2, 'always', 'kebab-case'],
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'subject-no-decision-tag': [2, 'always'],
    'type-enum': [2, 'always', ['chore', 'docs', 'feat', 'fix', 'refactor', 'test']]
  }
}
