import { describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { PROVENANCE } from '../items/provenance.ts'
import { createAuthoringSession } from './authoring.ts'
import { commitSubjectCarriesTag, DECISION_TAG, provenanceTagHits } from './provenance.ts'

const hits = (path: string, content: string) => provenanceTagHits(path, content).map((hit) => hit.line)

describe('PROV-tags no history in documents', () => {
  test('finds a decision id with its letter, in brackets, bold or bare', () => {
    expect(hits('AGENTS.md', '# A\n\nSEATS-FIX a to the pool.\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\nSEATS-FIX a in Scope.\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\nSEATS-FIX -> a\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\nKris agrees: keep it.\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\nKeep it small (NAME-STAYS a).\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\n**9 December 2026, SHARED-CONTRACTS a:** keep it.\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\n(LIFE-ADMIN a, Robin, 7 December 2026, relayed by Quill)\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\nA rule that holds (ITEMS-NONE a); and GD12-AUTO b, too.\n')).toEqual([3])
  })

  test('finds a single-word tag and a tag in inline code', () => {
    expect(hits('docs/x.md', '# A\n\nGo faster (FASTER a): yes.\n')).toEqual([3])
    expect(hits('docs/x.md', '# A\n\nThe push rule is PUSH a.\n')).toEqual([3])
    expect(hits('docs/x.md', '# A\n\nThe estate chose `ESTATE a`, then moved on.\n')).toEqual([3])
  })

  test('finds a name with a full date in brackets and a decision with its full date', () => {
    expect(hits('AGENTS.md', '# A\n\nKeep it (Robin, 13 November 2026): small.\n')).toEqual([3])
    expect(hits('docs/x.md', '# A\n\nThe questions were decided on 3 December 2026.\n')).toEqual([3])
    expect(hits('docs/x.md', '# A\n\nAgreed by Robin, 3 December 2026.\n')).toEqual([3])
  })

  test('spares a bare tag, plain ids, links, prose, ordinary dates and a review date', () => {
    const text = [
      '# A',
      '',
      '#### SEATS-FIX: How many seats?',
      '',
      'See [ADR-PERSONAL-DOTFILES-003](decisions/ADR-PERSONAL-DOTFILES-003-x.md) and KI-HARNESS-GOV-235.',
      'Take a look at UTF-8 a character set, or HK-003 a signal review, or a TLS a client uses.',
      'Released on 3 December 2026 and checked in Q4-2026.',
      'The latest review, on 22 November 2026, confirmed the sources.',
      'The rubric item COLL-3 and the code GEN-1 stand.'
    ].join('\n')
    expect(hits('docs/x.md', text)).toEqual([])
  })

  test('does not read fenced blocks, but reads front matter', () => {
    expect(hits('AGENTS.md', '# A\n\n```text\nWINDOW-BUILD a (high): go\n```\n')).toEqual([])
    expect(hits('AGENTS.md', '---\nkey: ROW-ONE a\n---\n\n# A\n')).toEqual([2])
  })

  test('reads the comments of TOML and YAML', () => {
    expect(hits('.ki.toml', 'a = 1 # keep it (SEATS-FIX a)\nb = 2\n')).toEqual([1])
    expect(hits('ci.yaml', '# NAME-STAYS a\nkey: value\n')).toEqual([1])
    expect(hits('ci.yaml', 'key: FASTER a\n')).toEqual([])
  })

  test('finds history wording but not quoted or inline-code words', () => {
    for (const line of ['It was formerly called X.', 'The seat was renamed.', 'Previously called X.'])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
    expect(
      hits(
        'docs/x.md',
        '# A\n\nNo "formerly" wording, no `was renamed`, a previously recorded value and parked since 12 November 2026.\n'
      )
    ).toEqual([])
  })

  test('finds a full date in a change document body, not in its fences or elsewhere', () => {
    const body = '# A\n\nShip on 3 December 2026.\n\n```text\n3 December 2026\n```\n'
    expect(hits('work/x/1-a.change.md', body)).toEqual([3])
    expect(hits('docs/x.md', body)).toEqual([])
  })

  test('finds an archive heading in minutes and a sign-off state in a record', () => {
    expect(hits('meetings/n/20261204-x/_index.md', '# M\n\n## Agreed\n\n- x\n')).toEqual([3])
    expect(hits('docs/x.md', '# M\n\n## Agreed\n')).toEqual([])
    expect(hits('record/skills.md', '# R\n\nAwaiting review.\n')).toEqual([3])
    expect(hits('docs/record.md', '# R\n\nAwaiting review.\n')).toEqual([])
  })

  test('reads decision records, closed records and archive folders like any document', () => {
    const tag = '# A\n\nKeep it (NAME-STAYS a).\n'
    expect(hits('skills/x/references/decisions/ADR-X-001-name.md', tag)).toEqual([3])
    expect(hits('skills/x/references/archive/old.md', tag)).toEqual([3])
    expect(hits('AGENTS.md', `---\nki-decision-type: architecture\n---\n${tag}`)).toEqual([6])
    expect(hits('AGENTS.md', `---\nki-status: done\n---\n${tag}`)).toEqual([6])
  })

  test('finds a tag with its letter in every form of the answer', () => {
    for (const line of [
      'SEATS-FIX a — chosen',
      'Use SEATS-FIX a - chosen here',
      'SEATS-FIX a/b',
      'SEATS-FIX a or b',
      'SEATS-FIX: a',
      'SEATS-FIX (a)',
      'Robin chose SEATS-FIX a because it is small',
      'SEATS-FIX a?',
      'ESTATE a.  Next',
      'SEATS-FIX → a',
      'SEATS-FIX = a',
      'SEATS-FIX f',
      'SEATS-FIX A',
      'FASTER a — go',
      'FASTER: a',
      '**SEATS-FIX a** — go'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('spares a bare tag, a heading, an identifier and an article after an upper-case word', () => {
    for (const line of [
      '#### SEATS-FIX: How many seats?',
      '### SEATS-FIX: a short question',
      'SEATS-FIX (high): go',
      'SEATS-FIX is open; see SEATS-FIX-2.',
      'The TLS a client uses, and HK-003 a signal review.',
      'KI-HARNESS-GOV-235 and UTF-8 character set.',
      'Answer with SEATS-FIX and its recommendation.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
  })

  test('finds a decision with an abbreviated month, an ISO date, a slash date or a named decider', () => {
    for (const line of [
      'Signed off (23 Dec 2026 22:10 UTC) by the owner.',
      'The shape was approved 2026-12-03.',
      'Agreed 3 Dec 2026.',
      'Robin approved it on 03/12/2026.',
      'Decided by Robin.',
      'Keep it (Robin, 3 Dec 2026): small.',
      'Keep it (Robin, 2026-12-03): small.',
      'Decided on Dec 3, 2026.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('spares SQL, a partnership name and a letter beyond an option letter', () => {
    for (const line of [
      'SELECT sum(x) OVER w FROM t WINDOW w AS (PARTITION BY y);',
      'The HNR x Sky meeting is on Tuesday.',
      'Notes for the TLS z client.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
  })

  test('spares a decision still ahead, an external body and a question word', () => {
    for (const line of [
      'If approved by Robin, the pool opens.',
      'Once agreed by Robin the plan starts.',
      'The plan is to be approved by 3 December 2026.',
      'It will be decided by Robin.',
      'Approved by Ofcom.',
      'Approved by the Charity Commission on 3 December 2026.',
      'The Council approved the licence on 3 December 2026.',
      'Who decides: the owner.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
  })

  test('still finds a decision made here beside a forward clause or a body', () => {
    for (const line of ['Agreed by Robin, once the board met.', 'Decided by Robin; the Council noted it.'])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('spares subject-matter history in content and a reader idiom', () => {
    const line = 'The choir was founded as the Town Singers, formerly known as the Glee Club.'
    expect(hits('apps/site/content/about.md', `# A\n\n${line}\n`)).toEqual([])
    expect(hits('docs/x.md', `# A\n\n${line}\n`)).toEqual([3])
    expect(hits('docs/x.md', '# A\n\nAs previously stated, the pool is open.\n')).toEqual([])
    expect(hits('apps/site/content/about.md', '# A\n\nSEATS-FIX a.\n')).toEqual([3])
  })

  test('spares a date that is no decision', () => {
    for (const line of [
      'Defer until 2026-12-03 and release on 3 Dec 2026.',
      'The deadline is 03/12/2026.',
      'The owner approved the plan.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
  })

  test('reads a change document everywhere, a decisions section included', () => {
    const text = [
      '---',
      'ki-document-type: change@2026-12-01T00:00:00Z',
      '---',
      '',
      '# Change',
      '',
      'Rule text (NAME-STAYS a).',
      '',
      '## Decisions',
      '',
      '- NAME-STAYS a, 7 December 2026: keep it.',
      '',
      '## Planning',
      '',
      'More text (NAME-STAYS a).'
    ].join('\n')
    expect(hits('work/x/01-a.change.md', text)).toEqual([7, 11, 15])
  })

  test('reads every authored Markdown document, whatever its kind', () => {
    const tag = '# A\n\nKeep it (NAME-STAYS a).\n'
    for (const path of [
      'AGENTS.md',
      'sub/CLAUDE.md',
      'souls/SOUL.md',
      'skills/x/SKILL.md',
      'skills/x/references/guide.md',
      'docs/standard-thing.md',
      'README.md',
      'meetings/2026-12-01.md',
      'ROADMAP.md',
      'roadmap/item.md',
      'inbox/note.md',
      'docs/guide.md',
      'BOTS.md',
      'bots/example.md',
      'bindings/runs.md',
      'record/cairn.md',
      'work/x/01-a.change.md',
      'work/x/_index.md'
    ])
      expect({ path, lines: hits(path, tag) }).toEqual({ path, lines: [3] })
  })

  test('does not read changelogs, review artefacts, fixtures, vendored, knowledge, source or inbound material or journal notes', () => {
    const tag = '# A\n\nKeep it (NAME-STAYS a).\n'
    for (const path of [
      'CHANGELOG.md',
      'changelog/2026.md',
      'guide.review/index.md',
      'reviews/REV-001-x.md',
      'docs/reviews/REV-001-x.md',
      'fixtures/doc.md',
      'node_modules/x/README.md',
      'vendor/x/README.md',
      'knowledge/note.md',
      'resources/law/quoted.md',
      'sources/mirror/page.md',
      'sources-er/page.md',
      '+/_harbour/capture.md',
      'journal/2026-12-01.md',
      'notes.txt'
    ])
      expect({ path, lines: hits(path, tag) }).toEqual({ path, lines: [] })
  })

  test('exempts the inbound, source and journal folders at the repository root only', () => {
    const tag = '# A\n\nKeep it (NAME-STAYS a).\n'
    for (const path of [
      'docs/resources/x.md',
      'apps/site/+/x.md',
      'docs/sources/x.md',
      'notes/journal/x.md',
      'docs/sources-er/x.md'
    ])
      expect({ path, lines: hits(path, tag) }).toEqual({ path, lines: [3] })
    for (const path of ['resources/x.md', '+/x.md', 'sources/x.md', 'journal/x.md', 'sources-hnr/a/x.md'])
      expect({ path, lines: hits(path, tag) }).toEqual({ path, lines: [] })
  })

  test('finds an account of a choice or of an earlier state', () => {
    for (const line of [
      'Option A was chosen.',
      '- Option B has been selected for the pool.',
      'Robin chose B.',
      '- Robin chose option C for it.',
      'Previously the tool wrote a file.',
      'It works. Previously, the pool opened empty.',
      'This replaces the old flow.',
      'This supersedes the earlier layout.',
      'This replaces.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('does not flag current-state prose that shares those words', () => {
    for (const line of [
      'The command replaces the token with its value.',
      'This replaces the token with its value.',
      'The option is chosen by the caller.',
      'Option A is chosen by the caller.',
      'A previously created file is kept.',
      'Robin chose a plan from the list.',
      'The tool previously written to disk is read.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
  })

  test('finds a named agreement, a former name, a dated update, a numbered decision and a superseding note', () => {
    for (const line of [
      'Sam agreed.',
      '- Robin approved.',
      'It works. Sam decided.',
      'Formerly Foo',
      'Renamed from Foo to Bar',
      'It is live. Renamed from Foo.',
      'Update 2026-12-03: changed the pool.',
      'Updated 3 December 2026 - changed the pool.',
      'Decision D-12: use the pool.',
      'Decision 12 - use the pool.',
      'Superseded by the new standard.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('does not flag current-state prose near those openers', () => {
    for (const line of [
      'The command renames the tool to X in the API sense.',
      'Renamed to X in the API sense, the field keeps its type.',
      'Update the file before you run it.',
      'Updates 2026 are listed in the changelog.',
      'Decision records live in docs/decisions.',
      'The decision 4.9 sets the rule.',
      'The glossary says "Formerly known as Foo" for the old term.',
      'Who agreed.',
      'Both agreed.',
      'Everyone agreed.',
      'The board agreed.',
      'The tool supersedes nothing.',
      'It is superseded by nothing.',
      'The check fails on HTTP-404 b, a status.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
  })

  test('does not read a status code with an option-like letter as a decision tag', () => {
    for (const line of ['HTTP-404 b is a status.', 'See ERR-500 c for it.', 'It returns HTTP-404 a'])
      expect(DECISION_TAG.test(line)).toBe(false)
    expect(DECISION_TAG.test('NAME-STAYS a')).toBe(true)
    expect(DECISION_TAG.test('ADR-001-STAYS b')).toBe(true)
  })

  test('reads an unclosed fence as prose and closes a fence only with a matching marker', () => {
    const tag = 'Keep it (NAME-STAYS a).'
    expect(hits('docs/x.md', `# A\n\n\`\`\`text\nsome code\n\n${tag}\n`)).toEqual([6])
    expect(hits('docs/x.md', `# A\n\n\`\`\`\`text\n\`\`\`\n${tag}\n\`\`\`\`\n\n${tag}\n`)).toEqual([8])
    expect(hits('docs/x.md', `# A\n\n~~~\n\`\`\`\n${tag}\n~~~\n${tag}\n`)).toEqual([7])
  })

  test('exempts changelog, review, fixture, vendored and knowledge folders at the repository root only, and docs/reviews/', () => {
    const tag = '# A\n\nKeep it (NAME-STAYS a).\n'
    for (const path of [
      'docs/changelog/2026.md',
      'docs/guide.review/index.md',
      'skills/x/tests/fixtures/doc.md',
      'docs/vendor/x.md',
      'docs/vendored/x.md',
      'docs/knowledge/note.md',
      'skills/x/reviews/a.md',
      'apps/site/docs/reviews/a.md'
    ])
      expect({ path, lines: hits(path, tag) }).toEqual({ path, lines: [3] })
    for (const path of [
      'changelog/a.md',
      'reviews/a.md',
      'docs/reviews/a.md',
      'guide.review/a.md',
      'fixtures/a.md',
      'vendor/a.md',
      'knowledge/a.md'
    ])
      expect({ path, lines: hits(path, tag) }).toEqual({ path, lines: [] })
    expect(hits('docs/node_modules/x/README.md', tag)).toEqual([])
  })

  test('spares history wording only in content at the site root', () => {
    const line = 'It was renamed from the Glee Club.'
    expect(hits('apps/site/content/about.md', `# A\n\n${line}\n`)).toEqual([])
    expect(hits('content/about.md', `# A\n\n${line}\n`)).toEqual([])
    expect(hits('docs/content/about.md', `# A\n\n${line}\n`)).toEqual([3])
  })

  test('finds a decider in the past tense with a colon', () => {
    for (const line of ['Sam decided: use X.', 'Robin agreed: keep it.', 'Robin chose: the pool.'])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
    expect(hits('docs/x.md', '# A\n\nWho decided: the owner.\n')).toEqual([])
  })

  test('exempts only the external approval phrase, not the whole line', () => {
    for (const line of [
      'Decided by Sam; the licence is approved by the Office.',
      'Decided by Sam, from the Office.',
      'Agreed by Robin; the Council approved the licence.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
    expect(hits('docs/x.md', '# A\n\nThe licence is approved by the Office on 3 December 2026.\n')).toEqual([])
  })

  test('spares a dependency on an answer still to come and a label with an article', () => {
    for (const line of [
      'The release has a dependency on an answer still to come: Robin decides: the date.',
      'Waiting for Robin, who answers: yet to be given.',
      'HNR: a short summary of the programme.',
      'HNR: a plan for the quarter.',
      'HNR: a to be agreed with the funder.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
    for (const line of ['SEATS-FIX: a', 'HNR: a, b or c'])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('spares an outside document approval route, status and approver', () => {
    for (const line of [
      "The supplier's contract approval route, status and approver are listed in its cover sheet.",
      'The funder specification status and approver: see the annex.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
    expect(hits('docs/x.md', "# A\n\nThe supplier's contract approver: Robin approved: go.\n")).toEqual([3])
  })

  test('spares a dependency field, a label before a code term, a standing rule, a route, a byline and a cited status', () => {
    for (const line of [
      '**Repository:** apps-sky. **Depends on:** U1, U4; SKY-PURPOSE answered by Robin. **Until then:** nothing.',
      'A home for people outside HNR: a `Resources/External People/` folder with its index note.',
      '**Migration runs one repository at a time, each approved by Robin.** Mechanical changes are applied.',
      'CCN 12 was aimed for mid-November: checked by Elena, pre-approved by Rebecca, then to ESA.',
      '- **Authors:** prepared by Sam Rowe of the [EBU](../../resources/EBU/_index.md) and Robin Hale of Acme with the WP1.2 participants, and approved by Alex Moor.',
      '- **Version:** v3.0, the MS3 issue, status Approved, issued 16 October 2026.',
      '[B] The Bubo specification, cs.example.be/bubo/ (apps-cs, from Linear CS-356, the spec approved on 19 October 2026).',
      '- [B] The Bubo specification (the spec approved on 19 October 2026).'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
  })

  test('still finds a decider, a dated decision and an answer letter beside those exemptions', () => {
    for (const line of [
      'Approved by Robin.',
      'We were told: the spec approved on 19 October 2026.',
      '[x] Decided on 3 December 2026.',
      'The status is Approved, and Robin approved it on 3 December 2026.',
      'Reviewed by Elena, approved by Rebecca.',
      'HNR: a, b or c',
      'SEATS-FIX: a`plan`',
      'Prepared by Sam. Approved by Robin on 3 December 2026.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('reads a date beside an event or an organisation as content, and one beside a person as a decision date', () => {
    for (const line of [
      'Listed first: One platform, every pathway (ESA Open Industry Workshop, 6 October 2026), then the edge demo.',
      'Shown at the IBC show (Annual Conference, 12 September 2026).',
      'The next date (Launch Day, 3 December 2026) is fixed.',
      'It runs on (Monday, 3 December 2026) only.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
    for (const line of ['Keep it (Robin, 13 November 2026): small.', 'Keep it (Mary Ann Smith, 13 November 2026).'])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('reads the decision and ratification lines of a Decision Record as its content, and only there', () => {
    const decision =
      '# GDR\n\nOn 2026-10-18 Robin decided: use the Capital. Migration is each approved by Robin, agreed on 3 December 2026.\n'
    const record = 'admin/governance/decisions/GDR-KI-PRINCIPAL-011-the-capital.md'
    expect(hits(record, decision)).toEqual([])
    expect(hits('docs/GDR-notes.md', decision)).toEqual([3])
    expect(hits('docs/x.md', decision)).toEqual([3])
    // Tags with letters, dated names and history wording stay read inside a record.
    expect(hits(record, '# GDR\n\nKept (NAME-STAYS a).\n')).toEqual([3])
    expect(hits(record, '# GDR\n\nKeep it (Robin, 13 November 2026): small.\n')).toEqual([3])
    expect(hits(record, '# GDR\n\nIt was formerly called X.\n')).toEqual([3])
  })

  test('spares a line marked as subject history for naming wording only', () => {
    for (const line of [
      '- The community was previously called **Pura Fruta** (founded 2018). <!-- subject-history -->',
      'Formerly the Glee Club, the choir is now the Town Singers. <!-- subject-history -->'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
    for (const line of [
      'The community was previously called **Pura Fruta** (founded 2018).',
      'The pool previously decided to stay small. <!-- subject-history -->',
      'Option A was chosen for the pool. <!-- subject-history -->',
      'Update 2026-12-03: the pool changed. <!-- subject-history -->',
      'Superseded by the new pool. <!-- subject-history -->',
      'This replaces the old pool. <!-- subject-history -->',
      'Robin decided: keep the pool. <!-- subject-history -->',
      'Agreed by Robin on 3 December 2026, formerly called X. <!-- subject-history -->'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('finds a label with its answer, a first-person decision, an option stated chosen', () => {
    for (const line of [
      'Agreed: use two seats.',
      '- **Agreed:** keep the pool small.',
      '**Decided**: drop the second queue.',
      'We decided to open with two seats.',
      'It was close, but we agreed on B.',
      'Option B chosen.',
      'Option B chosen, as it is cheaper.',
      '- Option C selected - cheaper.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
  })

  test('spares a status word, a rule, a still-open or present-tense decision and a freshness stamp', () => {
    for (const line of [
      'Agreed: a status for an item agreed with the owner.',
      'Agreed means the owner has signed up.',
      '| Agreed | with the owner |',
      'If we decided to ship, the pool would grow.',
      'We decide to ship when the checks pass.',
      'Once we agreed to the terms, the clock starts.',
      'Option A chosen by the caller.',
      'The option chosen by the caller wins.',
      'The rule reads `We decided to ship` and "Agreed: use X" as examples.',
      'Last updated: 3 December 2026',
      'Last updated: 2026-12-03'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
  })

  test('finds a past or dated "each approved by", a named person deciding to, and a tag behind an HTML comment', () => {
    for (const line of [
      'Each item was approved by Robin on 3 December 2026.',
      'Each proposal was agreed by Robin last week.',
      'Every plan was agreed by Robin on 3 December 2026.',
      'Each repository approved by Robin yesterday.',
      'Each item approved by Robin on 2026-12-03.',
      'Robin decided to use bun.',
      'Sam chose to drop the queue.',
      'Robin has decided to use bun.',
      'Robin finally decided to use bun.',
      'It was close, so Alex agreed on a smaller pool.',
      'FASTER a <!-- x -->',
      'Keep it (NAME-STAYS a) <!-- note -->',
      '<!-- FASTER a -->',
      'Agreed by Robin on 3 December 2026 <!-- subject-history -->'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [3] })
    for (const line of [
      'Migration runs one repository at a time, each approved by Robin.',
      'Each release is approved by Robin before it ships.',
      'If Robin decided to stay, the pool would grow.',
      'Users decided to leave is a metric name.',
      'Customers chose to stay after the change.',
      'Suppliers decided to leave.',
      'Approved by the owner and applies from 1 January 2027.',
      'Agreed with the funder, effective 1 January 2027.',
      'Who decided to stay?',
      'It decided to retry.',
      'Keep it small <!-- a note -->',
      'The community was previously called Pura Fruta. <!-- subject-history -->'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
    expect(
      hits('admin/governance/decisions/GDR-KI-PRINCIPAL-011-the-capital.md', '# A\n\nRobin decided to use bun.\n')
    ).toEqual([])
  })

  test('spares a former name or state, and finds the document naming its own past', () => {
    for (const line of [
      'Requires Stoa 0.25.0 (formerly Portal Commons).',
      'The channel is formerly workspace-visible only to the owner.',
      'Acme (formerly Hooli) supplies the data.'
    ])
      expect({ line, lines: hits('docs/x.md', `# A\n\n${line}\n`) }).toEqual({ line, lines: [] })
    expect(hits('docs/x.md', '# A\n\nIt is formerly named X.\n')).toEqual([3])
  })

  test('reads history wording in TOML and YAML comments', () => {
    expect(hits('.ki.toml', 'a = 1 # formerly called x\n')).toEqual([1])
    expect(hits('ci.yaml', 'key: formerly called x\n')).toEqual([])
  })

  test('does not read declared chronology, and only that', () => {
    const tag = '# A\n\nHearing set (HEARING-DATE a, 3 December 2026).\n'
    const read = (path: string) =>
      provenanceTagHits(path, tag, { chronology: ['work/tn', 'work/fo/**', 'cases/legal.md'] }).map((hit) => hit.line)
    for (const path of ['work/tn/tn.apex/100-case.change.md', 'work/fo/fo.apex/_index.md', 'cases/legal.md'])
      expect({ path, lines: read(path) }).toEqual({ path, lines: [] })
    for (const path of ['work/cairn/cairn.apex/85-x.change.md', 'record/cairn.md', 'work/tnx/a.md'])
      expect({ path, lines: read(path) }).toEqual({ path, lines: [3] })
  })

  test('refuses a tag with its letter in a commit subject, and only that', () => {
    expect(commitSubjectCarriesTag('docs(store): approve every theme (NOTEWORTHY-SIGNOFF a)')).toBe(true)
    expect(commitSubjectCarriesTag('docs(store): go faster, FASTER a')).toBe(true)
    expect(commitSubjectCarriesTag('docs(store): apply the NOTEWORTHY-SIGNOFF answer')).toBe(false)
    expect(commitSubjectCarriesTag('feat(ki-authoring): refuse history in documents')).toBe(false)
  })

  test('the audit fails a breach in any document and passes a clean or exempt repository', () => {
    const repository = tempDir('ki-authoring-prov-')
    mkdirSync(join(repository, 'skills/x/references/decisions'), { recursive: true })
    mkdirSync(join(repository, 'work/tn'), { recursive: true })
    writeFileSync(join(repository, 'AGENTS.md'), '# Agents\n\nKeep it small (NAME-STAYS a).\n')
    writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\nKept (NAME-STAYS a).\n')
    writeFileSync(join(repository, 'work/tn/case.md'), '# Case\n\nKept (NAME-STAYS a, 3 December 2026).\n')
    const run = (
      configuration: Record<string, unknown>
    ): ReturnType<NonNullable<(typeof PROVENANCE.items)[0]['mechanical']>['audit']['run']> => {
      const session = createAuthoringSession({ mode: 'audit', repository, userHome: tmpdir(), configuration }, () => ({
        clean: true
      }))
      const subject = session.subjects.find((candidate) => candidate.families.includes('PROV'))
      const [item] = PROVENANCE.items
      return item?.mechanical?.audit.run(PROVENANCE.selectContext(subject?.context() as never)) as never
    }
    expect(run({ chronology_paths: ['work/tn'] })).toEqual([
      {
        status: 'VIOLATION',
        message: 'line 3: Keep it small (NAME-STAYS a).',
        subject: 'AGENTS.md'
      }
    ])
    expect(run({}).map((outcome) => outcome.subject)).toEqual(['AGENTS.md', 'work/tn/case.md'])
    writeFileSync(join(repository, 'AGENTS.md'), '# Agents\n\nKeep it small.\n')
    expect(run({ chronology_paths: ['work/tn'] })).toEqual([
      { status: 'PASS', message: 'no document carries a decision tag, option letter or dated decision' }
    ])
    expect(PROVENANCE.items[0]?.mechanical?.level).toBe('FAIL')
  })
})

describe('PROV-tags generic shapes that are not history', () => {
  const read = (content: string, path = 'docs/x.md') => hits(path, content)
  const spared = (lines: readonly string[], path = 'docs/x.md') => {
    for (const line of lines) expect({ line, lines: read(`# A\n\n${line}\n`, path) }).toEqual({ line, lines: [] })
  }
  const read3 = (lines: readonly string[], path = 'docs/x.md') => {
    for (const line of lines) expect({ line, lines: read(`# A\n\n${line}\n`, path) }).toEqual({ line, lines: [3] })
  }

  test('spares a table that lays out options, and reads a row that records the choice', () => {
    const table = (...rows: string[]) => `# A\n\n${rows.join('\n')}\n`
    expect(read(table('| Option | a | b |', '|---|---|---|', '| Seats | Two | Four |'))).toEqual([])
    expect(read(table('| Option | Meaning |', '|---|---|', '| a | Keep the pool small |', '| b | Grow it |'))).toEqual(
      []
    )
    expect(read(table('| Option | FASTER a | FASTER b |', '|---|---|---|', '| Cost | low | high |'))).toEqual([])
    expect(read(table('| Choice | Effect |', '|:--|:--|', '| SEATS-FIX b | Four seats |'))).toEqual([])
    // A row that says which was chosen, or its confidence, is history in the same shape.
    expect(read(table('| Option | Meaning |', '|---|---|', '| CFP a (high) | Keep the pool small |'))).toEqual([5])
    expect(read(table('| Option | Meaning |', '|---|---|', '| FASTER b | chosen |'))).toEqual([5])
    expect(read(table('| Option | Meaning |', '|---|---|', '| FASTER b | recommended (medium) |'))).toEqual([5])
    // A table with no option header, and a bare tag row outside any table, are not spared.
    expect(read(table('| Item | Note |', '|---|---|', '| CFP a (high) | x |'))).toEqual([5])
    expect(read(table('| Item | Note |', '|---|---|', '| FASTER b | x |'))).toEqual([5])
    expect(read('# A\n\n| CFP a (high) | x |\n')).toEqual([3])
    // The table ends with its last row.
    expect(read(table('| Option | Meaning |', '|---|---|', '| a | Keep |') + '\nFASTER b\n')).toEqual([7])
  })

  test("spares a blockquote that clearly quotes someone else, and reads an author's own callout like prose", () => {
    spared([
      '> "Robin decided to ship it."',
      '> “We agreed to ship it.”',
      '> We agreed to ship it.\n> — Kim',
      '> Robin decided to ship it.\n>\n> -- Kim Smith',
      '> Agreed: use the short form.\n> — Source, 2026',
      '> "We decided to\n> use the short form."'
    ])
    read3([
      '> We decided to use B.',
      '> Robin decided to use B.',
      '> **Decided:** use b',
      '> **Decision:** use B',
      '> Agreed by Robin.',
      '> SEATS-FIX a',
      '> Option B chosen'
    ])
    expect(read('# A\n\n> [!NOTE]\n> Robin decided to ship it.\n')).toEqual([4])
    // The line after the quote is not a quote.
    expect(read('# A\n\n> Kim: "Robin decided to ship it."\n\nRobin decided to ship it.\n')).toEqual([5])
  })

  test('spares quoted speech reporting another person, and reads the same words unquoted', () => {
    spared([
      'The clerk said "approved by Robin".',
      'Kim said: "Robin agreed: ship".',
      'He said “Kim decided: ship” and left.',
      'The note read "we agreed to ship".'
    ])
    read3([
      'Robin agreed. "Fine."',
      'Approved by Robin, who said "yes".',
      'He said "yes" and Robin decided to ship.',
      'Kim said "we agreed on 3 December 2026".'
    ])
    read3(["Robin agreed to 'ship' it. Robin agreed."])
  })

  test('spares open or negated wording, and reads a decision made beside it', () => {
    spared([
      'Not decided. Whether Robin decided to ship is open.',
      'The plan has not been approved by Robin.',
      'It is not yet decided by Robin.',
      'Whether Kim agreed to the terms is open.',
      'Has Kim agreed to the terms?',
      'Robin has not agreed to the terms.',
      'Robin never agreed to the terms.',
      'The choice is yet to be agreed by Robin.',
      'Whether to agree is open.',
      'Robin is yet to decide.'
    ])
    read3([
      'Robin agreed. Not decided: the date.',
      'The plan was approved by Robin, not by Kim.',
      'Robin decided to ship, and Kim has not agreed. Robin agreed.',
      'Kim agreed to the terms. Whether to ship is open.',
      'It was not changed. Approved by Robin.'
    ])
    // A store record's state: "not approved" is open, "awaiting" and "approved" are read.
    expect(read('# R\n\nStatus: not yet approved.\n', 'record/a.md')).toEqual([])
    expect(read('# R\n\nStatus: has not been approved.\n', 'record/a.md')).toEqual([])
    expect(read('# R\n\nStatus: approved.\n', 'record/a.md')).toEqual([3])
    expect(read('# R\n\nStatus: awaiting sign-off.\n', 'record/a.md')).toEqual([3])
    expect(read('# R\n\nNot reviewed. Approved.\n', 'record/a.md')).toEqual([3])
  })

  test('spares a bracketed date or event in a heading or an event line, and reads a decision date', () => {
    for (const heading of [
      '## Hearing (12 March 2026)',
      '## Hearing [12 March 2026]',
      '## Hearing (Bristol, 12 March 2026)',
      '## Hearing (Employment Tribunal, 12 March 2026)',
      '- Meeting [Robin, 3 Feb 2026]',
      'Meeting [3 Feb 2026]',
      'Call (Kim Smith, 3 February 2026): agenda',
      'Filed with the Employment Tribunal (Bristol Employment Tribunal, 12 March 2026).',
      'The claim form (Companies House, 3 February 2026) is attached.'
    ])
      expect({ heading, lines: read(`# A\n\n${heading}\n`) }).toEqual({ heading, lines: [] })
    for (const heading of [
      'Decision (Robin, 13 November 2026)',
      'Update (3 Feb 2026): the pool grew',
      'Updated [3 Feb 2026] — pool',
      '## Hearing (Robin, 3 Feb 2026), approved by Kim',
      'Hearing (Robin, 3 Feb 2026) Robin agreed.',
      'Costs approved (12 March 2026)',
      '## Decision (3 Dec 2026): we chose b',
      '## Decided [3 December 2026]',
      '## Agreed (2026-12-03)',
      '## Chosen (Dec 2026)',
      '## Decision (Robin): we chose b (3 Dec 2026)',
      'Robin agreed on [3 February 2026]',
      'Keep it (Mary Ann Smith, 13 November 2026).'
    ])
      expect({ heading, lines: read(`# A\n\n${heading}\n`) }).toEqual({ heading, lines: [3] })
  })

  test('reads a decision-making body as a decider, and spares an outside group', () => {
    read3([
      'Directors decided to adopt B.',
      'Trustees agreed on B.',
      'The governors chose to stay.',
      'Partners resolved that B stays.',
      'The members voted to adopt B.',
      'Owners have agreed to adopt B.',
      'The board decided to adopt B.',
      'Our committee has decided that B stays.'
    ])
    spared([
      'Members chose to opt in.',
      'Customers chose to stay.',
      'Suppliers decided to leave.',
      'Whether the board decided to adopt B is open.'
    ])
  })

  test('spares sub-paragraph letters in statute, rule and form references, and reads an option letter beside one', () => {
    spared([
      'See rule 28.3(4)(b) and s.25(2)(a) and para 4(c).',
      'Under CPR r.28.3(4)(b) the party may apply.',
      'ERA 1996 s.98(4)(b) and ERA s.94(1)(a) apply.',
      'GDPR art 6(1)(f), TUPE reg 7(2)(b) and FPR rule 12.3 (b).',
      'ET1 box 8(b) and CPR PD 28 para 3.1(a)–(c).',
      '| CPR | rule 28.3(4)(b) |',
      'Sub-paragraph (b) of para 4 and paragraph 4(c)/(d).'
    ])
    read3([
      'See rule 28.3(4)(b). SEATS-FIX a',
      'ERA s.25(2)(a) was agreed by Robin.',
      'Para 4(c) is kept (FASTER b).',
      'Under s.25(2)(a) Robin decided to ship.'
    ])
  })
})
