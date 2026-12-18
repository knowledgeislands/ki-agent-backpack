import { basename } from 'node:path'
import { DIAGNOSTIC_REMEDIATION, type RubricFamily, type RubricItem } from '../../shared/rubric.ts'
import {
  type AuthoringRubricContext,
  type FormatsRubricContext,
  forwardField,
  type RecordEvidence
} from '../contexts/authoring.ts'
import { guardHeld, withHeldScope } from './held.ts'

// A format's version is a semantic version in which `x` marks any part still moving, as `0.x.x`; a document's version
// ref names the line it follows. An older ref, a UTC time or a Git ref, is not a version line and is left to review.
const VERSION_LINE = /^(?:\d+|x)\.(?:\d+|x)\.(?:\d+|x)$/
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 24 * 60 * 60 * 1000
const TIME_REF = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/

/**
 * How a followed version line stands against the format's current one: parts are compared left to right, major,
 * minor, then patch, and the first fixed part that differs decides, as numbers: out of date when the followed part is
 * lower, ahead when higher. An `x` part, in either line, stops the comparison as current. A ref or a current version
 * that is not a version line is not compared.
 */
const versionStanding = (followed: string, current: string): 'current' | 'out-of-date' | 'ahead' | undefined => {
  if (!VERSION_LINE.test(followed) || !VERSION_LINE.test(current)) return undefined
  const mine = followed.split('.')
  const theirs = current.split('.')
  for (let index = 0; index < 3; index++) {
    const part = mine[index] ?? 'x'
    const now = theirs[index] ?? 'x'
    if (part === 'x' || now === 'x') return 'current'
    if (part !== now) return Number(part) > Number(now) ? 'ahead' : 'out-of-date'
  }
  return 'current'
}

// Whether a document carries a required `ki-` field's old form, which FMT-prefix warns on in place of the missing field.
const hasOldForm = (subject: { oldFields?: readonly string[] }, field: string): boolean =>
  subject.oldFields?.some((old) => forwardField(old) === field) ?? false

const noStandards = (context: FormatsRubricContext) =>
  context.standards.length === 0
    ? [{ status: 'NOT_APPLICABLE' as const, message: 'no format standards beside this rubric to check against' }]
    : undefined

const FMT_TYPE: RubricItem<FormatsRubricContext> = {
  code: 'FMT-type',
  title: 'a typed document names a format standard that exists and carries `ki-revised`',
  description:
    "A Markdown document whose front matter `ki-document-type` is `<type>@<version ref>` names a format standard, `standard-formats-<type>.md`, that exists in `ki-authoring`, and carries `ki-revised`, or else its old form, which FMT-prefix warns on; its value is set by judgement, with no check against the file's commits. A kind with no `@` has no format standard, a knowledge graph card's own `type` names its card type, and a skill's own files, `skill`, `mode`, `exemplars` and `rubric`, follow `ki-skills`' formats, which its SKILL-FMT items check; none is checked here.",
  sources: ['standard-formats-format.md#42-front-matter', 'standard-formats-format.md#47-validation'],
  mechanical: {
    level: 'WARN',
    remediation: DIAGNOSTIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = noStandards(context)
        if (skipped) return skipped
        const words = new Set(context.standards.map((standard) => standard.word))
        const findings = context.documents.flatMap((document) => [
          ...(words.has(document.word)
            ? []
            : [
                {
                  status: 'VIOLATION' as const,
                  message: `\`ki-document-type\` names "${document.word}", which has no format standard`,
                  subject: document.path
                }
              ]),
          ...(document.revised || hasOldForm(document, 'ki-revised')
            ? []
            : [{ status: 'VIOLATION' as const, message: 'typed document has no `ki-revised`', subject: document.path }])
        ])
        return findings.length > 0
          ? findings
          : [{ status: 'PASS', message: `${context.documents.length} typed documents name a format standard` }]
      }
    }
  }
}

const FMT_PREFIX: RubricItem<FormatsRubricContext> = {
  code: 'FMT-prefix',
  title: 'a typed document writes every top-level field KI defines as `ki-` and kebab case',
  description:
    "Every top-level front matter field of a typed document or a record is `ki-` and kebab case after the prefix, as `ki-document-type`, `ki-revised` and `ki-status`, or a field an outside tool defines, which keeps that tool's name from the one tracked list, `ki-authoring:outside-fields`, as `title`, `tags` and `date`. A field in an old form, unprefixed and not on that list, as `type`, `revised` or `status`, or `ki-` and not kebab case, as `ki-created_at`, warns, naming its `ki-` kebab name, and is never read: a document that names its format only in the old `type`, as `type: change@<ref>` or `type: record`, is warned on here and checked by no other FMT item. Keys nested inside a field's value keep their names and are not read.",
  sources: ['standard-formats-format.md#42-front-matter', 'standard-formats-format.md#47-validation'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'The one-time migration script renames each old-form field to its `ki-` kebab name, `type` becoming `ki-document-type`; a field written since takes its `ki-` kebab name from the start.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const subjects = [...context.documents, ...(context.records ?? []), ...(context.oldFormDocuments ?? [])]
        const seen = new Set<string>()
        const findings = subjects.flatMap((subject) => {
          if (seen.has(subject.path) || !subject.oldFields?.length) return []
          seen.add(subject.path)
          return [
            {
              status: 'VIOLATION' as const,
              message: `old-form fields, not read; the one-time migration renames them: ${subject.oldFields
                .map((field) => `${field} to ${forwardField(field)}`)
                .join(', ')}`,
              subject: subject.path
            }
          ]
        })
        if (findings.length > 0) return findings
        return subjects.length > 0
          ? [{ status: 'PASS', message: 'every typed document writes its KI fields as `ki-` and kebab case' }]
          : [{ status: 'NOT_APPLICABLE', message: 'no typed documents' }]
      }
    }
  }
}

const FMT_VERSION: RubricItem<FormatsRubricContext> = {
  code: 'FMT-version',
  title: 'a typed document follows its format at its current version',
  description:
    "The version ref in a typed document's `ki-document-type` names the version line of its format standard, the standard's `ki-version`, a semantic version in which `x` marks any part still moving, as `0.x.x`. Parts are compared left to right, major, minor, then patch, and the first fixed part that differs decides, as numbers: the document is out of date when its part is lower, to be brought into line when it is next changed, and a later part names no version of the format. An `x` part, in either line, stops the comparison. A time or a commit ref, the older forms, is left to review.",
  sources: ['standard-formats-format.md#43-version-refs', 'standard-formats-format.md#47-validation'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'When the document is next changed, bring it into line with the current format and move its `ki-document-type` up to that version.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = noStandards(context)
        if (skipped) return skipped
        const current = new Map(context.standards.map((standard) => [standard.word, standard.version]))
        const findings = context.documents.flatMap((document) => {
          const version = current.get(document.word)
          const standing = version ? versionStanding(document.ref, version) : undefined
          if (!version || !standing || standing === 'current') return []
          return [
            {
              status: 'VIOLATION' as const,
              message:
                standing === 'out-of-date'
                  ? `out of date: follows ${document.word}@${document.ref}, the format is now at ${version}`
                  : `names ${document.word}@${document.ref}, later than the format's current version, ${version}`,
              subject: document.path
            }
          ]
        })
        return findings.length > 0
          ? findings
          : [
              {
                status: 'PASS',
                message: 'every typed document with a version line follows its format at its current version'
              }
            ]
      }
    }
  }
}

const FMT_SHAPE: RubricItem<FormatsRubricContext> = {
  code: 'FMT-shape',
  title: "a typed document has its format's name and shape",
  description:
    "A typed document's file name follows its format's pattern, or the place says why it differs; it has the shape every format shares, Contents, numbered sections and Back to contents links, unless its format replaces it; and it passes its own format standard's Validation section.",
  sources: [
    'standard-formats-format.md#47-validation',
    'standard-formats-standard.md#45-validation',
    'standard-formats-change.md#46-validation',
    'standard-formats-sources.md#44-validation',
    'standard-formats-record.md#48-validation',
    'standard-formats-design.md#47-validation',
    'standard-formats-presentation.md#48-validation'
  ],
  judgment: {
    scope: 'Every Markdown document whose `ki-document-type` names a format, as listed by FMT-type.',
    prompt: "Assess each typed document's name, shared shape and its own format standard's Validation checks.",
    outcomes: ['conforming', 'reshape required', 'difference justified'],
    guidance:
      'Bring the document to its format when it is next changed, or record where the place says why its name or shape differs.'
  },
  verdict: 'judgment'
}

const FMT_TITLE: RubricItem<FormatsRubricContext> = {
  code: 'FMT-title',
  title: 'a typed document puts its title alone in the page header',
  description:
    "No status, date, count or other metadata line stands between a typed document's title and its Contents. The front matter holds that detail, and a reader app draws it in its status bar beneath a header that carries only the title and the button bank.",
  sources: ['standard-formats-format.md#42-front-matter', 'standard-formats-format.md#47-validation'],
  judgment: {
    scope: 'Every Markdown document whose `ki-document-type` names a format, as listed by FMT-type.',
    prompt:
      "Assess whether any line between each typed document's title and its Contents carries metadata that the front matter holds.",
    outcomes: ['conforming', 'metadata line to remove', 'difference justified'],
    guidance:
      'Move the status, date or count into the front matter when the document is next changed, or record why a line stays.'
  },
  verdict: 'judgment'
}

const FMT_REFERENCE: RubricItem<FormatsRubricContext> = {
  code: 'FMT-reference',
  title: "a standard's main text keeps precise machine detail in its reference part",
  description:
    "A standard's sections 1 to 4, everything before its `## 5. Reference` heading, carry no long field list, no schema or example block, and no hash-like token, which belong in the reference part. It warns on a fenced block of 15 lines or more, ten consecutive list items or table rows that each open on a code span, a line of twelve code spans or more that make up at least two fifths of its text, and a token of 32 or more hexadecimal characters outside a link. It warns and never fails while standards are brought into line, and a warning is cleared by moving the detail to section 5 or shortening it.",
  sources: ['standard-formats-standard.md#42-shape', 'standard-formats-standard.md#46-written-for-people'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Move the schema, field list or hash detail into the standard's `## 5. Reference` section, name it from the rule that needs it, and explain the rule and its reason in the main text."
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const findings = (context.standardDetail ?? []).flatMap((standard) => {
          const found = [
            standard.longBlocks > 0 ? `${standard.longBlocks} long example or schema block(s)` : '',
            standard.fieldRuns > 0 ? `${standard.fieldRuns} long field list(s)` : '',
            standard.denseLines > 0 ? `${standard.denseLines} line(s) of many code spans` : '',
            standard.hashTokens > 0 ? `${standard.hashTokens} hash-like token(s)` : ''
          ].filter(Boolean)
          return found.length > 0
            ? [
                {
                  status: 'VIOLATION' as const,
                  message: `machine detail in the main text, to move into the reference part: ${found.join(', ')}`,
                  subject: standard.path
                }
              ]
            : []
        })
        return findings.length > 0
          ? findings
          : [{ status: 'PASS', message: "no standard's main text carries machine detail beyond its reference part" }]
      }
    }
  }
}

const FMT_PLAIN: RubricItem<FormatsRubricContext> = {
  code: 'FMT-plain',
  title: 'a standard reads as plain prose a capable person can follow',
  description:
    "A standard's sections 1 to 4 explain the model and the reasons in plain prose, so that a capable reader new to the system can say what the model is and why each rule is there without opening the reference part; precise machine detail sits in `## 5. Reference`. The reading test is the one in the standard format's 4.6.",
  sources: ['standard-formats-standard.md#46-written-for-people', 'standard-formats-standard.md#45-validation'],
  judgment: {
    scope: 'Every Markdown document whose `ki-document-type` is `standard`, as FMT-reference lists them.',
    prompt:
      'Read sections 1 to 4 as a capable person new to the system: can you say what the model is and why each rule is there, without opening the reference part?',
    outcomes: ['reads plainly', 'prose needs work', 'detail to move to the reference part'],
    guidance:
      "Rewrite the main text to explain the model and the reasons, and move precise detail into the `## 5. Reference` section, when the standard's readability pass reaches it."
  },
  verdict: 'judgment'
}

const REVIEW_VALUES = new Set(['awaiting', 'approved'])
const RECORD_NAME = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})Z-([a-z0-9]+(?:-[a-z0-9]+)*)$/
const THEME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
const BATCH_SECTIONS = ['Purpose', 'Goals', 'What changed', 'Lessons']
// The record format's version that added Lessons: a batch record following an earlier one passes
// without it, and one following this version or a later one needs it.
const LESSONS_FROM = '2026-11-22T17:40:00Z'
const EARLIER_BATCH_SECTIONS = ['Purpose', 'Goals', 'What changed']
const REVIEW_SECTIONS = ['What stands today', 'Left open']
// A theme record's sections; New since names the owner as the store names them, so it is matched by its shape.
const NEW_SINCE = /^New since .+ last approved$/
// The record format's version that added New since: a theme record following an earlier one passes without it.
const NEW_SINCE_FROM = '2026-12-04T10:05:00Z'
const RECORD_FILE = /(?:^|\/)\d{8}T\d{4}Z-[^/#]+\.md(?:#.*)?$/
const PINNED = /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{7,40}\//

const inOrder = (headings: readonly string[], sections: readonly string[]) =>
  headings.length === sections.length && headings.every((heading, index) => heading === sections[index])

// Whether a theme record has What stands today, New since, Left open and History, in order and nothing else; one
// following a version of the format before New since may leave it out.
const themeSections = (record: RecordEvidence): boolean => {
  const [first, second, ...rest] = record.headings
  const earlier = record.version !== undefined && TIME_REF.test(record.version) && record.version < NEW_SINCE_FROM
  return first === 'What stands today' && second !== undefined && NEW_SINCE.test(second)
    ? inOrder(rest, ['Left open', 'History'])
    : earlier && inOrder(record.headings, ['What stands today', 'Left open', 'History'])
}

// What a dated record's sections break: a consolidated review's three parts and pinned originals, or a batch record's.
const datedProblems = (record: RecordEvidence, slug: string): readonly string[] => {
  if (!slug.startsWith('review-')) {
    const earlier = record.version !== undefined && TIME_REF.test(record.version) && record.version < LESSONS_FROM
    return inOrder(record.headings, BATCH_SECTIONS) ||
      (earlier && inOrder(record.headings, EARLIER_BATCH_SECTIONS)) ||
      inOrder(record.headings, REVIEW_SECTIONS)
      ? []
      : [
          "a batch record has Purpose, Goals, What changed and Lessons, or the review's What stands today and Left open, and no other section"
        ]
  }
  const recordLinks = record.openingLinks.filter((link) => RECORD_FILE.test(link))
  return [
    ...(inOrder(record.headings, REVIEW_SECTIONS)
      ? []
      : ['a consolidated review has What stands today and Left open, and no other section']),
    ...(recordLinks.length === 0 ? ['the opening line links no record it replaces'] : []),
    ...(recordLinks.every((link) => PINNED.test(link))
      ? []
      : ['a record the opening line links is not pinned at a commit'])
  ]
}

// Whether a dated record's `ki-revised`, when it was last written, is earlier than its `ki-at`, when its batch landed;
// `ki-revised` means the same on every document and is at or after `ki-at`, never taken to equal it.
// A date with no time is read as the end of that day, and a value that is not a time is not compared.
const revisedBeforeAt = (record: RecordEvidence): boolean => {
  if (!record.revisedAt || !record.at) return false
  const revised = Date.parse(record.revisedAt) + (DATE_ONLY.test(record.revisedAt) ? DAY_MS : 0)
  const at = Date.parse(record.at)
  return !Number.isNaN(revised) && !Number.isNaN(at) && revised < at
}

// What one record breaks of the record format's 4.8; a record with no version is an older record, read as written,
// with only its `ki-at`, `ki-review` and any `ki-id` checked. A field is read under its `ki-` kebab name alone, and a
// required field missing beside its old form is left to FMT-prefix's warning. A theme record is named by its theme
// and carries no `ki-at`.
const recordProblems = (record: RecordEvidence): readonly string[] => {
  const name = basename(record.path, '.md')
  const named = RECORD_NAME.exec(name)
  const theme = record.versioned && !named && THEME.test(name)
  const time = named ? `${named[1]}-${named[2]}-${named[3]}T${named[4]}:${named[5]}` : undefined
  const missing = (field: string, present: unknown) => !present && !hasOldForm(record, field)
  const problems = [
    ...(!theme && (missing('ki-at', record.at) || (record.at && time && !record.at.startsWith(time)))
      ? ["`ki-at` is missing or differs from the file name's time"]
      : []),
    ...((record.review ? !REVIEW_VALUES.has(record.review) : missing('ki-review', record.review))
      ? ['`ki-review` is not awaiting or approved']
      : []),
    ...(record.id && record.id !== `record:${name}` ? [`\`ki-id\` is not record:${name}`] : [])
  ]
  if (!record.versioned) return problems
  return [
    ...problems,
    ...(named || theme ? [] : ['the file name is not <YYYYMMDD>T<HHMM>Z-<slug> or a theme']),
    ...(missing('ki-id', record.id) ? ['no `ki-id`'] : []),
    ...(missing('ki-revised', record.revised) ? ['no `ki-revised`'] : []),
    ...(revisedBeforeAt(record) ? ['`ki-revised` is earlier than `ki-at`'] : []),
    ...((record.theme && THEME.test(record.theme)) || (!record.theme && !missing('ki-theme', record.theme))
      ? []
      : ['`ki-theme` is missing or not a lower-case word']),
    ...(record.packagesList || hasOldForm(record, 'ki-packages') ? [] : ['`ki-packages` is not a list']),
    ...(theme
      ? [
          ...(record.theme && record.theme !== name ? [`a theme record's \`ki-theme\` is not ${name}`] : []),
          ...(themeSections(record)
            ? []
            : [
                'a theme record has What stands today, New since <owner> last approved, Left open and History, and no other section'
              ])
        ]
      : datedProblems(record, named?.[6] ?? ''))
  ]
}

const FMT_RECORD: RubricItem<FormatsRubricContext> = {
  code: 'FMT-record',
  title: 'a record follows the record format',
  description:
    "A record, a document whose `ki-document-type` is `record@<version>`, passes the record format's Validation: `ki-id` is `record:` and its file name, `ki-revised` is present, `ki-theme` a lower-case word, `ki-packages` a list and `ki-review` `awaiting` or `approved`; a dated record's `ki-at` matches the name's time and its `ki-revised`, when it was last written, is at or after its `ki-at`, and its name is a time and a slug, whose length in words is left to review, since a hyphen may join one word or separate two; a batch record has Purpose, Goals, What changed and Lessons, or a review's sections, one following a version of the format before Lessons passing without it; a consolidated review, named `review-…`, has What stands today and Left open, and its opening line links the records it replaces, each pinned at a commit; and a theme record, named by its theme, carries that theme in `ki-theme`, needs no `ki-at`, and has What stands today, New since `<owner>` last approved, under any name for the owner, Left open and History, one following a version of the format before New since passing without it, its History needing no list. In a themed store, whose root `STORE.md` lists its themes in a table whose first column is Theme, each dated record warns, so that none creeps back. An older record, `record` with no version, is read as written: only its `ki-at`, `ki-review` and any `ki-id` are checked. Each field is read under its `ki-` kebab name alone; one in an old form is not read, and a required field missing beside its old form is left to FMT-prefix, which warns.",
  sources: ['standard-formats-record.md#48-validation'],
  mechanical: {
    level: 'FAIL',
    remediation: DIAGNOSTIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const records = context.records ?? []
        if (records.length === 0) return [{ status: 'NOT_APPLICABLE', message: 'no records' }]
        const findings = records.flatMap((record) => [
          ...recordProblems(record).map((message) => ({ status: 'VIOLATION' as const, message, subject: record.path })),
          // A themed store writes no dated records: each is warned on, so that none creeps back.
          ...(context.themed && RECORD_NAME.test(basename(record.path, '.md'))
            ? [
                {
                  status: 'VIOLATION' as const,
                  level: 'WARN' as const,
                  message: "a dated record in a themed store: its work belongs in its theme record's New since",
                  subject: record.path
                }
              ]
            : [])
        ])
        if (findings.length > 0) return findings
        const older = records.filter((record) => !record.versioned).length
        return [
          {
            status: 'PASS',
            message: `${records.length - older} records follow the record format; ${older} older records read as written`
          }
        ]
      }
    }
  }
}

export const FORMATS: RubricFamily<AuthoringRubricContext, FormatsRubricContext> = {
  code: 'FMT',
  title: 'Document formats',
  description: 'Typed documents follow the format standard their `ki-document-type` names, at its current version.',
  standard: 'standard-formats-format.md#47-validation',
  selectContext: (context: AuthoringRubricContext) => context.formats,
  items: guardHeld(
    [FMT_TYPE, FMT_PREFIX, FMT_VERSION, FMT_RECORD, FMT_SHAPE, FMT_TITLE, FMT_REFERENCE, FMT_PLAIN],
    (context) => context.held,
    withHeldScope
  )
}
